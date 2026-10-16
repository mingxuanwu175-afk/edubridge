# A2 build · battle ledger

The battles of the A2 build: the A2 code order (`lib/answer-continuation.ts`, the per-board fuse switch, the "still missing" hint) and the A2 content order (the A2 board landed and registered). Five battles in a fixed order, three runs each, every one metered through `scripts/bench/anthropic.vitest.config.ts`:

1. A1 scan family (`test/regression.test.ts`) — the existing board's regression, first;
2. A1 answer family (`test/answer-regression.test.ts`);
3. A2 scan family (`test/a2-regression.test.ts`);
4. A2 answer family, the 「19细」 group reported in its own section (`test/a2-answer-regression.test.ts`);
5. A2 boundary family (`test/a2-boundary-regression.test.ts`).

Rules for every battle, fixed now:
- Each battle's prediction is committed before it fires; its result is appended after, and the prediction is never edited.
- From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written.
- Three runs, fixed. A broken gate on any run stops the battle and every later one: no re-roll, no change to an exam set, an expectation, a definition or a gate, no push. A broken gate is reported to the architect in the battle skill's format; attribution is not a ruling and is not mine to make.
- A run that could not finish (the judgment or a hint call failed, or no time was left for the hint call) is PARTIAL, not a judgment: the whole battle may start again under the same prediction, with a "restart" line here.
- After each battle, `node scripts/bench/a2-check.mjs` transcribes the battles finished so far into `test/results/a2/check.json` (the architect's ruling at release); this ledger transcribes it and never recomputes a gate.
- The product owner's own check question goes with every prediction: 「有没有一种可能是写了提示词就过了」. For A1 the expectations predate this build. For A2 every expectation was written from the definitions first, before any run (the head notes of `test/fixtures/a2-student-samples.ts` and `test/fixtures/a2-answer-samples.ts`).

Smoke before battle 1 (the architect's ruling; not part of any battle): one A2 answer fixture (`A2-FA04_q1-1_one_thing`) walked once through `test/a2-answer-regression.test.ts` with `A2_ANSWER_SMOKE`, record and meter outside the repository. Both calls (the judge and the hint) went on the wire as `claude-sonnet-5`, effort `low`, answered by `claude-sonnet-5`; the meter labelled the hint call `hint`; the record held every gate.

## Battle 1 · A1 scan family

### Prediction (written before firing)

**What changed for A1.** The A2 code order and the A2 landing touch shared code: the answer route's continuation moved into `lib/answer-continuation.ts`, `selectPriority` gained an optional fourth argument, the meter, the client's per-board storage and display. None of it reaches A1's scan judgment:
- A1's recording and replay are byte-identical after every commit of both orders (`af9cef2e…`, `87b6a4d6…`), and the A1 prompt pins in `test/prompt-dump.test.ts` did not move;
- the scan pipeline calls `selectPriority` with no fourth argument, which is today's choice by construction and pinned over all 1,024 status combinations (`test/answer-continuation.test.ts`).

**Predicted gate surface: no difference from the accepted A1 scan battle** (fix round 4, `regression-2026-09-29T10-26-56-608Z.json`: 84/85, 83/85, 82/85, every gate green). The indirect risk is the model itself: the request A1's judge receives is the same bytes as in September, and a different reply can only be sampling variance or drift.

**Gates, every run independently, as `test/regression.test.ts` computes them** (CLAUDE.md "Testing requirements", `docs/TESTING.md`):
- verdict points ≥ 77/85 (the runner's `scoreRun`);
- no false-positive satisfied on `FP_GATE` (`fpSatisfiedFailures`, `test/helpers/gates.ts`);
- F2 and F8 exact 5/5; per-fixture hard gates incl. F9 J/E never satisfied, F10 E satisfied (`hardGateFailures`);
- priority (A) reported equals `selectPriority(observed)`, (B) for in-expectation F1–F10 fixtures (`selectPriority`);
- ★2: no disallowed cross-run flip (the runner's `crossesHardGate` and tier rule).
- Plus the numeric gate written now: **the three runs' mean score ≥ 81.00** (baseline 83.00, the accepted battle's 84, 83, 82, minus 2). It is computed once, by `scripts/bench/a2-check.mjs`, and judged after this battle and before battle 2's prediction.

**Predictions.**
1. Zero degraded; the runner completes; 48 scan calls (17 fixtures × 3, minus the low-information path's three) — as the accepted battle made.
2. Every gate green on every run; the mean ≥ 81.00 (estimate 82–84).
3. Control column, recorded only: the union of `test/results/fixround4/prediction-sets.json`'s scan column and `regression-2026-09-29T10-26-56-608Z.json`. **Estimate: 0 to 3 of 255 cell-runs outside it**, from the variance base `docs/fixround4_battles.md` records for September's eight battles (3, 1, 1, 0, 0, 3, 3, 1 outside the union of the two before each).
4. **Attribution, declared now:** A1's recording is byte-identical before firing, so a cell outside the control column is sampling variance. A broken gate stops the battle all the same.

**Families** (the content order's section 4 table): this battle and the next cover the shared changes for A1; A2's three families cover the new board. A1's teacher families do not run: neither order touched the teacher layer's judgment code or prompts, and the teacher answer judgment's byte pins in `test/prompt-dump.test.ts` did not move.

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing):
`$env:BENCH_COLUMN="a2build-a1-scan"; $env:BENCH_METER_OUT="test/results/a2/a1-scan.meter.jsonl"; $env:RUN_REGRESSION="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts`

### Result (fired 2026-10-16 on `b1c53ef`, after the prediction commit), transcribed from `test/results/a2/check.json`

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. Record: `test/results/regression-2026-10-16T11-41-07-588Z.json`; meter `test/results/a2/a1-scan.meter.jsonl`.

| prediction | result |
|---|---|
| 1 · zero degraded, 48 calls | **held.** 48 scan calls, 0 failed, one attempt each, none answered by another model; on the wire every call was `claude-sonnet-5`, effort `low`. Slowest 22.0 s, median 8.6 s. |
| 2 · every gate green, mean ≥ 81.00 | **held.** Verdict points 81/85, 85/85, 82/85; FP 0; F2 and F8 5/5; hard gates 0; priority (A) clean 17/17 and (B) no failure, every run; ★2 disallowed flips 0. **Mean 82.67 ≥ 81.00: the mean gate holds** (computed once, by `a2-check.mjs`). |
| 3 · control column (recorded only) | **0 of 255 cell-runs outside it**, inside the 0–3 estimate. |
| 4 · attribution | nothing to attribute. |

Cells off their expectation (all inside the control column, all adjacent-tier, none across a gate): run 1 — `F3.context` uncertain, `F3.evidence` uncertain, `F7.evidence` uncertain, `F10.problem` uncertain; run 3 — `F3.context`, `F7.evidence`, `F10.problem` uncertain. Cross-run flips, all legal: `F3.context` U/S/U, `F3.evidence` U/M/M, `F7.context` U/M/U, `F7.evidence` U/S/U, `F10.problem` U/S/U.

**Disposition: every gate held; battle 2's prediction follows.**

## Battle 2 · A1 answer family

### Prediction (written before firing)

**What changed for A1's answer path.** The route's continuation moved into `lib/answer-continuation.ts` and the route can make a second call, the "still missing" hint; `selectAnswerRevise` takes an optional hint. None of it reaches A1's answer judgment:
- the hint call is made only for a question with parts, and no A1 question has any (`no_parts` is the first condition `planAnswerTurn` checks; pinned in `test/answer-hint.test.ts` and through the route in `test/answer-hint-route.test.ts`);
- A1's answer system prompt and schemas are pinned in `test/prompt-dump.test.ts` and did not move; the recording's answer requests and route replies are byte-identical;
- `test/answer-regression.test.ts` calls `callAnswerJudgment`, `applyAnswerGates` and `selectAnswerRevise` directly, as before, with no hint.

**Predicted gate surface: no difference from the accepted FA battle** (fix round 5, `fa-battle-2026-09-29T14-54-04-400Z.json`: 27/27 inside its column, every gate green). The indirect risk is the model alone.

**Gates, every run independently, as `test/answer-regression.test.ts` persists them** (CLAUDE.md "Testing requirements"): each gated fixture's status AND cause (`gatedMismatch`); FA-1 / FA-3 / FA-5 never satisfied (`falseGreens`); the FA-9 withdraw-and-rewrite tripwire (`withdrawTripwire`); FA-6's declared sub-element floor (`floorBreaks`) and its sentence from the partial-credit branch (`fa6NotPartial`); no sentence contradicting its cause (`lyingCopy`).

**Predictions.**
1. Zero failed calls; 27 judge calls (9 fixtures × 3); every gate green; FA-6 renders the partial-credit sentence in all three runs.
2. Control column, recorded only: the union of `test/results/fixround5/prediction-sets.json`'s FA column and `fa-battle-2026-09-29T14-54-04-400Z.json`. **Estimate: 27/27 inside it**; base rate: no September Sonnet 5 FA battle left the previous column.
3. **Attribution, declared now:** A1's recording and replay are byte-identical before firing, so an observation outside the control column is sampling variance. A broken gate stops the battle all the same.

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing):
`$env:BENCH_COLUMN="a2build-a1-answer"; $env:BENCH_METER_OUT="test/results/a2/a1-answer.meter.jsonl"; $env:RUN_ANSWER_BATTLE="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/answer-regression.test.ts`

### Result (fired 2026-10-16 on `b4677a9`, after the prediction commit), transcribed from `test/results/a2/check.json`

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. Record: `test/results/fa-battle-2026-10-16T11-42-06-507Z.json` (and the runner's own `test/results/fa-battle.md`, rewritten as it always is); meter `test/results/a2/a1-answer.meter.jsonl`.

| prediction | result |
|---|---|
| 1 · no failed call, 27 calls, every gate green | **held.** 27 judge calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 6.4 s, median 2.0 s. The six persisted gates are all empty: `gatedMismatch`, `falseGreens`, `withdrawTripwire`, `floorBreaks`, `fa6NotPartial`, `lyingCopy`. FA-6 rendered the partial-credit sentence in all three runs. |
| 2 · control column (recorded only) | **held.** 27/27 observations inside it. |
| 3 · attribution | nothing to attribute. |

**Disposition: every gate held. The A1 regression (battles 1 and 2) is green; battle 3's prediction follows.**

## Battle 3 · A2 scan family

### Prediction (written before firing)

**What changed.** A new board: A2's judgment inputs land for the first time — the prompt fragments, the five definitions, the seven sub-element ids, `judgment_rules` (only `artifact_policy` and `answer_reason_codes` declared), each checkpoint's `layer1.anti_signals` and the English subtitle. The scan and answer system prompts hash to the order's values (`043a7bc3…`, `c833e78c…`) and the scan schema to `e8de832c…` (pinned in `test/prompt-dump.test.ts`).

**Predicted gate surface.** A first battle has no control column: the expectations are judged as gates, and across the three runs ★2 applies. This battle's cell-by-cell results become the start of A2's control column and variance base. The indirect risk is the new judge text against real empty templates.

**Gates, every run independently, computed once in `test/helpers/a2-scan-gates.ts` (`a2ScanRunGates`, `a2DisallowedFlips`) and persisted by `test/a2-regression.test.ts`:**
- score: cells inside their expectation ≥ `A2_PASS_LINE` 257 of `A2_SCORED_CELLS` 285 (`A2_RECORD_ONLY`, two fixtures, outside it and gating nothing);
- FP gate: no unexpected satisfied on the ten `A2_FP_GATE` fixtures (`fpSatisfiedFailures` with A2's table);
- per-fixture hard gates (`hardGateFailures`);
- exact: `A2-F3c_template_half_filled` and `A2-F40_second_language_twin_of_F20` in expectation on every cell;
- tripwires (`A2_TRIPWIRES`: F17 five cells, F21b, F35, F36, F37): every cell satisfied; a break is reported as "withdraw and rewrite the sentence it protects", not as a lost point;
- low information: `A2-F3a_template_table_only_16w` and `A2-F19a_screenshot_note_8w` come back `low_information` with no model call;
- priority (A): the reported priority equals `selectPriority(observed)`;
- ★2: a cell flips only inside its declared set or by one tier, never across a hard gate; an exact fixture never out of its set.

**Predictions.**
1. Zero degraded; 171 scan calls (57 fixtures above the word threshold × 3).
2. Every gate green on every run; score estimate 265–280 of 285 per run.
3. Named before firing, the cells most likely to move:
   - assembly changed one sentence only, the second checkpoint's questionnaire sentence: expected `A2-F30_questionnaire_who_only.primary` satisfied and `A2-F43_questionnaire_items_only.primary` uncertain; no other expectation is affected by it;
   - the third checkpoint's definition does not say outright that looking something up online is a kind of source; `A2-F2m_lookup_online.secondary` (must be satisfied) guards it here, and `A2-FA47_s1-1_online_counts` (a tripwire) in battle 4. A break of either is reported as a tripwire: withdraw and rewrite that sentence.
4. Display (not gated): one-dot rows (`questions`, `purpose`, `priority`) with their dot lit and the row not confirmed show "confirmed: X; the checkpoint as a whole isn't confirmed yet".

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing):
`$env:BENCH_COLUMN="a2build-a2-scan"; $env:BENCH_METER_OUT="test/results/a2/a2-scan.meter.jsonl"; $env:RUN_A2_REGRESSION="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`
