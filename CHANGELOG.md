# Changelog

All notable changes to the EduBridge demo. Dates are 2026, timezone Asia/Singapore.

## Unreleased (post-★2 product-owner rulings)

- **Question progression fix** (user-tested, bug-level): a checkpoint's question index now equals its answer-attempt count (failed attempts included, capped at the set's end) — a wrong answer surfaces the next, sharper question for the same point on its next targeting; pure re-renders never advance. This is what the bank's broad→narrow ordering was for.
- **Answer collection in the submit read**: "Your answers from this session" groups the student's words by checkpoint with a copy-as-text button. **P12 refinement (product owner, from live testing)**: the collection keeps only the server-verified span that carried each checkpoint — the green part — not the full answer; attempts that confirmed nothing are not collected, and duplicates collapse. Still verbatim, still never rewritten or merged. Carryover re-scans also stop dropping a confirmed row's quote. **Backlog**: draft integration (restructuring the student's own answers into a draft) belongs to Guided Build (PRD V1.5 §4.5) and stays out of demo scope.
- **Question-bank tone pass (v1.1.0, approved 40/40 by architect review)**: all 40 questions EN+ZH rewritten to everyday mentor speech, extending the P8 UI sweep to the bank itself. Hard constraints verified unchanged: every question open-stemmed, zero content hints (camera/photo ruled evidence-typology, not content), broad→narrow escalation intact, red-line linter green. One optional ZH softening (justification q1) left to user preference.

## v0.2.0 — 2026-08-05 (P5–P7: ★可演示#2 — real judgment pipeline live)

- ★1 architect review rulings applied: **GapPicker retained** (an earlier removal instruction was overturned) with an explanatory line ("The recommended gap is a priority, not an order…"); re-scan now shows a visible delta strip (newly complete · remaining · no-longer-confirmed) on top of the existing monotonicity rules.
- Long-term product vision recorded in `docs/VISION.md` (infinite canvas, annotation-shaped guide; span+copy+question is already annotation data — checklist is renderer #1). Demo scope unchanged.
- **Rules layer (P5)**: one-sided absence gate + priors + anti-signal reason codes; red-line linter over every user-facing content string gates the build; CI on GitHub Actions. Three fixture-forced gate corrections (context absence weakened to no-situational-trace, SOURCE_MARKER witness verbs, plural-tolerant matching) and a priority-algorithm rederivation from the ten fixtures — all flagged for ★2 ratification.
- **AI layer (P6)**: claude-sonnet-5 via `messages.parse` + `zodOutputFormat`, effort low, cached system prompt; §7 prompt with the approved teacher-tier evidence rewrite plus four regression-driven pins. Merge enforces verbatim-substring evidence spans, distinct-span rules, and a justification⇐problem anchor gate. Regression (10 fixtures × 3 runs): 48/50 exact, FP-satisfied = 0, F2/F8 exact 5/5, F9/F10 hard gates, priority 10/10; residual sampling variance documented for ★2 (the protocol's temperature-0 premise no longer exists API-side).
- **Answer path (P7)**: real single-point binary adjudication sharing checkpoint definitions with the scan prompt; satisfied requires a server-verified verbatim span from the answer; five per-checkpoint revise strings (detected/not-detected shape); honest degraded copy when AI is unavailable.
- **Incident fixed**: production `ANALYSIS_MODEL` carried a U+FEFF BOM from a PowerShell pipe → model 404 → every prod scan degraded. All env reads now strip BOM/whitespace; `MOCK_MODE` keeps exact-"1" semantics (prod "0" can never force mock). CI red-since-P5 fixed per architect ruling (explicit layout props type; typecheck no longer depends on Next codegen). **Ratified at ★2 with a note**: throughout the incident the degradation design did exactly what it promises — rules-only verdicts, banner shown, zero invented ✅ — a live validation of the failure-mode design.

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
