# Deploy (half page)

**Live:** https://edubridge-weld.vercel.app · auto-deploys from `main` (private GitHub repo `mingxuanwu175-afk/edubridge` → Vercel project `steve-wu-research/edubridge`).

## Environment variables (Vercel → Settings → Environment Variables)

| Name | Value | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | secret | Missing/invalid ⇒ every scan degrades to rules-only with a visible banner; nothing crashes. |
| `ANALYSIS_MODEL` | `claude-sonnet-5` | Optional; this is also the code default. |
| `MOCK_MODE` | `0` | Only the exact value `1` forces canned results. `?mock=1` on the URL is the per-request parachute. |

All env reads go through `lib/env.ts`, which strips BOM/whitespace — a paste
artifact once shipped `ANALYSIS_MODEL` as `﻿claude-sonnet-5` and 404'd the
model (the degraded banner carried the incident; judgment was never faked).

## Invariants to keep

- Both API routes export `maxDuration = 30` (verified accepted on the current plan).
- Deploys happen on push; `vercel deploy --prod` from the repo root is the manual fallback.
- The privacy dirs (`docs/interviews/`, `docs/student_work_notes/`, `docs/source_extracts/`, `materials/`) are gitignored — never force-add them; they must not reach the repo or Vercel.

## Local

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # offline suite (content, rules, logic, red lines, submit)
$env:RUN_REGRESSION="1"; npx vitest run test/regression.test.ts   # paid scan battle: 17 fixtures ×3 (answer path: RUN_ANSWER_BATTLE=1 … test/answer-regression.test.ts, 9 ×3)
```

`.env.local` needs `ANTHROPIC_API_KEY` for the real pipeline; without it the app runs degraded by design.

## Rollback (added with A2's first go-live)

1. Preferred: `git revert <sha>` as a NEW commit (never reset, never force-push), then an ordinary fast-forward push to `main`; Vercel redeploys from `main`. A revert goes through the same release rule as any push, and the live checks of the order that shipped `<sha>` are walked again afterwards.
2. Promoting an earlier deployment in the Vercel dashboard is an account-level action: the product owner does it himself; the builder only writes down the steps.
3. After any rollback, the battle ledger gets a section: what was reverted, why, and the live check results.
