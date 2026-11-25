# Anonymous usage statistics: walkthrough (2026-11-26)

Order: the usage statistics order, v1 plus supplementary ruling 1 (the key travels in a header). Run on the dev server with the real model key and a throwaway local stand-in for the Redis REST API; drafts are fixtures or text written for this check.

- Home, then A1: scan, one answer, Summary; then the whole-portfolio page with two pasted parts. Recorded, in order: `visit` (home, n 0), `visit` (A1, n 1), `scan_done` (A1, n 0), `answer_sent` (A1), `summary_open` (A1), `visit` (portfolio, n 2), `portfolio_run` (n 2), `scan_done` (D2), `scan_done` (B1).
- A board left open for a minute with scrolling: one `active`.
- Every stored record had exactly `anon`, `session`, `event`, `board`, `n`, `ts`. No draft or answer text anywhere. Each day's list was given a 180-day expiry (15552000 seconds).
- `GET /api/stats`: 404 with no key and with the key in the address; with the header it returned the counts of this walkthrough (1 browser, acted after first scan 1 of 1, A1 1 scan and 1 answer, B1 and D2 1 scan each).
- No store configured: `/api/event` answers 204, `/api/stats` 404, the pages work, and the only localStorage key is `edubridge.anon.v1`.
- Live (2026-11-26, edubridge-weld.vercel.app): home, B1 scan and summary with the fixture B1-F1_full_table sent their events (204). `/api/stats` answered 404 with no key, a wrong key and a key in the address; with the key in the header it returned 7 browsers, 1 of 1 acted after the first scan, B1 1 scan. An event carrying a `draft` field was dropped (204, not stored).
- The restricted token was checked when it was made: reading its own prefix worked; reading another prefix and running GET were refused.
- Found on the way: the first `STATS_KEY` was written empty, because the Vercel CLI's upgrade prompt read the value from stdin as its answer. The key was rewritten with the prompt switched off (`NO_UPDATE_NOTIFIER`), and the route now trims a byte-order mark or whitespace around the stored value.

Encoding choices: a visit's page kind is carried in `n` (0 home, 1 board, 2 portfolio), a scan's `n` is 1 when degraded. "Opened another board" means a `visit` to a different board later in the same session, so a portfolio run's many scans do not count as one.
