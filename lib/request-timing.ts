/**
 * How long the browser waits for each request, beside how long the server may
 * run it (2026-09-29, the same shape as T1 addendum 3's lib/teacher-timing.ts).
 * These numbers only make sense together; the relations are pinned in
 * test/request-timing.test.ts, read from the constants and from the route files,
 * never copied.
 *
 * The scan and the official answer: the route may run until the platform stops
 * it at `maxDuration` (app/api/analyze/route.ts, app/api/answer/route.ts — a
 * literal there, because the platform reads it at build time). Since fix round
 * 3 the server answers by its own deadline (below), inside that cap; the cap
 * stays the bound the browser waits against, because it is the one the
 * platform enforces whatever the code does. The browser used to give up at
 * 20 s: a scan the server finished at 22 s reached the student as "the scan
 * did not come back". Now it waits the cap plus a margin, so whatever the
 * server does — a result, a degraded result, or the platform's own timeout —
 * reaches the browser before it gives up.
 *
 *   SCAN_CLIENT_TIMEOUT_MS, ANSWER_CLIENT_TIMEOUT_MS = ROUTE_MAX_DURATION_S × 1000 + CLIENT_MARGIN_MS
 *
 * The teacher check of the draft: one call with its own timeout and no retry
 * (lib/ai/teacher.ts TIMEOUT_MS), so the server replies inside that; the browser
 * waits that plus the margin at least.
 *
 *   teacher TIMEOUT_MS + CLIENT_MARGIN_MS ≤ TEACHER_CHECK_CLIENT_TIMEOUT_MS
 *
 * The teacher answer has its own deadline and budget: lib/teacher-timing.ts.
 */

/** The platform's cap on the scan and answer routes, in seconds (the routes' `maxDuration`). */
export const ROUTE_MAX_DURATION_S = 60;

/** Network and serialisation between the server's last moment and the browser's. */
export const CLIENT_MARGIN_MS = 3_000;

export const SCAN_CLIENT_TIMEOUT_MS = ROUTE_MAX_DURATION_S * 1_000 + CLIENT_MARGIN_MS;
export const ANSWER_CLIENT_TIMEOUT_MS = ROUTE_MAX_DURATION_S * 1_000 + CLIENT_MARGIN_MS;
export const TEACHER_CHECK_CLIENT_TIMEOUT_MS = 20_000;

/**
 * The whole-portfolio page's sort call: one call, no retry, 15 s (lib/ai/portfolio-sort.ts
 * PORTFOLIO_SORT_TIMEOUT_MS, the same shape as the teacher check); the browser waits that
 * plus the margin at least. At most four part scans run at once, in order, so a portfolio
 * that grows to a dozen parts does not open a dozen requests against one rate limit.
 *
 *   PORTFOLIO_SORT_TIMEOUT_MS + CLIENT_MARGIN_MS <= PORTFOLIO_SORT_CLIENT_TIMEOUT_MS
 */
export const PORTFOLIO_SORT_CLIENT_TIMEOUT_MS = 20_000;
export const PORTFOLIO_CONCURRENCY = 4;

/**
 * The server's own deadline for the scan and the official answer (fix round 3,
 * item 2, the architect's ruling; the same shape as T1 addendum 3). Before it,
 * one model attempt could take a full 25 s and the SDK and the repair call could each
 * add another, so a slow model ran the request into the platform's cap and the
 * platform ended it: the pipeline never reached its rules-only degraded result
 * (invariant 5) and the student read "the scan did not come back".
 *
 *   deadline = request start + SERVER_DEADLINE_MS
 *   every model attempt — the first, the transport retry, the repair call —
 *     gets min(MODEL_ATTEMPT_TIMEOUT_MS, deadline − now), and is not sent at all
 *     with less than its path's shortest attempt left: the call gives up and
 *     the existing degraded branch answers.
 *
 *   SERVER_DEADLINE_MS + SERVER_MARGIN_MS ≤ ROUTE_MAX_DURATION_S × 1000
 *
 * The margin covers what follows the model: rules, merge, both view models and
 * serialisation (measured 2026-09-29 on the 48 real verdicts of that day's
 * control battle: median 0.5 ms, max 11.5 ms), plus the platform's own time
 * before the handler starts and the reply on the wire — the unmeasured part,
 * hence three seconds against a measured hundredth of one.
 *
 * Widened 2026-11-12 (R48, the product owner's consent): the cap 30 → 60 s, a
 * full attempt 25 → 40 s, everything else from the same relations. 25 s was
 * worked back from the 30 s cap, not from how long the model takes: a whole
 * Chinese Criterion A (9,618 characters) measured 15.8–25.1 s and timed out
 * once in a battle, and A2 accepts 20,000. A stuck first attempt now leaves a
 * real second one (about 16.5 s) instead of none.
 *
 * The shortest attempts are the fastest real ones measured the same day on
 * the live model (claude-sonnet-5, effort low): a scan 5.6 s (58 calls), an
 * answer 1.7 s (32 calls), each rounded down. Less time than that left, and an
 * attempt could only be cut short — so it is not sent.
 */
export const MODEL_ATTEMPT_TIMEOUT_MS = 40_000;
export const SERVER_MARGIN_MS = 3_000;
export const SERVER_DEADLINE_MS = ROUTE_MAX_DURATION_S * 1_000 - SERVER_MARGIN_MS;
export const MIN_SCAN_ATTEMPT_MS = 5_000;
export const MIN_ANSWER_ATTEMPT_MS = 1_500;

/**
 * The hint after a missed official answer (A2 code order, item 11): a second,
 * single call made after the verdict, inside the same deadline as the judgment
 * (the numbers are the teacher hint's, lib/teacher-timing.ts). A hint may never
 * cost the verdict, so with less than ANSWER_HINT_MIN_LEFT_MS left before the
 * deadline it is not made at all and the verdict is returned as it stands.
 *
 *   ANSWER_HINT_MIN_LEFT_MS ≥ MIN_ANSWER_ATTEMPT_MS
 */
export const ANSWER_HINT_TIMEOUT_MS = 8_000;
export const ANSWER_HINT_MIN_LEFT_MS = 2_000;

/**
 * How long the hint call may run, given `leftMs` before the route's deadline:
 * its own ceiling, or what is left if that is shorter — and null (make no
 * call) when less than ANSWER_HINT_MIN_LEFT_MS is left. The one place this is
 * decided: lib/answer-continuation.ts asks it, the route uses the answer.
 */
export function answerHintBudgetMs(leftMs: number): number | null {
  if (!(leftMs >= ANSWER_HINT_MIN_LEFT_MS)) return null;
  return Math.min(ANSWER_HINT_TIMEOUT_MS, leftMs);
}

/**
 * F14 the expression layer (the architect's order, 2026-11-26; design §4.5): one model
 * call, no retry, made only when the student presses the button on the summary page.
 * It is not a judgment and never shares a budget with one.
 *
 *   EXPRESSION_TIMEOUT_MS + CLIENT_MARGIN_MS ≤ EXPRESSION_CLIENT_TIMEOUT_MS
 *   EXPRESSION_TIMEOUT_MS + SERVER_MARGIN_MS ≤ the route's maxDuration (30 s)
 *
 * The three counts below are also written in the words the student reads (8,000
 * characters, 60 words, 6 places); test/expression-copy.test.ts holds them equal.
 */
export const EXPRESSION_TIMEOUT_MS = 20_000;
export const EXPRESSION_CLIENT_TIMEOUT_MS = 25_000;
export const EXPRESSION_ROUTE_MAX_DURATION_S = 30;
export const EXPRESSION_CHAR_LIMIT = 8_000;
export const EXPRESSION_MIN_WORDS = 60;
export const EXPRESSION_MAX_FLAGS = 6;
