/**
 * How long the browser waits for each request, beside how long the server may
 * run it (2026-09-29, the same shape as T1 addendum 3's lib/teacher-timing.ts).
 * These numbers only make sense together; the relations are pinned in
 * test/request-timing.test.ts, read from the constants and from the route files,
 * never copied.
 *
 * The scan and the official answer: the route may run until the platform stops
 * it at `maxDuration` (app/api/analyze/route.ts, app/api/answer/route.ts — a
 * literal there, because the platform reads it at build time). The model call
 * alone can run longer than that (lib/ai/client.ts: 25 s, one SDK retry, one
 * repair attempt), so the platform's cap IS the server's longest run. The
 * browser used to give up at 20 s: a scan the server finished at 22 s reached
 * the student as "the scan did not come back". Now it waits the cap plus a
 * margin, so whatever the server does — a result, a degraded result, or the
 * platform's own timeout — reaches the browser before it gives up.
 *
 *   SCAN_CLIENT_TIMEOUT_MS, ANSWER_CLIENT_TIMEOUT_MS = ROUTE_MAX_DURATION_S + CLIENT_MARGIN_MS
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
export const ROUTE_MAX_DURATION_S = 30;

/** Network and serialisation between the server's last moment and the browser's. */
export const CLIENT_MARGIN_MS = 3_000;

export const SCAN_CLIENT_TIMEOUT_MS = ROUTE_MAX_DURATION_S * 1_000 + CLIENT_MARGIN_MS;
export const ANSWER_CLIENT_TIMEOUT_MS = ROUTE_MAX_DURATION_S * 1_000 + CLIENT_MARGIN_MS;
export const TEACHER_CHECK_CLIENT_TIMEOUT_MS = 20_000;
