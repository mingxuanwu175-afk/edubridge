# EduBridge — A1 Quick Check

Explainable checkpoint diagnosis for IB MYP Design coursework (Criterion A1 · Identify a Need).

A student pastes their own draft. The system shows which of the five A1 checkpoints are
satisfied or missing — every "satisfied" is backed by a verbatim quote from the student's
own text — then asks **one** guiding question at a time. It never writes content for the
student, and it never predicts scores or grades.

**Live:** https://edubridge-weld.vercel.app · no registration, nothing pasted is stored on a server.

## The loop

1. **Paste** a draft (the academic-integrity notice sits at the entry point, by design).
2. **Scan** — staged reveal of the five-checkpoint checklist. Each satisfied row carries a
   verbatim span from the student's text; each open row carries preset rationale copy
   describing what was and was not detected.
3. **Fix Next** — the highest-leverage open gap, one open-ended question at a time.
   Questions escalate broad → narrow per checkpoint; a miss surfaces the next, sharper one.
4. **Confirm** — an answer that shows the checkpoint flips the row green with the
   server-verified span from that answer, captioned "From your answer:".
5. **Submit read** — a structural read of what is shown and what a reader meets first.
   Preset copy only; structurally incapable of predicting outcomes.

## Judgment pipeline (why a ✅ can be trusted)

```
L1  deterministic rules      — may only prove ABSENCE (missing); never "satisfied"
L2  LLM adjudication         — may propose "satisfied", but only with a verbatim
                               evidence span from the student's text
L2b deterministic gates      — span substring check, distinct-span rules,
                               justification⇐problem anchor gate; any failure
                               downgrades to "uncertain"
L3  preset copy              — every user-facing sentence is human-written JSON,
                               selected by (checkpoint, verdict, reason), never generated
```

AI unavailable → honest degradation: rules-only verdicts, a visible banner, zero invented ✅.

## Red lines (enforced by tests, not intentions)

- **No content generation.** The output schema has no free-text field except the evidence
  quote, which must be a verbatim substring of the student's own text (verified server-side).
  A blocklist linter (`test/redlines.test.ts`) scans every string in every content JSON and
  gates the build.
- **No score or grade prediction**, in any phrasing, anywhere.
- **No content hints in questions.** Every question is open-stemmed and content-neutral.

## Directory guide

```
app/            App Router pages + /api/analyze + /api/answer (the only routes)
components/     One component per file; criterion-blind (server assembles all strings)
hooks/          useQuickCheck — reducer with stale-seq drop + monotonic statuses
lib/            Pipeline: rules/ (L1) · ai/ (L2) · merge (L2b) · copy/priority/questions (L3)
content/        criteria/ questions/ feedback/ ui.json — every user-facing string
test/           vitest: unit + red-line linter + fixture regression (gates in docs/)
docs/           PRD, tech spec, judgment design, rubrics, execution plan, changelogged specs
```

## Run locally

```bash
npm install
npm run dev
```

Environment variables are documented in `.env.example` (copy to `.env.local`). Without an
API key the app runs in rules-only degraded mode; `MOCK_MODE=1` or `?mock=1` serves canned
results. Tests: `npm test` (offline suites) — fixture regression against the live model is
run deliberately, per the gates in `docs/A1_addendum_G9_and_fixtures.md` §3.

## Privacy

Student drafts are never stored server-side; sessions live in the browser tab. Interview
transcripts and student work samples used in research stay out of the repository entirely
(`.gitignore` predates the first commit). Real samples are referred to by anonymous
designation throughout the tracked tree; the name↔sample map lives in `docs/interviews/`,
which is gitignored. Iteration history: see `CHANGELOG.md`.

> **Before opening this repository, transferring it, or adding collaborators**: two early
> commits still carry a real student name in their diffs. Run a full-history cleanse
> (`git filter-repo`) first, and get one-time force-push authorisation from the product owner
> — force-push is otherwise off the table here. Rationale for deferring it: see the privacy
> entry in `CHANGELOG.md`.
