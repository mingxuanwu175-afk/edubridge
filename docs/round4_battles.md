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
