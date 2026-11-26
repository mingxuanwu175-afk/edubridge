# G10 fix round 2 (one item per call, C1 and D1): prediction, before any round-2 run

The architect's ruling (2026-11-26): C1 and D1 judge a draft one item per call (`draft_call: "per_item"`), item texts unchanged, template lines and host counting kept; G9 and A3 unchanged and pinned. Only the draft family fires (×1, tier 乙); the answer family did not change.

## What the archive can and cannot say

A per-item call sends the model a different request (one item, the draft as a shared block), so no archived reply can be replayed through it. The prediction is the evidence the ruling rests on, with its base:

| family | battle | board | false blue ticks (hard) | cases judged | must met |
|---|---|---|---|---|---|
| answer (one item per call) | first | A3 / C1 / D1 | 0 / 0 / 0 | 26 / 45 / 29 | 63/63, 139/139, 81/81 (both families) |
| answer (one item per call) | second | C1 / D1 | 0 / 0 | 45 / 29 | 137/139, 78/81 (both families) |
| draft (many items per call) | first | A3 (6 items) / C1 (10) / D1 (7) | 0 / 7 / 1 | 14 / 17 / 14 | as above |
| draft (many items per call) | second, C1 in two calls | C1 / D1 | 4 / 1 | 17 / 14 | as above |

Variance base: one run per battle, two battles; every one-item-per-call cell so far held (0 false blue ticks in 2 × 74 answers on C1 and D1). Each of the five second-battle breaks was a wrong kind of instance or a skipped condition inside a many-item call.

## Prediction (written before firing)

- The five second-battle breaks (C1-TF-5 new_material, C1-TF-7 translation, C1-TF-11 quality_control, C1-TF-14 step_materials, D1-TF-8 amounts): expected not met. Least sure: C1-TF-7 (translation: "every listed part" is a universal the host cannot count, so it rests on the model alone) and D1-TF-8 (success thresholds offered as amounts in the second battle).
- Must hit: expected at or above the second battle's (98.6% C1, 96.3% D1 with answers); the draft family alone was 100% in both battles before the count rule, and the count rule lowered one draft cell (C1-TF-3, a single sentence listing four parts).
- Time: ten calls side by side per C1 check; each like an answer call (1.4 to 2.2 s measured), so a draft check near the slowest of ten, expected p95 well under 12 s. The long draft (near 20,000 characters) is the slowest case: 5.9 to 6.8 s as one call; per item the draft block is the shared, cached prefix.

## Withdrawal (the architect, declared before firing)

Any H1 or H2 cell, must below 95%, or draft p95 over 12 s: C1 and D1 are not listed; they are registered as a known defect (both battles' cells and the many-items-per-call pattern) for the next model-ledger opening, and the builder stops.
