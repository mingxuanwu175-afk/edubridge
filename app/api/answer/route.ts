import { NextResponse } from "next/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import {
  AnswerRequestSchema,
  type AnswerResponse,
  type ChecklistRowVM,
  type PointStatus,
} from "@/lib/types";
import { selectConfirmation } from "@/lib/copy";
import { isMockForced } from "@/lib/env";
import { selectPriority } from "@/lib/priority";
import { selectQuestion } from "@/lib/questions";
import { sentenceContaining } from "@/lib/carry";
import { callAnswerJudgment } from "@/lib/ai/answer";

export const maxDuration = 30;
export const runtime = "nodejs";

/**
 * Single-point answer adjudication — the cheap path, never a full re-scan
 * (re-scans randomly flip already-satisfied points, which destroys trust).
 * Binary verdict; confirmation and revise copy are preset; the server also
 * computes the continuation (next priority + question) because the client is
 * criterion-blind. AI failure degrades honestly: "could not be confirmed
 * either way", checkpoint stays open, no fake verdict.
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
  const { criterionId, pointId, questionId, answer, draftText } = parsed.data;

  const pack = getContentPack(criterionId);
  const cp = pack?.criterion.checkpoints.find((c) => c.id === pointId);
  if (!pack || !cp) {
    return NextResponse.json(
      { error: "unknown criterion or point" },
      { status: 400 }
    );
  }
  const lang = parsed.data.lang ?? "en";
  const ui = getUiCopy(lang);

  // The judgment prompt always receives the EN question text (judgment is
  // language-stable); the strings sent back to the student follow lang.
  const questionText =
    pack.questions.sets[cp.question_set]?.find((q) => q.id === questionId)?.en ??
    "";

  let status: "satisfied" | "missing";
  let span: string | null = null;
  let degraded = false;

  const mockActive = isMockForced() || parsed.data.mock === true;
  if (mockActive) {
    // Demo parachute: substantive answers pass; deterministic.
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    status = words >= 8 ? "satisfied" : "missing";
    span = status === "satisfied" ? answer.trim().slice(0, 90) : null;
  } else {
    try {
      const judgment = await callAnswerJudgment(
        pack.criterion,
        cp,
        questionText,
        answer,
        draftText
      );
      status = judgment.status;
      span = judgment.span;
    } catch (err) {
      // Honest degradation: no verdict is invented for the student's answer.
      console.error(
        "[answer] adjudication failed, degrading:",
        err instanceof Error ? `${err.name}: ${err.message}` : String(err)
      );
      status = "missing";
      span = null;
      degraded = true;
    }
  }

  const statuses: Record<string, PointStatus> = {
    ...(parsed.data.knownStatuses ?? {}),
  };
  if (status === "satisfied") statuses[pointId] = "satisfied";

  const history = parsed.data.questionHistory ?? {
    askedIds: [],
    timesTargeted: {},
  };
  const askedIds = new Set([...history.askedIds, questionId]);
  // Question progression (product-owner ruling): the index for a checkpoint
  // is its ANSWER-ATTEMPT count — this attempt included — capped by the set
  // length inside selectQuestion. A failed attempt therefore sharpens the
  // next question for the same point; pure re-renders never advance.
  const timesAfterAttempt: Record<string, number> = {
    ...history.timesTargeted,
    [pointId]: (history.timesTargeted[pointId] ?? 0) + 1,
  };

  const nextPriorityId = selectPriority(pack.criterion, statuses);
  const nextCp = nextPriorityId
    ? pack.criterion.checkpoints.find((c) => c.id === nextPriorityId) ?? null
    : null;

  let nextQuestion: AnswerResponse["next"]["question"] = null;
  // Selected for both outcomes: on a miss the revise panel still leads, but
  // the same point's card now waits with the next, sharper question.
  if (nextCp) {
    // P5: after two failed attempts on this point THIS generation, pull its
    // next question straight to the sharpest rung (selectQuestion caps depth
    // at the set's end); targeting still applies on top.
    const failsThisGen =
      (parsed.data.attemptsThisGen?.[pointId] ?? 0) +
      (status === "missing" ? 1 : 0);
    const rung =
      nextCp.id === pointId && failsThisGen >= 2
        ? Number.MAX_SAFE_INTEGER
        : timesAfterAttempt[nextCp.id] ?? 0;
    const q = selectQuestion(
      pack.questions,
      nextCp.question_set,
      rung,
      askedIds,
      // J5: the client relays the last scan's failure label for each point.
      parsed.data.targetLabels?.[nextCp.id] ?? null
    );
    if (q) {
      nextQuestion = {
        id: q.id,
        pointId: nextCp.id,
        text: parsed.data.lang === "zh" ? q.zh : q.en,
      };
    }
  }

  const zh = lang === "zh";
  const updatedRow: ChecklistRowVM | null =
    status === "satisfied"
      ? {
          pointId,
          order: cp.order,
          name: zh ? cp.name_zh : cp.name_en,
          description: zh ? cp.student_description_zh : cp.student_description_en,
          status: "satisfied",
          statusLabel:
            (zh
              ? pack.criterion.internal_states.display_label_zh
              : pack.criterion.internal_states.display_label_en)["satisfied"] ?? "",
          rationale: "",
          evidenceQuote: span,
          // Batch 0 item 4: this span was verified against the ANSWER, not
          // the draft — the UI must not caption it "From your text:".
          evidenceSource: "answer",
          why: zh ? cp.why_it_matters_zh : cp.why_it_matters_en,
          estimatedMinutes: cp.estimated_minutes,
          question: null,
        }
      : null;

  const revisePrompt =
    status === "missing"
      ? degraded
        ? ui.revise.degraded_body
        : pack.feedback.revise[lang][pointId] ?? ui.revise.generic_body
      : null;

  const response: AnswerResponse = {
    pointId,
    status,
    confirmation:
      status === "satisfied"
        ? selectConfirmation(pack.feedback, lang, pointId)
        : null,
    revisePrompt,
    degraded,
    updatedRow,
    // J3②: the sentence anchor lives in the ANSWER text. It carries across a
    // re-scan only once the student has woven that sentence into the draft.
    carryAnchor:
      status === "satisfied"
        ? {
            evidenceQuote: span,
            evidenceSentence: span ? sentenceContaining(answer, span) : null,
            contentVersion: pack.criterion.content_version,
          }
        : null,
    next: {
      priority: nextCp
        ? {
            pointId: nextCp.id,
            name: zh ? nextCp.name_zh : nextCp.name_en,
            why: zh ? nextCp.why_it_matters_zh : nextCp.why_it_matters_en,
            estimatedMinutes: nextCp.estimated_minutes,
          }
        : null,
      question: nextQuestion,
    },
  };

  return NextResponse.json(response);
}
