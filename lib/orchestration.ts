import type { Checkpoint, SubElement } from "./types";
import { isNotLanded, type SubElementStates } from "./subelements";

/**
 * S2-J2 three-round orchestration (architect work order 2026-08-08, replacing
 * the per-checkpoint attempt cap).
 *
 * After the S2-J rebuild the questioning system's SUBJECT moved from the
 * checkpoint to the sub-element: questions are tagged by sub-element, targeting
 * runs on sub-elements, the marks are sub-elements. The failure budget was the
 * one thing still attached to the checkpoint — a leftover, not a design.
 *
 * Two layers, each doing a different job:
 *
 *   BUDGET (subject = sub-element). Three failures per sub-element per
 *   generation. A satisfied answer consumes nothing. Exhausting one
 *   sub-element stops THAT sub-element for the generation, not the whole
 *   checkpoint.
 *
 *   FUSE (subject = checkpoint). Three consecutive failures in one checkpoint
 *   with no sub-element turning present stops the checkpoint for the
 *   generation. Any sub-element lighting up resets the streak — and only the
 *   streak; the per-sub-element counts already spent stay spent.
 *
 * The intent: fatigue comes from misfiring in a row, not from answering. A
 * student who is making progress gets a full go at every gap and earns more
 * road each time something lights up; a student getting nowhere is let go after
 * three, instead of being held down for six rounds.
 *
 * Everything is DERIVED from the attempt log rather than kept as counters.
 * Counters drift; a log cannot disagree with itself.
 */

/** Failures allowed per sub-element per generation. */
export const SUB_ELEMENT_FAILURE_BUDGET = 3;
/** Consecutive dead attempts on one checkpoint before its fuse blows. */
export const CHECKPOINT_FUSE = 3;

export interface GenerationAttempt {
  checkpointId: string;
  /** the sub-element this question was aimed at; null for a ladder-only question */
  targetSubId: string | null;
  /** the answer carried the checkpoint */
  satisfied: boolean;
  /** any sub-element of this checkpoint turned present on this attempt */
  litUp: boolean;
}

const forCheckpoint = (attempts: readonly GenerationAttempt[], checkpointId: string) =>
  attempts.filter((a) => a.checkpointId === checkpointId);

/** Failures charged to one sub-element this generation. */
export function failuresFor(
  attempts: readonly GenerationAttempt[],
  subId: string
): number {
  return attempts.filter((a) => a.targetSubId === subId && !a.satisfied).length;
}

/** How many times a sub-element has been ASKED this generation. */
export function asksFor(
  attempts: readonly GenerationAttempt[],
  subId: string
): number {
  return attempts.filter((a) => a.targetSubId === subId).length;
}

/**
 * Trailing run of attempts on this checkpoint that neither carried it nor lit
 * anything up. A satisfied attempt or a lit-up one ends the run.
 */
export function deadStreak(
  attempts: readonly GenerationAttempt[],
  checkpointId: string
): number {
  const own = forCheckpoint(attempts, checkpointId);
  let streak = 0;
  for (let i = own.length - 1; i >= 0; i--) {
    const a = own[i];
    if (a.satisfied || a.litUp) break;
    streak++;
  }
  return streak;
}

export function fuseBlown(
  attempts: readonly GenerationAttempt[],
  checkpointId: string
): boolean {
  return deadStreak(attempts, checkpointId) >= CHECKPOINT_FUSE;
}

export type SelectionPhase = "coverage" | "retry";

export interface TargetChoice {
  subElement: SubElement;
  phase: SelectionPhase;
  /**
   * Ladder depth to start from. Coverage stays shallow — a gap being asked
   * about for the first time deserves the broad question, even if the
   * checkpoint has been visited before. Retry goes one rung deeper per failure
   * already charged to that sub-element.
   */
  rung: number;
}

/**
 * The sub-element the next question should aim at, or null when this
 * checkpoint is finished for the generation.
 *
 * COVERAGE BEFORE RETRY: every not-landed sub-element gets one question before
 * any of them gets a second. Sharpening one gap three times while never asking
 * about the other is how a student ends up re-answering something they already
 * gave while the real hole is never mentioned.
 */
export function selectTarget(
  checkpoint: Pick<Checkpoint, "id" | "sub_elements">,
  states: SubElementStates,
  attempts: readonly GenerationAttempt[]
): TargetChoice | null {
  if (fuseBlown(attempts, checkpoint.id)) return null;

  const open = (checkpoint.sub_elements ?? [])
    .map((se, index) => ({ se, index, state: states[se.id] }))
    .filter((c) => isNotLanded(c.state));

  // weight desc, then absent before unclear, then declaration order
  const ordered = open.slice().sort((a, b) => {
    if (b.se.weight !== a.se.weight) return b.se.weight - a.se.weight;
    const rank = (s: string | undefined) => (s === "absent" ? 0 : 1);
    if (rank(a.state) !== rank(b.state)) return rank(a.state) - rank(b.state);
    return a.index - b.index;
  });

  const uncovered = ordered.find((c) => asksFor(attempts, c.se.id) === 0);
  if (uncovered) {
    return { subElement: uncovered.se, phase: "coverage", rung: 0 };
  }

  const retry = ordered.find(
    (c) => failuresFor(attempts, c.se.id) < SUB_ELEMENT_FAILURE_BUDGET
  );
  if (retry) {
    return {
      subElement: retry.se,
      phase: "retry",
      rung: asksFor(attempts, retry.se.id),
    };
  }

  return null; // every open sub-element has spent its budget
}

/**
 * The dot the next question is aimed at when selectTarget has none to give because EVERY dot
 * of the checkpoint is already lit and the checkpoint is still not confirmed (persona fix
 * round 2026-12-04c, item 1; the architect's ruling). With no target the next question was
 * simply the next one in the bank's order: on A3's analysis that is three questions about
 * parts in a row, the checkpoint closed for the sitting after the third, and the questions
 * about the conclusion were never reached. The dot returned is the one whose questions have
 * been asked least so far (`askedPerDot`: how many questions already asked have that dot as
 * their primary target), declaration order on a tie; so the questions alternate between the
 * halves. It only chooses which question is asked: it is in no request and decides no verdict.
 * Null while any dot is not lit (selectTarget's business), on a one-dot checkpoint, and once
 * the fuse has blown.
 */
export function linkTarget(
  checkpoint: Pick<Checkpoint, "id" | "sub_elements">,
  states: SubElementStates,
  attempts: readonly GenerationAttempt[],
  askedPerDot: Readonly<Record<string, number>>
): string | null {
  const subs = checkpoint.sub_elements ?? [];
  if (subs.length < 2 || fuseBlown(attempts, checkpoint.id)) return null;
  if (subs.some((se) => isNotLanded(states[se.id]))) return null;
  let best: string | null = null;
  let fewest = Infinity;
  for (const se of subs) {
    const n = askedPerDot[se.id] ?? 0;
    if (n < fewest) {
      fewest = n;
      best = se.id;
    }
  }
  return best;
}

/**
 * Why questioning stopped for a checkpoint, or null while it continues.
 *
 * The two reasons are kept apart HERE because the report and the tests need
 * them; the student is told one sentence that is true of both. Invariant 8
 * asks copy to be true, not to expose the state machine.
 */
export type StopReason = "fuse" | "budget";

export function stopReason(
  checkpoint: Pick<Checkpoint, "id" | "sub_elements">,
  states: SubElementStates,
  attempts: readonly GenerationAttempt[]
): StopReason | null {
  if (fuseBlown(attempts, checkpoint.id)) return "fuse";
  if (selectTarget(checkpoint, states, attempts) === null) {
    const anyOpen = (checkpoint.sub_elements ?? []).some((se) =>
      isNotLanded(states[se.id])
    );
    return anyOpen ? "budget" : null;
  }
  return null;
}
