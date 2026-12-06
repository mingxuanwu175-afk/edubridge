import type { Criterion, DowngradeCause, PointStatus, Question, QuestionBank } from "./types";
import { selectPriority } from "./priority";
import { answerHintBudgetMs } from "./request-timing";
import type { RenderedAnswerHint } from "./answer-hint-parts";
import { askedPerTarget, selectQuestion, type TargetSignal } from "./questions";
import { linkTarget, selectTarget, stopReason, type GenerationAttempt } from "./orchestration";
import { mergeStates, type SubState } from "./subdisplay";

/**
 * What happens after an official answer is judged (A2 code order, item 10):
 * the statuses, the board, the generation's attempt log, which checkpoints
 * stopped, the next "start here", whether this one stopped, and the next
 * question for every open checkpoint. Moved out of app/api/answer/route.ts so
 * the route and the A2 answer-battle runner run the same code (the runner and
 * the route once computed this separately and disagreed: lib/answer-copy.ts).
 * Pure: no content imports, no model call, no clock — time is passed in.
 *
 * Two steps, because item 11's hint call sits between them: planAnswerTurn
 * (after the judgment, before the hint: it also decides whether the hint call
 * is made), finishAnswerTurn (after the hint: a shown hint puts the same
 * question on the next card).
 *
 * The per-board switch `orchestration.fuse_newly_lit_only` (A2 turns it on,
 * A1 does not): only an answer that lights a dot the board did not already
 * show counts as progress, so three answers in a row that only re-report lit
 * dots stop the checkpoint; stopped checkpoints step aside from "start here";
 * and `stopped` is this checkpoint's own state. Off, everything is as before.
 */

export interface AnswerTurnInput {
  criterion: Criterion;
  questions: QuestionBank;
  pointId: string;
  questionId: string;
  status: "satisfied" | "missing";
  /** the merged verdict's recorded cause (item 11: a hint only for a plain miss) */
  cause?: DowngradeCause | null;
  /** the judgment failed and the route degraded */
  degraded?: boolean;
  /** the demo parachute answered, not the model */
  mock?: boolean;
  /** the question ids of this checkpoint's earlier answers this generation, oldest first */
  priorQuestionIds?: readonly string[];
  /** ms left before the route's deadline, computed by the caller (this module reads no clock) */
  leftMs?: number;
  /** this answer's own sub-element reading */
  subElements: Record<string, "present" | "absent" | "unclear">;
  knownStatuses?: Record<string, PointStatus>;
  boardSubElements?: Record<string, Record<string, SubState>>;
  generationAttempts?: GenerationAttempt[];
  targetSubId?: string | null;
  questionHistory?: { askedIds: string[]; timesTargeted: Record<string, number> };
  targetLabels?: Record<string, string>;
}

export interface AnswerTurnPlan {
  statuses: Record<string, PointStatus>;
  /** the board's merged state for the checkpoint just answered */
  mergedHere: Record<string, SubState>;
  boardPresent: Set<string>;
  allLitOnBoard: boolean;
  /** what counts as progress on this attempt (see the switch above) */
  litUp: boolean;
  /** whether the switch is on for this board (the response then carries litUp) */
  newlyLitOnly: boolean;
  attempts: GenerationAttempt[];
  askedIds: Set<string>;
  /** checkpoints stopped this generation; empty while the switch is off */
  fusedCells: Set<string>;
  nextPriorityId: string | null;
  stopped: boolean;
  /** internal: the target chosen for the next "start here" checkpoint */
  nextChoice: ReturnType<typeof selectTarget>;
  /** item 11: whether the route makes the hint call, and if not, the first reason why not */
  hint: HintDecision;
  /** item 11: the question just answered, when it has parts (null otherwise) */
  hintQuestion: Question | null;
}

/**
 * Why no hint call is made, in the order the conditions are checked — the
 * first that fails is the one reported. `fused` comes before
 * `next_is_other_checkpoint` because a stopped checkpoint is exactly why
 * "start here" moved; reporting `fused` names the cause.
 */
export type HintSkip =
  | "no_parts"
  | "not_missing"
  | "cause"
  | "degraded"
  | "mock"
  | "answered_this_generation"
  | "fused"
  | "next_is_other_checkpoint"
  | "point_lit"
  | "no_time";

/** `timeoutMs`: how long the call may run (lib/request-timing.ts answerHintBudgetMs). */
export type HintDecision = { call: true; timeoutMs: number } | { call: false; why: HintSkip };

/** Whether a question carries parts the hint call may name. */
export function hasHintParts(q: Question | null | undefined): q is Question {
  return Boolean(q && q.in_answer_parts_en && q.in_answer_parts_zh && q.in_answer_parts_rules);
}

export function fuseNewlyLitOnly(criterion: Criterion): boolean {
  return criterion.orchestration?.fuse_newly_lit_only === true;
}

export function planAnswerTurn(input: AnswerTurnInput): AnswerTurnPlan {
  const { criterion, pointId, questionId, status } = input;
  const subElements = input.degraded ? {} : input.subElements;
  const cp = criterion.checkpoints.find((c) => c.id === pointId)!;
  const newlyLitOnly = fuseNewlyLitOnly(criterion);

  const statuses: Record<string, PointStatus> = { ...(input.knownStatuses ?? {}) };
  if (!input.degraded && status === "satisfied") statuses[pointId] = "satisfied";

  const history = input.questionHistory ?? { askedIds: [], timesTargeted: {} };
  const askedIds = new Set(history.askedIds);
  if (!input.degraded) askedIds.add(questionId);

  // The board's merged state for the checkpoint just answered. One answer is
  // an INPUT to this merge, never the world — see lib/subdisplay.ts for why
  // that distinction has now cost three defects.
  const board = input.boardSubElements ?? {};
  const before = board[pointId] ?? {};
  const mergedHere = mergeStates(before, subElements);
  const boardPresent = new Set(
    Object.entries(mergedHere)
      .filter(([, s]) => s === "present")
      .map(([id]) => id)
  );
  const allLitOnBoard =
    (cp.sub_elements ?? []).length > 0 && (cp.sub_elements ?? []).every((se) => boardPresent.has(se.id));

  // S2-J2: this attempt joins the generation's log, and everything the budget
  // and the fuse need is derived from that log. `litUp` is what buys more road
  // — a failed answer that still turned a half present resets the checkpoint's
  // dead streak, because fatigue is meant to come from misfiring in a row, not
  // from answering. With the switch on, only a half the board did NOT already
  // show counts (DESIGN_LAWS §4: a dot turning present).
  const priorAttempts = input.generationAttempts ?? [];
  const litUp = newlyLitOnly
    ? Object.entries(subElements).some(([id, v]) => v === "present" && before[id] !== "present")
    : Object.values(subElements).some((v) => v === "present");
  const attempts: GenerationAttempt[] = input.degraded ? priorAttempts : [
    ...priorAttempts,
    { checkpointId: pointId, targetSubId: input.targetSubId ?? null, satisfied: status === "satisfied", litUp },
  ];

  // Checkpoints stopped this generation (switch on only): every open one whose
  // fuse or budget is spent, read off the same board the dots show.
  const knownFor = (id: string) => (id === pointId ? mergedHere : mergeStates(board[id] ?? {}, {}));
  const fusedCells = new Set<string>();
  if (newlyLitOnly) {
    for (const c of criterion.checkpoints) {
      if (statuses[c.id] === "satisfied" || statuses[c.id] === "skipped") continue;
      if (stopReason(c, knownFor(c.id), attempts) !== null) fusedCells.add(c.id);
    }
  }

  // A service failure leaves the student's original turn open for retry.
  if (input.degraded) {
    return { statuses, mergedHere, boardPresent, allLitOnBoard, litUp: false, newlyLitOnly, attempts,
      askedIds, fusedCells, nextPriorityId: pointId, stopped: stopReason(cp, before, priorAttempts) !== null,
      nextChoice: null, hint: { call: false, why: "degraded" }, hintQuestion: null };
  }

  const nextPriorityId = selectPriority(criterion, statuses, null, fusedCells);
  const nextCp = nextPriorityId ? criterion.checkpoints.find((c) => c.id === nextPriorityId) ?? null : null;

  // Selected for both outcomes: on a miss the revise panel still leads, but
  // the same point's card now waits with the next, sharper question.
  //
  // THE FIX (2026-08-10). This used to be `nextCp.id === pointId ? subElements : {}`
  // — one answer's view of its own checkpoint, and NO view at all of any
  // other. A single answer reports `absent` for every half it did not happen
  // to mention, so the orchestrator kept aiming at halves the board was
  // already showing filled, and aimed blind whenever the priority moved.
  // Orchestration was never wrong; it was reading a narrower world than the
  // student was looking at. Same merge as the dots and the sentences.
  let stopped = false;
  let nextChoice: ReturnType<typeof selectTarget> = null;
  if (nextCp) {
    const known = knownFor(nextCp.id);
    nextChoice = selectTarget(nextCp, known, attempts);
    if (!newlyLitOnly && nextChoice === null && nextCp.id === pointId) {
      // Stopped for THIS generation only. The gap stays open and visible; a
      // re-scan resets the budget and re-judges from the new text.
      stopped = stopReason(nextCp, known, attempts) !== null;
    }
  }
  // Switch on: this checkpoint's own state, even when "start here" has moved
  // on, so the client still records it as stopped (A2 code order, item 10).
  if (newlyLitOnly) stopped = fusedCells.has(pointId);

  // Item 11: the hint call, only after a plain miss on a question with parts,
  // the first answer to it this generation, while this checkpoint is still
  // being asked about and is the next card, its own target not yet lit, and
  // with time left. Each check below is one of the conditions, in order.
  const asked = input.questions.sets[cp.question_set]?.find((q) => q.id === questionId) ?? null;
  const hintQuestion = hasHintParts(asked) ? asked : null;
  const skip = (why: HintSkip): HintDecision => ({ call: false, why });
  const budget = answerHintBudgetMs(input.leftMs ?? 0);
  const hint: HintDecision = !hintQuestion
    ? skip("no_parts")
    : status !== "missing"
      ? skip("not_missing")
      : (input.cause ?? null) !== null
        ? skip("cause")
        : input.degraded
          ? skip("degraded")
          : input.mock
            ? skip("mock")
            : (input.priorQuestionIds ?? []).includes(questionId)
              ? skip("answered_this_generation")
              : fusedCells.has(pointId)
                ? skip("fused")
                : nextPriorityId !== pointId
                  ? skip("next_is_other_checkpoint")
                  : mergedHere[hintQuestion.primary_target] === "present"
                    ? skip("point_lit")
                    : budget === null
                      ? skip("no_time")
                      : { call: true, timeoutMs: budget };

  return {
    statuses,
    mergedHere,
    boardPresent,
    allLitOnBoard,
    litUp,
    newlyLitOnly,
    attempts,
    askedIds,
    fusedCells,
    nextPriorityId,
    stopped,
    nextChoice,
    hint,
    hintQuestion,
  };
}

export interface NextQuestion {
  id: string;
  pointId: string;
  en: string;
  zh: string;
  inAnswerEn: string;
  inAnswerZh: string;
}

export interface AnswerTurnFinish {
  nextQuestion: NextQuestion | null;
  nextTargetSubId: string | null;
  /** the next question for every open checkpoint */
  refreshed: Record<string, { id: string; en: string; zh: string; inAnswerEn: string; inAnswerZh: string }>;
  /**
   * Item 11: for a question with parts, whether the next card is this same
   * question (a hint was shown); undefined for a question without parts, so
   * the reply carries no key (every A1 question).
   */
  sameQuestionNext?: boolean;
}

/**
 * `hint` is what the host rendered (lib/answer-hint-parts.ts), or null — no
 * call, a failed call, an empty list, or nothing left after the group rules.
 */
export function finishAnswerTurn(
  input: AnswerTurnInput,
  plan: AnswerTurnPlan,
  hint: RenderedAnswerHint | null = null
): AnswerTurnFinish {
  const { criterion, questions, pointId } = input;
  if (input.degraded) {
    const cp = criterion.checkpoints.find((c) => c.id === pointId);
    const q = cp && questions.sets[cp.question_set]?.find((q) => q.id === input.questionId);
    return {
      nextQuestion: q ? { id: q.id, pointId, en: q.en, zh: q.zh, inAnswerEn: q.in_answer_en, inAnswerZh: q.in_answer_zh } : null,
      nextTargetSubId: input.targetSubId ?? null,
      refreshed: {},
    };
  }
  const board = input.boardSubElements ?? {};
  const nextCp = plan.nextPriorityId ? criterion.checkpoints.find((c) => c.id === plan.nextPriorityId) ?? null : null;

  let nextQuestion: NextQuestion | null = null;
  let nextTargetSubId: string | null = null;
  const choice = plan.nextChoice;
  if (nextCp && choice) {
    nextTargetSubId = choice.subElement.id;
    const signals: TargetSignal[] = [{ label: choice.subElement.id, from: "answer", kind: "sub_element" }];
    const relayed = input.targetLabels?.[nextCp.id];
    if (relayed) signals.push({ label: relayed, from: "scan", kind: "reason_code" });
    const q = selectQuestion(questions, nextCp.question_set, plan.askedIds, signals);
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

  // 残留 B: recompute the question for EVERY still-open checkpoint, not only
  // the next priority. The row's question used to be whatever the SCAN had
  // computed; if the student answered here and the priority then moved
  // elsewhere, this row kept its stale question and re-serving it on "work on
  // a different checkpoint" showed a question the session had already asked —
  // contradicting the very `asked` set selection maintains. Pure computation,
  // no model call: the display should never hold stock the selector has
  // already moved past.
  const refreshed: AnswerTurnFinish["refreshed"] = {};
  for (const c of criterion.checkpoints) {
    if (plan.statuses[c.id] === "satisfied" || plan.statuses[c.id] === "skipped") continue;
    const knownFor = c.id === pointId ? plan.mergedHere : mergeStates(board[c.id] ?? {}, {});
    const pick = selectTarget(c, knownFor, plan.attempts);
    const sig: TargetSignal[] = [];
    if (pick) sig.push({ label: pick.subElement.id, from: "answer", kind: "sub_element" });
    else if (criterion.orchestration?.alternate_dots_when_all_lit === true) {
      // every dot lit and the checkpoint not confirmed: aim at the half asked about least
      const link = linkTarget(c, knownFor, plan.attempts, askedPerTarget(questions, c.question_set, plan.askedIds));
      if (link) sig.push({ label: link, from: "answer", kind: "sub_element" });
    }
    const relayedFor = input.targetLabels?.[c.id];
    if (relayedFor) sig.push({ label: relayedFor, from: "scan", kind: "reason_code" });
    const rq = selectQuestion(questions, c.question_set, plan.askedIds, sig);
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

  if (!plan.hintQuestion) return { nextQuestion, nextTargetSubId, refreshed };
  if (!hint) return { nextQuestion, nextTargetSubId, refreshed, sameQuestionNext: false };

  // A hint was shown: "answer again" must be true, so the next card is the
  // same question, aimed at its own target. The rule "no repeat while an
  // unasked question is left" (lib/questions.ts) gives way for this one card
  // only; the re-answer is counted like any answer, and gets no second hint
  // (answered_this_generation).
  const q = plan.hintQuestion;
  const same = { id: q.id, en: q.en, zh: q.zh, inAnswerEn: q.in_answer_en, inAnswerZh: q.in_answer_zh };
  return {
    nextQuestion: { ...same, pointId },
    nextTargetSubId: q.primary_target,
    refreshed: { ...refreshed, [pointId]: same },
    sameQuestionNext: true,
  };
}
