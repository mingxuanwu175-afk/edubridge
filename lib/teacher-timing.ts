/**
 * The teacher answer request's time budget (T1 addendum 3). These numbers only
 * make sense together — change one, check the others (the relation is pinned in
 * test/teacher-deadline.test.ts):
 *
 *   browser waits  TEACHER_ANSWER_CLIENT_TIMEOUT_MS, then gives up and says
 *                  "could not be checked" (hooks/useQuickCheck.ts);
 *   server replies within TEACHER_ANSWER_DEADLINE_MS of the request starting —
 *                  the judge first (its own timeout, untouched), then the hint
 *                  only inside what is left;
 *   in between     TEACHER_ANSWER_MARGIN_MS for the network and serialisation.
 *
 *   DEADLINE + MARGIN ≤ CLIENT_TIMEOUT
 *
 * Why it exists: before T1 the answer request made one call (15 s at most), far
 * inside the browser's 20 s. The hint added a second call after the verdict
 * (8 s at most): 23 s in the worst case. A slow judgment that came back not met
 * then reached the student as "could not be checked" — a false sentence about
 * a real verdict. The deadline keeps the hint from ever costing the verdict.
 */

export const TEACHER_ANSWER_CLIENT_TIMEOUT_MS = 20_000;
export const TEACHER_ANSWER_MARGIN_MS = 3_000;
export const TEACHER_ANSWER_DEADLINE_MS = 17_000;

/** Below this much time left before the deadline, the hint call is not made at all. */
export const HINT_MIN_BUDGET_MS = 2_000;

/**
 * How long the hint call may run: its own timeout, or what is left before the
 * deadline if that is shorter — and null (make no call) when less than
 * HINT_MIN_BUDGET_MS is left.
 */
export function hintBudgetMs(deadline: number, now: number, hintTimeoutMs: number): number | null {
  const left = deadline - now;
  if (left < HINT_MIN_BUDGET_MS) return null;
  return Math.min(hintTimeoutMs, left);
}
