# EduBridge — A1 Quick Check (demo)

Explainable checkpoint diagnosis for IB MYP Design coursework (Criterion A1 · Identify a Need).

A student pastes their own draft. The system shows which of the five A1 checkpoints are
satisfied or missing — every "satisfied" is backed by a verbatim quote from the student's
own text — then asks **one** guiding question at a time. It never writes content for the
student, and it never predicts scores or grades.

**Status:** under construction. Demo target: 2026-08-06 20:00.

## Stack

Next.js (App Router, TypeScript, Tailwind) on Vercel. No database — session state lives in
`sessionStorage`. Judgment pipeline: deterministic absence rules → LLM adjudication with
mandatory verbatim evidence spans → deterministic verification → preset human-written copy.

## Run locally

```bash
npm install
npm run dev
```

Environment variables are documented in `.env.example` (copy to `.env.local`). Without an
API key the app runs in rules-only degraded mode; `MOCK_MODE=1` or `?mock=1` serves canned
results.

_Full README (screenshots, walkthrough, directory guide) lands at ship time — see CHANGELOG.md._
