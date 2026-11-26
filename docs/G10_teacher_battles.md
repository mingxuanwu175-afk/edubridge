# G10 teacher layer (reverse engineering, A3 / C1 / D1): battle ledger

Order: `teacher_g10_order.md` v1 (architect, 2026-11-26) and its two fix-round rulings. Exams: `test/fixtures/g10-teacher-{a3,c1,d1}.ts` (constructed, committed before any run). Runner and gates: `test/g10-teacher-regression.test.ts`, `test/helpers/g10-teacher-gates.ts` (computed once, persisted). Tier 乙: one run per battle.

## Status

- **A3: live** (4eeefd2). Every gate held in the first battle: 6 items, one call; answers 26, no false blue tick; must 63/63.
- **C1, D1: not listed (staged), registered as a known defect** (the architect's ruling, fallback ②). The packs and exams stay in the repo, loaded and tested; `getTeacherPack` does not serve them and the route answers `no_pack`. Trigger: the next opening of the model ledger (ROADMAP §6) reruns both families on these exams before anything else is tried.

## The pattern

Every false blue tick in three battles came from a DRAFT check; the answer family (one item, one answer per call) had none: 0 of 2 × 74 should-not answers on C1 and D1, 0 of 26 on A3. Inside the draft checks the errors are not one item's wording: they move between cells from battle to battle (three C1 cells clean in battle 2 broke in battle 3), and the counting the host can do does not reach them, because the model picks the wrong kind of instance (success thresholds counted as amounts used; steps naming no material counted as step materials).

## Battles

| # | record | what changed | C1 hard | D1 hard | must (C1 / D1) | draft time |
|---|---|---|---|---|---|---|
| 1 | `g10-teacher-2026-11-26T00-45-55-049Z.json` (A3, C1, D1, both families) | the packs as drafted, one call | 7 (TF-5 new_material, TF-8 joints, TF-9 reasons, TF-11 quality_control, TF-14 step_materials, TF-16 step_materials; H2 TF-17 template new_material) | 1 (TF-8 amounts) | 139/139 · 81/81 | long draft 6.2 s max |
| 2 | `g10-teacher-2026-11-26T01-07-05-364Z.json` (C1, D1, both families) | host template lines, host counting, C1 in two calls | 4 (TF-5 new_material, TF-7 translation, TF-11 quality_control, TF-14 step_materials) | 1 (TF-8 amounts) | 137/139 · 78/81 | long draft 6.8 s max |
| 3 | `g10-teacher-2026-11-26T01-16-36-724Z.json` (C1, D1, draft family) | one item per call (C1 and D1 only), template lines and counting kept | 4 (TF-8 joints, TF-15 original_specs, TF-15 original_components, TF-16 step_materials) + W2: the count rule lowered 2 expected-met cells (TF-3 original_specs, TF-9 original_components) | 1 (TF-8 amounts) | 125/127 · 73/73 (draft) | p95 3.7 s · 4.7 s; no item call failed |

Fixed for good by the host and kept in code (pinned in `test/g10-teacher-pins.test.ts`): the template paste (C1-TF-17) and four counting cells replayed from battle 1. Never fixed by any round: D1-TF-8 amounts.

Predictions committed before rounds 2 and 3: `test/results/g10-teacher/prediction-fixround.md`, `prediction-fixround2.md`. Round 3's prediction (the five round-2 breaks not met) held for C1-TF-5, TF-7, TF-11, TF-14 and missed D1-TF-8; three new cells broke.
