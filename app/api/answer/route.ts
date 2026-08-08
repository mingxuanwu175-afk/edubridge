import { NextResponse } from "next/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import {
  AnswerRequestSchema,
  type AnswerResponse,
  type ChecklistRowVM,
  type DowngradeCause,
  type PointStatus,
} from "@/lib/types";
import { selectConfirmation } from "@/lib/copy";
import { isMockForced } from "@/lib/env";
import { selectPriority } from "@/lib/priority";
import { selectQuestion } from "@/lib/questions";
import { sentenceContaining } from "@/lib/carry";
import { callAnswerJudgment } from "@/lib/ai/answer";
import { applyAnswerGates } from "@/lib/answer-merge";
import { resolveAnswerRevise } from "@/lib/answer-copy";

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
  let cause: DowngradeCause | null = null;
  let degraded = false;

  const mockActive = isMockForced() || parsed.data.mock === true;
  if (mockActive) {
    // Demo parachute: substantive answers pass; deterministic.
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    status = words >= 8 ? "satisfied" : "missing";
    span = status === "satisfied" ? answer.trim().slice(0, 90) : null;
  } else {
    try {
      // Batch 0: the model reports, the host adjudicates. Every veto and the
      // answer-path cause priority live in lib/answer-merge.ts — nothing here
      // trusts the model to have disciplined itself.
      const verdict = await callAnswerJudgment(
        pack.criterion,
        cp,
        questionText,
        answer,
        draftText,
        parsed.data.projectFrame ?? null
      );
      const assessed = applyAnswerGates({
        checkpointId: pointId,
        ai: verdict,
        answer,
        draftText,
        frame: parsed.data.projectFrame ?? null,
      });
      status = assessed.status;
      span = assessed.span;
      cause = assessed.cause;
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

  let nextQuestion: { id: string; pointId: string; en: string; zh: string } | null =
    null;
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
      nextQuestion = { id: q.id, pointId: nextCp.id, en: q.en, zh: q.zh };
    }
  }

  // W1: everything user-facing below is built for BOTH languages from the one
  // verdict above, so a language toggle is a pure client re-render.
  const rowFor = (l: "en" | "zh"): ChecklistRowVM => ({
    pointId,
    order: cp.order,
    name: l === "zh" ? cp.name_zh : cp.name_en,
    description:
      l === "zh" ? cp.student_description_zh : cp.student_description_en,
    status: "satisfied",
    // S2-J1/J3: filled once the answer path reports sub-elements of its own.
    // Left empty rather than guessed — a green tick beside invented dots would
    // be the product claiming to know which half the answer supplied.
    subElements: [],
    statusLabel:
      (l === "zh"
        ? pack.criterion.internal_states.display_label_zh
        : pack.criterion.internal_states.display_label_en)["satisfied"] ?? "",
    rationale: "",
    evidenceQuote: span,
    // Batch 0 item 4: this span was verified against the ANSWER, not the
    // draft — the UI must not caption it "From your text:".
    evidenceSource: "answer",
    why: l === "zh" ? cp.why_it_matters_zh : cp.why_it_matters_en,
    estimatedMinutes: cp.estimated_minutes,
    question: null,
  });

  // Invariant 8 on the answer path: a recorded cause routes to copy that says
  // what was actually detected, instead of the per-checkpoint absence claim
  // (which a fired gate makes false). Resolution lives in lib/answer-copy.ts.
  const reviseFor = (l: "en" | "zh"): string =>
    degraded
      ? getUiCopy(l).revise.degraded_body
      : resolveAnswerRevise(pack.feedback, l, pointId, cause).text ||
        getUiCopy(l).revise.generic_body;

  const nextFor = (l: "en" | "zh") => ({
    priority: nextCp
      ? {
          pointId: nextCp.id,
          name: l === "zh" ? nextCp.name_zh : nextCp.name_en,
          why: l === "zh" ? nextCp.why_it_matters_zh : nextCp.why_it_matters_en,
          estimatedMinutes: nextCp.estimated_minutes,
        }
      : null,
    question: nextQuestion
      ? {
          id: nextQuestion.id,
          pointId: nextQuestion.pointId,
          text: l === "zh" ? nextQuestion.zh : nextQuestion.en,
        }
      : null,
  });

  const response: AnswerResponse = {
    pointId,
    status,
    cause,
    confirmation:
      status === "satisfied"
        ? {
            en: selectConfirmation(pack.feedback, "en", pointId),
            zh: selectConfirmation(pack.feedback, "zh", pointId),
          }
        : null,
    revisePrompt:
      status === "missing" ? { en: reviseFor("en"), zh: reviseFor("zh") } : null,
    degraded,
    updatedRow:
      status === "satisfied" ? { en: rowFor("en"), zh: rowFor("zh") } : null,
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
    next: { en: nextFor("en"), zh: nextFor("zh") },
  };

  return NextResponse.json(response);
}
