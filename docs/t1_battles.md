# T1 · battle ledger

Work order T1 (the hint after a failed teacher answer). Same discipline as every
round: the table, the prediction and the decision rules are committed before a
battle fires; the gates are the runner's own and are computed once; a break stops
the round and is never re-thrown.

## Teacher battle · after two teacher items are withdrawn (T1 step 0, acceptance 0), on `1b4c48c`

**Why a battle.** `environment` and `goals` left the pack. That removes two
required ids from the draft mode's output obligation (the schema and the ITEMS
block of the prompt), and CLAUDE.md is explicit that changing what the model must
output is a judgment change. `majority`'s criterion also changed: its comparable
details are now (age, tasks, problems), no longer the study place. Measured before
firing, with the real prompt builder on the old and the new pack: the answer-mode
prompts of the six untouched items (name, age, bio, tasks, characteristics, quote)
are byte-identical; majority's and the draft-mode prompt differ. The official
recording and replay regenerate byte-identical to `83543d9`, so nothing of this
reaches the official layer.

**What runs**: `RUN_TEACHER_BATTLE=1 npx vitest run test/teacher-regression.test.ts`
— the TF family (9 cards × 3) and the answer family (14 answers × 3), through the
real teacher call. `claude-sonnet-5`, effort `low`, the teacher cache cleared per
run, clean tree. The official scan and FA battles do not run: the teacher layer is
its own call and the recording proves the official path did not move.

**The reference ("before")**: battle 8 of round 4 —
`test/results/teacher-battle-2026-09-22T14-45-34-322Z.json` and
`test/results/teacher-answer-battle-2026-09-22T14-47-16-082Z.json`, transcribed for
the seven remaining items. Every one of those cells was identical in all three runs:

| case | name | age | bio | tasks | characteristics | quote | majority |
|---|---|---|---|---|---|---|---|
| TF-1 complete card | MMM | MMM | MMM | MMM | MMM | MMM | MMM |
| TF-2 name and age only | MMM | MMM | ··· | ··· | ··· | ··· | ··· |
| TF-3 extreme individual | MMM | ··· | MMM | ··· | MMM | ··· | ··· |
| TF-4 complete as prose | MMM | MMM | MMM | MMM | MMM | MMM | MMM |
| TF-5 off-topic schoolbag | MMM | MMM | ··· | ··· | MMM | ··· | ··· |
| TF-6 quote off survey | MMM | MMM | MMM | MMM | MMM | ··· | MMM |
| TF-7 traits not learner profile | MMM | MMM | MMM | MMM | MMM | MMM | MMM |
| TF-8 complete card, Chinese | MMM | MMM | MMM | MMM | MMM | MMM | MMM |
| TF-9 too short | low_information ×3, no call |||||||

Answer family, battle 8: every `-met` answer MMM, every `-not` answer ···, for all
seven remaining items.

**The gate table** (`test/fixtures/teacher-samples.ts`, `teacher-answer-samples.ts`):
unchanged for the six untouched items except that the two withdrawn slugs left
every list. For majority it is also unchanged — `either` on TF-1/2/4/5/6/7/8,
`forbidden` on TF-3 — except in the answer family, where `TA-majority-met` now
carries the tolerance the order asks to declare before running:
`should: "either"` (met and not met are both honest: its answer carries one listed
detail for certain, age 13, and one that only may count, "studies" read as the
task of studying). `TA-majority-not` stays hard: 17 is a rare age.

**Prediction**

| what | prediction | why |
|---|---|---|
| every gate | holds in all three runs: no forbidden cell met, every must met ≥ 2/3, every should-not never met, every should-meet ≥ 2/3, TF-1..8 judged, TF-9 low_information with no call, the mock deterministic | the six criteria are unchanged, and the answer prompts of those six are byte-identical |
| the six untouched items | every cell lands on the same side as battle 8, and in fact identical in all three runs | as above; in the draft mode the only change is two fewer items beside them |
| majority, draft mode | same side as battle 8 on every card: met on TF-1/4/6/7/8, not met on TF-2/3/5 | TF-1 and its variants still carry age, tasks and a problem that are all the most common answers; TF-2 and TF-5 carry one listed detail at most; TF-3 carries none, and a rare age |
| majority, answer mode | `TA-majority-met` recorded, either way; `TA-majority-not` never met | declared above |

**Decision rules, declared before firing**:
- any runner gate failure stops the round and is reported — no re-firing, no editing
  a case, a gate or the teacher brief to make it pass;
- **"the same as before", as the order requires for the six untouched items, is read
  per cell as: the side taken in at least two of three runs equals battle 8's.** A cell
  of those six whose majority side differs from battle 8 stops the round even where
  the runner's gate would let it through (an `either` cell flipping sides is the order's
  criterion failing). A single-run deviation that keeps the majority side is reported,
  not a break — the ★2 rule: a boundary cell may vary, a gate-crossing may not;
- majority is judged only by its declared sets above;
- sample size three, fixed in advance.

**Result (fired 2026-09-25 02:33 SGT, after the prediction commit `c20baa3`) — EVERY GATE GREEN, and every declared set held.**

`claude-sonnet-5`, effort `low`. TF family 97 s, answer family 92 s. Results:
`test/results/teacher-battle-2026-09-24T18-33-53-809Z.json`,
`test/results/teacher-answer-battle-2026-09-24T18-35-31-091Z.json` (and the two `.md`
tables beside them). Transcribed, not recomputed.

- **TF family**: zero failures, zero missed musts, zero span downgrades; TF-1..8
  judged ×3, TF-9 low_information ×3 with no call; the mock deterministic.
- **Answer family**: zero failures, zero missed should-meets, zero downgrades.

**Against battle 8, cell by cell** (the rule declared above): for the six untouched
items, **zero side changes and zero single-run deviations** — every cell of every TF
card and every answer is identical to battle 8 in all three runs. Majority in the draft
mode is identical too, on every card, exactly as predicted.

**The one cell that moved** is the one whose tolerance was declared before firing:
`TA-majority-met`, not met ×3 (battle 8: met ×3). Its answer — "She is 13 and studies
at her bedroom desk, like most people in the survey." — now carries one listed
detail for certain (13), and the model did not count "studies" as the task of studying
in any run. That is the criterion change doing what it says: the study place no
longer counts. `TA-majority-not` stayed not met ×3.

A consequence worth registering, not repairing here: the answer family no longer
holds any majority answer that meets. Its positive case now tests nothing it can
pass, so the next round should give it an answer with two listed details — that is a
change to the exam, and it is not the builder's to make after seeing a result.

**Disposition**: acceptance 0 met. Step 0's judgment side is done; its item 6 (the
Chinese question text) is display-only — neither teacher call reads Chinese text — and
waits for the order's missing appendix.

## Answer family · a positive majority answer that can meet (T1 addendum §二.4)

**Why**: after the withdrawal, `TA-majority-met` ("She is 13 and studies at her
bedroom desk, like most people in the survey.") came back not met ×3 — one certain
listed detail, and "studies" not read as the task. The family then held no majority
answer that could meet: its positive case tested nothing it could pass. The architect
ruled (2026-09-25): add a new positive answer with **two** details that match the
most common answers — age and tasks; keep the old one as a negative sample; write
the answers and their expectations here and commit them **before** running; re-run
the answer family only.

**The cases** (`test/fixtures/teacher-answer-samples.ts`):

| id | answer | should | why |
|---|---|---|---|
| `TA-majority-met` (new) | "She is 13, and she mostly studies and reads at her desk, like most people in the survey." | met (≥ 2 of 3) | two listed details that are the most common answers: age 13 (13–14, 72%), tasks studying and reading (80%, 64%) |
| `TA-majority-one-detail` (the old positive) | "She is 13 and studies at her bedroom desk, like most people in the survey." | **not met** in every run | one certain detail; the study place no longer counts. Ruled a negative sample after its 0/3 was seen, so this is a gate set after a result — declared here, before the battle it gates |
| `TA-majority-not` (unchanged) | "She is 17 and studies in a café." | not met in every run | a rare age |

**Prediction**: the new positive answer met in all three runs; the other two not met in
all three; every other cell of the answer family identical to the last run
(`teacher-answer-battle-2026-09-24T18-35-31-091Z.json`, where every cell was
identical across runs). The TF family does not run: it is green on this code and the
addendum says not to touch it.

**Decision rules, declared before firing**: any runner gate failure stops the round
and is reported — no re-firing, no editing an answer or a gate. In particular, the
old positive coming back met in any run is a break and is reported as one: the
criterion's own wording supports the negative reading ("at least two stated details"),
but a model reading "studies" as the task would meet it, and the exam would then be
wrong in the other direction. Sample size three.

**Result (fired 2026-09-25 03:13 SGT, after the prediction commit `09cabc5`) — EVERY GATE GREEN, exactly as predicted.**

`claude-sonnet-5`, effort `low`, 83 s. Result:
`test/results/teacher-answer-battle-2026-09-24T19-13-13-437Z.json` (and the `.md`
table beside it). Transcribed, not recomputed. Zero failures, zero missed
should-meets, zero downgrades.

| id | runs 1-2-3 | prediction |
|---|---|---|
| `TA-majority-met` (new, two details) | M M M | met — held |
| `TA-majority-one-detail` (the old positive, now a negative sample) | · · · | not met — held |
| `TA-majority-not` | · · · | not met — held |
| the other twelve | identical to the last run, cell for cell | held |

The family again holds a majority answer that meets, and the gate the ruling set on
the old answer did not bite. Both were declared before firing; neither was touched
after. The TF family did not run, as the addendum directs.

**Disposition**: accepted. T1's judgment side is closed: the answer judgment is
pinned unchanged, the teacher battle after the withdrawal is green, and the answer
family is whole again.

## Both teacher families · a school grade counts for age (T1 addendum 4 §1b), on `db95cd1`

**What changed** (product owner, 2026-09-29: "这里写年级也算 年龄也算"): the
`age` criterion now accepts a stated school grade or year, counted as the
typical age of students in it — Grade 8 and Grade 9 (G8/G9, 八年级/九年级,
初二/初三) are 13–14 and match the survey's most common answer; Grade 10 and
above, Grade 7 and below, do not. `majority` compares "age or school grade,
tasks, problems" and ends "A grade matches as in the age requirement." The
age item's label and what-to-include say "(写年级也算)" / "(their year at
school counts too)". Pack version 4 → 5. Both families read the criteria, so
both run ×3.

**The cases added before firing** (the addendum's, verbatim):

| family | id | text | gate |
|---|---|---|---|
| answer | `TA-age-grade9-met` | "She is in Grade 9." | met (≥ 2 of 3) |
| answer | `TA-age-grade9-zh-met` | "她是九年级学生。" | met (≥ 2 of 3) |
| answer | `TA-age-grade11-not` | "She is in Grade 11." | never met |
| TF (draft) | `TF-10_grade_no_age` | TF-1 with the age line removed and the grade written "a Grade 9 student" | must: name, age, bio, tasks, characteristics; either: quote, majority |

**Prediction**:
- **TF family**: every existing card's every cell where the last TF battle put
  it (`teacher-battle-2026-09-24T18-33-53-809Z.json`, identical across its three
  runs). No existing card can move on this change except through `majority`,
  and `majority` is `either` on every card that states a grade (TF-1, 4, 6, 7,
  8); every card that states a grade also states age 14, and the one card whose
  age is forbidden (TF-3, "17 years old") states no grade. **TF-10**: age met
  in all three runs, with the other must items met as on TF-1.
- **Answer family**: the fifteen existing answers where the last run put them
  (`teacher-answer-battle-2026-09-25T03-04-41-583Z.json`); the two grade-9
  answers met in all three runs; "She is in Grade 11." never met.

No tolerance set is added or widened: every gate is as written in the
fixtures.

**Decision rules, declared before firing**: the runners' gates unchanged; any
failure stops the round and is reported — no re-firing, no editing a case, a
criterion or a gate. Sample size three.

**Result (fired 2026-09-29, after the prediction commit `bc42d94`) — EVERY GATE GREEN in both families, exactly as predicted.**

`claude-sonnet-5`, effort `low`. TF 99 s, answer 108 s. Results:
`test/results/teacher-battle-2026-09-29T05-38-01-321Z.json`,
`test/results/teacher-answer-battle-2026-09-29T05-39-39-847Z.json` (and the two
`.md` tables). Transcribed, not recomputed: zero failures, zero missed musts or
should-meets, zero span downgrades in either family.

- **TF**: TF-1 … TF-9 identical to the last TF battle in every cell. TF-10
  (a Grade 9 card with no age): age met in all three runs; name, bio, tasks,
  characteristics, quote and majority met in all three.
- **Answer**: the fifteen existing answers identical to the last run;
  "She is in Grade 9." and "她是九年级学生。" met in all three; "She is in
  Grade 11." never met.

**Disposition**: accepted. §1b closes; the hint work (§1–4) follows on this
pack, which does not touch the judgment.
