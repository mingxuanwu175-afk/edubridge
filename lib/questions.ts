import type { Question, QuestionBank } from "./types";

/**
 * Deterministic question selection: the n-th time a checkpoint becomes the
 * priority target, serve its n-th question; never repeat a question within a
 * session. No dynamic generation — V1 questions come from the bank only.
 *
 * J5 targeting: when the last failure carried a label X (reason_code / cause)
 * and an unasked question tagged for X exists at depth ≥ the current rung,
 * take the shallowest such question; otherwise fall back to the pure ladder.
 * Depth never goes DOWN for a target — the broad→narrow escalation survives.
 */
export function selectQuestion(
  bank: QuestionBank,
  questionSet: string,
  timesTargeted: number,
  askedIds: ReadonlySet<string> | string[],
  targetLabel?: string | null
): Question | null {
  const set = bank.sets[questionSet];
  if (!set || set.length === 0) return null;

  const asked = askedIds instanceof Set ? askedIds : new Set(askedIds);

  const startIndex = Math.min(Math.max(timesTargeted, 0), set.length - 1);

  if (targetLabel) {
    for (let i = startIndex; i < set.length; i++) {
      if (!asked.has(set[i].id) && set[i].targets?.includes(targetLabel)) {
        return set[i];
      }
    }
  }

  // Walk forward from the scheduled question past anything already asked.
  for (let i = startIndex; i < set.length; i++) {
    if (!asked.has(set[i].id)) return set[i];
  }
  // Everything from the scheduled point on is used up; take the earliest
  // unasked one instead of repeating.
  for (let i = 0; i < startIndex; i++) {
    if (!asked.has(set[i].id)) return set[i];
  }
  return null; // bank exhausted for this checkpoint in this session
}
