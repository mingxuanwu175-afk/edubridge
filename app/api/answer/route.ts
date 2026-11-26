import { NextResponse } from "next/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { boardRevise } from "@/lib/hint-frames";
import {
  AnswerRequestSchema,
  type AnswerResponse,
  type ChecklistRowVM,
  type DowngradeCause,
} from "@/lib/types";
import { selectConfirmation } from "@/lib/copy";
import { isMockForced } from "@/lib/env";
import type { GenerationAttempt } from "@/lib/orchestration";
import { sentenceContaining } from "@/lib/carry";
import { callAnswerJudgment, type AnswerExchange } from "@/lib/ai/answer";
import { applyAnswerGates } from "@/lib/answer-merge";
import { selectAnswerRevise } from "@/lib/answer-copy";
import { typeLabelsFor } from "@/lib/maptypes";
import { finishAnswerTurn, planAnswerTurn, type AnswerTurnInput } from "@/lib/answer-continuation";
import { callAnswerHint } from "@/lib/ai/answer-hint";
import { renderAnswerHint, type RenderedAnswerHint } from "@/lib/answer-hint-parts";
import { SERVER_DEADLINE_MS } from "@/lib/request-timing";
import { solidWhenSatisfied } from "@/lib/subdisplay";
import { checkAnswerImages } from "@/lib/image-check";
import { answerImageLabel } from "@/lib/viewmodel";
import type { EvidenceImage } from "@/lib/types";

export const maxDuration = 60;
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
  // fix round 3: the deadline counts from here, so a slow model degrades the
  // answer honestly before the platform's cap (lib/request-timing.ts)
  const started = Date.now();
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
  // C photo addendum 1: pictures only on a board with answer_images; anything else is a 400
  if (!checkAnswerImages(pack.criterion, parsed.data.images).ok) {
    return NextResponse.json({ error: "bad pictures" }, { status: 400 });
  }
  const answerImages = parsed.data.images;
  const attachedIds = (answerImages ?? []).filter((i) => i.attached).map((i) => i.id);
  let evidenceImages: EvidenceImage[] | undefined;
  const lang = parsed.data.lang ?? "en";
  const ui = getUiCopy(lang);

  // The judgment prompt always receives the EN question text (judgment is
  // language-stable); the strings sent back to the student follow lang.
  const questionText =
    pack.questions.sets[cp.question_set]?.find((q) => q.id === questionId)?.en ??
    "";

  // S2-J3: the accumulated run for this checkpoint this generation, oldest
  // first, with the one being submitted last. The question text comes from the
  // bank rather than the client so it is authoritative and always EN.
  const questionTextFor = (qid: string) =>
    pack.questions.sets[cp.question_set]?.find((q) => q.id === qid)?.en ?? "";
  const exchanges: AnswerExchange[] = [
    ...(parsed.data.priorAnswers ?? []).map((a, i) => ({
      id: `prior:${i}:${a.questionId}`,
      question: questionTextFor(a.questionId),
      text: a.text,
    })),
    { id: "current", question: questionText, text: answer },
  ];

  let status: "satisfied" | "missing";
  let span: string | null = null;
  let cause: DowngradeCause | null = null;
  let sourceAnswerId: string | null = null;
  let subElements: Record<string, "present" | "absent" | "unclear"> = {};
  let degraded = false;

  const mockActive = isMockForced() || parsed.data.mock === true;
  if (mockActive) {
    // Demo parachute: substantive answers pass; deterministic.
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    status = words >= 8 ? "satisfied" : "missing";
    span = status === "satisfied" ? answer.trim().slice(0, 90) : null;
    sourceAnswerId = status === "satisfied" ? "current" : null;
  } else {
    try {
      // Batch 0: the model reports, the host adjudicates. Every veto and the
      // answer-path cause priority live in lib/answer-merge.ts — nothing here
      // trusts the model to have disciplined itself.
      const verdict = await callAnswerJudgment(
        pack.criterion,
        cp,
        exchanges,
        draftText,
        parsed.data.projectFrame ?? null,
        started + SERVER_DEADLINE_MS,
        ...(answerImages ? [answerImages] : [])
      );
      const assessed = applyAnswerGates({
        checkpointId: pointId,
        ai: verdict,
        answers: exchanges.map((e) => ({ id: e.id, text: e.text })),
        draftText,
        frame: parsed.data.projectFrame ?? null,
        rules: pack.criterion.judgment_rules,
        subElementIds: (cp.sub_elements ?? []).map((se) => se.id),
        knownStatuses: parsed.data.knownStatuses,
        boardSubElements: parsed.data.boardSubElements,
        ...(pack.criterion.input_images?.image_only_checkpoints?.includes(pointId) ? { imageOnly: true } : {}),
        ...(pack.criterion.input_images?.image_only_dots ? { imageOnlyDots: pack.criterion.input_images.image_only_dots } : {}),
        ...(answerImages
          ? {
              images: {
                sent: answerImages.map(({ id, sha256, origin }) => ({ id, sha256, origin })),
                mayConfirm: pack.criterion.input_images?.image_evidence_checkpoints.includes(pointId) === true,
                min: pack.criterion.input_images?.min_images?.[pointId] ?? 1,
              },
            }
          : {}),
      });
      status = assessed.status;
      evidenceImages = assessed.images;
      span = assessed.span;
      cause = assessed.cause;
      sourceAnswerId = assessed.sourceAnswerId;
      subElements = assessed.subElements;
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

  // What happens next — statuses, the board, the attempt log, which
  // checkpoints stopped, the next "start here" and every open checkpoint's next
  // question — lives in lib/answer-continuation.ts, so the A2 answer-battle
  // runner runs the same code as this route (A2 code order, item 10).
  const turnInput: AnswerTurnInput = {
    criterion: pack.criterion,
    questions: pack.questions,
    pointId,
    questionId,
    status,
    cause,
    degraded,
    mock: mockActive,
    priorQuestionIds: (parsed.data.priorAnswers ?? []).map((a) => a.questionId),
    leftMs: started + SERVER_DEADLINE_MS - Date.now(),
    subElements,
    knownStatuses: parsed.data.knownStatuses,
    boardSubElements: parsed.data.boardSubElements,
    generationAttempts: parsed.data.generationAttempts as GenerationAttempt[] | undefined,
    targetSubId: parsed.data.targetSubId,
    questionHistory: parsed.data.questionHistory,
    targetLabels: parsed.data.targetLabels,
  };
  const plan = planAnswerTurn(turnInput);
  const { boardPresent, allLitOnBoard, nextPriorityId, stopped } = plan;
  const nextCp = nextPriorityId
    ? pack.criterion.checkpoints.find((c) => c.id === nextPriorityId) ?? null
    : null;

  // Fix round 5, item 2: did the SCAN find this checkpoint to be a different
  // matter? The row above then says so, and the card may not say both parts
  // were confirmed. Without the field (an older client, a session saved before
  // the deploy), assume it could have wherever the scan can record it.
  const boardCauses = parsed.data.boardCauses;
  // Fix round R55-R61, item 1: the same holds when the scan refused this
  // checkpoint's quote; the card then follows the row (revise.whole_unconfirmed).
  // An older client sends no causes, and a refused quote cannot be foreseen.
  const boardCoherence =
    boardCauses != null
      ? boardCauses[pointId] === "coherence_mismatch" || boardCauses[pointId] === "span_verification_failed"
      : (pack.criterion.judgment_rules.coherence_scope_scan ?? []).includes(pointId);
  // A2 code order, item 11: after a plain miss on a question with parts, a
  // second call names which of its parts are still missing; the verdict above
  // is final either way. Any failure, or nothing to show, is simply no hint.
  let hint: RenderedAnswerHint | null = null;
  if (plan.hint.call && plan.hintQuestion) {
    const picked = await callAnswerHint({
      criterion: pack.criterion,
      question: plan.hintQuestion,
      exchanges: exchanges.map((e) => ({ question: e.question, text: e.text })),
      draftText,
      timeoutMs: plan.hint.timeoutMs,
    });
    if (picked.ok) {
      hint = renderAnswerHint(picked.missing, plan.hintQuestion, {
        en: boardRevise(pack.criterion.display, "en"),
        zh: boardRevise(pack.criterion.display, "zh"),
      });
    }
  }
  const { nextQuestion, nextTargetSubId, refreshed, sameQuestionNext } = finishAnswerTurn(turnInput, plan, hint);

  // W1: everything user-facing below is built for BOTH languages from the one
  // verdict above, so a language toggle is a pure client re-render.
  const completeMarks = solidWhenSatisfied(pack.criterion.display.solid_dots_when_satisfied, "satisfied", subElements);
  const rowFor = (l: "en" | "zh"): ChecklistRowVM => ({
    pointId,
    order: cp.order,
    name: l === "zh" ? cp.name_zh : cp.name_en,
    description:
      l === "zh" ? cp.student_description_zh : cp.student_description_en,
    status: "satisfied",
    // S2-J3: the answer path reports its own sub-elements now, so the row's
    // marks describe what the ANSWERS supplied rather than the last scan.
    // No data → no marks: only what the answer path actually reported.
    // A2 fix round 1, U1: on a board that declares it, every reported mark of
    // this complete row is solid (lib/subdisplay.ts solidWhenSatisfied).
    subElements: (cp.sub_elements ?? [])
      .filter((se) => completeMarks?.[se.id] !== undefined)
      .map((se) => ({
        id: se.id,
        label: l === "zh" ? se.label_zh : se.label_en,
        present: completeMarks?.[se.id] === "present",
      })),
    statusLabel:
      (l === "zh"
        ? pack.criterion.internal_states.display_label_zh
        : pack.criterion.internal_states.display_label_en)["satisfied"] ?? "",
    rationale: "",
    // A satisfied row has no "all lit but not confirmed" state to describe,
    // and no sentence to check against its marks (fix round 4, items 4-5).
    rationaleAllLit: null,
    subElementsDefined: [],
    rationaleDenies: [],
    rationalePartial: null,
    evidenceQuote: span,
    // Batch 0 item 4: this span was verified against the ANSWER, not the
    // draft — the UI must not caption it "From your text:".
    evidenceSource: "answer",
    // S2-P3: same closed vocabulary as the scan path, off the span that was
    // just verified against the answer. Display only — see lib/maptypes.ts.
    typeLabels: typeLabelsFor(pack.criterion, span).map(
      (k) => getUiCopy(l).submit.map_types[k]
    ),
    // C photo addendum 1: an answer confirmed by pictures; the host's own line, no quote
    ...(evidenceImages
      ? {
          evidenceImages: {
            items: evidenceImages.map((i) => ({ id: i.id, sha256: i.sha256 })),
            label: answerImageLabel(evidenceImages, attachedIds, getUiCopy(l)),
          },
        }
      : {}),
    why: l === "zh" ? cp.why_it_matters_zh : cp.why_it_matters_en,
    estimatedMinutes: cp.estimated_minutes,
    question: null,
  });

  // Invariant 8 on the answer path: a recorded cause routes to copy that says
  // what was actually detected, instead of the per-checkpoint absence claim
  // (which a fired gate makes false). Resolution lives in lib/answer-copy.ts.
  const reviseFor = (l: "en" | "zh"): string =>
    selectAnswerRevise({
      feedback: pack.feedback,
      revise: getUiCopy(l).revise,
      lang: l,
      pointId,
      cause,
      degraded,
      allLitOnBoard,
      boardCoherence,
      subElements: (cp.sub_elements ?? []).map((se) => ({
        id: se.id,
        label: l === "zh" ? se.label_zh : se.label_en,
      })),
      states: subElements,
      boardPresent,
      ...(hint ? { hint: hint.text[l] } : {}),
    }).text;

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
          inAnswer: l === "zh" ? nextQuestion.inAnswerZh : nextQuestion.inAnswerEn,
        }
      : null,
  });

  // S2-P1 defect fix. Same filter as rowFor: no data → no marks, so a half
  // nobody judged still renders nothing rather than a hollow mark claiming an
  // absence. Display only — `subElements` itself stays non-gating.
  const subRowsFor = (l: "en" | "zh") =>
    (cp.sub_elements ?? [])
      .filter((se) => subElements[se.id] !== undefined)
      .map((se) => ({
        id: se.id,
        label: l === "zh" ? se.label_zh : se.label_en,
        present: subElements[se.id] === "present",
      }));

  const response: AnswerResponse = {
    pointId,
    status,
    cause,
    subElements,
    subElementRows: { en: subRowsFor("en"), zh: subRowsFor("zh") },
    nextTargetSubId,
    stopped,
    // A2 code order, item 10: only a board with orchestration.fuse_newly_lit_only
    // sends its own litUp; A1 responses carry no such key.
    ...(plan.newlyLitOnly ? { litUp: plan.litUp } : {}),
    // A2 code order, item 11: only for a question with parts (none in A1).
    ...(sameQuestionNext !== undefined ? { sameQuestionNext } : {}),
    // A2 fix round 2, V3: the demo channel never asked the judge, so its two
    // lines say so instead of asserting what the student wrote
    confirmation:
      status === "satisfied"
        ? mockActive
          ? { en: getUiCopy("en").revise.mock_answer_complete, zh: getUiCopy("zh").revise.mock_answer_complete }
          : {
              en: selectConfirmation(pack.feedback, "en", pointId),
              zh: selectConfirmation(pack.feedback, "zh", pointId),
            }
        : null,
    revisePrompt:
      status === "missing"
        ? mockActive
          ? { en: getUiCopy("en").revise.mock_answer_not_confirmed, zh: getUiCopy("zh").revise.mock_answer_not_confirmed }
          : { en: reviseFor("en"), zh: reviseFor("zh") }
        : null,
    degraded,
    updatedRow:
      status === "satisfied" ? { en: rowFor("en"), zh: rowFor("zh") } : null,
    refreshedQuestions: {
      en: Object.fromEntries(
        Object.entries(refreshed).map(([id, q]) => [
          id,
          { id: q.id, text: q.en, inAnswer: q.inAnswerEn },
        ])
      ),
      zh: Object.fromEntries(
        Object.entries(refreshed).map(([id, q]) => [
          id,
          { id: q.id, text: q.zh, inAnswer: q.inAnswerZh },
        ])
      ),
    },
    // J3②: the sentence anchor lives in the ANSWER text. It carries across a
    // re-scan only once the student has woven that sentence into the draft.
    // J3② + 增补 A: the anchor's sentence is scoped to the answer the span was
    // actually verified against, never to the joined run. Reading it out of a
    // concatenation could hand back a "sentence" that spans two replies —
    // adjacency the student never wrote.
    carryAnchor:
      status === "satisfied"
        ? {
            evidenceQuote: span,
            evidenceSentence:
              span && sourceAnswerId
                ? sentenceContaining(
                    exchanges.find((e) => e.id === sourceAnswerId)?.text ?? answer,
                    span
                  )
                : null,
            contentVersion: pack.criterion.content_version,
            ...(evidenceImages ? { evidenceImageShas: evidenceImages.map((i) => i.sha256) } : {}),
          }
        : null,
    next: { en: nextFor("en"), zh: nextFor("zh") },
  };

  return NextResponse.json(response);
}
