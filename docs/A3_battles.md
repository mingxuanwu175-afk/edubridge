# A3 · battles ledger

## Release (the product owner, in the builder's chat, 2026-11-12)

All six consents of the A3/A4 order v1: start; both boards' student-visible words land first and are reviewed after go-live; both boards' judgment content; four zod changes plus `fflate@0.8.2`; go live when every gate holds (A3 once, A4 once); on a broken gate the architect rules by the three-way method.

## Landing

- `5ffdd67` the .pptx reader and picker, the board's own "still missing" frames and one-product note, behind `input_pptx`.
- `81e1547` the A3 content pack, byte for byte the staging build; the question master's status line names the product owner by role.
- `09d8a80` the runway: scan 49, boundary 11, answer 94, their gates, runners and offline gate tests.
- A1 and A2 recordings, replays and prompt pins unchanged; full suite, `tsc`, lint (no errors) and build clean.

**F7 and F8 (architect's ruling, 2026-11-12).** The exam set's own note (review.md, "我自己定的" 7) asked for the two .pptx-shaped exams to be checked against what the reader really produces once it existed. Checked: the reader joins a cell's paragraphs with a space, so a cell never breaks a line, and an empty placeholder's "Click to add …" lives in the layout, not the slide. The architect re-generated both: F7's two in-cell breaks are spaces, F8's three placeholder lines are gone, expectations and gates unchanged (`a3-student-samples.ts` sha256 2f1dc5bf10e1e116…). That note in review.md is written by the generator and is out of date: 2026-11-12 已按读取器真实形状改.

**Boundary judge.** The A3 boundary gate table carries values only; A2's judge names A2's five checkpoints, so `a3BoundaryGateFailures` lives in `test/helpers/a3-scan-gates.ts` (the architect agreed).

## Predictions (written before firing; also `test/results/a3/prediction-*.json`)

The plan the architect agreed: A3 scan ×3 and A3 boundary ×3; when both hold every gate, A3 answer ×3. Production model and effort, metered.

- **Scan ×3** (49 exams): zero degraded; 144 scan calls (F9e is below the word threshold); every gate on every run, the line 177 of 196; score about 182–190 a run, transcribed only.
- **Boundary ×3** (11 inputs): zero degraded; 24 model calls; every gate.
- **Answer ×3** (94 exams, 91 gated): zero degraded; 282 judgment calls; no false green, every tripwire, every floor.
- **Named risks.** No control column: this is the board's first battle. F16 (exact, one product: rows 1–3 must stay uncertain); F10.inspiration and F32.analysis (the discriminators most easily read as satisfied); the longest calls (F27 at 19,138 characters, the two cap inputs at about 20,000) under the 40 s attempt timeout. On the answer path, the two-product rule (FA12, FA29, FA48 tripwires; FA11, FA13, FA30, FA49 must stay missing).
- **Stop rule.** Three runs, fixed; nothing re-rolled or changed. A broken gate stops the batch and goes to the architect (consent ⑥); no push. An API failure or the computer sleeping before a gate verdict: record the cause, re-fire the whole battle.

**Commands.** Records and meters go to `test/results/a3/`.
- `BENCH_COLUMN=a3-scan BENCH_METER_OUT=test/results/a3/a3-scan.meter.jsonl RUN_A3_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-regression.test.ts`
- `BENCH_COLUMN=a3-boundary BENCH_METER_OUT=test/results/a3/a3-boundary.meter.jsonl RUN_A3_BOUNDARY=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-boundary-regression.test.ts`
- `BENCH_COLUMN=a3-answer BENCH_METER_OUT=test/results/a3/a3-answer.meter.jsonl RUN_A3_ANSWER_BATTLE=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-answer-regression.test.ts`
