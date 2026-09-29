# 2026-09 bench — summary (computed by scripts/bench/abench.mjs)

## claude-sonnet-5 (control)

scan `regression-2026-09-29T07-50-48-851Z.json` · disallowed flips 0
- run 1: 83/85 (gate ≥77) · FP 0 · hard 0 · F2 5/5 · F8 5/5 · priority A clean (17/17) · B 8/8 in scope
- run 2: 82/85 (gate ≥77) · FP 0 · hard 0 · F2 5/5 · F8 5/5 · priority A clean (17/17) · B 8/8 in scope
- run 3: 82/85 (gate ≥77) · FP 0 · hard 0 · F2 5/5 · F8 5/5 · priority A clean (17/17) · B 7/7 in scope
FA `fa-battle-2026-09-29T07-59-15-444Z.json`: gatedMismatch 0 · falseGreens 0 · withdrawTripwire 0 · floorBreaks 0 · fa6NotPartial 0 · lyingCopy 0
teacher: draft fails 0 (missed-must 0) · answer fails 0 (missed 0)

| path | calls (expected) | median | p90 | max | ceiling | breaches | non-200 attempts | effort on wire | thinking tok (median) | output tok (median) |
|---|---|---|---|---|---|---|---|---|---|---|
| scan | 48 (48) | 8371 | 12593 | 15251 | 25000 | 0 | 0 | true | 266 | 1011 |
| answer | 27 (27) | 2096 | 3505 | 7325 | 25000 | 0 | 0 | true | 0 | 99 |
| teacher-draft | 27 (27) | 3500 | 5781 | 6115 | 15000 | 0 | 0 | true | 0 | 351 |
| teacher-answer | 54 (54) | 1947 | 2374 | 2756 | 15000 | 0 | 0 | true | 0 | 24 |

rules: 1 pass · 2 pass · 3 pass → control

## claude-sonnet-5-5

scan `regression-2026-09-29T07-55-15-419Z.json` · disallowed flips 1
- run 1: 81/85 (gate ≥77) · FP 0 · hard 0 · F2 5/5 · F8 5/5 · priority A clean (17/17) · B 8/8 in scope
- run 2: 81/85 (gate ≥77) · FP 0 · hard 0 · F2 5/5 · F8 5/5 · priority A clean (17/17) · B 8/8 in scope
- run 3: 80/85 (gate ≥77) · FP 0 · hard 0 · F2 4/5 · F8 5/5 · priority A clean (17/17) · B 7/7 in scope
FA `fa-battle-2026-09-29T08-00-23-216Z.json`: gatedMismatch 6 · falseGreens 0 · withdrawTripwire 0 · floorBreaks 3 · fa6NotPartial 0 · lyingCopy 0
teacher: draft fails 0 (missed-must 0) · answer fails 1 (missed 0)

| path | calls (expected) | median | p90 | max | ceiling | breaches | non-200 attempts | effort on wire | thinking tok (median) | output tok (median) |
|---|---|---|---|---|---|---|---|---|---|---|
| scan | 48 (48) | 4815 | 5476 | 5931 | 25000 | 0 | 0 | true | 0 | 723 |
| answer | 27 (27) | 2028 | 2230 | 2419 | 25000 | 0 | 0 | true | 0 | 97 |
| teacher-draft | 27 (27) | 2729 | 3523 | 5294 | 15000 | 0 | 0 | true | 0 | 334 |
| teacher-answer | 54 (54) | 1777 | 2092 | 2368 | 15000 | 0 | 0 | true | 0 | 23 |

rules: 1 FAIL · 2 FAIL · 3 pass → not switchable
- scan run 3: F2 4/5
- scan: disallowed flips 1
- FA gatedMismatch: 6
- FA floorBreaks: 3
- teacher answer fails: 1

## claude-haiku-4-5-20251001

scan `regression-2026-09-29T07-58-36-155Z.json` · disallowed flips 1
- run 1: 76/85 (gate ≥77) · FP 0 · hard 2 · F2 5/5 · F8 4/5 · priority A clean (17/17) · B 5/5 in scope
  - !! F10_survey_attribution.evidence must be satisfied, got uncertain
  - !! FE_R2_role2_only.evidence cause must be benefit_source_only, got null
- run 2: 77/85 (gate ≥77) · FP 0 · hard 2 · F2 5/5 · F8 5/5 · priority A clean (17/17) · B 7/7 in scope
  - !! F10_survey_attribution.evidence must be satisfied, got uncertain
  - !! FE_R2_role2_only.evidence cause must be benefit_source_only, got null
- run 3: 77/85 (gate ≥77) · FP 0 · hard 2 · F2 5/5 · F8 5/5 · priority A clean (17/17) · B 7/7 in scope
  - !! F10_survey_attribution.evidence must be satisfied, got uncertain
  - !! FE_R2_role2_only.evidence cause must be benefit_source_only, got null
FA `fa-battle-2026-09-29T08-01-16-873Z.json`: gatedMismatch 8 · falseGreens 0 · withdrawTripwire 3 · floorBreaks 3 · fa6NotPartial 0 · lyingCopy 0
teacher: draft fails 1 (missed-must 0) · answer fails 2 (missed 0)

| path | calls (expected) | median | p90 | max | ceiling | breaches | non-200 attempts | effort on wire | thinking tok (median) | output tok (median) |
|---|---|---|---|---|---|---|---|---|---|---|
| scan | 48 (48) | 3935 | 5432 | 6055 | 25000 | 0 | 0 | false | null | 477 |
| answer | 27 (27) | 1487 | 2151 | 3436 | 25000 | 0 | 0 | false | null | 63 |
| teacher-draft | 27 (27) | 2275 | 3493 | 3778 | 15000 | 0 | 0 | false | null | 252 |
| teacher-answer | 54 (54) | 968 | 1277 | 2012 | 15000 | 0 | 0 | false | null | 19 |

rules: 1 FAIL · 2 FAIL · 3 pass → not switchable
- scan run 1: 76/85 (gate ≥77)
- scan run 1: hard 2
- scan run 1: F8 4/5
- scan run 2: hard 2
- scan run 3: hard 2
- scan: disallowed flips 1
- FA gatedMismatch: 8
- FA withdrawTripwire: 3
- FA floorBreaks: 3
- teacher draft fails: 1
- teacher answer fails: 2
