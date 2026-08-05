# Changelog

All notable changes to the EduBridge demo. Dates are 2026, timezone Asia/Singapore.

## Unreleased (P5–P7, toward ★可演示#2)

- ★1 architect review rulings applied: **GapPicker retained** (an earlier removal instruction was overturned) with an explanatory line ("The recommended gap is a priority, not an order…"); re-scan now shows a visible delta strip (newly complete · remaining · no-longer-confirmed) on top of the existing monotonicity rules.
- Long-term product vision recorded in `docs/VISION.md` (infinite canvas, annotation-shaped guide; span+copy+question is already annotation data — checklist is renderer #1). Demo scope unchanged.

## v0.1.0 — 2026-08-05 (P2–P4: ★可演示#1 — full loop on mock pipeline, deployed)

- zod single source of truth (`lib/types.ts`); A1 content pack transcribed from design docs with addendum v1.1/v1.2 applied (teacher evidence tier, 25-word threshold, G9 task layer, cold-start persona variants, quantified-unsourced evidence copy).
- Quick Check screens per PRD V1.5 spec (single primary button, per-row detected/not-detected rationale, integrity notice at entry); V1.6 overrides where they conflict — progress renders as words ("2 of 5 checkpoints complete"), never an X/5 fraction.
- Full loop clickable on the deployed URL with canned verdicts: paste → staged scan → checklist with verbatim quotes → Fix Next (one question) → confirmation copy → next priority. Copy selection, priority (dependency gates + anti-nag), and question rotation are the real production code; only the verdict source is mock until P6.
- Reducer enforces stale-seq drop + monotonic statuses; session restores from versioned sessionStorage.
- API contract extension over TECH_SPEC §3 sketch: answer responses carry server-computed `next` (priority + question) and `updatedRow`, requests carry `questionHistory` — the client is criterion-blind and cannot select questions itself.
- Omitted for now: Before/After comparison strip (V1.5 nice-to-have, not in demo scope).

## v0.0.1 — 2026-08-05 (P1: scaffold + deploy)

- Scaffold Next.js (App Router, TypeScript, Tailwind) merged into existing repo root alongside CLAUDE.md/docs.
- Privacy-first `.gitignore` written before the first commit: `docs/interviews/`, `docs/student_work_notes/`, `docs/source_extracts/`, `materials/` are excluded from the repository (research consent covers local analysis only).
- `/api/analyze` and `/api/answer` stubs with `maxDuration = 30`, to verify the Vercel plan accepts the setting before any AI code exists.
- Deployed to Vercel from a private GitHub repository; env vars documented in `.env.example`.
