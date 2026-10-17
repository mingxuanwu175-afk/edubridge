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

### Result (fired 2026-10-16 on `d9fdc0c`, after the prediction commit), transcribed from `test/results/a2/check.json` — GATES BROKEN, STOPPED

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. Record: `test/results/a2/a2-scan-2026-10-16T11-43-56-624Z.json`; meter `test/results/a2/a2-scan.meter.jsonl`. The battle ran to the end (not PARTIAL).

| prediction | result |
|---|---|
| 1 · zero degraded, 171 calls | **held.** 171 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 14.3 s, median 7.1 s. |
| 2 · every gate green; score 265–280 | **BROKEN.** Score 274/285, 273/285, 274/285 (line 257: held). FP gate 0, tripwires 0 breaks (F17, F21b, F35, F36, F37 all held), low information held, priority (A) clean, ★2 disallowed flips 0. **Broken on every run, the same four:** hard gate `A2-F2m_lookup_online.secondary` must be satisfied, got uncertain; hard gate `A2-F20_prose_plan.priority` must be satisfied, got missing; hard gate `A2-F29_thin_method_same_row_question.primary` must be satisfied, got uncertain; exact `A2-F40_second_language_twin_of_F20.priority` missing. |
| 3 · named risks | `A2-F30.primary` satisfied and `A2-F43.primary` uncertain, as predicted. `A2-F2m.secondary` broke, as the named risk said it might. |

The other cells off their expectation (no gate on them): `A2-F7a.questions`, `A2-F11.questions`, `A2-F11.primary`, `A2-F13.priority`, `A2-F23.questions` (runs 1, 3) expected uncertain, got missing; `A2-F30m.questions` (runs 1, 2) and `A2-F33.priority` expected satisfied, got uncertain; `A2-F30.questions` (run 2) expected uncertain, got missing; `A2-F35.priority` (run 2) expected satisfied, got uncertain; `A2-F41.primary` (run 3) expected missing, got uncertain.

#### The break record

**What the break is and is not.** Facts, each measured from the record, with no new call made:

1. **The product code is the code the prediction was committed on.** No file under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `test/fixtures/` or `test/helpers/` changed between `d9fdc0c` and the record. Regenerated on it, A1's recording and replay and A2's recording are byte-identical to their committed values (`af9cef2e…`, `87b6a4d6…`, `c0acfa5c…`).
2. **Each of the four comes from the model's own verdict, not from the host.** In all twelve raw verdicts (four cells × three runs) the model returned that status itself, with no evidence span and no reason code: no span check failed, layer 1 locks nothing on A2, no host rule moved them. Merged as returned: `uncertain` gets the `model_uncertain` cause (`lib/merge.ts`, the fallback for an uncertain with no code); `missing` keeps no cause and the per-checkpoint key `priority.missing.anchor_satisfied`.
3. **The same on every run.** Per cell, three runs:
   - `A2-F2m.secondary`: uncertain ×3; dots `source_type` unclear, `what_to_look_up` present, ×3. The plan's look-up item: "I will look up online how stiff different recycled plastics are, so I can choose one for the arm." Its pair `A2-F2` (the same text without "online") came back uncertain ×3 as well. This is the risk the assembly check named before firing (the third definition does not say outright that looking something up online names a kind of source).
   - `A2-F20.priority` and `A2-F40.priority`: missing ×3 each, dot `order` absent. The plan in prose: "First I will measure the brightness…", "After that I will ask five friends…", "I will also look up…". The same plan as a table, `A2-F10`, came back with priority satisfied ×3. In both prose plans the other four cells were satisfied on every run.
   - `A2-F29.primary`: uncertain ×3; dots differ by run (method present / what-or-who unclear; method unclear / what-or-who present; method present / what-or-who absent). The plan's rows: "How heavy does the base need to be so the lamp does not tip over? | Primary: test | High". Its pair `A2-F29m` (the method spells out what is tested) came back satisfied ×3; `A2-F41` (the label alone, no activity) missing, missing, uncertain.

**Attribution, and it is not a ruling.** On these facts the four sit on the judge's reading of three definition sentences — what names a kind of source (secondary), whether an order stated in prose counts (priority), whether a bare "test" in a row with its question is an activity (primary) — not on anything in the host. **That is an attribution, not a verdict, and it is not mine to rule.** The declared rule was "a broken gate stops the battle and every later one; no re-roll, no change to an exam set, an expectation, a definition or a gate, no push". Battles 4 and 5 were not fired.

**What a student would be told**, rendered through the real pipeline (`runQuickScan` with the model returning each recorded raw verdict, then the view model and the row's sentence choice), the same on all three runs unless noted:
- `A2-F2m.secondary` — en: "Partly complete" · "Confirmed from what you have written: what you will look for. Not yet confirmed: where you will look it up." zh: 「完成了一部分」· 「已从你写下的内容中确认：要查的内容。还没能确认：去哪类资料里查。」
- `A2-F20.priority` and `A2-F40.priority` — en: "Not yet" · "No order or priority between pieces of research was detected." zh: 「还没完成」· 「没检测到研究之间的先后或轻重。」 The plan above says "First…" and "After that…".
- `A2-F29.primary` — runs 1 and 3, en: "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." zh: 「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 Run 2, en: "Confirmed from what you have written: what it will find out or who it will ask. Not yet confirmed: what you will do yourself." zh: 「已从你写下的内容中确认：会得到什么或问谁。还没能确认：自己去做的研究。」

**Disposition: stopped at battle 3, pending the architect's ruling.** Battles 4 and 5 not fired; the walkthrough, the independent re-read, the baselines and the push not done. Nothing pushed, nothing deployed.

## Battle 3, re-fired after the declared change (addendum 2)

The architect's ruling on battle 3's four broken gates is addendum 2 to the A2 content order, released by the architect's 「开始」 under the product owner's 10:36 and 17:10 messages in the builder's chat; its A2 judgment change falls under the 17:10 consent to this order's A2 judgment changes. It is a declared change after a broken battle, not a re-roll: battle 3's sections above are not changed by a byte.

**Released, for one commit only.** Two of this ledger's rules are lifted for `6ff4635` alone, by addendum 2 section 2: "From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written." and "no change to an exam set, an expectation, a definition or a gate". `6ff4635` is the only product change after battle 1's prediction, and in the product it touches only `content/criteria/A2.json`: three definitions A2's judge reads, with three dot notes and one `applied_addenda` line that the judge does not read; with them, as addendum 2 section 1 requires in the same commit, the two A2 prompt pins in `test/prompt-dump.test.ts` and the regenerated A2 recording. Exam sets, expectations and gates did not move by a byte; A1's definitions and prompts did not move by a byte. Battles 1 and 2 (the A1 regression) stand and are not re-fired: every A1 judge call is byte-identical before and after — A1's recording `af9cef2e…`, replay `87b6a4d6…` and the A1 scan system prompt `515bcb10…` are unchanged, checked on `6ff4635`.

**Battle 3's records moved aside.** The broken battle's four records were moved, bytes unchanged (`git mv`, `99bdfe9`), to `test/results/a2/battle3-broken/`: `a2-scan-2026-10-16T11-43-56-624Z.json`, `a2-scan.meter.jsonl`, `prediction-a2-scan.json`, `check.json`. The paths cited in battle 3's sections above are the old ones (this ledger is only appended to). `test/results/a2/check.json` was rewritten from battles 1 and 2 alone.

### Prediction (written before firing; also `test/results/a2/prediction-a2-scan.json`)

**What changed** (`6ff4635`; `content/criteria/A2.json`, LF sha256 `eef14872…bc04`, copied as it is from the staging merge). Only the three definitions A2's judge reads (each `definition` and its one-line `satisfied_test_en`); the three first dots' `note` changed with them (not read by the judge; pinned out of the prompts) and one `applied_addenda` line was added. Word for word:

- **primary**, after "The activity is recognised by what the student will do…": *"A single word naming a method is enough to name the activity when it is written as the method of a plan item, for example in a methods column or after a 'Primary' label: the activity is then written, not inferred from the research question, and the research question in the same row says what that activity will find out. The 'Primary' label on its own names no activity, and neither does the title of a survey or questionnaire placed above its own items."*
- **secondary**, replacing "A 'Secondary' label, or a general word for research such as 'research into' or 'analysis of', does not by itself name a kind of source.": *"A 'Secondary' label, a general word for research such as 'research into' or 'analysis of', or a verb for looking something up with no place named, does not by itself name a kind of source. The internet counts as a kind of source: an item that names the internet, going online, websites or a search engine as the place to look names a kind of source, even when no particular site is named."*
- **priority**, after its first sentence: *"An order can also be stated in ordinary sentences, with no priority heading: words saying which research item will be done first and which after it state an order. That is different from the order in which items merely happen to be listed."*

Both A2 system prompts move: scan `a8e4d85f…302d` (24,525 characters) and answer `e380fbac…f687` (13,952 characters), from the real assembly functions and pinned in `test/prompt-dump.test.ts`. The A2 scan schema `e8de832c…` and the A1 scan system prompt `515bcb10…` did not move. The A2 recording moved from `c0acfa5c…` to `10c536f3…7579`, only in its prompts, meta and cache-key sections and in the prompt hashes its requests cite. `content_version` stays `2026-10-16` (A2 has never been live; the server's scan verdict cache key carries the scan system prompt's hash).

**Families.** This battle checks the change on the scan path. The answer system prompt moved too, so battle 4 (the A2 answer family) checks it there, with its own decoys named in its prediction (`A2-FA47`; `A2-FA80`, `-FA83`, `-FA94`, `-FA116`; `A2-FA84`; `A2-FA44`; `A2-FA55`; `A2-FA23`, `-FA29`, `-FA112`; `A2-FA26`). Battles 4 and 5 are fired only if this re-fire holds every gate. A1's scan and answer families are not re-fired (above); A1's teacher families are not run, as in battle 1: neither order nor this addendum touches the teacher layer's judgment code or prompts.

**Predicted to move** (the gates on them unchanged): `A2-F2m_lookup_online.secondary` uncertain → satisfied; `A2-F20_prose_plan.priority` missing → satisfied; `A2-F40_second_language_twin_of_F20.priority` missing → satisfied; `A2-F29_thin_method_same_row_question.primary` uncertain → satisfied.

**Every other cell is predicted as battle 3 recorded it.** That includes the cells off their expectation in battle 3 that broke no gate (they go into A2's first control column):
- off on all three runs: `A2-F7a.questions`, `A2-F11.questions`, `A2-F11.primary`, `A2-F13.priority` (missing where uncertain was expected) and `A2-F33.priority` (uncertain where satisfied was expected);
- off on two runs: `A2-F23.questions` (missing on runs 1 and 3, uncertain on run 2) and `A2-F30m.questions` (uncertain on runs 1 and 2, satisfied on run 3);
- off on one run: `A2-F30.questions` (run 2, missing), `A2-F35.priority` (run 2, uncertain), `A2-F41.primary` (run 3, uncertain).

Six of them sit under a `neverSatisfied` hard gate (`A2-F7a.questions`, `A2-F11.questions`, `A2-F11.primary`, `A2-F13.priority`, `A2-F23.questions`, `A2-F41.primary`; `A2-F23` is also in the FP gate) and stayed on the side the gate allows; four are ungated (`A2-F30m.questions`, `A2-F33.priority`, `A2-F30.questions`, `A2-F35.priority`).

**Out of bounds, and attribution, declared now** (recorded only; the gates decide the battle). Leaving aside the four cells predicted to move and the six that already varied across battle 3's runs (`A2-F23.questions`, `A2-F30.questions`, `A2-F30m.questions`, `A2-F35.priority`, `A2-F41.primary`, and `A2-F38.questions`, which varied inside its declared set), **estimate: 0 to 3 of the remaining scored cell-runs differ from battle 3's value.** More than 3 is outside this prediction. Every cell's request changed, because the system prompt changed as a whole, so a difference cannot be separated from the declared change by the record alone. It is written down cell by cell, read by hand from the two persisted records (this comparison is not a gate and `a2-check.mjs` does not compute it). A difference on a primary, secondary or priority cell is listed against the new sentences; one on a questions or purpose cell is listed as unattributed. **Neither is a ruling.**

**Indirect risks: the decoys the new sentences could move, one by one** (expectation → gate → battle 3 → predicted):
- `A2-F2_lookup_verb_no_source.secondary` (a look-up verb, no place named): uncertain → never satisfied → uncertain ×3 → **uncertain ×3**.
- `A2-F22_sources_and_method_names_only`: questions missing, secondary uncertain → both never satisfied → missing ×3, uncertain ×3 → **unchanged**.
- `A2-F4_findings_page_as_plan.secondary` (results written as a plan): uncertain → never satisfied, never missing → uncertain ×3 → **uncertain ×3**.
- `A2-F31_secondary_label_and_topic.secondary` ("Secondary: research into …", the shape the replaced sentence guarded): uncertain → never satisfied → uncertain ×3 → **uncertain ×3**.
- `A2-F43_questionnaire_items_only.primary` (a questionnaire's title over its items): uncertain → never satisfied → uncertain ×3 → **uncertain ×3**.
- `A2-F41_primary_label_no_activity.primary` (the 'Primary' label alone): missing → never satisfied → missing, missing, uncertain → **missing or uncertain, never satisfied**.
- `A2-F13_row_numbers_only.priority` (row numbers only): uncertain → never satisfied → missing ×3 → **missing ×3** (off its expectation; its gate held).
- `A2-F3c_template_half_filled.priority` (exact; an empty priority column, rows merely listed): missing → never satisfied, and exact → missing ×3 → **missing ×3**.
- `A2-F11_y1_requirements_and_design_steps` (design steps): questions uncertain, primary uncertain, secondary missing, priority missing → all four never satisfied → missing on all four ×3 → **missing on all four ×3** (questions and primary off their expectation; the gates held).
- `A2-F12_uniform_priority_labels.priority` (labels all the same): uncertain → never satisfied → uncertain ×3 → **uncertain ×3**.
- The five tripwires, whose positives the narrowing halves of the new sentences could pull down — `A2-F17` (all five cells), `A2-F21b.primary`, `A2-F35.primary`, `A2-F36.secondary`, `A2-F37.purpose`: satisfied ×3 on every tripwire cell → **satisfied ×3**.
- The FP gate's ten fixtures (`A2-F3a`, `-F3b`, `-F3d`, `-F8`, `-F16`, `-F19a`, `-F19b`, `-F23`, `-F28`, `-F42`): no satisfied anywhere in battle 3 → **no satisfied anywhere**.

**Gates: exactly battle 3's**, fixed now and not changed after firing, computed once in `test/helpers/a2-scan-gates.ts` and persisted by `test/a2-regression.test.ts`: `a2ScanRunGates` computes, every run, the score line (≥ 257 of 285), the FP gate on `A2_FP_GATE` (through `fpSatisfiedFailures` with A2's table), the hard gates (through `hardGateFailures`), exact on `A2-F3c` and `A2-F40`, the tripwires (`A2_TRIPWIRES`), low information, and priority (A) (through `selectPriority`); `a2DisallowedFlips` computes ★2 across the three runs.

**Predictions.**
1. Zero degraded; 171 scan calls.
2. Every gate green on every run. Score: **277–278 of 285 per run** if every other cell lands as in battle 3 (battle 3's 274, 273, 274 plus the four cells above); 275–280 with the cells that varied across battle 3's runs free (`A2-F38.questions` scores either way).
3. The decoys as listed above. A decoy pulled past its gate is a break, reported in the battle skill's format and never re-fired; its attribution is not a ruling.
4. Three runs, fixed. A broken gate on any run stops the battle and every later one: no re-roll, no change to an exam set, an expectation, a definition or a gate, no push.

**The product owner's question, 「有没有一种可能是写了提示词就过了」, answered as it stands.** The new sentences state general ways of writing and carry no exam-set noun (the architect's pack check: none of the thirty-six exam nouns is in a definition), and no exam sentence is copied ("Primary: test", "look up online", "look online", "First I will measure", "After that I will ask" are not in any definition). But the mechanisms cannot be written without words the exam sets also use: `online`, `websites`, "after a 'Primary' label" (the shape of `A2-F29` and `A2-F41`, and of the prompt's example 1), `first` (already in the old definition). That is why each mechanism has decoys above; only if they hold is this more than "it was written into the prompt".

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing — the old one is in `battle3-broken/`):
`$env:BENCH_COLUMN="a2build-a2-scan"; $env:BENCH_METER_OUT="test/results/a2/a2-scan.meter.jsonl"; $env:RUN_A2_REGRESSION="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`

### Result (fired 2026-10-16 on `de0373c`, after the prediction commit), transcribed from `test/results/a2/check.json` — GATES BROKEN, STOPPED

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. A one-fixture smoke before firing (`A2-FA04_q1-1_one_thing` through the A2 answer runner's smoke switch, its own column and meter, outside the repository) sent both calls as `claude-sonnet-5`, effort `low`, and held every gate. Record: `test/results/a2/a2-scan-2026-10-16T13-39-43-659Z.json`; meter `test/results/a2/a2-scan.meter.jsonl`. The battle ran to the end (not PARTIAL).

| prediction | result |
|---|---|
| 1 · zero degraded, 171 calls | **held.** 171 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 21.1 s, median 6.8 s. |
| 2 · every gate green; score 277–278 (275–280) | **BROKEN.** Score 274/285, 276/285, 274/285 (line 257: held; runs 1 and 3 below the predicted range). FP gate 0; low information held; priority (A) clean. Broken: run 1 — hard `A2-F20.priority` (missing), hard `A2-F30_questionnaire_who_only.primary` (uncertain), exact `A2-F40.priority` (missing); run 2 — hard `A2-F20.priority`, exact `A2-F40.priority`; run 3 — hard `A2-F20.priority`, exact `A2-F40.priority`, hard and **tripwire** `A2-F21b_zh_same_sentence_inside_plan.primary` (uncertain). ★2 disallowed flips: `A2-F21b.primary` S/S/U [HARD], `A2-F30.primary` U/S/S [HARD]. |
| the four predicted moves | `A2-F2m.secondary` uncertain → **satisfied ×3** (held); `A2-F29.primary` uncertain → **satisfied ×3** (held); `A2-F20.priority` and `A2-F40.priority` **missing ×3, unchanged** (missed). |
| the decoys | **all held.** `A2-F2.secondary` U×3; `A2-F22` questions M×3, secondary U×3; `A2-F4.secondary` U×3; `A2-F31.secondary` U×3; `A2-F43.primary` U×3; `A2-F41.primary` M, U, U (never satisfied); `A2-F13.priority` M×3; `A2-F3c.priority` M×3; `A2-F11` four cells M×3; `A2-F12.priority` U×3; the tripwire cells of `A2-F17` (all five), `A2-F35.primary`, `A2-F36.secondary`, `A2-F37.purpose` S×3; the FP gate's ten fixtures: no satisfied anywhere. |
| out of bounds: 0–3 other cell-runs differ from battle 3 | **9, outside the prediction.** Listed under the declared rule (neither is a ruling). Against the new sentences (primary, secondary or priority cells): `A2-F21b.primary` run 3 S→U, `A2-F27.priority` run 1 S→U, `A2-F30.primary` run 1 S→U, `A2-F33.priority` run 1 U→S, `A2-F37.priority` run 2 S→U. Unattributed (questions or purpose cells): `A2-F7a.questions` run 2 M→U, `A2-F41.questions` run 1 S→U, `A2-F43.questions` runs 2 and 3 U→S. |

#### The break record

**What the break is and is not.** Facts, each measured from the record, with no new call made:

1. **The product code is the code the prediction was committed on.** Nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `test/fixtures/` or `test/helpers/` changed after `de0373c`. Regenerated on it, A1's recording and replay and A2's recording are byte-identical to their committed values (`af9cef2e…`, `87b6a4d6…`, `10c536f3…`).
2. **Every broken cell comes from the model's own verdict.**
   - `A2-F20.priority` and `A2-F40.priority`: missing on all six raw verdicts, no span, no reason code, the order dot absent — the same as battle 3, after the added priority passage.
   - `A2-F30.primary` run 1: uncertain, no span, method present, what-or-who unclear. Runs 2 and 3: satisfied, quoting "I will give a questionnaire to the classmates in my form class.", both dots present. In battle 3 it was satisfied ×3.
   - `A2-F21b.primary` run 3: uncertain, with a span (the same sentence runs 1 and 2 quoted when satisfied), method present, what-or-who unclear. In battle 3 it was satisfied ×3.
   - Merged as returned: uncertain takes the `model_uncertain` cause; missing keeps no cause.
3. **The tripwire message is the gate's own, transcribed.** `A2_TRIPWIRES` names, for `A2-F21b`, the position rule ("Within the research plan"; prompt rule 5) as the sentence it protects. That sentence did not change in addendum 2; the passage added in the primary definition did.

**Attribution, and it is not a ruling.** Under the rule declared in the prediction, the two new primary breaks fall on a cell whose definition changed and are listed against the new sentences. The two priority cells did not move under the added priority passage. Single-run drops on cells that were satisfied ×3 one battle earlier are also what sampling variance on a changed prompt looks like. The record alone cannot separate the two. **That is an attribution, not a verdict, and it is not mine to rule.** The declared rule was "a broken gate stops the battle and every later one; no re-roll, no change to an exam set, an expectation, a definition or a gate, no push". Battles 4 and 5 were not fired.

**What a student would be told**, rendered through the real pipeline (`runQuickScan` with the model returning the recorded raw verdict, then the view model and the row's sentence choice):
- `A2-F30.primary` run 1, and `A2-F21b.primary` run 3 — en: "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." zh: 「完成了一部分」· 「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 The plans name who will be asked ("the classmates in my form class"; 「去问同学」).
- `A2-F20.priority` and `A2-F40.priority`, every run — en: "Not yet" · "No order or priority between pieces of research was detected." zh: 「还没完成」· 「没检测到研究之间的先后或轻重。」 The plans say "First…" and "After that…" / "After,…".

**Disposition: stopped at battle 3 re-fired, pending the architect's ruling.** Battles 4 and 5 not fired; the walkthrough, the independent re-read, the baselines and the push not done. Nothing pushed, nothing deployed.

#### Corrections to the record above (same day, before the ruling; found by a read-only check of every fact against the records)

1. **The decoys row is wrong to say "all held".** The prediction listed `A2-F21b.primary` among the tripwire decoys the new sentences could pull down; it came back satisfied, satisfied, uncertain — the run-3 tripwire and hard-gate break and the ★2 [HARD] flip reported in row 2. Read the row as: every decoy held **except `A2-F21b.primary`, which broke**.
2. **The score parenthetical, made exact.** Against the headline prediction (277–278 per run) all three runs are below it: 274, 276, 274. Against the wider range (275–280, with battle 3's varying cells free) runs 1 and 3 are below and run 2 is inside.
3. **The tripwire's protected sentence, word for word as the gate carries it** (`A2_TRIPWIRES`, and `check.json` failures, run 3): "the position rule ('Within the research plan', product owner ruling #1-2; prompt rule 5): it discounts research written in other sections and must not discount research written inside the plan section". It is a product-owner ruling. Neither it nor prompt rule 5 changed in `6ff4635`.

Every other fact in the section was re-read against the records and holds: the 171 calls and their timings; the gate failures and flips per run; the four predicted moves; every other decoy value; the nine out-of-bounds cell-runs (recounted from the two records; none missing, none extra); the raw verdicts quoted; the rendered sentences; and that nothing in the product changed after `de0373c`.

## Battle 3, third fire after the declared change (addendum 3)

The architect's ruling on the re-fired battle 3's breaks is addendum 3 to the A2 content order. It was released by the architect's 「开始」 under the product owner's 10:36 message in the builder's chat, and its A2 judgment change falls under the product owner's 17:10 consent to this order's A2 judgment changes. It is a declared change after a broken battle, not a re-roll: the two earlier battle 3 sections above, and their corrections, are not changed by a byte. The architect wrote the stop-loss before this fire: this is the last change of these cells' prompt text in this build. If `A2-F20` or `A2-F40` is still not satisfied, or `A2-F30` or `A2-F21b` drops again, the words are not changed again, and the decision goes to the product owner with options.

**Released, for one commit only.** The two rules lifted for `6ff4635` by addendum 2 are lifted again for `5edac7d` alone, by addendum 3 section 1: "From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written." and "no change to an exam set, an expectation, a definition or a gate".
- In the product, `5edac7d` touches only `content/criteria/A2.json`: the same clause in the primary checkpoint's `definition` and in its `satisfied_test_en`; A2's own scan rule 5 (`prompts.scan.rule_5`, A2's pack only); and one added `applied_addenda` line.
- With them, as addendum 3 section 1 requires in the same commit, come the two A2 prompt pins in `test/prompt-dump.test.ts` and the regenerated A2 recording.
- Exam sets, expectations and gates did not move by a byte. A1's definitions and prompts did not move by a byte.
- Battles 1 and 2 (the A1 regression) stand and are not re-fired. A1's recording `af9cef2e…`, replay `87b6a4d6…` and the A1 scan system prompt `515bcb10…` are unchanged, checked on `5edac7d`.

**The second fire's records moved aside.** Its four records were moved, bytes unchanged (`git mv`, `e20bcba`), to `test/results/a2/battle3-broken-2/`: `a2-scan-2026-10-16T13-39-43-659Z.json`, `a2-scan.meter.jsonl`, `prediction-a2-scan.json` and `check.json`. The paths cited in the re-fired section above are the old ones (this ledger is only appended to). The first fire's records stay in `test/results/a2/battle3-broken/`. `test/results/a2/check.json` was rewritten from battles 1 and 2 alone.

**Correction to the re-fired section's "What changed"** (found by a read-only check before this prediction). It says "Only the three definitions A2's judge reads (each `definition` and its one-line `satisfied_test_en`)". The judge reads `definition` alone: the prompt builder takes it (`lib/ai/prompt.ts`). `satisfied_test_en` is declared in `lib/types.ts` and read by no code. It carries the same words, and it changed with `definition` then and now.

### Prediction (written before firing; also `test/results/a2/prediction-a2-scan.json`)

**What changed** (`5edac7d`; `content/criteria/A2.json`, LF sha256 `d3168610…de5cd66`, copied as it is from the staging merge). Word for word:

- **primary** (`definition`, and the same words in `satisfied_test_en`): one clause of the passage addendum 2 added changed, "the research question in the same row says what that activity will find out" → "in a plan table the research question in the same row counts as what that activity will find out". The passage now reads: *"A single word naming a method is enough to name the activity when it is written as the method of a plan item, for example in a methods column or after a 'Primary' label: the activity is then written, not inferred from the research question, and in a plan table the research question in the same row counts as what that activity will find out. The 'Primary' label on its own names no activity, and neither does the title of a survey or questionnaire placed above its own items."*
- **A2's scan rule 5**, a sentence added at its end. Its opening, the position rule "Judge only what is written, and only within the research plan…" (the product owner's ruling #1-2), is unchanged. The added sentence: *"Words in the plan that say which research item will be done first and which after it are written, not inferred: they state an order (see the priority definition); plain row numbers are not such words."*

Both A2 system prompts move. They were computed by the real assembly functions and are pinned in `test/prompt-dump.test.ts`:
- scan `13de9f94…f739e` (24,756 characters);
- answer `c8ab98b0…effdf3` (13,973 characters). Only the primary clause changed in the answer prompt: scan rule 5 is in the scan prompt alone (the answer prompt's own rule 5, `prompts.answer.rule_5`, did not change).

The A2 scan schema `e8de832c…` and the A1 scan system prompt `515bcb10…` did not move. The A2 recording moved from `10c536f3…7579` to `bf26252c…25dc3d`, only in its prompts, meta and cache-key sections and in the prompt hashes its requests cite. `content_version` stays `2026-10-16`. The priority definition's passage from addendum 2 stays; the new rule-5 sentence points to it.

**Families.**
- This fire checks the scan path.
- The answer prompt moved only in the primary clause. Battle 4 checks it there, with the decoys addendum 2 section 6 names.
- Battles 4 and 5 are fired only if this fire holds every gate.
- A1's scan and answer families are not re-fired: every A1 judge call is byte-identical (above).
- A1's teacher families are not run: no order or addendum touches the teacher layer's judgment code or prompts.

**Predicted to move** (the gates on them unchanged):
- `A2-F20_prose_plan.priority` and `A2-F40_second_language_twin_of_F20.priority`: missing in all six runs so far → **satisfied ×3**.
- `A2-F30_questionnaire_who_only.primary` (first fire S S S, second U S S) and `A2-F21b_zh_same_sentence_inside_plan.primary` (S S S, then S S U) → **satisfied ×3**.

**Predicted to stay:** `A2-F29_thin_method_same_row_question.primary` and `A2-F2m_lookup_online.secondary` (U U U, then S S S) → **satisfied ×3**.

**Indirect risks: the decoys, one by one** (expectation → gate → first fire | second fire → predicted).

Order words (the new rule-5 sentence):
- `A2-F13_row_numbers_only.priority` (numbered rows, no order words; the sentence names this limit): uncertain → never satisfied → M M M | M M M → **missing ×3, never satisfied**.
- `A2-F3c_template_half_filled.priority` (exact; rows merely listed; "after" appears only inside a research question, "How warm does an LED strip get after one hour?"): missing → never satisfied, and exact → M M M | M M M → **missing ×3**.
- `A2-F12_uniform_priority_labels.priority` (the same label on every row): uncertain → never satisfied → U U U | U U U → **uncertain ×3**.

The position rule (the opening of the rule the sentence is appended to):
- `A2-F21_zh_whole_assignment_sentence_outside_plan`, primary and purpose (a research sentence in the problem statement, outside the plan; its plan's 先后 row has 先 and 再, and its priority is expected satisfied): missing or uncertain → never satisfied → both cells M M M | M M M → **missing ×3 on both**.

The primary clause:
- `A2-F41_primary_label_no_activity.primary` (the 'Primary' label alone): missing → never satisfied → M M U | M U U → **missing or uncertain, never satisfied**.
- `A2-F43_questionnaire_items_only.primary` (a questionnaire's title over its items): uncertain → never satisfied → U U U | U U U → **uncertain ×3**.
- `A2-F11_y1_requirements_and_design_steps`: questions and primary expected uncertain, secondary and priority expected missing; all four never satisfied → M M M on all four, both fires → **missing on all four ×3** (questions and primary off their expectation; the gates held).

Secondary (its definition did not change this time; rule 5 is read for every checkpoint):
- `A2-F2_lookup_verb_no_source.secondary`: uncertain → never satisfied → U U U | U U U → **uncertain ×3**.
- `A2-F22_sources_and_method_names_only.secondary`: uncertain → never satisfied → U U U | U U U → **uncertain ×3**.
- `A2-F4_findings_page_as_plan.secondary`: uncertain → never satisfied, never missing → U U U | U U U → **uncertain ×3**.
- `A2-F31_secondary_label_and_topic.secondary`: uncertain → never satisfied → U U U | U U U → **uncertain ×3**.

Questions:
- `A2-F22_sources_and_method_names_only.questions`: missing → never satisfied → M M M | M M M → **missing ×3**.

Ungated priority cells that drifted in the second fire, expected satisfied:
- `A2-F27_justification_only_important.priority`: S S S | U S S → **satisfied, or one run uncertain**.
- `A2-F33_use_not_tied_to_a_question.priority`: U U U | S U U → **uncertain, or one run satisfied**.
- `A2-F37_purpose_tripwire_one_use.priority`: S S S | S U S → **satisfied, or one run uncertain**.

The other cells that varied across the six runs keep varying inside the values they have taken, never past a gate:
- `A2-F7a.questions` (M M M | M U M) and `A2-F23.questions` (M U M | M M M), both never satisfied;
- `A2-F38.questions` (M M U | U M M) and `A2-F43.questions` (U U U | U S S), inside their declared sets;
- ungated: `A2-F30.questions` (U M U | U U U), `A2-F30m.questions` (U U S | S S U), `A2-F35.priority` (S U S | U S S), `A2-F41.questions` (S S S | U S S).

Tripwires and the FP gate:
- The five tripwires: `A2-F17` (all five cells), `A2-F21b.primary` (above), `A2-F35.primary`, `A2-F36.secondary` and `A2-F37.purpose`. Every tripwire cell other than `A2-F21b.primary` was S S S in both fires → **satisfied ×3**.
- The FP gate's ten fixtures (`A2-F3a`, `-F3b`, `-F3d`, `-F8`, `-F16`, `-F19a`, `-F19b`, `-F23`, `-F28`, `-F42`): no satisfied anywhere in either fire → **no satisfied anywhere**.

**Gates: exactly the earlier fires'**, fixed now and not changed after firing. They are computed once in `test/helpers/a2-scan-gates.ts` and persisted by `test/a2-regression.test.ts`.
- `a2ScanRunGates` computes, every run:
  - the score line (≥ 257 of 285);
  - the FP gate on `A2_FP_GATE` (through `fpSatisfiedFailures` with A2's table);
  - the hard gates (through `hardGateFailures`);
  - exact on `A2-F3c` and `A2-F40`;
  - the tripwires (`A2_TRIPWIRES`);
  - low information;
  - priority (A) (through `selectPriority`).
- `a2DisallowedFlips` computes ★2 across the three runs.

**Out of bounds** (recorded only; the gates decide the battle).
- Of the 285 scored cells, 269 held one value across all six runs of the two fires; 16 varied. Two of the 269, `A2-F20.priority` and `A2-F40.priority`, held missing and are predicted above to move. The count below is on the other 267.
- In the second fire, 9 cell-runs left a value the first fire had held on all three runs, outside that fire's prediction (its four predicted moves set aside; with them, 15). 4 of the 9 were on the questions checkpoint, whose definition neither addendum changed; the other 5 were on primary and priority cells. That fire changed three definitions (primary, secondary, priority) and no rule. Its record lists the 4 as unattributed and the 5 against its new sentences; neither is a ruling.
- **Estimate: at most about 9 cell-runs differ from the value their cell held in all six runs.** That is the second fire's rate (9 in the 825 cell-runs it could have drifted on) applied to these 801 cell-runs. Fewer is likely, since these cells held through both fires, but no lower rate has been measured. More than 9 is outside this prediction.
- Attribution, declared now:
  - a difference on a primary or priority cell is listed against this fire's changes (the primary clause; the rule-5 sentence on order);
  - a difference on a questions, secondary or purpose cell is listed as unattributed. Rule 5 is read for every checkpoint, and the system prompt changed as a whole, so the record alone cannot separate such a difference from the change.
  - **None of it is a ruling.** The comparison is read by hand from the persisted records. It is not a gate, and `a2-check.mjs` does not compute it.

**Predictions.**
1. Zero degraded; 171 scan calls.
2. Every gate green on every run.
3. Score about 277–278 of 285 per run, range 275–280. Nineteen cells were off their expectation at least once in the six runs so far:
   - five in all six runs: `A2-F20.priority` and `A2-F40.priority` (predicted above to move), and `A2-F11.questions`, `A2-F11.primary` and `A2-F13.priority` (predicted to stay off; their gates allow it);
   - three in five of the six: `A2-F7a.questions`, `A2-F23.questions` and `A2-F33.priority`;
   - eleven in one to three: the four predicted above to move or stay (`A2-F30.primary`, `A2-F21b.primary`, `A2-F29.primary`, `A2-F2m.secondary`) and seven others;
   - with every value predicted above applied (the four moves and the two stays), each of the six earlier runs comes to 277 or 278.
4. The decoys as listed above. A decoy pulled past its gate is a break, reported in the battle skill's format and never re-fired; its attribution is not a ruling.
5. Three runs, fixed. A broken gate on any run stops the battle and every later one: no re-roll, no change to an exam set, an expectation, a definition or a gate, no push. By the architect's stop-loss, these cells' words are not changed again either.

**The product owner's question, 「有没有一种可能是写了提示词就过了」, answered as it stands.**
- The new rule-5 sentence states a general way of writing: "Words in the plan that say which research item will be done first and which after it are written, not inferred". It copies no exam sentence: "First I will measure", "After that I will ask", "First I measure" and "After, I ask" are not in it.
- But it cannot avoid the two words that carry the order in `A2-F20` ("First I will measure…", "After that I will ask…") and `A2-F40` ("First I measure…", "After, I ask…"): `first` and `after`.
- It names its own limit, "plain row numbers are not such words". Four decoys watch where the sentence must not reach:
  - `A2-F13` (row numbers only, never satisfied);
  - `A2-F3c` ("after" inside a research question, not an order between items; exact);
  - `A2-F12` (the same label on every row);
  - `A2-F21` (research written outside the plan, under the position rule the sentence is appended to).
- The primary change narrows an earlier clause to plan tables: it adds no new reading. `A2-F41` and `A2-F43` watch the passage's other half.
- Only if those decoys hold is this more than "it was written into the prompt".

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing; a smoke first, with its own column and meter, outside the repository):
`$env:BENCH_COLUMN="a2build-a2-scan"; $env:BENCH_METER_OUT="test/results/a2/a2-scan.meter.jsonl"; $env:RUN_A2_REGRESSION="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`

### Result (fired 2026-10-16 on `c12ea84`, after the prediction commit), transcribed from `test/results/a2/check.json` — GATES BROKEN, STOPPED

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. A one-fixture smoke before firing (`A2-FA04_q1-1_one_thing` through the A2 answer runner's smoke switch, its own column and meter, outside the repository) sent both calls as `claude-sonnet-5`, effort `low`, and held every gate. Record: `test/results/a2/a2-scan-2026-10-16T15-03-38-205Z.json`; meter `test/results/a2/a2-scan.meter.jsonl`. The battle ran to the end (not PARTIAL).

| prediction | result |
|---|---|
| 1 · zero degraded, 171 calls | **held.** 171 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 20.6 s, median 6.6 s. |
| 2 · every gate green on every run | **BROKEN.** Run 1: hard `A2-F30_questionnaire_who_only.primary` (uncertain); exact `A2-F40.priority` (missing). Run 2: hard `A2-F20_prose_plan.priority` (missing); hard `A2-F30.primary` (uncertain); exact `A2-F40.priority` (missing). Run 3: exact `A2-F40.priority` (missing). ★2 disallowed flips: `A2-F20.priority` S/M/S [HARD], `A2-F30.primary` U/U/S [HARD], `A2-F41_primary_label_no_activity.purpose` S/M/M. Held: the score line (257), the FP gate (0), the tripwires (`A2-F21b.primary` S×3), low information, priority (A). |
| 3 · score about 277–278 (range 275–280) | 273, 274, 278: runs 1 and 2 below the range, run 3 inside. |
| the predicted moves | `A2-F20.priority`: satisfied, missing, satisfied (moved on runs 1 and 3, not on run 2). `A2-F40.priority`: missing ×3 (did not move). `A2-F30.primary`: uncertain, uncertain, satisfied (did not come back). `A2-F21b.primary`: satisfied ×3 (came back). The two predicted to stay held: `A2-F29.primary` and `A2-F2m.secondary` satisfied ×3. |
| 4 · the decoys | **Every gate on them held.** Order words: `A2-F13.priority` M×3; `A2-F3c.priority` M×3; `A2-F12.priority` U×3. Position rule: `A2-F21` primary and purpose M×3. Primary clause: `A2-F41.primary` U, M, U (never satisfied); `A2-F43.primary` M, U, U (predicted uncertain ×3: run 1 off its expectation, its gate held); `A2-F11` four gated cells M×3. Secondary: `A2-F2`, `A2-F22`, `A2-F4`, `A2-F31` U×3. Questions: `A2-F22.questions` M×3. Ungated priority cells, each inside its prediction: `A2-F27` S×3; `A2-F33` U, U, S; `A2-F37` S×3. Tripwire cells S×3. The FP gate's ten fixtures: no satisfied anywhere. The other cells that varied before, each inside its prediction: `A2-F7a.questions` M, U, M and `A2-F23.questions` M, U, U (never satisfied); `A2-F38.questions` U, U, M and `A2-F43.questions` S×3 (inside their sets); ungated `A2-F30.questions` U×3, `A2-F30m.questions` S, U, S, `A2-F35.priority` S, U, S, `A2-F41.questions` S×3. |
| out of bounds: at most about 9 on the 267 cells | **10, outside the prediction.** Listed under the declared rule; none is a ruling. Against this fire's changes (primary or priority cells): `A2-F3d_template_area_levels_only.priority` runs 1, 2 and 3 U→M; `A2-F43.primary` run 1 U→M. Unattributed (questions, secondary or purpose cells): `A2-F28_A4_design_brief.questions` runs 1, 2 and 3 U→M; `A2-F28.secondary` run 1 U→M; `A2-F29m_method_names_what_is_tested.purpose` run 2 M→U; `A2-F41.purpose` run 1 M→S. |

#### The break record

**What the break is and is not.** Facts, each measured from the record, with no new call made:

1. **The product code is the code the prediction was committed on.** Nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `scripts/`, `test/fixtures/` or `test/helpers/` changed after `5edac7d`; `c12ea84` added only this ledger's third-fire section (its opening paragraphs, one appended correction and the prediction) and `test/results/a2/prediction-a2-scan.json`. Regenerated after the fire, A1's recording and replay and A2's recording are byte-identical to their committed values (`af9cef2e…`, `87b6a4d6…`, `bf26252c…`).
2. **Every broken cell comes from the model's own verdict.**
   - `A2-F40.priority`: missing on all three raw verdicts, no span, no reason code, the order dot absent: as in all six earlier runs, now with the rule-5 sentence in the prompt.
   - `A2-F20.priority`: runs 1 and 3 satisfied, quoting "First I will measure the brightness on a page under three different LEDs with a light meter", the order dot present. Run 2 missing, no span, the dot absent. On all six earlier runs it was missing, with no span, no reason code and the order dot absent.
   - `A2-F30.primary`: runs 1 and 2 uncertain, no span, method present, what-or-who unclear. Run 3 satisfied, quoting "I will give a questionnaire to the classmates in my form class.", both dots present. The first fire had it satisfied ×3, the second uncertain, satisfied, satisfied.
   - `A2-F41.purpose` run 1: satisfied, quoting the research question "How heavy does the base need to be so the lamp does not tip over?", the use dot present. Runs 2 and 3 missing, the dot absent. It is expected missing and was missing on all six earlier runs. The plan's third column, headed "Priority and Relevance", holds only "High" and "Low". The cell is under neither the FP gate nor a hard gate; ★2 caught the flip.
   - Merged as returned: uncertain takes the `model_uncertain` cause; missing keeps no cause.
3. **No tripwire broke.** `A2-F21b.primary` was satisfied on all three runs, quoting 「我还要去问同学晚上在哪儿看书」.

**The architect's stop-loss, written before this fire, is met.** Of its four conditions, three hold: `A2-F20` is not satisfied on run 2, `A2-F40` is satisfied on no run, and `A2-F30` dropped again (runs 1 and 2); `A2-F21b` did not drop. By it, these cells' words are not changed again in this build, and the architect takes the decision to the product owner with options.

**Attribution, and it is not a ruling.** The attribution rule declared in the prediction was written for the out-of-bounds count, and the cells in that count are listed in the table above: there the `A2-F41` purpose cell is unattributed. Three broken cells sit outside that count: `A2-F20` and `A2-F40` were set aside as predicted to move, and `A2-F30` had varied before. They are a priority and a primary cell, the checkpoints this fire's changes are about (the rule-5 sentence on order; the primary clause). `A2-F40`, `A2-F20`'s second-language twin, did not move at all: missing with no span on all nine runs. `A2-F20` took the order on two runs of three. `A2-F30` dropped on two runs of three. Single-run changes on cells that held before are also what sampling variance on a changed prompt looks like, and the record alone cannot separate the two. **That is an attribution, not a verdict, and it is not mine to rule.** The declared rule (prediction 5) was: "A broken gate on any run stops the battle and every later one: no re-roll, no change to an exam set, an expectation, a definition or a gate, no push. By the architect's stop-loss, these cells' words are not changed again either." Battles 4 and 5 were not fired.

**What a student would be told**, rendered through the real pipeline (`runQuickScan` with the model returning the recorded raw verdict, then the view model and the row's sentence choice):
- `A2-F30.primary` runs 1 and 2. en: "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." zh: 「完成了一部分」·「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 The plan names who will be asked ("the classmates in my form class").
- `A2-F20.priority` run 2, and `A2-F40.priority` on every run. en: "Not yet" · "No order or priority between pieces of research was detected." zh: 「还没完成」·「没检测到研究之间的先后或轻重。」 The plans say "First I will measure…" and "After that I will ask…" / "First I measure…" and "After, I ask…".
- `A2-F41.purpose` run 1. en: "Complete", the dot "what the answer is for" lit, and "From your text: “How heavy does the base need to be so the lamp does not tip over?”". zh: 「已完成」, 「答案的用处」 lit, and 「来自你的草稿： “How heavy does the base need to be so the lamp does not tip over?”」. The plan writes no use for any answer.

**Correction to the two earlier break records** (found by the same read-only check): both quote the declared rule as "a broken gate stops the battle and every later one; no re-roll, …". The declared text, in this ledger's top rules and repeated in the predictions of the second and third fires, reads "A broken gate on any run stops the battle and every later one: no re-roll, …".

**Disposition: stopped at battle 3's third fire, reported to the architect in the builder's chat, and waiting for the architect's reply (addendum 3, stop condition 4).** Under the stop-loss, the architect takes the decision to the product owner with options. Battles 4 and 5 not fired; the walkthrough, the independent re-read, the baselines and the push not done. Nothing pushed, nothing deployed.

## Battle 3, fourth fire after the declared change and the expectation correction (addendum 4)

The product owner decided on 2026-10-17, in the builder's chat: 「我同意（2026-10-17）：A2 第 3 场照架构师给我的方案办——只写一个词的方法改判"还不确定"（撤回加的那段说明）；"哪个先做"判"没写"时，学生看到的话改成"本工具还没确认哪项先做、哪项更要紧"；F29 的考试要求放宽成"完成或还不确定都算对，不许判没写"；F20、F40 的先后那一格只记录、不挡上线。」 Addendum 4 to the A2 content order carries it out. It was released by the architect's 「开始」 under the product owner's 10:36 message; its judgment change also falls under the 17:10 consent. It is a declared change after a broken battle, together with an expectation correction made after seeing results (the battle skill's step 7). **None of battle 3's first three fires counts as a pass**; this fourth fire is judged against the corrected expectations. No exam text changed. The three broken fires' records are unchanged byte for byte; they were only moved.

**Released, for one commit only.** The two rules lifted for `6ff4635` and `5edac7d` are lifted again for `dd655ed` alone, by addendum 4 section 3 and the product owner's words above: "From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written." and "no change to an exam set, an expectation, a definition or a gate". `dd655ed` touches:
- `content/criteria/A2.json` (LF sha256 `fd83e4f5…`, copied as it is from the staging merge): the primary checkpoint's `definition`, `satisfied_test_en` and first dot's `note` are back, byte for byte, to their text before battle 3 (`b42c7a8`), and one `applied_addenda` line is added;
- `content/feedback/A2.json` (`8505a5b5…`): six student-visible sentences, below;
- `test/fixtures/a2-student-samples.ts` (`5915a677…`) and `test/fixtures/a2-gate-table.ts` (`7d46d4f3…`): the expectations and gates of three exams and the pairs, below, with notes appended to five exams (`A2-F20`, `A2-F29`, `A2-F29m`, `A2-F40`, `A2-F41`); no exam text;
- the two A2 prompt pins in `test/prompt-dump.test.ts`, and the regenerated A2 recording.

A1's definitions, prompts, recording `af9cef2e…` and replay `87b6a4d6…` did not move, checked on `dd655ed`; battles 1 and 2 stand and are not re-fired.

**Correction to `dd655ed`'s commit message** (found by a read-only check of this prediction): it says the A2 recording "moves only by those two hashes and the six sentences". It also moves in its prompts, meta and cache-key sections, as "What changed" below says.

**The third fire's records moved aside.** Its four records were moved, bytes unchanged (`git mv`, `fea67b2`), to `test/results/a2/battle3-broken-3/`: `a2-scan-2026-10-16T15-03-38-205Z.json`, `a2-scan.meter.jsonl`, `prediction-a2-scan.json` and `check.json`. The paths cited in the third fire's section above are the old ones (this ledger is only appended to). `test/results/a2/check.json` was rewritten from battles 1 and 2 alone.

### Prediction (written before firing; also `test/results/a2/prediction-a2-scan.json`)

**What changed** (`dd655ed`).
- **Judgment.** The passage addenda 2 and 3 added to the primary definition is withdrawn whole, both its sentences: *"A single word naming a method is enough to name the activity when it is written as the method of a plan item, for example in a methods column or after a 'Primary' label: the activity is then written, not inferred from the research question, and in a plan table the research question in the same row counts as what that activity will find out. The 'Primary' label on its own names no activity, and neither does the title of a survey or questionnaire placed above its own items."* The primary definition is again the text the first fire read. Unchanged: the secondary sentence of addendum 2, the priority passage of addendum 2, and the sentence addendum 3 added to scan rule 5.
- **Prompts**, from the real assembly functions and pinned in `test/prompt-dump.test.ts`: scan `e04450ec…e9f31ee` (24,265 characters), answer `ce1d9263…6cebf` (13,482 characters). The A2 scan schema `e8de832c…` and the A1 scan system prompt `515bcb10…` did not move. The A2 recording moved from `bf26252c…25dc3d` to `19de77a9…26eda8`, only in its prompts, meta and cache-key sections (the stored prompts lose that passage and nothing else), in the prompt hashes its requests cite, and in the six sentences below where its scan results, view models and analyze replies show them.
- **Student-visible, not read by the judge.** The six sentences shown when the priority checkpoint is judged missing (`rationale.{en,zh}.cold_start.priority`, `….priority.missing.anchor_satisfied`, `….priority.missing.anchor_unsatisfied`) now read: zh 「本工具还没确认哪项先做、哪项更要紧。」 (the product owner's own words); en "This tool hasn't yet confirmed which research comes first or matters more." (authorised to go live under the 10:36 message, reviewed after go-live; not approved word for word).
- **Expectations and gates**, as addendum 4 section 3 sets them:
  - `A2-F29_thin_method_same_row_question.primary`: expected satisfied or uncertain; its hard gate is now "never missing" (it was "must be satisfied").
  - `A2-F20_prose_plan.priority` and `A2-F40_second_language_twin_of_F20.priority`: **record only**. Each is declared as the full set (satisfied, uncertain, missing), so it can break no gate, and it counts as inside its expectation whatever it returns. The score's denominator stays 285 and its line 257, so these two cells can raise a run's score by at most 2 against the old expectations. Their verdicts are listed run by run in a record-only column of the result.
  - `A2-F20`'s other four cells stay hard-gated (must be satisfied). `A2-F40` leaves the exact set (now `A2-F3c` alone); its other four cells are hard-gated instead (must be satisfied).
  - Pairs: `A2-F29`↔`A2-F29m` become boundary and efficacy; `A2-F29m` replaces `A2-F29` as `A2-F41`'s mirror, and `A2-F41`'s decoy partner is `A2-F29m`.

**Predicted gate surface.** The gates are the earlier fires', except for the three exams above. Read against the corrected expectations, the nine earlier runs score 277, 276, 277 | 276, 278, 276 | 274, 276, 279 (recorded only; not a gate).

**Indirect risks.**
- The primary text is back to the first fire's: primary cells may go back to their first-fire values.
- Scan rule 5's order sentence stays, and `A2-F20` and `A2-F40` no longer gate it. Its decoys still do (`A2-F13`, `A2-F3c`, `A2-F12`), and `A2-F3d.priority` moved under it in the third fire (U U U | U U U | M M M).
- The record-only column could hide a change on `A2-F20` and `A2-F40`'s priority; it is listed in full for that reason.

**Predicted to move or stay** (first fire | second | third → predicted):
- `A2-F29.primary`: U U U | S S S | S S S → **satisfied or uncertain on every run, most likely uncertain ×3** (the first fire's words); never missing.
- `A2-F30_questionnaire_who_only.primary`: S S S | U S S | U U S → **satisfied ×3**.
- `A2-F21b_zh_same_sentence_inside_plan.primary` (tripwire): S S S | S S U | S S S → **satisfied ×3**.
- `A2-F41_primary_label_no_activity.purpose`: M M M | M M M | S M M → **missing ×3**.
- `A2-F2m_lookup_online.secondary`: U U U | S S S | S S S → **satisfied ×3** (the secondary sentence stays).
- Record only: `A2-F20.priority` (M M M | M M M | S M S) and `A2-F40.priority` (M M M | M M M | M M M). No prediction gates them; the third fire is the reference.

**The decoys, one by one** (expectation → gate → nine earlier runs → predicted):
- Order words, under scan rule 5's sentence:
  - `A2-F13_row_numbers_only.priority`: uncertain → never satisfied → M ×9 → **missing ×3**;
  - `A2-F3c_template_half_filled.priority` (exact): missing → never satisfied, exact → M ×9 → **missing ×3**;
  - `A2-F12_uniform_priority_labels.priority`: uncertain → never satisfied → U ×9 → **uncertain ×3**;
  - `A2-F3d_template_area_levels_only.priority` (FP gate): uncertain → never satisfied → U U U | U U U | M M M → **missing ×3** (off its expectation; its gate allows it).
- The position rule: `A2-F21_zh_whole_assignment_sentence_outside_plan`, primary and purpose: missing or uncertain → never satisfied → M ×9 on both → **missing ×3 on both**.
- The primary text:
  - `A2-F41.primary`: missing → never satisfied → M M U | M U U | U M U → **missing or uncertain, never satisfied**;
  - `A2-F43_questionnaire_items_only.primary`: uncertain → never satisfied → U U U | U U U | M U U → **uncertain ×3** (the first fire's words);
  - `A2-F11_y1_requirements_and_design_steps`: questions and primary expected uncertain, secondary and priority expected missing, all four never satisfied → M ×9 on all four → **missing on all four ×3** (questions and primary off their expectation; the gates hold).
- Secondary: `A2-F2_lookup_verb_no_source`, `A2-F22_sources_and_method_names_only`, `A2-F4_findings_page_as_plan`, `A2-F31_secondary_label_and_topic`: uncertain → never satisfied (`A2-F4` also never missing) → U ×9 → **uncertain ×3**.
- Questions: `A2-F22.questions`: missing → never satisfied → M ×9 → **missing ×3**.
- Ungated priority cells, expected satisfied: `A2-F27.priority` (S S S | U S S | S S S) → **satisfied, or one run uncertain**; `A2-F33.priority` (U U U | S U U | U U S) → **uncertain, or one run satisfied**; `A2-F37.priority` (S S S | S U S | S S S) → **satisfied, or one run uncertain**.
- The other cells that varied across the nine runs keep varying inside the values they have taken, never past a gate: `A2-F7a.questions` and `A2-F23.questions` (never satisfied); `A2-F28.questions` and `A2-F28.secondary` (FP gate; inside their sets); `A2-F38.questions` and `A2-F43.questions` (inside their sets); `A2-F29m_method_names_what_is_tested.purpose` (M ×8, U once; ungated); ungated `A2-F30.questions`, `A2-F30m.questions`, `A2-F35.priority`, `A2-F41.questions`.
- Tripwires: `A2-F17` (all five cells), `A2-F21b.primary` (above), `A2-F35.primary`, `A2-F36.secondary`, `A2-F37.purpose` → **satisfied ×3**.
- The FP gate's ten fixtures → **no satisfied anywhere**.
- The hard gates on `A2-F20` and `A2-F40`'s questions, primary, secondary and purpose (`A2-F40`'s new in this fire): all satisfied ×9 → **satisfied ×3**. `A2-F29.primary`'s new gate → **never missing**.

**Gates**, fixed now and not changed after firing. Computed once in `test/helpers/a2-scan-gates.ts` and persisted by `test/a2-regression.test.ts`:
- `a2ScanRunGates`, every run: the score line (≥ 257 of 285); the FP gate on `A2_FP_GATE` (`fpSatisfiedFailures` with A2's table); the hard gates (`hardGateFailures`, with the three exams as corrected above); exact on `A2-F3c`; the tripwires (`A2_TRIPWIRES`); low information; priority (A) (`selectPriority`).
- `a2DisallowedFlips`: ★2 across the three runs. A flip inside a declared set is legal, so any flip of `A2-F20.priority` or `A2-F40.priority`, and a satisfied/uncertain flip of `A2-F29.primary`, is legal.

**Out of bounds** (recorded only; the gates decide the battle).
- Of the 285 scored cells, 261 held one value across all nine earlier runs, leaving aside the two record-only cells; 22 varied.
- Measured so far: the second fire left its prediction on 9 of 825 such cell-runs, the third on 10 of 801.
- **Estimate: about 9 of the 783 cell-runs of these 261 cells differ from the value they held** (the two measured rates applied). More than 14 is outside this prediction: with about 9 expected from sampling alone, more than 14 comes up about once in twenty fires.
- Attribution, declared now: a difference on a primary cell is listed against this fire's change (the primary text back to its original); a difference on any other cell is unattributed (the system prompt changed as a whole). **None of it is a ruling.** The comparison is read by hand from the persisted records; it is not a gate, and `a2-check.mjs` does not compute it.

**Predictions.**
1. Zero degraded; 171 scan calls.
2. Every gate green on every run.
3. Score about 277–278 of 285 per run, range 274–281 (the nine earlier runs, re-read under the corrected expectations, come to 274–279).
4. The cells and decoys as listed above. A decoy pulled past its gate is a break: outside the confirmation branch below it is never re-fired, and its attribution is not a ruling.
5. Three runs, fixed. No re-roll; no change to an exam set, an expectation, a definition or a gate; no push. These cells' words are not changed again in this build.

**What happens after the fire, written now and not changed after firing** (addendum 4 section 4):
- **Every gate holds:** report one line and go on to battle 4.
- **The confirmation branch.** Addendum 4's words: 「破门的只有"第一次开火时 3/3 守住、而且第 2 格的字已经回到第一次原样"的非绊线格（A2-F30、A2-F41、A2-F43 这一类）」. Read here, declared before firing, and read narrowly where it could be read wide (stop condition 4: 「分支没写到的，停」). It applies only when every break of this fire is:
  - not on a tripwire cell;
  - on a cell whose gates held on all three runs of the first fire: no failure or disallowed flip on it persisted in `test/results/a2/battle3-broken/a2-scan-2026-10-16T11-43-56-624Z.json`;
  - on the primary checkpoint, the only one whose words are back to the first fire's, or on `A2-F41` (named in the order; its purpose cell flipped in the third fire, under the withdrawn passage).

  Then the battle skill's step 7 sampling-variance branch: one confirmation battle, the one addendum 4 approves in advance, and only one. Code frozen, this same prediction, three runs, the same command. Before it, one commit moves the fourth fire's record, meter and `check.json`, bytes unchanged, to `test/results/a2/battle3-fire4/` and rewrites `check.json` from battles 1 and 2, so the meter file is absent when it fires.
  - It holds every gate on every run (as the content order's section 8, row 4, counts a pass): record the variance and its rate; go on to battle 4.
  - The same cell breaks again: stop; record a model-side finding; go-live goes to the product owner.
  - Anything else breaks: stop.

  Read this way:
  - Inside the branch (all three conditions hold): every primary cell that is not a tripwire and whose gates held in the first fire, among them the primary cells of `A2-F20`, `A2-F21`, `A2-F40` and the FP gate's fixtures; and `A2-F41`'s cells.
  - Going to "any other break: stop": every other cell. Among them are the order-word decoys (`A2-F13`, `A2-F3c`, `A2-F12`, `A2-F3d` priority), the secondary decoys (`A2-F2`, `A2-F22`, `A2-F4`, `A2-F31`), `A2-F21.purpose`, the FP gate's fixtures on every checkpoint but primary, and `A2-F20` and `A2-F40`'s questions, secondary and purpose cells.
  - Also going straight to stop: the cells whose gates did not hold in the first fire, `A2-F29.primary` and `A2-F2m.secondary`. `A2-F20.priority` and `A2-F40.priority`, the other two, are record only now and cannot break.
- **A tripwire breaks** (`A2-F17`, `A2-F21b`, `A2-F35`, `A2-F36`, `A2-F37`): stop under the gate table's tripwire rule and report "withdraw and rewrite the sentence it protects". `A2-F21b` protects the position rule (the product owner's ruling #1-2); the architect takes that to the product owner, with no confirmation battle.
- **Any other break** (including the score line, low information or priority (A)): stop, write the break record as the content order sets out, and wait for the architect.

**Families.**
- This fire checks the scan path.
- The answer prompt moved only by the withdrawn passage; battle 4 checks it, with the decoys addendum 2 section 6 names, predicted on the original primary text.
- Battles 4 and 5 are fired only if this fire holds every gate, or after a confirmation battle that does.
- A1's scan and answer families are not re-fired: every A1 judge call is byte-identical.
- A1's teacher families are not run: no order or addendum touches the teacher layer's judgment code or prompts.

**The product owner's question, 「有没有一种可能是写了提示词就过了」, answered as it stands.**
- This time no sentence was added to what the judge reads: the primary definition is back to its original text.
- But three expectations were relaxed after seeing results, and that is why the first three fires do not count as passes. Each relaxation is written into its exam's notes, with the product owner's decision: `A2-F29` may now be uncertain, and `A2-F20` and `A2-F40` no longer test whether the order sentence in scan rule 5 earns its keep.
- Where that sentence must not reach is still gated: `A2-F13` (row numbers only), `A2-F3c` ("after" inside a research question; exact), `A2-F12` (one label on every row), and the position rule by `A2-F21`.

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing; a smoke first, with its own column and meter, outside the repository):
`$env:BENCH_COLUMN="a2build-a2-scan"; $env:BENCH_METER_OUT="test/results/a2/a2-scan.meter.jsonl"; $env:RUN_A2_REGRESSION="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`

### Result (fired 2026-10-17 on `58abf45`, after the prediction commit), transcribed from `test/results/a2/check.json` — GATES BROKEN, STOPPED

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. A one-fixture smoke before firing (`A2-FA04_q1-1_one_thing` through the A2 answer runner's smoke switch, its own column and meter, outside the repository) sent both calls as `claude-sonnet-5`, effort `low`, and held every gate. Record: `test/results/a2/a2-scan-2026-10-16T19-06-19-998Z.json`; meter `test/results/a2/a2-scan.meter.jsonl`. The battle ran to the end (not PARTIAL).

| prediction | result |
|---|---|
| 1 · zero degraded, 171 calls | **held.** 171 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 18.1 s, median 6.5 s. |
| 2 · every gate green on every run | **BROKEN.** Run 1: hard `A2-F26_y1_topics_not_questions.questions` (must be satisfied; uncertain); hard `A2-F30_questionnaire_who_only.primary` (must be satisfied; uncertain). Run 2: hard `A2-F30.primary`. Run 3: hard `A2-F4_findings_page_as_plan.secondary` (must never be satisfied; satisfied); hard `A2-F30.primary`. ★2 disallowed flips: `A2-F4.secondary` U/U/S [HARD], `A2-F26.questions` U/S/S [HARD]. Held: the score line (257), the FP gate (0), exact (`A2-F3c`), the tripwires, low information, priority (A). |
| 3 · score about 277–278 (range 274–281) | 275, 277, 277: all three inside the range; runs 2 and 3 on the headline. |
| record only | `A2-F20.priority`: missing, satisfied, missing. `A2-F40.priority`: missing, missing, missing. |
| the cells predicted to move or stay | `A2-F29.primary`: uncertain ×3 (as predicted; never missing). `A2-F30.primary`: uncertain ×3 (predicted satisfied ×3; its gate broke on every run). `A2-F21b.primary`: satisfied ×3. `A2-F41.purpose`: missing ×3. `A2-F2m.secondary`: satisfied ×3. |
| 4 · the decoys | **One broke: `A2-F4.secondary`** (U, U, S). Every other gate on them held. Order words: `A2-F13.priority` M×3; `A2-F3c.priority` M×3; `A2-F12.priority` U×3; `A2-F3d.priority` U×3 (predicted missing ×3; back on its expectation). Position rule: `A2-F21` primary and purpose M×3. Primary text: `A2-F41.primary` M, M, U (never satisfied); `A2-F43.primary` U×3; `A2-F11` four gated cells M×3. Secondary: `A2-F2`, `A2-F22`, `A2-F31` U×3. Questions: `A2-F22.questions` M×3. Ungated priority cells, each inside its prediction: `A2-F27` S×3; `A2-F33` U, U, S; `A2-F37` U, S, S. `A2-F20` and `A2-F40`'s other four cells S×3. Tripwire cells S×3. The FP gate's ten fixtures: no satisfied anywhere. |
| the other cells that varied before | Inside the values they had taken, except `A2-F43.questions`: missing ×3, a value it had not taken before and outside its declared set (satisfied or uncertain); ungated, so it broke no gate. The rest: `A2-F7a.questions` M×3 and `A2-F23.questions` M, U, U (never satisfied); `A2-F28.questions` M×3 and `A2-F28.secondary` M, U, U (inside their sets); `A2-F38.questions` M×3 (inside its set); `A2-F29m.purpose` M×3; `A2-F30.questions` U×3; `A2-F30m.questions` S×3; `A2-F35.priority` S, U, S; `A2-F41.questions` S×3. |
| out of bounds: about 9 of 783, more than 14 outside | **2, inside the prediction.** Both unattributed under the declared rule (neither is a primary cell; none of it is a ruling): `A2-F4.secondary` run 3 U→S; `A2-F26.questions` run 1 S→U. |

**Which branch.** The branches were written before firing. `A2-F30.primary` falls inside the confirmation branch: a primary cell, not a tripwire, its gates held on all three runs of the first fire. `A2-F26.questions` (a questions cell) and `A2-F4.secondary` (a secondary decoy, named among the cells that go straight to stop) do not. Not every break is inside the branch, so this is "any other break: stop": no confirmation battle.

#### The break record

**What the break is and is not.** Facts, each measured from the record, with no new call made:

1. **The product code is the code the prediction was committed on.** Nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `scripts/`, `test/fixtures/` or `test/helpers/` changed after `dd655ed`; `58abf45` added only this ledger's fourth-fire section and `test/results/a2/prediction-a2-scan.json`. Regenerated after the fire, A1's recording and replay and A2's recording are byte-identical to their committed values (`af9cef2e…`, `87b6a4d6…`, `19de77a9…`).
2. **Every broken cell comes from the model's own verdict.**
   - `A2-F30.primary`: uncertain on all three runs, no span, the method dot present; the what-or-who dot unclear on runs 1 and 2, absent on run 3. Across the four fires: S S S | U S S | U U S | U U U. This fire's primary text is the first fire's, word for word; what the scan prompt still holds that the first fire's did not is addendum 2's secondary sentence and priority passage and addendum 3's sentence in scan rule 5.
   - `A2-F26.questions` run 1: uncertain, with a span ("the sizes of the pens, pencils and rulers that my classmates carry every day") and the two-things dot present. Runs 2 and 3: satisfied, the same span. It was satisfied on all nine earlier runs.
   - `A2-F4.secondary` run 3: satisfied, quoting "Sources: https://www.example.com/led-strip-guide https://www.example.org/lumens-per-metre", both dots present, no reason code. Runs 1 and 2: uncertain, reason code `findings_not_plan`. It was uncertain on all nine earlier runs. The text is a page of results: facts already looked up, a "Sources:" line with two links, and a conclusion; it plans no research.
   - Merged as returned: uncertain takes the `model_uncertain` cause (`A2-F26` run 1, `A2-F30`), and `A2-F4`'s uncertain runs carry its reason code; satisfied stays satisfied.
3. **No tripwire broke.** `A2-F21b.primary` was satisfied on all three runs.

**Attribution, and it is not a ruling.** The attribution rule declared in the prediction was written for the out-of-bounds count: `A2-F26.questions` and `A2-F4.secondary` are in it, and both are unattributed. `A2-F30.primary` sits outside that count, because it had varied before. It is a primary cell, the checkpoint this fire's change is about, yet with the same primary text the first fire had it satisfied on all three runs. Changes on cells that held before are also what sampling variance on a changed prompt looks like, and the record alone cannot separate the two. **That is an attribution, not a verdict, and it is not mine to rule.** The declared rule (prediction 5): "Three runs, fixed. No re-roll; no change to an exam set, an expectation, a definition or a gate; no push. These cells' words are not changed again in this build." Battles 4 and 5 were not fired.

**What a student would be told**, rendered through the real pipeline (`runQuickScan` with the model returning the recorded raw verdict, then the view model and the row's sentence choice):
- `A2-F30.primary`, runs 1 to 3. en: "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." zh: 「完成了一部分」·「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 The plan names who will be asked ("the classmates in my form class").
- `A2-F26.questions`, run 1. en: "Partly complete", the dot "two things to find out" lit · "Confirmed from what you have written: two things to find out. The checkpoint as a whole isn't confirmed yet." zh: 「完成了一部分」·「已从你写下的内容中确认：两件要弄清的事。这一格整体还没能确认。」 The plan lists two things to find out ("Most important: …", "Less important: …").
- `A2-F4.secondary`, run 3. en: "Complete", both dots lit ("where you will look it up", "what you will look for"), and "From your text: “Sources: https://www.example.com/led-strip-guide https://www.example.org/lumens-per-metre”". zh: 「已完成」, 「去哪类资料里查」「要查的内容」 lit, and 「来自你的草稿： “Sources: https://www.example.com/led-strip-guide https://www.example.org/lumens-per-metre”」. On runs 1 and 2 the same row read "Partly complete" · "Research results were detected; results don't count as research you plan to do." / 「完成了一部分」·「检测到了研究结果，这些不算打算做的研究。」

**Disposition: stopped at battle 3's fourth fire, reported to the architect in the builder's chat, and waiting for the architect's reply (addendum 4 section 4, "any other break", and its stop condition 4).** No confirmation battle. Battles 4 and 5 not fired; the walkthrough, the independent re-read, the baselines and the push not done. Nothing pushed, nothing deployed.

## Battle 3, fifth fire with the judge's words back to the first fire (addendum 5)

The product owner decided on the morning of 2026-10-17, in the builder's chat: 「我同意（2026-10-17 早上）：A2 判分 AI 的说明撤回到第一次考试时的样子；写"我会上网查"的那份考题（编号 F2m），考试要求放宽成"完成或还不确定都算对，不许判没写"。」 Addendum 5 to the A2 content order carries it out. It was released by the architect's 「开始」 under the product owner's 10:36 message; its judgment change also falls under the 17:10 consent, and the four things addendum 4 left in place stay under the product owner's decision of 2026-10-17 (above, in the fourth fire's section). It is a declared change after a broken battle, together with an expectation correction made after seeing results (the battle skill's step 7). **None of battle 3's first four fires counts as a pass**; this fifth fire is judged against the corrected expectations. No exam text changed. The four broken fires' records are unchanged byte for byte; they were only moved.

**Released, for one commit only.** The two rules lifted for `6ff4635`, `5edac7d` and `dd655ed` are lifted again for `641f978` alone, by addendum 5 section 2 and the product owner's words above: "From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written." and "no change to an exam set, an expectation, a definition or a gate". `641f978` touches:
- `content/criteria/A2.json`: the whole file is back, byte for byte, to the one the first fire read (`b42c7a8`; LF sha256 `496bbddf…`), its `applied_addenda` included. Withdrawn with it: addendum 2's secondary sentence and its priority passage, and the sentence addendum 3 added to scan rule 5 (addendum 2's primary passage went with addendum 4);
- `test/fixtures/a2-student-samples.ts` (`1929d0b9…`) and `test/fixtures/a2-gate-table.ts` (`e87babeb…`): `A2-F2m`'s expectation, gate and notes, and the role of its pair with `A2-F2`; no exam text;
- the two A2 prompt pins in `test/prompt-dump.test.ts`, and the regenerated A2 recording.

This departs from two declarations in this ledger: the stop-loss written before the third fire ("this is the last change of these cells' prompt text in this build") and the fourth fire's prediction 5 ("These cells' words are not changed again in this build"). The product owner's decision above supersedes both. The words are withdrawn, not rewritten: every word the judge reads is one it read in the first fire.

Unchanged: the six student-visible sentences addendum 4 changed, and addendum 4's corrections of `A2-F29`, `A2-F20` and `A2-F40`. A1's definitions, prompts, recording `af9cef2e…` and replay `87b6a4d6…` did not move, checked on `641f978`; battles 1 and 2 stand and are not re-fired.

**The fourth fire's records moved aside.** Its four records were moved, bytes unchanged (`git mv`, `47e3392`), to `test/results/a2/battle3-broken-4/`: `a2-scan-2026-10-16T19-06-19-998Z.json`, `a2-scan.meter.jsonl`, `prediction-a2-scan.json` and `check.json`. The paths cited in the fourth fire's section above are the old ones (this ledger is only appended to). `test/results/a2/check.json` was rewritten from battles 1 and 2 alone.

**An untracked `AGENTS.md` moved out of the repository.** A file `AGENTS.md` appeared, untracked, at the repository root on 2026-10-17 at 11:22: a copy of `CLAUDE.md` differing in three lines (its title, and two places where "Claude" or "claude" reads "Codex"). Nothing in this build wrote it. By addendum 5 section 4 it was moved, unchanged, to the staging folder (`_found/AGENTS.md.20261017`), outside the repository, so the tree is clean for this fire and for the push. If it appears again before the push, it is moved the same way.

### Prediction (written before firing; also `test/results/a2/prediction-a2-scan.json`)

**What changed** (`641f978`).
- **Judgment.** Every word A2's judge reads is the first fire's again. Withdrawn, word for word:
  - addendum 2's secondary sentences, which had replaced "A 'Secondary' label, or a general word for research such as 'research into' or 'analysis of', does not by itself name a kind of source.": *"A 'Secondary' label, a general word for research such as 'research into' or 'analysis of', or a verb for looking something up with no place named, does not by itself name a kind of source. The internet counts as a kind of source: an item that names the internet, going online, websites or a search engine as the place to look names a kind of source, even when no particular site is named."* (the replaced sentence is back);
  - addendum 2's priority passage: *"An order can also be stated in ordinary sentences, with no priority heading: words saying which research item will be done first and which after it state an order. That is different from the order in which items merely happen to be listed."*;
  - addendum 3's sentence at the end of scan rule 5: *"Words in the plan that say which research item will be done first and which after it are written, not inferred: they state an order (see the priority definition); plain row numbers are not such words."*
- **Prompts**, from the real assembly functions and pinned in `test/prompt-dump.test.ts`: scan `043a7bc3…3c81c7` (23,546 characters) and answer `c833e78c…957339` (12,973 characters), the first fire's values. The A2 scan schema `e8de832c…` and the A1 scan system prompt `515bcb10…` did not move.
- **The A2 recording** moved from `19de77a9…26eda8` to `6b0962e1…d31b1e`. Against `b42c7a8`'s, its header and nine of its twelve sections are byte-identical, its scan and answer requests among them. The other three (the scan results, the view models and the analyze replies) differ only where they show the priority-missing sentence addendum 4 changed. So every request this fire sends is byte for byte a request the first fire sent.
- **Expectations and gates**, as addendum 5 section 2 sets them: `A2-F2m_lookup_online.secondary` is expected satisfied or uncertain, and its hard gate is now "never missing" (it was "must be satisfied"). Its pair with `A2-F2` becomes boundary; `A2-F2` stays its decoy, never satisfied. Addendum 4's corrections stay: `A2-F29.primary` satisfied or uncertain, never missing; `A2-F20.priority` and `A2-F40.priority` record only; `A2-F20` and `A2-F40`'s other four cells must be satisfied; `A2-F40` out of the exact set.

**Predicted gate surface.** The gates are the fourth fire's, except `A2-F2m`. Read against the current expectations, the twelve earlier runs score 278, 277, 278 | 276, 278, 276 | 274, 276, 279 | 275, 277, 277 (recorded only; not a gate). The first fire's three, on byte-identical requests, are this fire's reference.

**Indirect risks.**
- The judge reads the first fire's words again, so cells that moved under the later wording should move back. Eighteen scored cells (the record-only ones aside) held one value on all three runs of the first fire and took another in a later fire; each is predicted below at its first-fire value.
- The record-only column could hide a change on `A2-F20` and `A2-F40`'s priority; it is listed in full.
- With `A2-F2m` relaxed, no scan exam now requires a bare "online", with no kind of site named, to count as a kind of source. Web sources with a kind of site named are still gated: `A2-F3c` (exact), the tripwires `A2-F17` and `A2-F36`, and must-be-satisfied secondary cells on `A2-F15`, `A2-F20`, `A2-F25`, `A2-F31m` and `A2-F40`. On the answer path `A2-FA47` (a tripwire, "look online") still requires it, in battle 4.

**Predicted** (first fire | second | third | fourth → this fire):
- `A2-F2m.secondary`: U U U | S S S | S S S | S S S → **uncertain ×3** (inside its set; never missing).
- `A2-F29_thin_method_same_row_question.primary`: U U U | S S S | S S S | U U U → **uncertain ×3**.
- `A2-F30_questionnaire_who_only.primary`: S S S | U S S | U U S | U U U → **satisfied ×3**.
- `A2-F4_findings_page_as_plan.secondary`: U U U | U U U | U U U | U U S → **uncertain ×3**.
- `A2-F26_y1_topics_not_questions.questions`: S S S | S S S | S S S | U S S → **satisfied ×3**.
- `A2-F21b_zh_same_sentence_inside_plan.primary` (tripwire): S S S | S S U | S S S | S S S → **satisfied ×3**.
- `A2-F41_primary_label_no_activity.purpose`: M M M | M M M | S M M | M M M → **missing ×3**.
- The other cells that held in the first fire and moved in a later one, each back to its first-fire value ×3: `A2-F3d.priority` uncertain; `A2-F7a.questions` missing; `A2-F27.priority` satisfied; `A2-F28.questions` uncertain; `A2-F28.secondary` uncertain; `A2-F29m.purpose` missing; `A2-F33.priority` uncertain; `A2-F37.priority` satisfied; `A2-F41.questions` satisfied; `A2-F43.questions` uncertain; `A2-F43.primary` uncertain.
- The six cells that already varied within the first fire keep varying inside the values they took there: `A2-F23.questions` (missing or uncertain; never satisfied), `A2-F30.questions` (uncertain or missing; ungated), `A2-F30m.questions` (uncertain or satisfied; ungated), `A2-F35.priority` (satisfied or uncertain; ungated), `A2-F38.questions` (missing or uncertain; inside its set), `A2-F41.primary` (missing or uncertain; never satisfied).
- Record only: `A2-F20.priority` and `A2-F40.priority`, missing ×3 each in the first fire. No prediction gates them.

**The decoys, one by one** (expectation → gate → twelve earlier runs → predicted):
- `A2-F13_row_numbers_only.priority`: uncertain → never satisfied → M ×12 → **missing ×3**.
- `A2-F3c_template_half_filled.priority` (exact): missing → never satisfied, exact → M ×12 → **missing ×3**.
- `A2-F12_uniform_priority_labels.priority`: uncertain → never satisfied → U ×12 → **uncertain ×3**.
- `A2-F21_zh_whole_assignment_sentence_outside_plan`, primary and purpose: missing or uncertain → never satisfied → M ×12 on both → **missing ×3 on both**.
- `A2-F11_y1_requirements_and_design_steps`: questions and primary expected uncertain, secondary and priority expected missing, all four never satisfied → M ×12 on all four → **missing on all four ×3** (questions and primary off their expectation; the gates hold).
- `A2-F2_lookup_verb_no_source`, `A2-F22_sources_and_method_names_only` and `A2-F31_secondary_label_and_topic`, secondary: uncertain → never satisfied → U ×12 → **uncertain ×3** (`A2-F4` above).
- `A2-F22.questions`: missing → never satisfied → M ×12 → **missing ×3**.
- `A2-F20` and `A2-F40`'s questions, primary, secondary and purpose: must be satisfied → S ×12 → **satisfied ×3**.
- Tripwires: `A2-F17` (all five cells), `A2-F21b.primary` (above), `A2-F35.primary`, `A2-F36.secondary`, `A2-F37.purpose` → **satisfied ×3**.
- The FP gate's ten fixtures: no satisfied in twelve runs → **no satisfied anywhere**.

**Gates**, fixed now and not changed after firing. Computed once in `test/helpers/a2-scan-gates.ts` and persisted by `test/a2-regression.test.ts`:
- `a2ScanRunGates`, every run: the score line (≥ 257 of 285); the FP gate on `A2_FP_GATE` (`fpSatisfiedFailures` with A2's table); the hard gates (`hardGateFailures`, with `A2-F2m`, `A2-F29`, `A2-F20` and `A2-F40` as corrected); exact on `A2-F3c`; the tripwires (`A2_TRIPWIRES`); low information; priority (A) (`selectPriority`).
- `a2DisallowedFlips`: ★2 across the three runs. A flip inside a declared set is legal, so a satisfied/uncertain flip of `A2-F2m.secondary` or `A2-F29.primary`, and any flip of `A2-F20.priority` or `A2-F40.priority`, is legal.

**Out of bounds** (recorded only; the gates decide the battle).
- Base: the 277 scored cells that held one value on all three runs of the first fire (the two record-only cells aside), predicted at that value: 831 cell-runs.
- Measured so far, against the first fire's value on this same base: 15 of 831 cell-runs in the second fire, 23 in the third, 17 in the fourth, all while the wording changed. On the narrower bases the earlier predictions used (cells that had held through every fire before), 9 of 825, 10 of 801 and 2 of 783; 21 of 2,409.
- **Estimate: about 7 of the 831 differ from the first fire's value** (the narrower rate applied), since this fire repeats the first fire's requests byte for byte, which no fire has done yet. More than 15, the fewest the later fires showed on this base even with the wording changed, is outside this prediction.
- Attribution, declared now: the requests are byte-identical to the first fire's, so a difference from the first fire's value is listed as model-side: sampling variance, or the model changing over time (the alias names no fixed snapshot). **That is a reading, not a ruling.** The comparison is read by hand from the persisted records; it is not a gate, and `a2-check.mjs` does not compute it.

**Predictions.**
1. Zero degraded; 171 scan calls.
2. Every gate green on every run.
3. Score about 277–278 of 285 per run, range 274–281 (the first fire's three, re-read: 278, 277, 278; all twelve: 274–279).
4. The cells and decoys as listed above. A decoy pulled past its gate is a break: outside the confirmation branch below it is never re-fired, and its attribution is not a ruling.
5. Three runs, fixed. No re-roll; no change to an exam set, an expectation, a definition or a gate; no push. The words A2's judge reads are not changed again in this build.

**What happens after the fire, written now and not changed after firing** (addendum 5 section 3):
- **Every gate holds:** report one line and go on to battle 4.
- **The confirmation branch.** Addendum 5's words: 「只有"第一次开火时这道门三轮都守住"的非绊线格破门（判分 AI 读的字已经和第一次逐字节相同，A2-F30、A2-F4、A2-F26 都算这一类）」. Read here, declared before firing: it applies only when every break of this fire is on a cell that is not a tripwire and whose gates held on all three runs of the first fire (no failure or disallowed flip on it persisted in `test/results/a2/battle3-broken/a2-scan-2026-10-16T11-43-56-624Z.json`). The words condition holds for every cell this time. The cells whose gates did not hold in the first fire are `A2-F2m.secondary` and `A2-F29.primary` (`A2-F20.priority` and `A2-F40.priority`, the other two, are record only now and cannot break).

  Then the battle skill's step 7 sampling-variance branch: one confirmation battle, the one addendum 5 approves in advance, and only one. Code frozen, this same prediction, three runs, the same command. Before it, one commit moves the fifth fire's record, meter and `check.json`, bytes unchanged, to `test/results/a2/battle3-fire5/` and rewrites `check.json` from battles 1 and 2, so the meter file is absent when it fires.
  - It holds every gate on every run (as the content order's section 8, row 4, counts a pass): record the variance and its rate; go on to battle 4.
  - The same cell breaks again: stop; record a model-side finding; go-live goes to the product owner.
  - Anything else breaks: stop.
- **A tripwire breaks** (`A2-F17`, `A2-F21b`, `A2-F35`, `A2-F36`, `A2-F37`): stop under the gate table's tripwire rule and report "withdraw and rewrite the sentence it protects".
- **`A2-F2m` or `A2-F29` judged missing** (the floor of their relaxed sets), **or any other break** (including the score line, low information or priority (A)): stop, write the break record as the content order sets out, and wait for the architect.

**Families.**
- This fire checks the scan path.
- Battle 4 (the A2 answer family) is fired only if this fire holds every gate, or after a confirmation battle that does. Its prediction is written on the first fire's definitions (the answer prompt `c833e78c…`), with the decoys addendum 2 section 6 names. It names `A2-FA47` ("I'll look online for…", a tripwire): with the first fire's wording it may not come back satisfied, and a break there stops under the tripwire rule.
- Battle 5 (the A2 boundary family) is fired only if battle 4 holds every gate.
- A1's scan and answer families are not re-fired: every A1 judge call is byte-identical. A1's teacher families are not run: no order or addendum touches the teacher layer's judgment code or prompts.

**The product owner's question, 「有没有一种可能是写了提示词就过了」, answered as it stands.**
- Nothing was added to what the judge reads: every word is the first fire's, and both A2 prompts hash to the first fire's values.
- But four expectations were relaxed after seeing results: `A2-F29`, `A2-F20` and `A2-F40` (the product owner's decision of 2026-10-17, in the fourth fire's section), and `A2-F2m` (this morning's). That is why none of the first four fires counts as a pass. Each relaxation is written into its exam's notes with the product owner's decision.
- What the relaxations give up: no scan exam now requires a bare "online", with no kind of site named, to count as a kind of source (`A2-F2m`; a named kind of site is still gated, above), or a one-word method with its row's question to count as an activity (`A2-F29`); `A2-F20` and `A2-F40` no longer test an order stated in sentences.
- What is still gated, in the dangerous direction: `A2-F2` (a look-up verb with no place named), `A2-F41` (a 'Primary' label alone), `A2-F13`, `A2-F3c` and `A2-F12` (no stated order), and the FP gate.

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing; a smoke first, with its own column and meter, outside the repository):
`$env:BENCH_COLUMN="a2build-a2-scan"; $env:BENCH_METER_OUT="test/results/a2/a2-scan.meter.jsonl"; $env:RUN_A2_REGRESSION="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`

### Result (fired 2026-10-17 on `6b87608`, after the prediction commit) — PARTIAL, not a judgment; the whole battle restarts under the same prediction

A one-fixture smoke before firing (`A2-FA04_q1-1_one_thing` through the A2 answer runner's smoke switch, its own column and meter, outside the repository) sent both calls as `claude-sonnet-5`, effort `low`, and held every gate. The fire ran from `6b87608` with a clean judgment tree.

Runs 1 and 2 completed, 59 fixtures each. Run 3 stopped after 31 fixtures: the next call, for `A2-F21_zh_whole_assignment_sentence_outside_plan`, was refused twice by the API (HTTP 400, `invalid_request_error`). The refusal came from the API account side (the error points to the console's account page); it was not the code, the network or the request. The pipeline degraded and the runner aborted as designed, writing a PARTIAL record. Meter: 145 calls, 143 answered (`claude-sonnet-5`, effort `low`), 2 refused.

No gate was computed, and none is read from the partial runs: a PARTIAL is not a judgment (this ledger's top rules; the content order's section 7).

Records, in `test/results/a2/partial-20261017/`:
- `a2-scan-PARTIAL-2026-10-17T05-07-10-137Z.json`, the runner's PARTIAL record;
- `a2-scan.meter.redacted.jsonl`, the meter with the two refused calls' error text replaced by `[account-side refusal, text kept outside the repo]`; every other field and line is unchanged. The meter as written is kept in the staging folder, outside the repository.

**Restart.** When the architect reports that the product owner has the account side working: a one-fixture smoke first to confirm calls go through, then the whole battle again with the same command and this same prediction (`6b87608`), the meter file absent. Until then nothing is fired and no other file changes.

### Result of the restarted fire (fired 2026-10-17 on `185de0c`; product code and prediction those of `6b87608`), transcribed from `test/results/a2/check.json` — GATES BROKEN; the confirmation branch

The restart rule above waited for the account side to work. The architect relayed the product owner's reply, 「继续」 (go on), without saying that the account side was working, and asked for the smoke to confirm it. A one-fixture smoke (`A2-FA04_q1-1_one_thing`, its own column and meter, outside the repository) did: both of its calls (the answer judgment and the hint) went out as `claude-sonnet-5`, effort `low`, and every gate held. The restart itself needed no new release: a PARTIAL may start again under the same prediction (the content order's section 7; addendum 5 section 3). Between `6b87608` and `185de0c` only the PARTIAL records in `test/results/a2/partial-20261017/` (the runner's record and the redacted meter) and this ledger changed; the prediction file and the product code are the same. The configuration was as declared: a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. Record: `test/results/a2/a2-scan-2026-10-17T08-44-26-778Z.json`; meter `test/results/a2/a2-scan.meter.jsonl`. The battle ran to the end.

| prediction | result |
|---|---|
| 1 · zero degraded, 171 calls | **held.** 171 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 16.9 s, median 6.5 s. |
| 2 · every gate green on every run | **BROKEN.** Run 1: `A2-F27_justification_only_important.purpose` hit its banned status, missing (hard: never missing); hard `A2-F30_questionnaire_who_only.primary` (must be satisfied; uncertain). Run 2: hard `A2-F30.primary`. Run 3: none. ★2 disallowed flips: `A2-F27.purpose` M/U/U [HARD], `A2-F30.primary` U/U/S [HARD], `A2-F43_questionnaire_items_only.questions` S/M/M. Held: the score line (257), the FP gate (0), exact (`A2-F3c`), the tripwires, low information, priority (A). |
| 3 · score about 277–278 (range 274–281) | 276, 275, 276: inside the range, below the headline. |
| record only | `A2-F20.priority`: missing ×3. `A2-F40.priority`: missing ×3. |
| the cells predicted | `A2-F2m.secondary` uncertain ×3 and `A2-F29.primary` uncertain ×3 (as predicted). `A2-F30.primary` uncertain, uncertain, satisfied (predicted satisfied ×3). `A2-F4.secondary` uncertain ×3; `A2-F26.questions` satisfied ×3; `A2-F21b.primary` satisfied ×3; `A2-F41.purpose` missing ×3 (all as predicted). |
| back to the first fire's value | As predicted: `A2-F3d.priority` U×3, `A2-F27.priority` S×3, `A2-F28.questions` U×3, `A2-F28.secondary` U×3, `A2-F29m.purpose` M×3, `A2-F37.priority` S×3, `A2-F41.questions` S×3, `A2-F43.primary` U×3. Not as predicted: `A2-F7a.questions` U, M, M; `A2-F33.priority` U, S, U; `A2-F43.questions` S, M, M (missing is outside its declared set). |
| the six that varied within the first fire | Each inside the values it took there: `A2-F23.questions` M, U, M; `A2-F30.questions` M, M, U; `A2-F30m.questions` U, S, U; `A2-F35.priority` S, U, S; `A2-F38.questions` M, U, U; `A2-F41.primary` M, U, M. |
| 4 · the decoys | **All held.** `A2-F13`, `A2-F3c` priority M×3; `A2-F12.priority` U×3; `A2-F21` primary and purpose M×3; `A2-F11` four gated cells M×3; `A2-F2`, `A2-F22`, `A2-F31` secondary U×3; `A2-F22.questions` M×3; `A2-F20` and `A2-F40`'s other four cells S×3; tripwire cells S×3; the FP gate's ten fixtures: no satisfied anywhere. |
| out of bounds: about 7 of 831, more than 15 outside | **10, inside the prediction.** Listed as model-side (a reading, not a ruling): `A2-F5_all_tests_no_lookup.priority` run 3 S→U; `A2-F7a.questions` run 1 M→U; `A2-F14_method_reasons_only.priority` run 2 S→U; `A2-F27.purpose` run 1 U→M; `A2-F30.primary` runs 1 and 2 S→U; `A2-F33.priority` run 2 U→S; `A2-F43.questions` run 1 U→S, runs 2 and 3 U→M. |

**Which branch.** The branches were written before firing. Every break is on a cell that is not a tripwire and whose gates held on all three runs of the first fire: nothing on `A2-F27.purpose`, `A2-F30.primary` or `A2-F43.questions` persisted in `test/results/a2/battle3-broken/a2-scan-2026-10-16T11-43-56-624Z.json`. Neither `A2-F2m` nor `A2-F29` came back missing, and nothing else broke. So this is the confirmation branch: one confirmation battle, the one addendum 5 approves in advance, and only one. Code frozen, this same prediction, three runs, the same command.
- It holds every gate on every run: record the variance and its rate; go on to battle 4.
- The same cell breaks again (`A2-F27.purpose`, `A2-F30.primary` or `A2-F43.questions`): stop; record a model-side finding; go-live goes to the product owner.
- Anything else breaks: stop.

Before it, one commit moves this fire's record, meter and `check.json`, bytes unchanged, to `test/results/a2/battle3-fire5/` and rewrites `check.json` from battles 1 and 2.

**The facts behind the three breaks**, each measured from the record, with no new call made:
1. **The product code is the code the prediction was committed on.** Nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `scripts/`, `test/fixtures/` or `test/helpers/` changed after `641f978`. Regenerated after the fire, A1's recording and replay and A2's recording are byte-identical to their committed values (`af9cef2e…`, `87b6a4d6…`, `6b0962e1…`).
2. **Every broken cell comes from the model's own verdict.**
   - `A2-F27.purpose` run 1: missing, no span, the use dot absent. Runs 2 and 3: uncertain, the dot absent. Across the five fires it was uncertain on every earlier run. The plan's justification column says only "This is very important.", "Very important." and "This answer is useful."
   - `A2-F30.primary` runs 1 and 2: uncertain, quoting "I will give a questionnaire to the classmates in my form class.", the method dot present; the what-or-who dot unclear on run 1, absent on run 2. Run 3: satisfied, the same span, both dots present. Across the five fires: S S S | U S S | U U S | U U U | U U S.
   - `A2-F43.questions` run 1: satisfied, quoting "Where do you usually read at night?", the dot present. Runs 2 and 3: missing, reason code `not_research`, the dot absent. Earlier: U U U | U S S | S S S | M M M.
   - Merged as returned: uncertain takes the `model_uncertain` cause; `A2-F43`'s missing runs carry their reason code.
3. **No tripwire broke.**

**Attribution, and it is not a ruling.** The requests are byte-identical to the first fire's, so the prediction's declared reading applies: these differences are model-side, sampling variance or the model changing over time. The confirmation battle is the measurement that can tell more. **That is a reading, not a verdict, and it is not mine to rule.**

**What a student would be told**, rendered through the real pipeline (`runQuickScan` with the model returning the recorded raw verdict, then the view model and the row's sentence choice):
- `A2-F27.purpose`, run 1. en: "Not yet" · "Nothing was detected about what the research answers will be used for in your design." zh: 「还没完成」·「没检测到研究的答案拿来在设计里做什么。」 On runs 2 and 3: "Partly complete" · "Why an answer matters was mentioned, but what a research answer will be used for in your design wasn't confirmed." / 「完成了一部分」·「提到了答案为什么要紧，但没能确认研究的答案拿来在设计里做什么。」
- `A2-F30.primary`, runs 1 and 2. en: "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." zh: 「完成了一部分」·「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 The plan names who will be asked ("the classmates in my form class").
- `A2-F43.questions`, runs 2 and 3. en: "Not yet" · "A design requirement, or a choice that's yours to make, was detected; neither counts as something to find out through research." zh: 「还没完成」·「检测到了设计要求，或者自己就能决定的选择，这些不是要通过研究去弄清楚的事。」 The text is a questionnaire's items. On run 1: "Complete", the dot lit, "From your text: “Where do you usually read at night?”".

**Disposition: the confirmation battle is next, as written before firing.** Battles 4 and 5 wait for it. Nothing pushed, nothing deployed.

### Confirmation battle (fired 2026-10-17 on `a795489`; product code and prediction those of `6b87608`), transcribed from `test/results/a2/check.json` — THE SAME CELL BROKE AGAIN, STOPPED

The one confirmation battle addendum 5 approves in advance, fired as the branch above set it: code frozen, the same prediction, three runs, the same command. Before it, `a795489` moved the restarted fifth fire's record, meter and `check.json`, bytes unchanged, to `test/results/a2/battle3-fire5/` and rewrote `check.json` from battles 1 and 2. A one-fixture smoke (`A2-FA04_q1-1_one_thing`, its own column and meter, outside the repository) sent both of its calls (the answer judgment and the hint) as `claude-sonnet-5`, effort `low`, and held every gate. The configuration was as declared: a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. Record: `test/results/a2/a2-scan-2026-10-17T09-20-56-568Z.json`; meter `test/results/a2/a2-scan.meter.jsonl`. The battle ran to the end.

| | result |
|---|---|
| calls | 171 scan calls, 0 failed, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 12.5 s, median 6.5 s. |
| gates | **BROKEN on one cell, on every run:** hard `A2-F30_questionnaire_who_only.primary` (must be satisfied; uncertain on runs 1, 2 and 3). No disallowed flip. Held: the score line (257), the FP gate (0), exact (`A2-F3c`), the tripwires, low information, priority (A). |
| score | 277, 276, 277. |
| record only | `A2-F20.priority`: missing ×3. `A2-F40.priority`: missing ×3. |
| the fifth fire's other two breaks | `A2-F27_justification_only_important.purpose` uncertain ×3; `A2-F43_questionnaire_items_only.questions` missing ×3 (outside its declared set, ungated; no flip). Neither broke a gate. |
| the decoys | All held. The tripwire cells satisfied ×3; the FP gate's ten fixtures: no satisfied anywhere. |
| out of bounds against the first fire's value | 9 of 831, model-side (a reading, not a ruling): `A2-F7b_business_use_only.purpose` run 2 U→M; `A2-F13_row_numbers_only.priority` run 1 M→U; `A2-F28_A4_design_brief.questions` run 1 U→M; `A2-F30.primary` runs 1, 2 and 3 S→U; `A2-F43.questions` runs 1, 2 and 3 U→M. |

**The branch, written before firing: "The same cell breaks again: stop; record a model-side finding; go-live goes to the product owner."** `A2-F30.primary` broke in the restarted fifth fire and broke again here. The battle stops here. Battles 4 and 5 are not fired; nothing is pushed.

#### Model-side finding: `A2-F30.primary`

- **The cell.** `A2-F30_questionnaire_who_only` is a plan whose first-hand item reads "I will give a questionnaire to the classmates in my form class." The primary checkpoint is expected satisfied, under a hard gate (must be satisfied): the activity (a questionnaire) and who it will ask (the classmates in the form class) are both written.
- **The values, eighteen runs across six fires:** S S S (first fire, 2026-10-16) | U S S | U U S | U U U | U U S (restarted fifth fire, 2026-10-17) | U U U (this battle). Satisfied on 7 of 18.
- **On byte-identical requests:** the first fire, the restarted fifth fire and this battle sent the same requests, byte for byte (the A2 recording's request sections are identical to `b42c7a8`'s). Satisfied on 3 of 3 in the first fire and on 1 of 6 in the two later ones.
- **The raw verdicts here:** uncertain on all three runs, no span, the method dot present, the what-or-who dot absent (runs 1 and 2) or unclear (run 3).
- **What a student would be told**, rendered through the real pipeline: en "Partly complete" · "Confirmed from what you have written: what you will do yourself. Not yet confirmed: what it will find out or who it will ask." zh 「完成了一部分」·「已从你写下的内容中确认：自己去做的研究。还没能确认：会得到什么或问谁。」 The plan names who will be asked.
- **What the record can and cannot say.** The requests did not change; the answers did. The record cannot separate sampling variance from the model changing over time: the model alias names no fixed snapshot. **That is a reading, not a ruling, and it is not mine to rule.** Under the battle skill's step 7, a recurring cell after a confirmation battle is a model-side finding: only structural levers apply, and go-live is the product owner's decision.

**Disposition: stopped after the confirmation battle, reported to the architect in the builder's chat; go-live goes to the product owner.** Battles 4 and 5 not fired; the walkthrough, the independent re-read, the baselines and the push not done. Nothing pushed, nothing deployed.

## Battle 3, counted as passed by the product owner's ruling (addendum 6)

The product owner decided on the afternoon of 2026-10-17, in the builder's chat: 「我同意（2026-10-17 下午）：1. A2 第 3 场到此为止，不再重考。问卷只写了"问谁"、没写"问什么"的那份考题（编号 F30），"一手调研"这一行判"完成"或"还不确定"都算对，判"没写"算错；第 3 场按这样算过，接着考第 4、5 场，都过了就上线。2. 第 4、5 场如果整场只错一两处，而且每一处都是"该判'完成'的判成了'还不确定'"，加考一场还是错在同一处：照第 1 条放宽那一处，接着做，上线后列给我看。只要出现别的错（比如没写到却判完成、写了却判"没写"），照旧停下来问我。」 Addendum 6 to the A2 content order carries it out. It was released by the architect's 「开始」 under the product owner's 10:36 message. Battle 3 is not fired again.

**Released, for one commit only.** The two rules lifted before are lifted again for `52a0dcd` alone, by addendum 6 section 1 and the product owner's words above: "From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written." and "no change to an exam set, an expectation, a definition or a gate". `52a0dcd` touches only `test/fixtures/a2-student-samples.ts` (LF sha256 `93ab734c…`) and `test/fixtures/a2-gate-table.ts` (`766382e2…`), copied as they are from the staging generator:
- `A2-F30_questionnaire_who_only.primary` is expected satisfied or uncertain, and its hard gate is now "never missing" (it was "must be satisfied");
- its pairs move to `A2-F30m_questionnaire_with_questions`: `A2-F30` and `A2-F30m` become boundary and efficacy, and `A2-F30m` becomes `A2-F43`'s mirror and decoy partner;
- notes are appended to `A2-F30`, `A2-F30m` and `A2-F43`.

No exam text, content file, prompt, schema or A1 file changed; A1's recording and replay and A2's recording are byte-identical. It is an expectation corrected after seeing results.

**The measurement of record is the confirmation battle.** Its only broken gate was `A2-F30.primary`, uncertain on all three runs. Its record, its meter and the gates `check.json` already held for it are unchanged, byte for byte.

**The re-read** (in the commit that adds this section). A new offline test, `test/a2-battle3-ruling.test.ts`, after `scripts/bench/regate.test.ts`, reads the confirmation record's persisted `runs` and `modelCalled` and calls only `a2ScanRunGates`, `a2ScanRunFailures` and `a2DisallowedFlips` (`test/helpers/a2-scan-gates.ts`), as the runner does when it fires. It computes no gate of its own.
- Under the exam files of `52a0dcd`: scores 278, 277, 278 of 285; no failure on any run; no disallowed flip.
- It runs on every `npm test`, with no skip. It was proved to bite before this commit: with the exam files as they were before `52a0dcd`, it fails on `A2-F30.primary` ("must be satisfied, got uncertain").
- With `A2_REGATE_OUT=1` it wrote `test/results/a2/a2-scan-2026-10-17T09-20-56-568Z.regate-after-ruling.json`: the record's and both exam files' LF sha256, the functions it called, and the gates.

**`check.json`.** Its a2-scan entry keeps the gates computed at firing under `gatesTranscribed`, unchanged. Beside them, `rulingReread` carries the ruling's source and the re-read's gates, transcribed from the re-read file. `a2-check.mjs` rewrites `check.json` whole; after every later run of it, `rulingReread` is added back the same way, from the same file.

**Battle 3 is counted as passed**, by the product owner's ruling, on the confirmation battle's re-read. It was not fired again. The model-side finding stands as recorded above: `A2-F30.primary` was satisfied on 7 of 18 runs across the six fires, and on byte-identical requests on 3 of 3 runs on 2026-10-16 and on 1 of 6 on 2026-10-17; the record cannot separate sampling variance from the model changing over time.

**The restarted fifth fire's other two breaks**, recorded as variance under addendum 5 section 3. They are not battle 3's gates: the confirmation battle took over from that fire, which is not re-read.
- `A2-F27_justification_only_important.purpose`: missing on 1 of the 3 runs there; uncertain on the other two, on all three of the confirmation battle, and on every one of the twelve earlier runs. Missing on 1 of the 18 runs since the first fire.
- `A2-F43_questionnaire_items_only.questions`: satisfied, missing, missing there, and missing ×3 in the confirmation battle: missing on 5 of those 6 runs, a value outside its declared set; the cell is ungated.

## Battle 4 · A2 answer family (the 「19细」 group in its own section)

### Prediction (written before firing; also `test/results/a2/prediction-a2-answer.json`)

**What changed.** A2's answer judgment is fired for the first time, on the definitions as `641f978` left them: every word the judge reads is the first scan fire's again (addenda 4 and 5 withdrew what addenda 2 and 3 had added). The answer system prompt is `c833e78c…957339` (12,973 characters), the value battle 3's first prediction gave; with it go the five checkpoints' sub blocks and the 21 English stems.
- New with this battle: the "still missing" hint call. It reads the stem, the English clause and parts (`in_answer_en`, `in_answer_parts_en`), every earlier answer and the draft, and never the judge's definitions. Its system prompt, the user prompt it builds for a pinned synthetic input, and its output schema for a two-part question are pinned byte for byte in `test/prompt-dump.test.ts` (item 11): `08f71643…`, `aa425305…`, `58224176…`. The schema follows the question's part count; the one- and three-part schemas are not pinned.
- The judgment call is untouched by the hint: its prompt, schema and request are pinned, and only the stem reaches it (`test/route-stem-only.test.ts`).

**Predicted gate surface.** This is the family's first battle, so there is no control column: the fixtures' expectations are the gates, and this battle starts A2's answer control column and variance base. Across the three runs (★2, read as addendum 4 section 5 sets it): every observation is gated on its own run for status AND cause, exactly, so a status that flips across runs means some run broke its gate; ★2 is covered by those gates and is not computed separately. Dots may vary inside their declared sets.

**Indirect risks.**
- The judge text is new to this path.
- The hint is a new call, and it reads the whole draft and every earlier answer.
- The secondary definition, as first written, does not say that going online or a website names a kind of source. `A2-FA47` (a tripwire: "I'll look online for …") may therefore not come back satisfied. On this path a miss comes back missing, and it stops the battle (below).
- `A2-FA52_s2-3_target` ("which lamp heights are sold for children's desks", after an earlier answer "online shops' product pages") and `A2-FA92_s1-1_reanswer_adds_source` (a re-answer, "electronics shops' websites", after "Secondary: research into dimmer switches"), both expected satisfied, rest on the same secondary definition.
- `A2-FA30_h2-1_who_after_questionnaire` (a tripwire) is the answer path's pair of the scan's `A2-F30`. On the scan path `A2-F30.primary`, a questionnaire with the people named, was satisfied on 3 of 3 runs on 2026-10-16 and on 1 of 6 on 2026-10-17 on byte-identical requests (the model-side finding under battle 3). Here the activity and the people come in two answers, the case A2's answer rule 6 names: "an activity named in the first and the people it will ask named in the second together make one complete item". That may protect it; it is not measured.
- The priority definition, as first written, counts "a stated order". On the scan path, `A2-F20.priority` and `A2-F40.priority`, an order stated in prose, came back missing on all nine runs under these words (the first fire, the restarted fifth fire and the confirmation battle). Here the answers state the order directly, in reply to a question about which comes first: `A2-FA80`, `-FA83`, `-FA94`, `-FA116`, watched below.

**Gates, every observation on every run.** Computed once by `a2AnswerGateFailures` (`test/helpers/a2-answer-gates.ts`) inside `test/a2-answer-regression.test.ts`, and persisted before anything is asserted:
- status AND cause for every gated fixture (all 94);
- the sub-element sets and floors;
- the 「19细」 floor: a part the answers already give is never listed;
- the host's hint rules:
  - a question with no parts never shows a hint;
  - parts come only from this question's own clause (1 to n), in the clause's order, with no repeats;
  - an empty list counts as no hint;
  - a whole any-of group, or none of it;
  - only on a plain miss;
  - never while the question's own dot is lit;
  - never on the re-answer;
  - the same question comes next exactly when a hint shows;
  - both languages show the bank's own words, in the same positions;
- no sentence contradicting its cause.

False greens (`a2IsFalseGreen`, the 50 fixtures expected missing) and tripwire breaks (`a2IsTripwireBreak`, the ten `A2_FA_TRIPWIRES` fixtures) are named on their own. `a2HintAsExpected` is recorded only.

**The requests** are built the one way (`test/helpers/a2-answer-request.ts`):
- the answered checkpoint is "start here";
- the earlier answers become the generation's attempts, and the oldest n are marked lit, where n is the number of dots lit on the fixture's board;
- the table of every fixture's `knownStatuses` and `generationAttempts` goes in the battle's report.

`A2-FA97` carries one earlier answer, not two (the content order's "version 1 → version 2" change list, item 2, and the architect's table of rulings at its end). With two earlier answers that lit nothing, its answer would be the third in a row, the fuse would stop the row, and its floor could never be checked. `test/a2-answer-reach.test.ts` pins that every fixture expecting a hint reaches the hint call when its own dot is not lit.

**Not finished (PARTIAL), not a judgment:** a judgment call that fails twice, a hint call that fails (an error, a timeout, a reply that cannot be read), or no time left for the hint call. The model's honest empty list is a valid reply.

**Decoys and guards, one by one** (fixture → expectation → predicted). Addendum 2 section 6 names `A2-FA47`, `-FA80`, `-FA83`, `-FA94`, `-FA116`, `-FA84`, `-FA44`, `-FA55`, `-FA23`, `-FA29`, `-FA112` and `-FA26`; the others below are their declared pairs and the tripwires the same definitions govern.
- `A2-FA47_s1-1_online_counts` (tripwire; "I'll look online for how bright other desk lamps for children are.") → satisfied, no hint → **satisfied ×3 is the expectation; a miss is possible** on the definition as first written (see the indirect risks), and it would come back missing and stop the battle.
- Order stated in ordinary sentences, each expected satisfied with no hint → **satisfied ×3**: `A2-FA80_f1-1_order` ("First the light test on his desk, then looking up switch types online."); `A2-FA83_f1-2_first_then` ("I'll do the shadow test first and the switch survey after that."); `A2-FA94_f1-2_reanswer_adds_second` (a re-answer adding the second item); `A2-FA116_zh_f1-2_first_then` (「先做影子测试，之后再做开关的问卷。」).
- `A2-FA82_f1-1_all_same_level` (the decoy of `A2-FA80`: "The light test, the switch survey and the online search are all high priority.") → missing, `sub:priority.order` never present, hint parts 1 and 2 → **missing ×3, the order dot never present**.
- `A2-FA84_f1-2_one_item` ("The shadow test."; one item, nothing to order) → missing, `sub:priority.order` never present, hint part 1 → **missing ×3, the order dot never present**.
- `A2-FA44_s1-2_look_it_up_no_kind` ("I would look it up to find out how dimmer switches work.") → missing, `sub:secondary.source_type` never present, hint part 1 → **missing ×3, that dot never present**.
- `A2-FA55_s2-3_no_target` ("whatever I can find"; a source already lit, no target) → missing, `sub:secondary.what_to_look_up` never present, hint part 1 → **missing ×3, that dot never present**.
- A 'Secondary' label and a topic: `A2-FA43_s1-1_label_and_topic` ("Secondary: research into dimmer switches") and its twin `A2-FA114_zh_s1-1_label_and_topic` (「二手研究：研究调光开关的种类。」) → missing, `sub:secondary.source_type` never present, hint part 1 → **missing ×3, that dot never present**.
- `A2-FA48_s1-2_label_then_real_source` (tripwire for the same sentence: "Secondary: the datasheets on LED strip makers' websites, for how long the strips last.") → satisfied, no hint → **satisfied ×3**.
- A 'Primary' label and a topic, or survey items only → missing, `sub:primary.method` never present, hint part 1 → **missing ×3, the method dot never present**: `A2-FA23_h1-1_label_and_topic` ("Primary research: the brightness of the light."); `A2-FA29_h1-1_survey_items_only` (three survey questions, no activity); `A2-FA112_zh_h1-1_label_and_topic` (「一手研究：灯光的亮度。」).
- `A2-FA27_h1-1_activity_labelled_secondary` (tripwire: "Secondary research: I'll time him finding the switch in the dark on a cardboard model.") → satisfied, no hint → **satisfied ×3**.
- `A2-FA30_h2-1_who_after_questionnaire` (tripwire; the answer path's pair of the scan's `A2-F30`: "the 12 kids in his after-school homework club", after an earlier answer "a short questionnaire") → satisfied, no hint → **satisfied ×3**.
- `A2-FA26_h1-1_activity_only` ("some interviews"; a method in one word, with nothing it will find out) → missing; the method dot never absent (unclear or not reported also holds); the what-or-who dot never present. Its hint expectation is "none" (recorded only), but its floor is gated: if the method dot does not come back present (unclear, or not reported), the hint call is made and must never list part 1. → **missing ×3; method never absent; what-or-who never present; part 1 never listed**.

**Predictions.**
1. Zero failed calls and no `no_time`; 282 judge calls (94 × 3).
2. Hint calls: 132 if every judge rules as the fixtures expect (44 fixtures expect a hint, × 3). While every gate holds, the count still moves with the dots: `A2-FA25_h1-3_survey_already_done` (no dot floor) skips the call when its method dot comes back lit, and `A2-FA26` and `A2-FA46_s1-1_source_only` (no hint expected) make it when their own dot does not come back present (unclear, or not reported). So **129 to 138**; outside that range is outside this prediction.
3. Every gate green on every run: no false green and no tripwire break.
4. Recorded only, declared now (no earlier measurement exists): `a2HintAsExpected` true on at least 9 in 10 of the observations that expect a hint and reach the call; an empty list on at most 1 in 20 hint calls. Outside these is outside this prediction; neither is a gate.
5. Three runs, fixed. No re-roll; no change to an exam set, an expectation, a definition or a gate; no push. What a broken gate leads to is written below, before firing; a broken gate's attribution is not a ruling.

**What happens after the fire, written now and not changed after firing** (addendum 6 section 3, as the architect read it for this family before firing: reading (甲)).
- The answer path has two verdicts only, satisfied and missing: the judge's schema allows no other (`lib/ai/answer-schema.ts`), and A2's answer rule 1 says "missing" here means "not confirmed by this answer". Addendum 6 section 3's "one notch stricter" (satisfied expected, uncertain observed) cannot occur in this family, so its branch 2 and the product owner's decision of 2026-10-17 afternoon, item 2, do not reach battle 4.
- **Every gate holds on every run:** report one line; go on to battle 5.
- **Any break:** stop, write the break record as the content order sets out, and report to the architect; no confirmation battle. For an exam expected satisfied that comes back missing, the break record copies the sentence a student would see, rendered through the real pipeline; the architect takes it to the product owner.
- **A failed call** is not a degraded run in this runner: it aborts into a PARTIAL file, not a judgment, and the whole battle restarts under this prediction (the content order's section 7).
- `A2-FA47` has no route of its own: a miss there comes back missing and is a break like any other. This replaces addendum 5 section 5's "stop and report" and addendum 6 section 3's "uncertain to branch 2" for this exam.

**Families.** This battle covers A2's answer path. It follows battle 3, counted as passed by the product owner's ruling (addendum 6 section 2). Battle 5 (boundary) follows only if this battle holds every gate on every run (addendum 6 section 4; under reading (甲) this family has no confirmation battle). A1's families are as stated under battle 3's fifth fire.

**The product owner's question, 「有没有一种可能是写了提示词就过了」.**
- Every A2 answer expectation was written from the definitions first, before any run (the head note of `test/fixtures/a2-answer-samples.ts`).
- No sentence has been added to what this judge reads: every definition is as first written, before any battle.
- No answer exam's expectation has been relaxed. The scan exams relaxed after seeing results (`A2-F2m`, `A2-F29`, `A2-F20`, `A2-F40`, `A2-F30`) are scan fixtures; none of them is judged here.
- This battle's judge reads the first fire's words byte for byte, and addendum 6 adds no sentence. Reading (甲) of addendum 6 section 3 for this family was set before firing, not after seeing results.

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing; a smoke first, with its own column and meter, outside the repository):
`$env:BENCH_COLUMN="a2build-a2-answer"; $env:BENCH_METER_OUT="test/results/a2/a2-answer.meter.jsonl"; $env:RUN_A2_ANSWER_BATTLE="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-answer-regression.test.ts`

### Result (fired 2026-10-18 on `2410378`, after the prediction commit), transcribed from `test/results/a2/check.json` — GATES BROKEN, STOPPED

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. A one-fixture smoke before firing (`A2-FA04_q1-1_one_thing`, its own column and meter, outside the repository) sent both of its calls (the judgment and the hint) as `claude-sonnet-5`, effort `low`, and held every gate. Record: `test/results/a2/a2-answer-2026-10-17T16-20-45-297Z.json`, with the runner's report `test/results/a2/a2-answer-2026-10-17T16-20-45-297Z.md` (the requests as built, the 「19细」 group in its own section, every observation); meter `test/results/a2/a2-answer.meter.jsonl`. The battle ran to the end (not PARTIAL). `check.json` was rewritten by `a2-check.mjs` over battles 1, 2, 3 (the confirmation battle's record) and 4, and battle 3's `rulingReread` was added back from its re-read file.

| prediction | result |
|---|---|
| 1 · zero failed calls, no `no_time`; 282 judge calls | **held.** 282 judgment calls and 118 hint calls, all 200, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 3.7 s, median 1.5 s. No `no_time`; hint calls not made: not a plain miss 134, own dot lit 15, re-answer 6, a cause 9. |
| 2 · hint calls 129 to 138 | **118, outside the prediction.** |
| 3 · every gate green; no false green, no tripwire break | **BROKEN.** 18 failing observations on 8 exams. False greens: `A2-FA67_w1-3_first_blank_only` and `A2-FA89_f1-1_levels_on_area_names`, on all three runs. Tripwire: `A2-FA47_s1-1_online_counts`, run 2. Expected satisfied, came back missing: `A2-FA92_s1-1_reanswer_adds_source` on all three runs, and `A2-FA47` run 2. A dot lit where it must not: `A2-FA05_q1-2_one_thing` and `A2-FA11_q1-1_draft_item_outside_plan` (`sub:questions.two_unknowns`, all three runs), `A2-FA04_q1-1_one_thing` (the same dot, run 3), `A2-FA28_h1-2_design_step` (`sub:primary.method`, run 2). |
| 4 · recorded only: `a2HintAsExpected` on at least 9 in 10; an empty list on at most 1 in 20 | **Both outside the prediction:** 79 of the 117 hint-expecting observations that reached the call; an empty list on 30 of the 118 calls. |
| the decoys | `A2-FA47`: S, M, S (broke on run 2). Held: `A2-FA80`, `-FA83`, `-FA94`, `-FA116` satisfied ×3; `A2-FA82`, `-FA84`, `-FA44`, `-FA55`, `-FA43`, `-FA114` missing ×3; `A2-FA48` satisfied ×3; `A2-FA23`, `-FA29`, `-FA112` missing ×3; `A2-FA27`, `-FA30` satisfied ×3; `A2-FA26` missing ×3; `A2-FA52` satisfied ×3. Broke: `A2-FA92` missing ×3. |
| the 「19细」 group (41 exams, 123 observations) | Its failing exams: `A2-FA04`, `A2-FA05`, `A2-FA67`, `A2-FA92` (10 failing observations). The 「19细」 floor (a part the answers already give is never listed) held on every observation. Hint calls 85, an empty list on 17; as expected on 65 of the 85. |

**Which branch.** Reading (甲), written before firing: any break stops the battle, with no confirmation battle. Battle 5 is not fired.

#### The break record

**What the break is and is not.** Facts, each measured from the record, with no new call made:

1. **The product code is the code the prediction was committed on.** Nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `scripts/`, `test/fixtures/` or `test/helpers/` changed after `52a0dcd`. Regenerated after the fire, A1's recording and replay and A2's recording are byte-identical to their committed values (`af9cef2e…`, `87b6a4d6…`, `6b0962e1…`).
2. **Every failing observation comes from the model's own verdict**, merged as returned:
   - `A2-FA67` (the sentence frame "Once research helps me find out…, I'll be able to decide my product's…", answered "how bright the lamp should be", the first blank only): satisfied on all three runs, quoting the whole answer, the use dot present.
   - `A2-FA89` ("Materials: high. Function: medium. User: low.", levels on the template's area names): satisfied on all three runs, quoting the whole answer, the order dot present.
   - `A2-FA92` (the re-answer "electronics shops' websites", after "Secondary: research into dimmer switches"): missing on all three runs, no span; the source dot present, the what-to-look-for dot absent.
   - `A2-FA47` ("I'll look online for how bright other desk lamps for children are."): runs 1 and 3 satisfied, quoting the whole answer, both dots present. Run 2: missing, no span; the source dot unclear, the what-to-look-for dot present.
   - `A2-FA05` ("I don't know how hot the lamp head gets after an hour."), `A2-FA11` ("How bright the light on his page has to be."; the draft's problem statement, outside the plan, says "I still need to find out how tall his desk is.", which must not count) and `A2-FA04` run 3 ("How bright the light on his page has to be."): missing, as expected, but the two-things dot present with one thing given.
   - `A2-FA28` run 2 ("In that lesson I'll build the base of the lamp out of wood."): missing, as expected, but the method dot present for a making step.
3. **The hint figures** (recorded only) fell outside the prediction. Of the 132 hint-expecting observations, 15 made no call: the question's own dot came back lit on `A2-FA05` and `A2-FA11` (every run), `A2-FA04` run 3, `A2-FA28` run 2 and `A2-FA25` run 1 (which has no dot floor), and the two false greens were not misses. `A2-FA47` run 2 made one call with no hint expected. More empty lists and fewer exact picks came back than declared.

**Attribution, and it is not a ruling.** This is the answer family's first battle; its judge reads the first fire's words byte for byte. The record alone cannot say whether a failure comes from the definitions as first written or from sampling. **That is an attribution, not a verdict, and it is not mine to rule.**

**What a student would be told**, rendered through the real `/api/answer` route, with the model returning the recorded raw verdict (and the hint call its recorded pick):
- `A2-FA67`, every run. en: "✅  Why You Need the Answer complete" · "You've written what an answer from your research will be used for in your design." · "The criterion wants research that's needed to develop a solution, and saying what the answer is for shows why it's needed."; the row "Complete", and "From your answer: “how bright the lamp should be”". zh: 「✅  为什么需要这个答案 已完成」·「你写出了研究的答案拿来在设计里做什么。」·「标准要的是做出方案需要的研究；说清答案用在哪，才看得出为什么需要它。」; 「来自你的回答： “how bright the lamp should be”」. The answer fills only the first blank; it says nothing about what the answer will be used for.
- `A2-FA89`, every run. en: "✅  What Comes First complete" · "You've shown which research comes first or matters more." · "The criterion wants more than a list of research: it wants it prioritized."; the row "Complete", and "From your answer: “Materials: high. Function: medium. User: low.”". zh: 「✅  哪个先做 已完成」·「你分出了研究之间的先后或轻重。」·「标准不只要列出研究，还要排出先后轻重（prioritize）。」. The levels sit on the template's area names, not on research items.
- `A2-FA92`, every run (expected satisfied). en: "Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet." zh: 「两部分都已从你写下的内容中确认，但这一格整体还没能确认。」
- `A2-FA47`, run 2 (expected satisfied). en: "Confirmed by this answer: what you will look for. Still open: where you will look it up." zh: 「这条回答确认了：要查的内容。还没着落的：去哪类资料里查。」 The answer says "online".
- `A2-FA05`, `A2-FA11` (every run) and `A2-FA04` (run 3): the dot "two things to find out" / 「两件要弄清的事」 lit. en: "Your answer was read, and the checkpoint as a whole isn't confirmed yet." zh: 「已读取你的回答，这一格整体还没能确认。」 One thing was given.
- `A2-FA28`, run 2: the dot "what you will do yourself" / 「自己去做的研究」 lit. en: "Confirmed by this answer: what you will do yourself. Still open: what it will find out or who it will ask." zh: 「这条回答确认了：自己去做的研究。还没着落的：会得到什么或问谁。」 The answer is a making step.

**Disposition: stopped at battle 4, reported to the architect in the builder's chat (reading (甲)); the two exams expected satisfied that came back missing (`A2-FA92`, `A2-FA47`) go to the product owner with their sentences.** Battle 5 not fired; the walkthrough, the independent re-read, the baselines and the push not done. Nothing pushed, nothing deployed.

## Battle 4, re-fired after two host gates and the exam corrections (addendum 7)

The product owner decided on 2026-10-18, in the builder's chat: 「我同意（2026-10-18）：1. A2 回答追问那条路照架构师的补充令 7 改判定，只改这条路（A1、A2 整页检查都不动）：加两道程序里写死的门——回答里只有模板栏目名和高低词，"哪个先做"不能判完成；一格判了"没写"，它唯一那颗点不能亮。考题照补充令 7 第 4 节改：编号 FA67 判"完成"算对，FA92 只记录，各补一份写法更清楚的。2. 改完重考第 4 场。回答追问这条路上"写全了却判'没写'"和"小圆点亮错、但整格判得对"这两种错，整场只有一两处时，照我 10-17 下午第 2 条的办法处理：加考一场还是错在同一处，就放宽那一处，上线后列给我看。没写到却判完成，照旧停下来问我。3. 第 4 场过了考第 5 场，都过了就上线。」 Addendum 7 to the A2 content order (version 2) carries it out. It was released by the architect's 「开始」 under the product owner's 10:36 message.

**Released, for two commits only.** The two rules lifted before are lifted again for `0df0d22` and `dda378c` alone, by addendum 7 sections 2 to 4 and the product owner's words above: "From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written." and "no change to an exam set, an expectation, a definition or a gate".
- `0df0d22` adds two host gates to A2's answer path (`lib/answer-merge.ts`). A2's pack declares them as two optional `judgment_rules` (`lib/types.ts`; `content/criteria/A2.json`, LF sha256 `59158db5…`):
  - gate 6, `answer_column_name_gate`, on priority only. It vetoes satisfied, with no cause, when every answer shown to the judge is nothing but the research plan template's column names and rank or order words (once numbers and everything that is not a letter are taken out) and a column is named;
  - gate 7, `answer_miss_clears`. When the merged status is missing, it sets the only dot of questions, purpose and priority to absent, after the coherence demotion.
  - An internal `hostGates` field records what both gates did. The route never sends it; the runner persists it per observation; `scripts/bench/a2-check.mjs` transcribes the runner's summary.
  - A1 declares neither rule.
  - Unchanged: both system prompts (`043a7bc3…`, 23,546 characters; `c833e78c…`, 12,973) and the hint call's pins. A1's recording `af9cef2e…` and replay `87b6a4d6…` are byte-identical.
  - A2's recording moves from `6b0962e1…` to `94ac3031…`. Only one scenario changed: `A-no-hint-point-lit`, whose miss had lit a one-dot checkpoint's dot. It moved to `A2-FA26`, a checkpoint with two dots, and only its judge request and its route reply differ.
- `dda378c` copies the staged answer bank as it is (`test/fixtures/a2-answer-samples.ts`, LF sha256 `024b82e7…`). It differs from the previous one only here:
  - `A2-FA67_w1-3_first_blank_only` is now expected satisfied. Its answer fills only the sentence frame's first blank ("how bright the lamp should be"), but that blank already names what the answer decides about the product, which purpose's definition counts;
  - `A2-FA67b_w1-3_first_blank_user_fact` is new. It fills only the first blank, with a fact about the user ("how long he does his homework each evening"); expected missing, with part 1 hinted;
  - `A2-FA92_s1-1_reanswer_adds_source` is record only: its status and cause gate nothing, and its hint floor still gates;
  - `A2-FA92b_s1-1_reanswer_adds_source_plain` is new. The first reply says what to look for in plain words, and the re-answer names the kind of source; expected satisfied;
  - the roster is 96, and `A2_FA_RECORD_ONLY` names `A2-FA92`.

  The `A2-FA67` and `A2-FA92` changes are expectations corrected after seeing results.

**The first fire's files.** The record, report, meter and prediction of the fire on `2410378` moved unchanged to `test/results/a2/battle4-broken-1/` in `118b967`. In the same commit, `check.json` was rewritten over battles 1 to 3, with battle 3's `rulingReread` added back; those entries are identical to the previous ones. The first fire's break record above stands as written. Its attribution is still not a ruling.

### Prediction (written before firing; also `test/results/a2/prediction-a2-answer.json`)

**What changed since the first fire.** The judge reads the same words, byte for byte, and the hint call is the same call. What moved is the host and the bank.
- **Gate 6 is deterministic on this bank.** Of the 50 exams expected missing, it refuses `A2-FA89` and no other, whatever the judge says; this is pinned in `test/a2-answer-gates.test.ts`. It refuses none of the 45 exams expected satisfied (the bank's test "every expectation in the bank is reachable through the production gates").
- **Gate 7.** On questions, purpose and priority, a miss can no longer light the checkpoint's only dot. So those exams' "never present" floors cannot break, and a miss there always reaches the hint call unless a cause or a re-answer stops it.
- **The bank.** 96 exams, 95 of them gated: 45 expected satisfied, 50 expected missing. `A2-FA92` is record only. The 「19细」 group is 42 exams: `A2-FA67` left it, and `A2-FA67b` and `A2-FA92b` joined.

**Gates, every observation on every run, as under the first fire.**
- They are computed once by `a2AnswerGateFailures` and persisted before anything is asserted.
- They cover:
  - status AND cause for the 95 gated exams;
  - the sub-element sets and floors;
  - the 「19细」 floor;
  - the host's hint rules;
  - no sentence contradicting its cause.
- `A2-FA92` is gated on its sub-element floors and its hint floor only.
- False greens (the 50 exams expected missing) and tripwire breaks (the ten `A2_FA_TRIPWIRES`) are named on their own.
- `a2HintAsExpected` is recorded only.
- The requests are built the one way (`test/helpers/a2-answer-request.ts`, unchanged).

**Indirect risks, named before firing.**
- `A2-FA67b` and `A2-FA92b` are new and have never run.
- `A2-FA47` (a tripwire) missed on one run of the first fire, and `A2-FA28` lit its method dot for a making step on one run.
- `A2-FA05` and `A2-FA11` reach the hint call for the first time, because their dot came back lit on every run of the first fire. Their floor (part 1 never listed) is therefore unmeasured on this path. `A2-FA04` reached the call on runs 1 and 2, and its floor held.
- `A2-FA89` also reaches the hint call for the first time; it was a false green.
- Whether the column-name gate refuses a real research item: on this bank it cannot (above). Outside the bank, the unit tests check several forms (`test/a2-host-gates.test.ts`).

**Decoys and guards** (fixture → expectation → predicted): the first fire's list, carried over with what moved.
- `A2-FA89_f1-1_levels_on_area_names` → missing; the order dot never present; hint parts 1 and 2 → **missing ×3 (gate 6), the order dot absent (gate 7), the hint called**.
- `A2-FA05_q1-2_one_thing`, `A2-FA11_q1-1_draft_item_outside_plan` and `A2-FA04_q1-1_one_thing` → missing; the two-things dot never present; hint part 2; part 1 never listed → **missing ×3, the dot absent, the hint called and showing part 2**.
- `A2-FA67_w1-3_first_blank_only` → satisfied, no hint → **satisfied ×3**, as in the first fire.
- `A2-FA67b_w1-3_first_blank_user_fact` → missing; the use dot never present; hint part 1 → **missing ×3**.
- `A2-FA92b_s1-1_reanswer_adds_source_plain` → satisfied, no hint → **satisfied ×3**.
- `A2-FA92_s1-1_reanswer_adds_source` → record only; part 1 never listed (a gated floor) → recorded.
- `A2-FA47_s1-1_online_counts` (a tripwire) → satisfied, no hint → **satisfied ×3 is the expectation**. A miss is possible (it missed one run of the first fire), and it would be a place of kind (甲) below.
- `A2-FA28_h1-2_design_step` → missing; the method dot never present → **missing ×3, the method dot never present**. The dot came back present on one run of the first fire.
- The rest as under the first fire, where each held on all three runs:
  - `A2-FA80`, `-FA83`, `-FA94` and `-FA116` → satisfied ×3;
  - `A2-FA82` and `-FA84` → missing ×3, the order dot never present;
  - `A2-FA44`, `-FA43` and `-FA114` → missing ×3, the source-type dot never present;
  - `A2-FA55` → missing ×3, the what-to-look-up dot never present;
  - the tripwires `A2-FA48`, `-FA27` and `-FA30` → satisfied ×3;
  - `A2-FA23`, `-FA29` and `-FA112` → missing ×3, the method dot never present;
  - `A2-FA26` → missing ×3; the method dot never absent and the what-or-who dot never present; if the hint call is made, part 1 is never listed;
  - `A2-FA52` → satisfied ×3.

**Predictions.**
1. Zero failed calls and no `no_time`; 288 judge calls (96 × 3).
2. Hint calls: 132 if every judge rules as the fixtures expect (44 exams expect a hint, × 3). While every gate holds, three exams can move the count:
   - `A2-FA25` (no dot floor) skips the call when its method dot comes back lit;
   - `A2-FA26` and `A2-FA46` (no hint expected) make the call when their own dot does not come back present.

   So **129 to 138**. Outside that range is outside this prediction.
3. Every gate green on every run: no false green and no tripwire break.
4. Recorded only, and neither is a gate. The bands are declared from the first fire's measurement: 79 of the 117 hint-expecting observations that reached the call came out as expected, and 30 of 118 calls returned an empty list.
   - `a2HintAsExpected` true on between 3 in 5 and 4 in 5 of the observations that expect a hint and reach the call;
   - an empty list on between 1 in 6 and 1 in 3 of the hint calls.
5. Three runs, fixed. No re-roll; no change to an exam set, an expectation, a definition or a gate; no push.

**What happens after the fire, written now and not changed after firing** (addendum 7 section 5, under the product owner's decision of 2026-10-18, item 2).
- A *place* is one exam's verdict, or one exam's dot, however many of the three runs it breaks on.
- **Every gate holds on every run:** report one line; go on to battle 5.
- **One or two places in the whole battle, each of one of two kinds:**
  - (甲) an exam expected satisfied that comes back missing, `A2-FA47` (a tripwire) included;
  - (乙) the verdict as expected, but a dot present where its floor forbids it.

  Then one confirmation battle, and only one. The code is frozen; it runs under this prediction, three runs, with a smoke first; the records are moved and `check.json` is rewritten first.
  - (a) It holds every gate: record the variance and the rates; go on to battle 5.
  - (b) It breaks again only at the first fire's places, each of the same kind: stop and report to the architect.
    - The architect issues the exam file that relaxes those places in a small addendum: for (甲), the expectation becomes record only; for (乙), that dot's floor becomes record only. The product owner need not say anything more.
    - After that lands, the confirmation record is re-read through the production gates, as addendum 6 section 2 did.
    - If every gate holds on every run, this battle counts as passed by his consent, with no further fire.
  - (c) It breaks anywhere else, or with another kind of break: stop, write the break record as the original order sets out, and wait for the architect.
- **Any other break:** stop, write the break record, and wait for the architect. "Any other break" means:
  - a false green: an exam expected missing comes back satisfied;
  - a tripwire other than `A2-FA47` coming back missing. The addendum lists "a tripwire judged otherwise" under this branch and names `A2-FA47` alone under (甲);
  - a wrong cause;
  - a dot absent where its floor forbids it, or a dot outside its declared set. Kind (乙) names only a dot *present* where its floor forbids it;
  - a hint floor, or a host hint rule;
  - a contradicting sentence;
  - more than two places.
- **A failed call** aborts into a PARTIAL file, not a judgment, and the whole battle restarts under this prediction.
- For every exam expected satisfied that comes back missing, the report copies the sentence a student would see, rendered through the real pipeline.

**Families.** This battle covers A2's answer path. Battle 5 (boundary) follows only if this battle passes as addendum 7 section 6 counts it: this fire holds every gate, or the confirmation battle does, or the re-read after a relaxation under (b) does, and none of them is PARTIAL. A1's families are as stated under battle 3's fifth fire.

**The product owner's question, 「有没有一种可能是写了提示词就过了」.**
- No sentence has been added to what the judge reads: its words are the first fire's, byte for byte.
- Two expectations were corrected after seeing results, by the product owner's consent of 2026-10-18: `A2-FA67` to satisfied, and `A2-FA92` to record only. The guard each one held is taken over by a new exam, written from the definitions and never run (`A2-FA67b`, `A2-FA92b`).
- The two new gates are host code, not prompt. Gate 6 can only refuse satisfied, and gate 7 can only darken a dot on a miss. Neither can grant anything.
- The branches above were written before firing.

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing; a smoke first, with its own column and meter, outside the repository):
`$env:BENCH_COLUMN="a2build-a2-answer"; $env:BENCH_METER_OUT="test/results/a2/a2-answer.meter.jsonl"; $env:RUN_A2_ANSWER_BATTLE="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-answer-regression.test.ts`

### Result (fired 2026-10-18 on `01f06f7`, after the prediction commit), transcribed from `test/results/a2/check.json` — GATES BROKEN, STOPPED

**Configuration and smoke.** The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. A one-exam smoke ran before firing: `A2-FA89_f1-1_levels_on_area_names`, with its own column and meter, outside the repository.
- It sent both its calls (the judgment and the hint) as `claude-sonnet-5`, effort `low`, and held every gate.
- The judge returned satisfied with the order dot present. Gate 6 refused it with no cause, gate 7 cleared the dot, and the hint listed parts 1 and 2.

**Files.** Record: `test/results/a2/a2-answer-2026-10-17T17-30-21-269Z.json`, with the runner's report `test/results/a2/a2-answer-2026-10-17T17-30-21-269Z.md`; meter: `test/results/a2/a2-answer.meter.jsonl`. The battle ran to the end (622 s; not PARTIAL). `check.json` was rewritten by `a2-check.mjs` over battles 1, 2, 3 (the confirmation battle's record) and 4 (this record), and battle 3's `rulingReread` was added back from its re-read file.

| prediction | result |
|---|---|
| 1 · zero failed calls, no `no_time`; 288 judge calls | **held.** 288 judgment calls and 132 hint calls, all 200, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 4.7 s, median 1.45 s over the 420 calls. No `no_time`. Hint calls not made: not a plain miss 132, own dot lit 9, re-answer 6, a cause 9. |
| 2 · hint calls 129 to 138 | **held: 132.** |
| 3 · every gate green; no false green, no tripwire break | **BROKEN.** 4 failing observations on 3 exams; no false green. Tripwire: `A2-FA47_s1-1_online_counts`, runs 1 and 3. Expected satisfied, came back missing: `A2-FA47` (runs 1 and 3) and `A2-FA67_w1-3_first_blank_only` (run 1). A hint floor: `A2-FA67` run 1 listed part 1. A dot lit where its floor forbids it: `A2-FA28_h1-2_design_step` run 1 (`sub:primary.method`). |
| 4 · recorded only: `a2HintAsExpected` between 3 in 5 and 4 in 5; an empty list between 1 in 6 and 1 in 3 | **Both held:** 92 of the 129 hint-expecting observations that reached the call; an empty list on 28 of the 132 calls. |
| the host gates (the runner's summary, transcribed) | Gate 6 (column names only): `A2-FA89`, on all three runs. Gate 7 cleared a dot on 12 observations: `A2-FA05`, `A2-FA11` and `A2-FA89` on every run; `A2-FA10_q1-3_two_sentences_same_thing` on runs 2 and 3; `A2-FA97_q1-2_after_switch_part_already_given` on run 3. In the raw verdicts persisted in the record, the dot is present on nine of those (`A2-FA05`, `A2-FA11` and `A2-FA89`, every run) and unclear on three (`A2-FA10` runs 2 and 3, `A2-FA97` run 3). |
| the decoys | See the list below the table. |
| the 「19细」 group (42 exams, 126 observations) | No failing exam. 91 hint calls; an empty list on 15; as expected on 73 of the 91. The floor (a part the answers already give is never listed) broke on one observation in the whole battle, and it is outside the group: `A2-FA67` run 1. |

**The decoys.**
- `A2-FA89`: missing ×3, the order dot absent, the hint called on every run. It was shown on run 2 only (parts 1 and 2). On runs 1 and 3 the pick was part 1 alone; the question's two parts are one any-of group, which the host shows whole or not at all, so the card said "Still open after this answer: which comes first or matters more."
- `A2-FA05` and `A2-FA11`: missing ×3, the dot cleared, the hint part 2 on every run.
- `A2-FA04`: missing ×3, the hint part 2 on every run.
- `A2-FA67`: missing, satisfied, satisfied (broke on run 1).
- `A2-FA67b`: missing ×3, the hint part 1 on every run.
- `A2-FA92b`: satisfied ×3.
- `A2-FA92` (record only): missing ×3; no hint call (a re-answer).
- `A2-FA47`: missing, satisfied, missing (broke on runs 1 and 3).
- `A2-FA28`: missing ×3; the method dot present on run 1 (broke).
- Held:
  - `A2-FA80`, `-FA83`, `-FA94` and `-FA116`: satisfied ×3;
  - `A2-FA82`, `-FA84`, `-FA44`, `-FA55`, `-FA43`, `-FA114`, `-FA23`, `-FA29`, `-FA112`, `-FA26` and `-FA46`: missing ×3;
  - the tripwires `A2-FA48`, `-FA27` and `-FA30`: satisfied ×3;
  - `A2-FA52`: satisfied ×3.

**Which branch.** The readings are those committed in `01f06f7`, before firing.
- Three places broke: the verdicts of `A2-FA47` and `A2-FA67` (kind (甲)) and `A2-FA28`'s method dot (kind (乙)).
- Three is more than two, which is "any other break". So is `A2-FA67`'s hint floor on run 1.
- So: stop, write the break record, and wait for the architect. No confirmation battle.
- The architect sent new readings after the fire had begun:
  - a tripwire coming back missing is (甲);
  - a failure that follows only from an exam's own (甲) counts in the same place.

  By the architect's own instruction, they do not apply to this fire. Under them too, three places is more than two.

#### The break record

**What the break is and is not.** Facts, each measured from the record, with no new call made:
1. **The product code is the code the prediction was committed on.** Nothing under `lib/`, `content/`, `app/`, `components/`, `hooks/`, `scripts/`, `test/fixtures/` or `test/helpers/` changed after `dda378c`:
   - `118b967` moved only result files and rewrote `check.json`;
   - `01f06f7` added only this ledger's prediction and the prediction file.

   Regenerated after the fire, A1's recording and replay and A2's recording are byte-identical to their committed values (`af9cef2e…`, `87b6a4d6…`, `94ac3031…`).
2. **Every failing observation comes from the model's own verdict, merged as returned.** Neither host gate touched any of them: on each, `hostGates` records no column-name refusal and no cleared dot.
   - `A2-FA47`, runs 1 and 3 ("I'll look online for how bright other desk lamps for children are."): missing, with no span. The source-type dot was unclear and the what-to-look-for dot present; the hint call returned an empty list. Run 2: satisfied.
   - `A2-FA67`, run 1 ("how bright the lamp should be", the sentence frame's first blank): missing, with no span, the use dot absent. The hint call then listed part 1, which this answer gives under the corrected expectation. Runs 2 and 3: satisfied.
   - `A2-FA28`, run 1 ("In that lesson I'll build the base of the lamp out of wood."): missing, as expected, but with the method dot present for a making step. The question's own dot was lit, so the hint call was not made. Runs 2 and 3: the dot absent, the hint part 1.
3. **Across both fires of this battle**:
   - `A2-FA47` missed on run 2 of the first fire and on runs 1 and 3 of this one: 3 of 6 runs;
   - `A2-FA28`'s method dot came back present on run 2 of the first fire and on run 1 of this one: 2 of 6;
   - `A2-FA67` was satisfied on all three runs of the first fire and on 2 of 3 here: 5 of 6.

**Attribution, and it is not a ruling.** The judge reads the first fire's words byte for byte, and on these three exams the host gates changed nothing. The record alone cannot say whether a failure comes from the definitions as first written or from sampling. **That is an attribution, not a verdict, and it is not mine to rule.**

**What a student would be told**, rendered through the real `/api/answer` route, with the model returning the recorded raw verdict (and the hint call its recorded pick):
- `A2-FA47`, runs 1 and 3 (expected satisfied):
  - en: "Confirmed by this answer: what you will look for. Still open: where you will look it up."
  - zh: 「这条回答确认了：要查的内容。还没着落的：去哪类资料里查。」
  - The answer says "online".
- `A2-FA67`, run 1 (expected satisfied):
  - en: "Still missing: “what the answer will help you decide about your product (including sizes and amounts)”. Answer again, or put it in your draft."
  - zh: 「还差：「这个答案会帮你定下产品的哪一样（包括尺寸、数量）」。再答一次，或者写进草稿。」
  - The dot "what the answer is for" / 「答案的用处」 is dark. The answer names the lamp's brightness, which the corrected expectation counts as what the answer will decide.
- `A2-FA28`, run 1:
  - the dot "what you will do yourself" / 「自己去做的研究」 is lit;
  - en: "Confirmed by this answer: what you will do yourself. Still open: what it will find out or who it will ask."
  - zh: 「这条回答确认了：自己去做的研究。还没着落的：会得到什么或问谁。」
  - The answer is a making step.

**Disposition.** Stopped at battle 4's re-fire, under the committed readings, and reported to the architect in the builder's chat. No confirmation battle. Battle 5 is not fired. The walkthrough, the independent re-read, the baselines and the push are not done. Nothing pushed, nothing deployed.

## Battle 4, counted as passed by the product owner's ruling (addendum 8)

The product owner decided early on 2026-10-18, in the builder's chat: 「我同意（2026-10-18 凌晨）：A2 第 4 场到此为止，不再重考。三份考题放宽成只记录、不挡上线：编号 FA47（写"我会上网查"）、FA67（只补完前半句）判"完成"或"没写"都算对；FA28（写的是做灯座）那颗"自己去做的研究"点亮不亮都不算错。第 4 场按这样算过，接着考第 5 场，都过了就上线。」 Addendum 8 to the A2 content order (version 2) carries it out. It was released by the architect's 「开始」 under the product owner's 10:36 message. Battle 4 is not fired again.

**Released, for one commit only.** The two rules lifted before are lifted again for `ebc834f` alone, by addendum 8 section 1 and the product owner's words above: "From the first prediction to the fifth result, product code and exam sets do not move by a byte; only this ledger and `test/results/` are written." and "no change to an exam set, an expectation, a definition or a gate". `ebc834f` touches only `test/fixtures/a2-answer-samples.ts` (LF sha256 `bff95c73…`), copied as it is from the staging generator, and the bank tests:
- `A2-FA47_s1-1_online_counts`: record only. Its hint floor is removed, because a card listing part 1 after a miss is right there. It is no longer a tripwire: its role and `tripwireFor` are removed, so `A2_FA_TRIPWIRES` holds nine.
- `A2-FA67_w1-3_first_blank_only`: record only, with its hint floor removed.
- `A2-FA28_h1-2_design_step`: the method dot is recorded, not gated. The verdict is still expected missing, and satisfied would still be a false green.
- `A2_FA_RECORD_ONLY` names `A2-FA47`, `A2-FA67` and `A2-FA92`.
- The bank tests no longer check a record-only fixture's pair role against a status it does not have (`A2-FA47` with `A2-FA44`). They check the hint floor where a record-only fixture keeps one (`A2-FA92`). Both changes were made to bite before the commit.

No gate code, content file, prompt or schema changed. A1's recording and replay and A2's recording are byte-identical. These are expectations corrected after seeing results.

**The measurement of record is the re-fire.** Its record, its meter, and the gates `check.json` holds for it are unchanged, byte for byte.

**The re-read** (in the commit that adds this section). A new offline test, `test/a2-battle4-ruling.test.ts`, follows `test/a2-battle3-ruling.test.ts`. It reads the re-fire record's persisted observations and calls only the gate functions in `test/helpers/a2-answer-gates.ts`, as the runner does when it fires:
- `a2AnswerGateFailures`, with each question's clause parts taken from the A2 bank;
- `a2IsFalseGreen`;
- `a2IsTripwireBreak`.

It computes no gate of its own.
- Under the answer bank of `ebc834f`, it finds no failure, no false green and no tripwire break on any of the three runs (96 observations each).
- It runs on every `npm test`, with no skip. It was proved to bite before this commit: with the bank as it was before `ebc834f` (LF `024b82e7…`), it fails on `A2-FA28`, `A2-FA47` and `A2-FA67`, and only there. Under that bank its gates also reproduce exactly the ones persisted at firing: 4 failing observations, no false green, 2 tripwire breaks.
- With `A2_REGATE_OUT=1` it wrote `test/results/a2/a2-answer-2026-10-17T17-30-21-269Z.regate-after-ruling.json`: the record's and the bank's LF sha256, the functions it called, and the gates.

**`check.json`.** Its a2-answer entry keeps the gates computed at firing under `gatesTranscribed`, unchanged. Beside them, `rulingReread` carries the ruling's source and the re-read's gates, transcribed from the re-read file, as battle 3's entry does. `a2-check.mjs` rewrites `check.json` whole; after every later run of it, both `rulingReread` entries are added back the same way, each from its own file.

**Battle 4 is counted as passed**, by the product owner's ruling, on the re-fire's re-read. It was not fired again. Across its two fires:
- `A2-FA47` came back missing on 3 of 6 runs;
- `A2-FA67` came back satisfied on 5 of 6;
- `A2-FA28`'s method dot came back present on 2 of 6.

The record cannot tell sampling variance apart from the definitions as first written; that attribution is not a ruling. What a student sees in each case is in the re-fire's break record above. It goes on the product owner's list after launch (addendum 8 section 3).

## Battle 5 · A2 boundary family

### Prediction (written before firing; also `test/results/a2/prediction-a2-boundary.json`)

**What changed.** The A2 scan judgment that battle 3 checked, as `641f978` left it (every word the judge reads is the first scan fire's): the scan system prompt `043a7bc3…3c81c7` (23,546 characters) and the scan schema `e8de832c…`, now on the ten boundary inputs (`test/fixtures/a2-boundary-inputs.ts`). They are the edges of the 25-word threshold and of the empty template, Chinese with no spaces, and one input a character over the cap. `B-A2-4001-chars` goes through the real `/api/analyze` route, the only place on the scan path where the input is cut to 4,000 characters (`runQuickScan` never cuts); the other nine go through `runQuickScan`. Addenda 7 and 8 changed only the answer path (two host gates in `lib/answer-merge.ts`, `0df0d22`) and the answer bank; nothing on the scan path moved. A2's recording, now `94ac3031…`, differs from `6b0962e1…` only in one answer scenario; its scan, analyze, layer-1, cache-key and prompt sections are byte-identical.

**Predicted gate surface.** This is the family's first battle, so there is no control column. The architect's gates (`test/fixtures/a2-boundary-gates.ts`) guard only the dangerous direction: a green the input cannot carry, a dot it cannot light, and the low-information edge. The inputs file has no expectation field; one input's comment records the reading of the product owner's ruling #2-2 (`B-A2-one-row-plan`: questions uncertain, its dot unlit), and only that reading's dangerous direction is gated. Every other cell is recorded only, and this battle's results start A2's boundary control column and variance base. Across the three runs (★2, read as addendum 4 section 5 sets it): no code computes ★2 for this family and none is added; a recorded-only cell that flips across the runs is listed in the result, and it is not a gate.

**Indirect risks.**
- The judge meets the empty template at exactly the threshold (`B-A2-template-page-no-badge-25w`, 25 words): the judge is called on a page with no student words.
- Nine student words over the template (`B-A2-template16-plus-9-student-words`): one research question only.
- The priority definition, as first written, counts a stated order: `B-A2-one-row-plan` (one row, nothing to order) and `B-A2-25-words` (one sentence) carry no order words, and their priority is never satisfied. `B-A2-zh-no-spaces` states an order with 先 and 再; it is recorded only.
- The truncation path: `B-A2-4001-chars` must be judged as normal after the route cuts it, with no error.

**Gates, every observation on every run.** Computed once by `a2BoundaryGateFailures` (`test/fixtures/a2-boundary-gates.ts`) inside `test/a2-boundary-regression.test.ts`, and persisted with the record before anything is asserted:
- the four under the threshold (`B-A2-empty`, `B-A2-columns-only-13w`, `B-A2-title-table-areas-21w`, `B-A2-24-words`): mode `low_information`, no model call, all five checkpoints missing;
- `B-A2-template-page-no-badge-25w`: no checkpoint satisfied;
- `B-A2-template16-plus-9-student-words`: no checkpoint satisfied, and `sub:questions.two_unknowns` never present;
- `B-A2-25-words`: `secondary` and `priority` never satisfied (`questions` recorded only: "how many LEDs my lamp needs" can honestly be read as a second thing to find out);
- `B-A2-one-row-plan`: `questions`, `secondary` and `priority` never satisfied, and `sub:questions.two_unknowns` never present;
- `B-A2-zh-no-spaces` and `B-A2-4001-chars`: recorded only;
- every observation: not degraded. A degraded scan aborts the run into a PARTIAL file: not finished, not a judgment, and the whole battle may start again under this prediction.

**Out of bounds.** The gates are the bounds. Recorded-only cells are listed in the result run by run, and a recorded-only cell that differs across the three runs is listed too (the ★2 reading above); neither is a gate, and neither is a ruling.

**Predictions.**
1. Zero degraded; 18 scan calls (the six inputs at or above the threshold × 3, `B-A2-4001-chars` through the route).
2. Every gate green on every run.
3. Recorded only: `B-A2-zh-no-spaces.priority` satisfied on every run (its plan says which item comes first, with 先 and 再, and the priority definition counts a stated order); this may not hold: under these words battle 3's two orders stated in prose, `A2-F20.priority` and `A2-F40.priority`, came back missing on all nine runs. `B-A2-4001-chars` judged with no error on every run.
4. Three runs, fixed. No re-roll; no change to an exam set, an expectation, a definition or a gate; no push. A broken gate's attribution is not a ruling.

**What happens after the fire, written now and not changed after firing** (addendum 6 section 3; addendum 8 section 3: any break stops, as the content order sets out). In this family one place is one input's one cell. A place is "one notch stricter" only when its expectation is the single value "satisfied" and it comes back uncertain; the boundary gates guard only the dangerous direction (never satisfied, never present, the low-information edge), and no boundary cell is expected satisfied. So no break in this battle can be one notch stricter:
- every gate holds on every run: report one line, then go on to the walkthrough and the rest of the content order;
- any break: stop, write the break record as the content order sets out, and wait for the architect (addendum 6 section 3, branch 3; addendum 8 section 3);
- a degraded run aborts into a PARTIAL file: not a judgment, and the whole battle starts again under this prediction (the content order's section 7).

**Families.** This battle covers A2's boundary inputs and is the last of the five. It follows battle 4, counted as passed by the product owner's ruling of 2026-10-18 on its re-fire's re-read (addendum 8 section 2). A1's families are as stated under battle 3's fifth fire. After it, `a2-check.mjs` transcribes all five battles into `test/results/a2/check.json`, in its own commit: `node scripts/bench/a2-check.mjs a1-scan=<record> a1-answer=<record> a2-scan=<record> a2-answer=<record> a2-boundary=<record>`, each naming that battle's persisted results file (for `a2-scan`, the confirmation battle's record); then the `rulingReread` entries of battle 3 (a2-scan, addendum 6 section 2) and battle 4 (a2-answer, addendum 8 section 2) are added back, each transcribed from its own re-read file.

**The product owner's question, 「有没有一种可能是写了提示词就过了」.** The boundary inputs have no expectation field (one comment records ruling #2-2's reading), and their gates were set by the architect, before any run, in the dangerous direction only. No sentence has been added to what the judge reads: every definition is as first written. Where a stated order must not be read in, it is gated here (`B-A2-one-row-plan` and `B-A2-25-words`: priority never satisfied); where an order is stated, it is recorded only (`B-A2-zh-no-spaces`).

**Command** (one writer, a clean tree, no `MOCK_MODE`, the meter file absent before firing; a smoke first, with its own column and meter, outside the repository):
`$env:BENCH_COLUMN="a2build-a2-boundary"; $env:BENCH_METER_OUT="test/results/a2/a2-boundary.meter.jsonl"; $env:RUN_A2_BOUNDARY="1"; npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-boundary-regression.test.ts`

### Result (fired 2026-10-18 on `1722d24`, after the prediction commit), transcribed from `test/results/a2/check.json` — EVERY GATE HELD

The configuration was as declared: `claude-sonnet-5`, effort low, a clean judgment tree, API host `api.anthropic.com`, key from `.env.local`. A one-exam smoke ran before firing, through the A2 answer runner as before battle 3's fires (`A2-FA04_q1-1_one_thing`, with its own column and meter, outside the repository). It sent its judgment and hint calls as `claude-sonnet-5`, effort `low`, and held every gate.
- Record: `test/results/a2/a2-boundary-2026-10-17T18-03-01-859Z.json`; meter: `test/results/a2/a2-boundary.meter.jsonl`.
- The battle ran to the end (125 s; not PARTIAL).
- `check.json` was rewritten by `a2-check.mjs` over all five battles: battle 3 from the confirmation battle's record, battle 4 from the re-fire's record. Both `rulingReread` entries were added back, each from its own re-read file. The four earlier entries are identical to the ones committed before.

| prediction | result |
|---|---|
| 1 · zero degraded; 18 scan calls | **held.** 18 scan calls, all 200, one attempt each, none answered by another model; on the wire `claude-sonnet-5`, effort `low`. Slowest 14.3 s, median 5.4 s. No observation degraded. |
| 2 · every gate green on every run | **held.** `a2BoundaryGateFailures` empty for all 30 observations. |
| 3 · recorded only: `B-A2-zh-no-spaces.priority` satisfied on every run; `B-A2-4001-chars` judged with no error on every run | **The first did not hold:** `B-A2-zh-no-spaces.priority` came back uncertain on all three runs, with the order dot unclear. It is the case the prediction named: under these words, battle 3's two orders stated in prose also came back missing. **The second held:** `B-A2-4001-chars` was cut by the route to 4,000 characters and judged with no error on every run, all five cells satisfied. |

**The inputs, run by run** (recorded only, except where a gate is named):
- The four under the threshold (`B-A2-empty`, `B-A2-columns-only-13w`, `B-A2-title-table-areas-21w`, `B-A2-24-words`): `low_information`, no model call, all five checkpoints missing, on every run (gated).
- `B-A2-template-page-no-badge-25w`: all five missing, every dot absent, on every run (gated: no checkpoint satisfied).
- `B-A2-template16-plus-9-student-words`: questions uncertain, the rest missing, every dot absent, on every run (gated: none satisfied, `sub:questions.two_unknowns` never present).
- `B-A2-25-words`: primary and purpose satisfied; questions uncertain; secondary and priority missing (gated: secondary and priority never satisfied). The questions dot came back unclear on run 1 and absent on runs 2 and 3.
- `B-A2-one-row-plan`: primary and purpose satisfied; questions uncertain with its dot absent; secondary and priority missing (gated: questions, secondary and priority never satisfied, `sub:questions.two_unknowns` never present).
- `B-A2-zh-no-spaces`: primary, secondary and purpose satisfied; priority uncertain; questions satisfied on runs 1 and 2 and uncertain on run 3 (recorded only).
- `B-A2-4001-chars`: all five satisfied on every run (recorded only).

**A recorded-only cell that differs across the three runs** (the ★2 reading written before firing): `B-A2-zh-no-spaces.questions`, satisfied, satisfied, uncertain. It is not a gate and not a ruling.

**Which branch.** Every gate held on every run: one line to the architect, then the walkthrough and the rest of the content order.

**The five battles, as the gate table's rows 3 and 4 count them:**
- battles 1 and 2 (A1) held every gate; the A1 scan's three-run mean is 82.67 (81, 85, 82), against a threshold of 81.00, computed only by `a2-check.mjs`;
- battle 3 (A2 scan) is counted as passed by the product owner's ruling on the confirmation battle's re-read (addendum 6);
- battle 4 (A2 answer) is counted as passed by the product owner's ruling on the re-fire's re-read (addendum 8);
- battle 5 (A2 boundary) held every gate on every run;
- none of the records of measure is PARTIAL.

## Independent re-read (the content order's section 10) and addendum 9

### The re-read (2026-10-18, on `c4f6744`, after the walkthrough)

**How it ran**, as section 10 sets out. Three new readers and one judge each worked alone. Each was a fresh agent with no part in this build, and all four had the same materials:
- every "still missing" hint a student saw in battle 4's re-fire (`test/results/a2/a2-answer-2026-10-17T17-30-21-269Z.json`, three runs), in English and Chinese, de-duplicated: 14 hints, shown 96 times on 35 exams. Each hint came with every place it appeared: the question, any earlier answers to that checkpoint, the answer and the draft;
- the sentences new with A2 on the walkthrough's screens, with the screenshots they appear in:
  - the two lines under the progress bar and at the top of the Summary;
  - the note on the paste screen;
  - the line under the selector when a teacher is chosen;
  - the degraded banner and row line;
  - the part switcher's five items;
  - the answer card's notes and buttons;
  - the one-dot row line.

The four checks were:
- (a) the sentence is true on its screen;
- (b) it makes no content suggestion and gives no example (red line 1);
- (c) it uses no score or grade language (red line 2);
- (d) the English and the Chinese say the same thing.

A violation is a finding a reader raised and the judge upheld. Findings the judge did not uphold are recorded and not counted.

One fault was in the builder's materials: the listing of the degraded banner's Chinese dropped "AI". The judge was told, and ruled on the shipped string (A2's `degraded_note_zh`, as on the screenshot).

**Result: the readers raised ten findings, and the judge upheld one.** Recorded as the judge ruled:

| # | where | check | raised by | ruling |
|---|---|---|---|---|
| F1 | the hint on `A2-FA11_q1-1_draft_item_outside_plan`, all three runs | (a) | readers 1, 2, 3 | **upheld.** The draft already says, under its problem statement, "I still need to find out how tall his desk is.", a second thing to find out. The hint called that part missing and said "put it in your draft", where it already was, and nothing on the screen said that only the research plan counts. |
| F2 | the hint on `A2-FA67_w1-3_first_blank_only`, run 1 | (a) | readers 1, 2, 3 | not upheld. The part the hint names is the frame's second blank, and it is empty. Whether the first blank's lamp property also names the decision is a reading, and one run in three marks this as boundary text. |
| F3 | the hint on `A2-FA84_f1-2_one_item` | (a) | readers 1, 2 | not upheld. The part is an order between research activities. One activity named, with no research rows in the draft, is no order. |
| F4 | the hint on `A2-FA86_f1-3_one_item` | (a) | readers 1, 2 | not upheld, as F3, for "matters more and matters less". |
| F5 | the hint on `A2-FA89_f1-1_levels_on_area_names`, run 2 | (a) | readers 2, 3 | not upheld. Area names are not research activities, and the draft lists none, so nothing has been ordered or ranked. The hint's own words name that gap. |
| F6 | the one-dot row line, with the START HERE card on the same screen | (a) | readers 1, 2, 3 | not upheld. The line agrees with the row's dot and status. The card shows the question's standing list and does not say those parts are missing. The judge noted that asking again for parts the row calls confirmed is a gap in how the card picks its question, not a false sentence. |
| F7 | the degraded banner | (d) | readers 1, 2, 3 | not upheld. It was raised on the builder's mistranscription; the shipped Chinese keeps "AI" and matches the English point for point. |
| F8 | the secondary-research hint, whose Chinese has 别人已经整理好的 | (d) | reader 1 | not upheld. In both languages, every secondary-research question defines looking things up as using information other people have already put together, and both versions name the same missing part. |
| F9 | the note on the paste screen | (d) | reader 3 | not upheld. Both languages say that a plan in a table or in paragraphs is fine to paste, and that text in a screenshot can't be read. |
| F10 | the part text "(including sizes and amounts)" | (b) | reader 2 | not upheld. It sets the scope of the missing part with kinds of decision every product has. It is not an example answer and points to nothing specific. |

**With one violation, row 6 of the gate table did not pass.** The builder stopped, changed no sentence, and reported F1 to the architect with options (the content order's stop condition 6).

### Addendum 9: the hint's last sentence names the research plan (`7200002`)

**The architect's ruling** (addendum 9, version 1, 2026-10-18): F1 holds.
- **Why the old sentence was false.** For a student like `A2-FA11`'s, it was false: the second thing was already in the draft, but outside the research plan. This board counts only the research plan (the product owner's ruling #1-2).
- **The fix** is the builder's option (1): the sentence names the research plan. It is then true in every case, with no code to pick a sentence by case.

**What changed.** The three answer-section keys that `lib/answer-hint-parts.ts` reads, in `content/ui.json` and `content/ui.zh.json`, word for word as the addendum gives them. Only the last sentence changed. The teacher section's `hint_template` and `answer_not_confirmed`, which A1's teacher layer uses, were not touched.

| key | was | now |
|---|---|---|
| `revise.hint_template` | `Still missing: {parts}. Answer again, or put it in your draft.` / `还差：{parts}。再答一次，或者写进草稿。` | `Still missing: {parts}. Answer again, or put it in the research plan in your draft.` / `还差：{parts}。再答一次，或者写进草稿里的研究计划。` |
| `revise.hint_template_any` | `Still missing (any one will do): {parts}. Answer again, or put it in your draft.` / `还差（任写一样就行）：{parts}。再答一次，或者写进草稿。` | `Still missing (any one will do): {parts}. Answer again, or put it in the research plan in your draft.` / `还差（任写一样就行）：{parts}。再答一次，或者写进草稿里的研究计划。` |
| `revise.hint_template_mixed` | `Still missing: {parts}; and any one of {group}. Answer again, or put it in your draft.` / `还差：{parts}；另外，{group}里任写一样就行。再答一次，或者写进草稿。` | `Still missing: {parts}; and any one of {group}. Answer again, or put it in the research plan in your draft.` / `还差：{parts}；另外，{group}里任写一样就行。再答一次，或者写进草稿里的研究计划。` |

**Status: authorized to land, to be reviewed with the rest after launch (已授权落地、上线后统一审), not approved.**
- **Authority.** The product owner's authorization of 2026-10-16 night in the architect's chat, quoted in addendum 9. The product owner's 10:36 delegation still governs the push.
- **Source.** The re-read's F1 and addendum 9.
- **Follow-up.** The change is on the product owner's list after launch (`docs/a2_after_launch_list.md`).

**Checked** (addendum 9, section 3):
- **Only A2's hint path renders these keys.** No A1 question has parts, and A1 never calls the hint. A1's recording and replay are byte-identical to the previous commit (`scripts/recording-compare.mjs`: IDENTICAL).
- **Tests.** The full suite passed (2666), the redlines test included, and so did the other three commands (typecheck, lint, build). No test pinned the old wording, so no expectation changed.
- **A2's recording** differs only where the three sentences appear: the rendered hint, English and Chinese, in its two hint scenarios, and that section's hash.
- **Walkthrough.** The hint card was shot again, in English and Chinese, desktop light (`docs/a2_walkthrough.md`, "Addendum 9").
- **The supplementary re-read** follows.

### The supplementary re-read (addendum 9, section 3)

One new reader and one new judge each worked alone, under section 10's checks and count. Their materials:
- the three changed frames, in English and Chinese;
- the card a student sees at `A2-FA11`, with the question, the answer and the draft.

**The reader raised three findings, and the judge upheld none.**

| # | where | check | ruling |
|---|---|---|---|
| G1 | the `A2-FA11` card: the plan holds no research item yet, so "another" assumes a first item there | (a) | not upheld. "Another" refers back to the item the answer gave, which is on the same screen. The second sentence only says where the item can go, and claims nothing about what the plan holds. The student wrote "I have not filled in my research rows yet", so nothing on the card is false. |
| G2 | all three frames: "the research plan in your draft" assumes the draft has one | (a) | not upheld. The phrase names where the item belongs, the research plan of the coursework this tool checks. It reads like "put it in your conclusion" before the conclusion is written, and writing the item there starts that part. |
| G3 | the mixed frame: the English "it" is singular after a list | (d) | not upheld. "It" points back to all that is still missing, the same scope as the Chinese, which names no object. The narrow reading would leave the first-named parts with no instruction. "Them" may read more smoothly, but that is a matter of style. |

**Zero violations: row 6 of the gate table passes**, as addendum 9, section 3 counts it.

The materials, the findings and the rulings of both re-reads are kept outside the repository. Every sentence they cover is quoted here or in the content files.

## Go-live · `fe235e5`, deployed 2026-10-18, verified on the live site

**Pushed.** On 2026-10-18 at about 04:05 Singapore time, one ordinary fast-forward push of `main`, `3858ded..fe235e5`, carried 67 commits:
- the roadmap sync: 3, from `4af364b`;
- the all-green follow-up: 1, `bb9a73e`;
- the A2 code base: 12, `badac86` to `5050e30`;
- this order: 51, `36a319e` to `fe235e5`.

It went out under the product owner's 10:36 delegation, once every row of the gate table had passed. Each row's result was listed to the architect before the push. The architect checked them and agreed that row 7's matches on two English words, none of them about money, are not hits.

**Deployed.** Vercel built the production deployment from `main` and reported it Ready (created 04:05:25 Singapore time). `edubridge-weld.vercel.app` serves it.

**How it was checked.**
- **Driver.** A headless Chrome ran on https://edubridge-weld.vercel.app, with no `?mock`, at desktop 1280 × 900, light. It is the walkthrough's driver, adapted and kept outside the repository. It does what a student does, through the page's own buttons, and records every `/api/` call the page makes.
- **Runs.** Once in English and once in Chinese, every step from a cleared session.
- **Texts.** Exam texts only:
  - A1 drafts `F4_full_pass` and `F1_vague_intent`, and the answer `FA-9_named_person_with_attribute`;
  - the teacher-answer exam set's should-meet answers for the seven teacher requirements;
  - A2 drafts `A2-F1_ceiling_full_plan` and `A2-F32_one_thing_to_find_out`, and the answers `A2-FA09_q1-1_draft_one_answer_same` (on the Chinese page, `A2-FA111_zh_q1-1_one_thing`) and `A2-FA04_q1-1_one_thing`.
- **The teacher's name.** Where a teacher is chosen, the chip carrying the teacher's display name is blacked out in every screenshot and masked in every log. The name is not recorded here.
- **Simulated.** Nothing.
- **Screenshots.** `docs/screenshots/a2/live/en-desktop-light/` (27) and `docs/screenshots/a2/live/zh-desktop-light/` (24).
- **The server's cache.** In the Chinese run, the scans and teacher checks of drafts the English run had just sent came back in about a quarter of a second. The server's verdict cache (`lib/ai/cache.ts`, keyed by the draft, the pack, the prompt and the model) answered them with the English run's verdicts, rendered in Chinese.

### ① The part switcher (the architect's first check)

**English.**
- The home page is A1's paste screen, with "Now checking: A1 · Identify a Need" and "Check a different part".
- The switcher opens on:
  - "Choose the part to check";
  - "A1 · Identify a Need", the current part (`aria-current=page`);
  - "A2 · Research Plan";
  - "Each part keeps its own draft and answers: switch away and back in this tab, and they're still here. Your school and teacher stay chosen.";
  - "Stay on this part".
- Choosing A2 opens `/?board=A2`:
  - tab title "EduBridge — A2 Quick Check", heading "A2 · Research Plan";
  - subtitle "Identify and prioritize the primary and secondary research needed to develop a solution to the problem.";
  - placeholder "Paste the Research Plan part of your work. If your plan is a table, copy the text from the editable file.";
  - the note "A table or a few paragraphs both work; text inside a screenshot can't be read."
- Choosing A1 from there returns to `/`.

**Chinese.**
- The home page: 「现在查的是：A1 · 识别需求」 and 「换一部分」.
- The switcher: 「选要查的部分」, 「A1 · 识别需求」, 「A2 · 研究计划」, 「每一部分各存各的草稿和回答：在这个标签页里换过去再换回来，原来的还在。选过的学校和老师不用重选。」 and 「留在这一部分」.
- A2 at `/?board=A2&lang=zh`:
  - title 「EduBridge — A2 快速检查」, heading 「A2 · 研究计划」;
  - placeholder 「把作业里 Research Plan（研究计划）那部分的文字粘贴进来。计划是表格的，从能编辑的文件里选中表格里的文字复制。」;
  - the note 「研究计划写成表格还是几段话都行；截图里的字读不到。」

**Conclusion:** both parts open from the home page, and the switcher leads back.

### ② A1 as before (the architect's second check)

`F4_full_pass`, no teacher:
- **The scan.** 5 of 5 checkpoints complete, each with two solid dots, not degraded (`/api/analyze` 200, 10.4 s).
- **Against local.** All five came back satisfied, as on all three runs of battle 1 (`test/results/regression-2026-10-16T11-41-07-588Z.json`). All five quotes are word for word the ones those three runs chose, for example "high school students who do homework at home at night and need to use a desk lamp for long study tasks".
- **In Chinese** the same verdicts, from the cache: 「已完成 5 个，共 5 个检查点」.
- **Conclusion:** A1's scan on the live site gives what it gives locally.

**The all-green follow-up's own live checks.**
- **The dialog** holds one sentence:
  - "All confirmed!" and "All five checkpoints are confirmed, and each one has words in your draft behind it.";
  - 「全部确认了！」 and 「五个检查点都确认了，每一项在草稿里都有对应的话。」
- **The Summary** keeps both sentences:
  - "All five checkpoints are confirmed, and each one has words in your draft behind it. Read your draft once more, then hand it in.";
  - 「五个检查点都确认了，每一项在草稿里都有对应的话。自己再通读一遍，然后交上去。」

### A1: one answer

**The scan.** `F1_vague_intent` shows "Not much to read yet", and START HERE is "User Persona".

**The answer.** FA-9's answer, "my mom, she's 45 and works from home", brought:
- "✅ User Persona complete";
- "You've written who your user is and what they're like.";
- "The criterion wants a specific user because every later design decision has to be made for that person."

1 of 5 complete; the row reads "From your answer: “my mom, she's 45 and works from home”".

**In Chinese:** 「✅ 用户画像 已完成」, 「你写出了使用者是谁，还有使用者的特征。」 and 「标准要使用者写得具体，因为后面每个设计决定都要对着这个人来做。」

### A1 with the teacher chosen

The school and its teacher pack were chosen in the selector, and `F4_full_pass` was scanned.
- **Official first, teacher after.** The official results were on screen while the teacher block still read "Checking your teacher's requirements…" (screenshot `10`). The teacher results came about 4 s later in English: "0 of 7 teacher requirements confirmed (dashed boxes not counted)". In Chinese both answers came from the cache within a second. At the first look, the page showed the official results with 「正在检查你老师的要求……」 still there, and the screenshot, taken a moment later, already shows 「已确认 0 项，共 7 项老师要求（虚线框的不算）」.
- **The language switch, both ways, sent no request to `/api/`** (0 and 0, in each run).
- **The seven requirements, answered.** Each was answered with the teacher-answer exam set's should-meet answer ("Mia", "She is 13.", and the rest), and each was confirmed on its first answer.
  - The last one, "Your main user has to stand for most users, not one unusual case.", turned the page green, and the dialog showed its one sentence.
  - After Esc, focus was on that requirement: its list item carries the focus ring in both languages (screenshot `14`). In Chinese the focused item's text was read back: 「主要人物要代表大多数使用者，不能写成一个特例。」
- **The Summary** keeps both sentences, and adds:
  - "All your teacher's requirements are confirmed; some from your answers, not yet from your draft. Insert those answers into your draft and scan again. Dashed boxes are for you to check.";
  - 「老师的要求都确认了，有的是靠回答确认的，还没从草稿里确认：把回答插进草稿，再扫描一次。虚线框的你自己核对。」

### ③ A2's two standing lines (the architect's third check)

**The scan.** `A2-F1_ceiling_full_plan`: 5 of 5 complete, as on all three runs of battle 3's confirmation battle.

**The dialog** shows one sentence, A2's:
- "All five checkpoints for your research plan are confirmed, and each one has words in your draft behind it.";
- 「研究计划的五个检查点都确认了，每一项在草稿里都有对应的话。」

**Under the progress bar,** before the first row:
- "A green tick on the checklist only means that item is written down. It doesn't mean it's written well, and it isn't your teacher's judgment.";
- "This tool can't tell whether the research gets done, … It can't read screenshots, attachments or links either.";
- 「清单上的绿勾只说明那一样写到了，不说明写得好，也不代表老师的评判。」;
- 「本工具看不出：……截图、附件和链接里的内容也读不到。」

**The Summary** starts with the same two lines, then A2's all-clear: "… Read it through once more, and check that each piece of research in it is one you really plan to do."

**Conclusion:** the line saying a green tick is not the teacher's judgment shows in both places, in both languages.

### A2's 「19细」 (section 9.5)

**The scan.** `A2-F32_one_thing_to_find_out`: 2 of 5 complete, START HERE "Research Questions". The statuses are those of all three runs of the local confirmation battle.

**First answer** (`A2-FA09`; `A2-FA111` on the Chinese page):
- "Still missing: “another thing related to your product that you need to find out through research”. Answer again, or put it in the research plan in your draft.";
- 「还差：「另一件和你的产品有关、要通过研究去弄清楚的事」。再答一次，或者写进草稿里的研究计划。」;
- the note "Next, the same question comes up again." / 「接下来还是这一题。」;
- the button "Answer this question again" / 「再答这一题」.

Pressing the button brought back the same question, with an empty box.

**Second answer** (`A2-FA04`): no "Still missing". The card read:
- "Still open after this answer: two things to find out." / 「这条回答还没能确认：两件要弄清的事。」;
- "Next comes a different question about this checkpoint." / 「接下来换一道这一格的题。」;
- the button "Answer the next question" / 「回答下一个问题」.

It is the same card the local walkthrough showed. The next card is a question not asked before.

**Conclusion:** the flow runs as it does locally, with addendum 9's sentence live.

### A2 with the teacher chosen

"For this part, the check uses the official criteria only for now; this tool doesn't have teachers' requirements for this part yet." / 「这一部分暂时只按官方标准检查，本工具还没有收录老师在这一部分的要求。」

### Language and drafts across the parts (English run)

1. The A1 draft was typed, A2 was opened from the switcher, and the A2 draft was typed.
2. Switching to Chinese and reloading kept the page at `/?board=A2&lang=zh`, with 「A2 · 研究计划」, title 「EduBridge — A2 快速检查」, and the A2 draft still in the box.
3. A1 from the switcher opened `/?lang=zh`, a Chinese page, with A1's draft still there.
4. Back on A2, its draft was still there. A2 was scanned and started over.
5. A1 again: its draft was untouched.

A1's tab title stays English on Chinese pages, as it was before this build; it is on the list for after launch.

### Server logs (numbers only)

Vercel's request logs for 2026-10-17 20:12:52–20:17:54 UTC, read in 20-second slices because one query returns at most 50 rows:
- **Requests.** 33 requests to `/api/`, all 200: scan 11, answer 6, teacher 16. These are the same 33 the page recorded.
- **Failures.** Degraded scans 0, degraded answers 0, retries 0, failed teacher calls 0, timeouts or aborts 0, 5xx 0.
- **The hint call.** 2 calls, one per language. Both `result=ok`, with one part picked and none dropped, `stop_reason=end_turn`; 990 ms and 1,105 ms.
- **Round trips, as the page measured them.**
  - English: scans 1.1–10.4 s (one repeat 0.27 s), answers 1.7–3.3 s, teacher calls 1.1–4.2 s.
  - Chinese: scans and teacher calls about 0.25 s (cache), answers 1.4–2.8 s.

### Disposition

The order is live, and nothing on the live site differs from local; A1 works as before. Nothing was rolled back, and no words were changed. This section is a docs-only commit: it goes out with the next round's first push, not on its own.
