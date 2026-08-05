import { NextResponse } from "next/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { AnswerRequestSchema, type PointStatus } from "@/lib/types";
import { selectConfirmation } from "@/lib/copy";
import { selectPriority } from "@/lib/priority";
import { selectQuestion } from "@/lib/questions";

export const maxDuration = 30;
export const runtime = "nodejs";

/**
 * Single-point answer adjudication (the cheap path — never a full re-scan:
 * re-scans randomly flip already-satisfied points, which destroys trust).
 *
 * Current stage: mock verdict (word-count heuristic). P7 swaps in the real
 * single-point LLM adjudication behind the same contract.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const parsed = AnswerRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const { criterionId, pointId, questionId, answer } = parsed.data;

  const pack = getContentPack(criterionId);
  const cp = pack?.criterion.checkpoints.find((c) => c.id === pointId);
  if (!pack || !cp) {
    return NextResponse.json({ error: "unknown criterion or point" }, { status: 400 });
  }
  const ui = getUiCopy();

  // Mock verdict: substantive answers pass. Deterministic and demoable.
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const satisfied = words >= 8;

  const statuses: Record<string, PointStatus> = {
    ...(parsed.data.knownStatuses ?? {}),
    [pointId]: satisfied ? "satisfied" : (parsed.data.knownStatuses?.[pointId] ?? "missing"),
  };

  const history = parsed.data.questionHistory ?? { askedIds: [], timesTargeted: {} };
  const askedIds = new Set([...history.askedIds, questionId]);

  const nextPriorityId = selectPriority(pack.criterion, statuses);
  const nextCp = nextPriorityId
    ? pack.criterion.checkpoints.find((c) => c.id === nextPriorityId) ?? null
    : null;

  let nextQuestion: { id: string; pointId: string; text: string } | null = null;
  // After a miss the student's move is revising the draft, not a second
  // question on the same point (Quick Check semantics).
  if (satisfied && nextCp) {
    const q = selectQuestion(
      pack.questions,
      nextCp.question_set,
      history.timesTargeted[nextCp.id] ?? 0,
      askedIds
    );
    if (q) nextQuestion = { id: q.id, pointId: nextCp.id, text: q.en };
  }

  return NextResponse.json({
    pointId,
    status: satisfied ? "satisfied" : "missing",
    confirmation: satisfied ? selectConfirmation(pack.feedback, "en", pointId) : null,
    revisePrompt: satisfied ? null : ui.revise.generic_body,
    degraded: false,
    updatedRow: satisfied
      ? {
          pointId,
          order: cp.order,
          name: cp.name_en,
          description: cp.student_description_en,
          status: "satisfied" as const,
          statusLabel:
            pack.criterion.internal_states.display_label_en["satisfied"] ?? "",
          rationale: "",
          evidenceQuote: answer.trim().slice(0, 90),
          why: cp.why_it_matters_en,
          estimatedMinutes: cp.estimated_minutes,
          question: null,
        }
      : null,
    next: {
      priority: nextCp
        ? {
            pointId: nextCp.id,
            name: nextCp.name_en,
            why: nextCp.why_it_matters_en,
            estimatedMinutes: nextCp.estimated_minutes,
          }
        : null,
      question: nextQuestion,
    },
  });
}
