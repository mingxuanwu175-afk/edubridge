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
import { selectQuestion, type TargetSignal } from "@/lib/questions";
import { selectTarget, stopReason, type GenerationAttempt } from "@/lib/orchestration";
import { sentenceContaining } from "@/lib/carry";
import { callAnswerJudgment, type AnswerExchange } from "@/lib/ai/answer";
import { applyAnswerGates } from "@/lib/answer-merge";
import { composeSubElementRevise, resolveAnswerRevise } from "@/lib/answer-copy";
import { typeLabelsFor } from "@/lib/maptypes";
import { mergeStates } from "@/lib/subdisplay";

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
        parsed.data.projectFrame ?? null
      );
      const assessed = applyAnswerGates({
        checkpointId: pointId,
        ai: verdict,
        answers: exchanges.map((e) => ({ id: e.id, text: e.text })),
        draftText,
        frame: parsed.data.projectFrame ?? null,
      });
      status = assessed.status;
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
  // The board's merged state for the checkpoint just answered. One answer is
  // an INPUT to this merge, never the world — see lib/subdisplay.ts for why
  // that distinction has now cost three defects.
  const board = parsed.data.boardSubElements ?? {};
  const mergedHere = mergeStates(board[pointId] ?? {}, subElements);
  const boardPresent = new Set(
    Object.entries(mergedHere)
      .filter(([, s]) => s === "present")
      .map(([id]) => id)
  );
  const allLitOnBoard =
    (cp.sub_elements ?? []).length > 0 &&
    (cp.sub_elements ?? []).every((se) => boardPresent.has(se.id));

  // next question for the same point; pure re-renders never advance.
  const timesAfterAttempt: Record<string, number> = {
    ...history.timesTargeted,
    [pointId]: (history.timesTargeted[pointId] ?? 0) + 1,
  };

  const nextPriorityId = selectPriority(pack.criterion, statuses);
  const nextCp = nextPriorityId
    ? pack.criterion.checkpoints.find((c) => c.id === nextPriorityId) ?? null
    : null;

  let nextQuestion: {
    id: string;
    pointId: string;
    en: string;
    zh: string;
    inAnswerEn: string;
    inAnswerZh: string;
  } | null = null;
  let nextTargetSubId: string | null = null;
  let stopped = false;

  // S2-J2: this attempt joins the generation's log, and everything the budget
  // and the fuse need is derived from that log. `litUp` is what buys more road
  // — a failed answer that still turned a half present resets the checkpoint's
  // dead streak, because fatigue is meant to come from misfiring in a row, not
  // from answering.
  const priorAttempts = (parsed.data.generationAttempts ?? []) as GenerationAttempt[];
  const litUp = Object.values(subElements).some((v) => v === "present");
  const attempts: GenerationAttempt[] = [
    ...priorAttempts,
    {
      checkpointId: pointId,
      targetSubId: parsed.data.targetSubId ?? null,
      satisfied: status === "satisfied",
      litUp,
    },
  ];

  // Selected for both outcomes: on a miss the revise panel still leads, but
  // the same point's card now waits with the next, sharper question.
  if (nextCp) {
    // THE FIX (2026-08-10). This used to be `nextCp.id === pointId ? subElements : {}`
    // — one answer's view of its own checkpoint, and NO view at all of any
    // other. A single answer reports `absent` for every half it did not happen
    // to mention, so the orchestrator kept aiming at halves the board was
    // already showing filled, and aimed blind whenever the priority moved.
    // Orchestration was never wrong; it was reading a narrower world than the
    // student was looking at. Same merge as the dots and the sentences.
    const known =
      nextCp.id === pointId
        ? mergedHere
        : mergeStates(board[nextCp.id] ?? {}, {});
    const choice = selectTarget(nextCp, known, attempts);
    if (choice === null && nextCp.id === pointId) {
      // Stopped for THIS generation only. The gap stays open and visible; a
      // re-scan resets the budget and re-judges from the new text.
      stopped = stopReason(nextCp, known, attempts) !== null;
    }
    if (choice) {
      nextTargetSubId = choice.subElement.id;
      const signals: TargetSignal[] = [
        { label: choice.subElement.id, from: "answer", kind: "sub_element" },
      ];
      const relayed = parsed.data.targetLabels?.[nextCp.id];
      if (relayed) {
        signals.push({ label: relayed, from: "scan", kind: "reason_code" });
      }
      const q = selectQuestion(
        pack.questions,
        nextCp.question_set,
        askedIds,
        signals
      );
      if (q) {
        nextQuestion = {
          id: q.question.id,
          pointId: nextCp.id,
          en: q.question.en,
          zh: q.question.zh,
          inAnswerEn: q.question.in_answer_en,
          inAnswerZh: q.question.in_answer_zh,
        };
        // Consumption follows the SELECTED label, not the incidental co-tags a
        // question happens to carry (architect clarification): a question is
        // only evidence about the gap it was chosen for.
        if (q.matched && q.matched !== choice.subElement.id) {
          nextTargetSubId = q.matched.startsWith("sub:") ? q.matched : null;
        }
      }
    }
  }

  // 残留 B: recompute the question for EVERY still-open checkpoint, not only
  // the next priority. The row's question used to be whatever the SCAN had
  // computed; if the student answered here and the priority then moved
  // elsewhere, this row kept its stale question and re-serving it on "work on
  // a different checkpoint" showed a question the session had already asked —
  // contradicting the very `asked` set selection maintains. Pure computation,
  // no model call: the display should never hold stock the selector has
  // already moved past.
  const refreshed: Record<string, { id: string; en: string; zh: string; inAnswerEn: string; inAnswerZh: string }> = {};
  for (const c of pack.criterion.checkpoints) {
    if (statuses[c.id] === "satisfied" || statuses[c.id] === "skipped") continue;
    const knownFor =
      c.id === pointId ? mergedHere : mergeStates(board[c.id] ?? {}, {});
    const pick = selectTarget(c, knownFor, attempts);
    const sig: TargetSignal[] = [];
    if (pick) sig.push({ label: pick.subElement.id, from: "answer", kind: "sub_element" });
    const relayedFor = parsed.data.targetLabels?.[c.id];
    if (relayedFor) sig.push({ label: relayedFor, from: "scan", kind: "reason_code" });
    const rq = selectQuestion(pack.questions, c.question_set, askedIds, sig);
    if (rq) {
      refreshed[c.id] = {
        id: rq.question.id,
        en: rq.question.en,
        zh: rq.question.zh,
        inAnswerEn: rq.question.in_answer_en,
        inAnswerZh: rq.question.in_answer_zh,
      };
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
    // S2-J3: the answer path reports its own sub-elements now, so the row's
    // marks describe what the ANSWERS supplied rather than the last scan.
    // No data → no marks: only what the answer path actually reported.
    subElements: (cp.sub_elements ?? [])
      .filter((se) => subElements[se.id] !== undefined)
      .map((se) => ({
        id: se.id,
        label: l === "zh" ? se.label_zh : se.label_en,
        present: subElements[se.id] === "present",
      })),
    statusLabel:
      (l === "zh"
        ? pack.criterion.internal_states.display_label_zh
        : pack.criterion.internal_states.display_label_en)["satisfied"] ?? "",
    rationale: "",
    // A satisfied row has no "all lit but not confirmed" state to describe.
    rationaleAllLit: null,
    evidenceQuote: span,
    // Batch 0 item 4: this span was verified against the ANSWER, not the
    // draft — the UI must not caption it "From your text:".
    evidenceSource: "answer",
    // S2-P3: same closed vocabulary as the scan path, off the span that was
    // just verified against the answer. Display only — see lib/maptypes.ts.
    typeLabels: typeLabelsFor(pack.criterion, span).map(
      (k) => getUiCopy(l).submit.map_types[k]
    ),
    why: l === "zh" ? cp.why_it_matters_zh : cp.why_it_matters_en,
    estimatedMinutes: cp.estimated_minutes,
    question: null,
  });

  // Invariant 8 on the answer path: a recorded cause routes to copy that says
  // what was actually detected, instead of the per-checkpoint absence claim
  // (which a fired gate makes false). Resolution lives in lib/answer-copy.ts.
  const reviseFor = (l: "en" | "zh"): string => {
    if (degraded) return getUiCopy(l).revise.degraded_body;
    // S2-J2: questioning stopped for this checkpoint this round. One sentence
    // covers both stop reasons — the student has no use for which internal
    // budget ran out, and both readings of it are true.
    if (stopped) return getUiCopy(l).revise.stopped;
    // S2-J3: when the answers landed one half and left another open, say so.
    // That is strictly more informative than any cause sentence and it is the
    // fix for the loop the product owner hit — being told nothing was found
    // right after supplying a count.
    // 修二: every half is lit on the board and the checkpoint still is not
    // satisfied. That is not silence and it is not a single missing element —
    // it is exactly what elements_unlinked describes: each part was found, and
    // they were not confirmed as joined into one. Evidence is the case that
    // exposed it: an article that is checkable but argues the benefit, plus a
    // sighting that shows the problem but is hard to check, are two halves of
    // two different tickets. The verdict was right to withhold; the display
    // going mute about it was the defect.
    if (allLitOnBoard) {
      const unlinked =
        pack.feedback.rationale[l].by_cause?.[`${pointId}.elements_unlinked`];
      if (unlinked) return unlinked;
    }

    // A real cause is still the sharpest thing we can say, so it leads.
    const keyed = resolveAnswerRevise(pack.feedback, l, pointId, cause);
    if (cause && keyed.text) return keyed.text;

    const partial = composeSubElementRevise(
      getUiCopy(l).revise,
      (cp.sub_elements ?? []).map((se) => ({
        id: se.id,
        label: l === "zh" ? se.label_zh : se.label_en,
      })),
      subElements,
      boardPresent
    );
    if (partial) return partial;

    // Last resort: the per-checkpoint sentence, which describes the WHOLE
    // checkpoint and is therefore only honest when we know nothing about its
    // halves — an L1 lock, a degraded scan, a checkpoint with no sub-elements.
    // With half-level data in hand it would name halves the board is already
    // showing lit, which is the defect this ordering exists to prevent.
    return keyed.text || getUiCopy(l).revise.generic_body;
  };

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
          }
        : null,
    next: { en: nextFor("en"), zh: nextFor("zh") },
  };

  return NextResponse.json(response);
}
