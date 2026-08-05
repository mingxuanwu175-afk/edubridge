# Changelog

All notable changes to the EduBridge demo. Dates are 2026, timezone Asia/Singapore.

## v0.0.1 — 2026-08-05 (P1: scaffold + deploy)

- Scaffold Next.js (App Router, TypeScript, Tailwind) merged into existing repo root alongside CLAUDE.md/docs.
- Privacy-first `.gitignore` written before the first commit: `docs/interviews/`, `docs/student_work_notes/`, `docs/source_extracts/`, `materials/` are excluded from the repository (research consent covers local analysis only).
- `/api/analyze` and `/api/answer` stubs with `maxDuration = 30`, to verify the Vercel plan accepts the setting before any AI code exists.
- Deployed to Vercel from a private GitHub repository; env vars documented in `.env.example`.
