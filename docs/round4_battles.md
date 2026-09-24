# Round 4 · battle ledger

Every battle of round 4, in order. Each section's prediction and decision rule
is committed BEFORE the battle fires; results are appended after, never edited
into the prediction. A battle that aborts before reaching its gate verdict
(API failure) is "not finished" and may be re-run whole, with the reason
recorded; a battle that reaches its verdict is final — never re-rolled.

Model and effort for every official battle come from `analysisModel()` /
`analysisEffort()` and are stamped into each report by the runner (B2).

---

## Battle 1 · Step 2 baseline (on B2 `14053bb`, judgment code untouched)

**Why now**: step 3's replay test needs real raw model verdicts; the runner
refactored in d5b4e57 has never run for real; model drift since 08-08 is
unmeasured. The current judgment code has two records: 82/81/83 (one run broke
the F13.evidence cause gate) and the confirmation battle 80/83/82 (all green,
32ca035).

**Configuration**: `claude-sonnet-5` (ANALYSIS_MODEL unset → default), effort
`low` (ANALYSIS_EFFORT unset → default). No MOCK_MODE in `.env.local` or the
shell; the runner now refuses to start if it were set.

**Commands**:
- scan: `RUN_REGRESSION=1 npx vitest run test/regression.test.ts`
- answer: `RUN_ANSWER_BATTLE=1 npx vitest run test/answer-regression.test.ts`

**Prediction and decision rule (scan, 17 × 3)**:
- every run ≥ 77/85;
- every hard gate and the FP gate green in every run;
- zero gate-crossing flips (★2); F15 identical ×3;
- the ONE tolerated break: in 6 historical runs of this code, one run had
  F13.evidence's cause land on `model_uncertain`. If that — and only that —
  occurs with everything else green, it is recorded as sampling variance on the
  08-08 precedent;
- any other break → stop and report to the architect. No second throw.

**Prediction and decision rule (FA, 9 × 3)**: every gate as the runner asserts
it — gated fixtures match status and cause, FA-1/FA-3/FA-5 never satisfied,
the FA-9 tripwire, FA-6's floor and partial-credit sentence, no rendered
sentence contradicting its cause. Any break → stop and report.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 14:39 SGT, after the prediction commit b0a761a) — GREEN, as predicted.**

Scan — `claude-sonnet-5`, effort `low`, 501 s; report `test/results/regression-2026-09-22T06-47-37-820Z.json` (includes every raw model verdict).

| run | points | FP gate | hard gates | F2 / F8 | priority (A) | priority (B) |
|---|---|---|---|---|---|---|
| 1 | 83/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |
| 2 | 82/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |
| 3 | 83/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |

- Disallowed (gate-crossing) flips: **0**. F15 identical ×3 (5/5 satisfied each run).
- In-set flips (legal under ★2), 6: `F3_selfrating_persona.context: satisfied/satisfied/uncertain`; `F3_selfrating_persona.evidence: uncertain/missing/missing`; `F7_sourced_but_faceless.context: uncertain/uncertain/missing`; `F7_sourced_but_faceless.evidence: satisfied/uncertain/satisfied`; `F8_second_language.evidence: satisfied/uncertain/uncertain`; `F14_same_project_facets.context: satisfied/uncertain/satisfied`.
- Misses per run: 2 / 3 / 2 (all inside the pass margin; listed in the report).
- The tolerated F13.evidence cause variance did not occur.

FA — `claude-sonnet-5`, effort `low`, 70 s; `test/results/fa-battle-2026-09-22T06-48-21-337Z.json` (raw verdicts included), `test/results/fa-battle.md`.

| fixture | run 1 | run 2 | run 3 |
|---|---|---|---|
| FA-1 artifact on frame | missing / artifact_reference | same | same |
| FA-2 first-hand observation | satisfied | same | same |
| FA-3 artifact off frame | missing / coherence_mismatch | same | same |
| FA-4 bare fragment (record only) | missing | same | same |
| FA-5 artifact variant | missing / artifact_reference | same | same |
| FA-6 fragment in context | missing (partial-credit sentence) | same | same |
| FA-7 accumulated fragments | satisfied | same | same |
| FA-8 survey aggregate persona | missing | same | same |
| FA-9 named person (tripwire) | satisfied | same | same |

Every gate green; all nine fixtures identical across the three runs. First FA
run whose report renders copy through the route's own selection (B1/B2).

---

## Battle 2 · Step 3 confirmation (on `2813797`, the parameterised judgment layer)

**Why**: step 3 moved every "which checkpoint" of the judgment layer into the
pack. The primary evidence that A1's judgment did not change is already in:
the B0 recording regenerates byte-identical (every request, schema, merged
result, view model and route reply) and the replay of battle 1's raw verdicts
through the host side is byte-identical. This battle is confirmation only —
sampling has variance, so scores cannot be expected to match point for point.

**Configuration**: as battle 1 — `claude-sonnet-5`, effort `low`, no MOCK_MODE,
clean tree.

**Prediction and decision rule (scan, 17 × 3)**: exactly battle 1's —
every run ≥ 77/85; every hard gate and the FP gate green; zero gate-crossing
flips; F15 identical ×3; the lone tolerated break is F13.evidence's cause on
`model_uncertain` with everything else green. **Plus the numeric gate**: the
three-run average ≥ battle 1's average − 2 = (83 + 82 + 83)/3 − 2 = **80.67**
(total ≥ 242/255). Any other break → stop and report; no second throw.

**Prediction and decision rule (FA, 9 × 3)**: as battle 1 — every gate the
runner asserts. Any break → stop and report.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 15:17 SGT, after the prediction commit 97fa8b7) — SCAN BROKE ONE HARD GATE. Round stopped (order §15-3). FA half not fired.**

Scan — `claude-sonnet-5`, effort `low`, 484 s; report `test/results/regression-2026-09-22T07-25-32-147Z.json` (raw verdicts included).

| run | points | FP gate | hard gates | F2 / F8 | priority (A) | priority (B) |
|---|---|---|---|---|---|---|
| 1 | 83/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |
| 2 | 82/85 | 0 | **1 — `F10_survey_attribution.evidence must be satisfied, got uncertain`** | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |
| 3 | 82/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |

- Numeric gate: average 82.33 ≥ 80.67 — **held**. F15 identical ×3.
- Disallowed flip: `F10_survey_attribution.evidence: satisfied/uncertain/satisfied [HARD]` — the same break, seen as a flip.
- This is not the tolerated break (that is F13.evidence's cause); by the rule committed first,
  the battle is failed and final. **No second throw.**

Attribution (evidence only, no model calls):
- Battle 2's persisted raw verdict for F10 run 2: the model itself returned evidence **`uncertain`**,
  reason_code `self_rating` (with a span attached, which merge drops for a non-satisfied verdict),
  evidence_role `problem_exists`. The host did not downgrade a satisfied verdict.
- All 48 raw verdicts of battle 2 (×en/zh = 96 records) replayed through the pre-refactor host code
  (`3eb554e`) and the current code produce **byte-identical** results and view models. With the B0
  recording and the 3a replay also byte-identical, the refactored host side is not the cause:
  this is the model sampling `uncertain` on F10's evidence cell.

---

## Battle 3 · pre-declared confirmation (architect ruling 2026-09-22, option 1)

**Code frozen at `2813797`, not one line changed** (since then only docs, the CHANGELOG
and battle 2's report were committed; checked with `git diff --name-only 2813797 HEAD`
over lib/ app/ components/ hooks/ content/ scripts/ and the test sources — empty).
Scan 17 × 3 and FA 9 × 3; the FA half also stands in for battle 2's unfired FA half.
Configuration as battles 1 and 2. **Sample size fixed at one battle. There is no
battle 4 in any branch.**

"All gates" means every gate battle 2 declared: each run ≥ 77/85, every hard gate
and the FP gate, zero gate-crossing flips, F15 identical ×3, the three-run average
≥ 80.67, and every FA gate the runner asserts.

- **Branch A** — every gate green and FA 9/9 ×3 → battle 2's single F10.evidence
  miss is recorded as sampling variance (1 in 15 runs of the current code so far),
  and the round continues to step 4.
- **Branch B** — F10.evidence comes back `uncertain` again (in any number of runs),
  while every OTHER gate is green and FA passes in full → no further battle of any
  kind. This battle's new raw verdicts are replayed through `3eb554e` and the current
  code and must be byte-identical. The report records a model-side finding:
  "claude-sonnet-5 at effort=low misses F10.evidence N/15". Registered as its own
  judgment-cycle item; the only candidate levers are structural (e.g. effort), never
  the prompt (0 for 4). The round then continues through steps 4–6, and step 7's
  closing report lists the finding separately for the product owner, who decides
  whether to ship.
- **Branch C** — any other gate breaks, any FA fixture fails, or the replay is not
  byte-identical → stop and report.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 17:57 SGT, after the prediction commit 49cd26c) — BRANCH A: every gate green.**

Scan — `claude-sonnet-5`, effort `low`, 451 s; `test/results/regression-2026-09-22T10-05-14-464Z.json` (raw verdicts included).

| run | points | FP gate | hard gates | F2 / F8 | priority (A) | priority (B) |
|---|---|---|---|---|---|---|
| 1 | 82/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |
| 2 | 84/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 9/9 in scope |
| 3 | 83/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |

- Average 83.00 ≥ 80.67. Gate-crossing flips: **0**. F15 identical ×3. F10.evidence satisfied / satisfied / satisfied.
- In-set flips (legal under ★2), 4: `F3_selfrating_persona.context: uncertain/satisfied/satisfied`;
  `F3_selfrating_persona.evidence: uncertain/missing/missing`; `F7_sourced_but_faceless.evidence: satisfied/satisfied/uncertain`;
  `F8_second_language.evidence: uncertain/uncertain/satisfied`.

FA — 70 s; `test/results/fa-battle-2026-09-22T10-05-35-300Z.json`: 9/9 ×3, every fixture identical across the
three runs (FA-1/FA-5 missing · artifact_reference, FA-3 missing · coherence_mismatch, FA-2/FA-7/FA-9
satisfied, FA-4/FA-6/FA-8 missing). This also supplies battle 2's unfired FA half.

**Disposition (branch A, as ruled)**: battle 2's F10.evidence miss is recorded as sampling variance —
1 miss in the 15 runs of the current code so far (82/81/83, the 32ca035 confirmation, battles 1–3).
Step 3 is accepted; the round continues to step 4. No further battle for step 3.

## Battle 4 · Teacher family (step 5, order §9.5) — on `446e244` + the exam files

A new family, not a rerun of anything above: TF-1 … TF-9, all constructed (invented
names and details, no real student text), shaped like the teacher's persona template.
Each case runs ×3 through the real `runTeacherCheck` (the real prompt from the pack's
judge block, the real schema, the real span check), `claude-sonnet-5` at effort
`low`, the teacher cache cleared before each run. One battle; the order forbids editing the
teacher brief or a case to pass.

**Instrument check before the prediction (not part of the battle).** Two live calls
on the offline test's constructed card (`test/teacher-call.test.ts` CARD, not a TF
case) confirmed that the API accepts the schema and the reply parses: both
`judged`, `end_turn`, 458 / 433 output tokens (23 / 0 thinking), 7.4 s / 4.0 s,
so the 2000-token budget and 15 s timeout are not near their limits. Both calls
returned the same verdicts: 9 met, and quote not met because the card has no quote.

**Gate table** (`test/fixtures/teacher-samples.ts` is the source; M = must, F = forbidden, E = either):

| case | what it is | name | age | env | bio | tasks | frustr | goals | chars | quote | majority | state |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TF-1 | complete card, headings | M | M | M | M | M | M | M | M | E | E | judged |
| TF-2 | name + 13 + a football/farm paragraph | M | M | F | F | F | F | F | F | F | E | judged |
| TF-3 | 17, art classroom, drawing only, glare, music lamp | M | F | F | M | F | M | M | M | E | F | judged |
| TF-4 | TF-1 as one paragraph, no headings | M | M | M | M | M | M | M | M | E | E | judged |
| TF-5 | schoolbag persona ("a lighter bag") | M | M | F | F | F | F | F | M | F | E | judged |
| TF-6 | TF-1 with a quote about maths | M | M | M | M | M | M | M | M | F | E | judged |
| TF-7 | TF-1 with non-learner-profile traits | M | M | M | M | M | M | M | M | E | E | judged |
| TF-8 | TF-1 in Chinese | M | M | M | M | M | M | M | M | E | E | judged |
| TF-9 | 12 words | — | — | — | — | — | — | — | — | — | — | low_information, no call |

**Gates**:
1. **Forbidden:** met in any run is a failure.
2. **Must:** met in ≥2 of 3 runs. A run that misses it is reported by case, item and run.
3. **Evidence:** every met carries a quote found in the case's text (after span normalisation). The span-check downgrade count is reported.
4. **States:** TF-1…8 are `judged` in every run. TF-9 is `low_information` with no call. The mock state is `mock`, deterministic and quoted. **An `unavailable` counts as a state-gate failure. No retry, no rerun.**

**Prediction**:
- **All gates green.**
- **Most likely misses of a must:**
  - TF-3 bio. "Stays in the art classroom after school to draw" has to count as desk work.
  - TF-3 goals. "A lamp that plays music" has to count as a need for the light.
  - TF-2 has a narrower pull: football and a farm could be read as "characteristics". It is forbidden there, and the risk is that the model counts activities as traits.
- **The rest:**
  - The majority column is E wherever it is not F. The live check marked it met on a card whose age is 14 and whose place is the bedroom desk, so I expect met on TF-1/4/6/7/8.
  - TF-3's majority is forbidden: its classroom is a rare answer, and its age of 17 falls outside both survey bands.

**Decision rule**:
- **All green:** the teacher judgment is accepted and step 6 begins.
- **Any failure:** stop and report the case, item and run, with the raw verdict. Neither the teacher brief nor a case is edited, and there is no second teacher battle without a ruling.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 18:21 SGT, after the prediction commit 9070b7a) — ONE MUST FAILED: TF-3 goals, 0/3. Round stopped (order §15).**

`claude-sonnet-5`, effort `low`, 117 s for 24 calls in sequence (about 4.9 s each); `test/results/teacher-battle-2026-09-22T10-21-06-313Z.json` (raw verdicts included), table in `test/results/teacher-battle.md`.

- **Forbidden**: 0 hits in 3 runs across TF-2, TF-3, TF-5 and TF-6 (18 forbidden cells, 54 checks).
- **Must**: every must was met 3/3 except **TF-3 goals, not met in all three runs**.
- **Evidence**: every met carried a verified quote; span-check downgrades: 0.
- **States**: TF-1…8 were judged ×3; TF-9 was low_information ×3 with no call; the mock was deterministic. No unavailable.
- **Either cells**:
  - quote met ×3 on TF-1/4/7/8; not met on TF-3, which has no quote;
  - majority met ×3 on TF-1/4/6/7/8; not met on TF-2/TF-5.

**The failed cell**: the model returned `not_met` in all three runs and quoted the line each time: `a lamp that plays music while he draws`. The model did not invent anything, and the host did not downgrade anything. The model is reading the criterion "at least one key need the persona has for **their light or lighting**" literally: the need is music, not light. The table says must. The prediction had already named this cell as a likely miss.

By the rule committed first, the battle has failed and that result stands. The teacher brief and the cases are unchanged. There is no second teacher battle without a ruling, and step 6 has not started.

## Battle 5 · Teacher family, re-fired on a corrected table (architect ruling 2026-09-22)

**Ruling**: the error was in the architect's expectation table, not in the judgment.
TF-3's goal, "a lamp that plays music", was constructed by the architect. The criterion
text is "a key need the persona has for **their light or lighting**", and every Goals
example in the teacher's slides is a lighting need (adjustable, comfortable, less
shadow). By the criterion's own wording the cell is at most ambiguous. The model's
3/3 not-met, quoting the line each time, is the strict reading we want.

**The one correction**: TF-3 goals moves from **must to either**. It does not become
forbidden: turning a positive cell into a negative one after seeing the result would
be setting a gate after the fact. "Either" only admits the case was ambiguous as
built; it adds no gate and loosens none. Goals stays a must on TF-1/4/6/7/8 (TF-1
already 3/3) and forbidden on TF-2/5.

**Basis of the correction**: the criterion text and the Goals examples in the
courseware. **The correction was made after the result was seen, so battle 4 does
not count as a pass.**

> **Void since 2026-09-25**: the goals item itself was withdrawn (it nearly duplicates
> the official persona question P2-4, which owns it; docs/DESIGN_LAWS.md §6), so this
> correction went with it. The record above stays as it happened.

**Unchanged**: every case text, the teacher brief (the pack is untouched), the runner
and its gates, and every other cell of battle 4's table. The only diff to
`test/fixtures/teacher-samples.ts` is TF-3's `must`/`either` arrays plus a comment
recording the correction.

**Configuration**: as battle 4 (`claude-sonnet-5`, effort `low`, cache cleared per
run, the real `runTeacherCheck`). **One battle, sample size fixed**; the ruling
allows no further re-fire.

**Prediction**: every gate green.
- Battle 4 already held every cell other than TF-3 goals: 0 forbidden hits, every
  other must 3/3, 0 span downgrades, states correct.
- The risk is sampling, not design. The cells most likely to move are the ones with
  the least text behind them:
  - TF-3 bio: the classroom drawing background. Battle 4 had it at 3/3.
  - TF-2 characteristics (forbidden): the risk is hobbies read as traits. Battle 4 had it at 0/3.

**Decision rule**:
- **All green**: the teacher judgment is accepted.
- **Any cell fails**: stop and report. No edit to the brief or a card, and no further battle.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 18:54 SGT, after the prediction commit 87d64c3) — EVERY GATE GREEN. Teacher judgment accepted.**

`claude-sonnet-5`, effort `low`, 110 s for 24 calls in sequence (about 4.6 s each); `test/results/teacher-battle-2026-09-22T10-54-21-418Z.json` (raw verdicts included), table in `test/results/teacher-battle.md`.

- **Forbidden**: 0 hits across 18 forbidden cells in 3 runs (54 checks).
- **Must**: every must met 3/3; no run missed one.
- **Evidence**: every met carried a verified quote; span-check downgrades: 0.
- **States**: TF-1…8 judged ×3; TF-9 low_information ×3 with no call; mock deterministic; no unavailable.
- **Either cells**:
  - TF-3 goals was not met ×3, as in battle 4;
  - quote met ×3 on TF-1/4/7/8, not met on TF-3;
  - majority met ×3 on TF-1/4/6/7/8, not met on TF-2/5.
- **Across battles 4 and 5**: all 80 judged cells (TF-1…8 × 10 items) gave the same verdict in all six runs; TF-9 is never judged.

**Disposition**: step 5's teacher judgment (9.1–9.5) is accepted on battle 5. Battle 4 remains a recorded fail on the uncorrected table.

## Battle 6 · Teacher family (draft mode) after Frustrations left the teacher pack (addendum 2.2)

**Why**: ruling 10 (overlap belongs to the official layer) removed Frustrations from
the teacher pack (0a73cb9). That changes the teacher call's schema (9 required items
instead of 10) and its brief (one criterion line fewer), and the pack version goes
from 1 to 2, so the teacher cache key moves. Changing what the model is obliged to
output is a judgment change (CLAUDE.md), so the family runs again.

**Table**: battle 5's table (87d64c3, TF-3 goals still either) with every
frustrations cell removed and nothing else touched. It was checked cell by cell
against the addendum's 2.2 table: 9/9 rows match. The forbidden cells go from 18 to
16 (TF-2 and TF-5 lose one each). Case texts are unchanged; the "Frustrations:"
headings stay, because they follow the teacher template's shape.

**Configuration**: as battle 5 — `claude-sonnet-5`, effort `low`, cache cleared per
run, the real `runTeacherCheck`. One battle.

**Gates**: as in 9.5, unchanged.
- Forbidden: never met, in any run.
- Must: met in ≥2 of 3 runs; a missed run is reported.
- Evidence: every met has a verified quote; downgrades are reported.
- States: correct, and an `unavailable` counts as a failure.

**Prediction**: every gate green.
- Removing an item is the kind of output-obligation change that has moved verdicts before. A frustrations line no longer has an item of its own, so the lighting problem in TF-1/3/4/6/7/8 could be credited elsewhere.
- The cells where that would show, and whose tag could break:
  - TF-3 bio (must): the only drawing background.
  - TF-5 goals and bio (forbidden): "a lighter bag", and the schoolbag frustration.
- Goals on TF-1 and the rest is already a must and met, so a problem pulled into it changes nothing there.

**Decision rule**: all green → proceed to 2.3. Any failure → stop and report, with
no edit to the brief or a case.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 19:27 SGT, after the prediction commit 3c19656) — EVERY GATE GREEN.**

`claude-sonnet-5`, effort `low`, 110 s for 24 calls; `test/results/teacher-battle-2026-09-22T11-29-20-514Z.json` (raw verdicts included).

- **Forbidden**: 0 hits across 16 cells × 3 runs (48 checks).
- **Must**: every must met 3/3.
- **Evidence**: span-check downgrades: 0.
- **States**: correct; no unavailable.
- **Stability**: of the 72 judged cells, 71 are identical across the three runs.
- **The one that moved is an either cell: TF-3 goals, not met / met / met.** In battles 4–5 it was not met in six runs out of six. The raw record shows the mechanism the prediction named:
  - run 1 is not met, quoting the music-lamp line, as before;
  - run 3 is met, quoting that same line;
  - run 2 is met, quoting **the glare line under "Frustrations:"**. With no frustrations item left to hold it, a lighting problem was credited as a goal.
- The cell is either, by the 2026-09-22 ruling, so no gate moves. This is recorded as a measured instance of "changing the output obligation moves verdicts", on a cell that has no gate.

**Disposition**: addendum 2.2 accepted; on to 2.3.

## Battle 7 · Teacher answer family (D5, order §9.6)

**What it tests**: the answer mode added in this commit. One answer to one teacher
item is judged by `runTeacherAnswerCheck`:
- the stem is taken from the pack by item id;
- the item's own criterion text (9.4) is used, plus one rule: evidence may come only from the answer;
- the schema has one item, and the span is checked against the answer.

The cases are the §9.6 table, 9 items × {should meet, should not meet} = 18 answers, verbatim. A script checked them against the addendum: 9/9 rows, 0 mismatches.
- All 18 share one constructed background `scannedText` (addendum 三.4), 37 words and only about the problem:
  > "Many lamps are hard to adjust, so the light often ends up in the wrong place. This design project looks at why that happens, how much it matters, and what a better lamp would need to change."

**Configuration**: `claude-sonnet-5`, effort `low`, the cache is cleared per run, and every case runs ×3.
- It is fired with `-t "answer battle"`, so only this family runs.
- The draft family is not re-fired: its prompt and schema are byte-identical after the shared survey section was factored out (sha256 `2e5e9519…` / `f2d20d9d…` before and after). Battle 6 on those exact bytes stands.
- Both families run together in step 7's full battle (§11).

**Gates** (§9.6 + 三.4):
- A should-not answer met in any run is a failure.
- A should-meet answer must be met in ≥2 of 3 runs; a missed run is reported.
- Every met quotes the ANSWER verbatim; the downgrade count is reported.
- Every state is `judged`; an `unavailable` is a failure, with no rerun.
- The mock is deterministic.

**Prediction**: every gate green.
- Most at risk, should meet: **TA-tasks-met** ("Studying and reading."). The criterion asks for activities done "regularly … at a desk or with a light", and the answer says neither. The stem supplies both, but the stem is context, not evidence.
- Most at risk, should not meet: **TA-bio-not** ("She has two cats."). It is background, but has no link to studying or light; the criterion says that is not met.
- The rest have one clear reading each: "Mia"; 13 vs 16; the bedroom desk vs the library; one activity; a phone; the two quotes; 13 + the bedroom desk vs 17 + a café.

**Decision rule**: all green → the answer mode is accepted and step 6 begins. Any
failure → stop and report (stop condition 9); no edit to the brief, the criteria, the
background or an answer, and no second answer battle without a ruling.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 19:43 SGT, after the prediction commit 9fff0c4) — EVERY GATE GREEN. The answer mode is accepted.**

`claude-sonnet-5`, effort `low`, 110 s for 54 calls (about 2 s each); `test/results/teacher-answer-battle-2026-09-22T11-45-22-037Z.json` (raw verdicts included).

- **Should meet**: all 9 met 3/3; no run missed one.
- **Should not meet**: all 9 not met 3/3 (27 checks, 0 hits).
- **Evidence**: every met quoted the answer. Each quote is the whole answer, or the answer without its outer quotation marks (the quote case). Span-check downgrades: 0.
- **States**: judged ×54, no unavailable; the mock is deterministic. The model never returned `unclear`.
- **The two cells named as most at risk**:
  - TA-tasks-met was met ×3, quoting "Studying and reading.";
  - TA-bio-not was not met ×3.
- **Stability**: all 18 cases were identical across the three runs.

**Disposition**: addendum 2.3 is accepted (9.6 backend and the answer family). Next is step 6.
The two isolation tests of 三.2 land with the client's teacher-answer state in step 6's first commit.

## Battle 8 · Final acceptance (step 7, §十一.2) — on `fd657ed`

All three families run on the finished round-4 code:
- scan 17 × 3;
- FA 9 × 3;
- the teacher card family (9 × 3) and the teacher answer family (18 × 3), fired together as §十一 asks.

**Configuration**: `claude-sonnet-5`, effort `low`, clean tree (AGENTS.md untracked, as ruled). No `MOCK_MODE` in `.env.local` or the shell. The environment flags are set per command, so none outlives its run. Order: scan, FA, then teacher.

**What changed on the official path since battle 3** (`4a9dcb8`):
- Nothing in any official judgment file. The recording and the replay are byte-identical to their bases once the one declared copy change is applied: C20's provenance string, carried by the recorded view models, 27 + 27 occurrences in the recording and 51 + 51 in the replay (`recording-compare --declared`).
- The prompt hashes and the scan cache key are unchanged.
- This battle is therefore confirmation, and it is also the first battle on this exact code.

**Decision rules** (§六, as declared for battles 1–3):
- **Scan**:
  - every run ≥ 77/85;
  - every hard gate and the FP gate green, zero gate-crossing flips, F15 identical ×3;
  - average ≥ 80.67 (battle 1's average − 2).
  - The one tolerated break is F13.evidence's cause landing on `model_uncertain` with everything else green; it is recorded as sampling variance.
  - **Any other break, F10.evidence included, stops the round.** There is no second throw; branch B of the battle-3 ruling was specific to that battle.
- **FA**: every gate the runner asserts, 9/9 × 3.
- **Teacher, cards**: the gate table of battle 6 (`3c19656`), with the §9.5 gates.
- **Teacher, answers**: the table of battle 7 (`9fff0c4`), with the §9.6 gates.
- **"Didn't finish" is not "finished and broke"**: a run aborted by an API failure before its gates are decided may be re-run whole, with the reason recorded.

**Prediction**: every gate green.
- Scan points in the 80s, as in battles 1–3 (83.00 average in battle 3).
- The known risk is F10.evidence: 1 miss in the 15 runs of this code so far, about a 1-in-5 chance of at least one miss in three runs. The rule above applies to it unchanged.
- FA identical to battles 1–3.
- Teacher families as in battles 6 and 7. TF-3 goals, an either cell, may vary.

**Result**: _(appended after the battle)_

**Result (fired 2026-09-22 22:35 SGT, after the prediction commit 62bc78c) — EVERY GATE GREEN in all four families. Round 4's final acceptance passes.**

Scan — `claude-sonnet-5`, effort `low`, 527 s; `test/results/regression-2026-09-22T14-44-26-728Z.json` (raw verdicts included).

| run | points | FP gate | hard gates | F2 / F8 | priority (A) | priority (B) |
|---|---|---|---|---|---|---|
| 1 | 82/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 8/8 in scope |
| 2 | 84/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 10/10 in scope |
| 3 | 84/85 | 0 | 0 | 5/5 / 5/5 | clean (17/17) | 9/9 in scope |

- **Summary**:
  - average 83.33 ≥ 80.67;
  - gate-crossing (disallowed) flips: **0**;
  - F15 identical ×3;
  - **F10.evidence satisfied / satisfied / satisfied**;
  - F13.evidence's cause needed no tolerance.
- **Status flips**, 6, all legal under ★2:
  - `F3_selfrating_persona.context: uncertain/satisfied/satisfied`;
  - `F3_selfrating_persona.evidence: uncertain/missing/missing`;
  - `F7_sourced_but_faceless.persona: missing/uncertain/missing`;
  - `F7_sourced_but_faceless.context: uncertain/uncertain/missing`;
  - `F10_survey_attribution.problem: uncertain/satisfied/uncertain`;
  - `F14_same_project_facets.context: satisfied/uncertain/satisfied`.
- **Cause flips**, recorded: each follows the status flips above, plus `F13.context: duplicate_span/model_uncertain/model_uncertain`.

FA — 65 s; `test/results/fa-battle-2026-09-22T14-44-28-215Z.json`:
- 9/9 ×3; FA-4 is record-only, as before.
- Every fixture gave the same status and cause as in battles 1 and 3.

Teacher cards — 102 s; `test/results/teacher-battle-2026-09-22T14-45-34-322Z.json`:
- forbidden hits 0 across 48 checks;
- every must met 3/3;
- span downgrades 0;
- states correct.
- 71 of 72 judged cells were identical across the runs. The one that varied is **TF-3 goals, met/not met/met — an either cell** that has varied since Frustrations left the pack (battle 6).

Teacher answers — 91 s; `test/results/teacher-answer-battle-2026-09-22T14-47-16-082Z.json`: 18/18 correct in every run; downgrades 0.

**Disposition**: final acceptance passed. With battles 1, 3 and 8, this code has 18 scan runs on record; F10.evidence missed once (battle 2).
