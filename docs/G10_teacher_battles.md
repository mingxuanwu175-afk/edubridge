# G10 teacher layer (reverse engineering, A3 / C1 / D1): battle ledger

Order: `teacher_g10_order.md` v1 (architect, 2026-11-26) and its two fix-round rulings. Exams: `test/fixtures/g10-teacher-{a3,c1,d1}.ts` (constructed, committed before any run). Runner and gates: `test/g10-teacher-regression.test.ts`, `test/helpers/g10-teacher-gates.ts` (computed once, persisted). Tier 乙: one run per battle.

## Status

- **A3: live** (4eeefd2). Every gate held in the first battle: 6 items, one call; answers 26, no false blue tick; must 63/63.
- **C1, D1: live, judged from answers only** (F13 wrap-up, `teacher_g10_answer_only_order.md` v1). `judge.draft_call: "off"`: a draft makes no model call and no host check, every item stays not confirmed yet (the blue ring) until its teacher question is answered; the answer path is the one-item, one-answer call that had no false blue tick in any battle. Passed in battle 5. Earlier status (staged, registered as a known defect, fallback ②) superseded by the architect's ruling: waiting for the model ledger was waiting on a condition that may not come, and the answer path had been clean in every battle.

## The pattern

Every false blue tick in three battles came from a DRAFT check; the answer family (one item, one answer per call) had none: 0 of 2 × 74 should-not answers on C1 and D1, 0 of 26 on A3. Inside the draft checks the errors are not one item's wording: they move between cells from battle to battle (three C1 cells clean in battle 2 broke in battle 3), and the counting the host can do does not reach them, because the model picks the wrong kind of instance (success thresholds counted as amounts used; steps naming no material counted as step materials).

## Battles

| # | record | what changed | C1 hard | D1 hard | must (C1 / D1) | draft time |
|---|---|---|---|---|---|---|
| 1 | `g10-teacher-2026-11-26T00-45-55-049Z.json` (A3, C1, D1, both families) | the packs as drafted, one call | 7 (TF-5 new_material, TF-8 joints, TF-9 reasons, TF-11 quality_control, TF-14 step_materials, TF-16 step_materials; H2 TF-17 template new_material) | 1 (TF-8 amounts) | 139/139 · 81/81 | long draft 6.2 s max |
| 2 | `g10-teacher-2026-11-26T01-07-05-364Z.json` (C1, D1, both families) | host template lines, host counting, C1 in two calls | 4 (TF-5 new_material, TF-7 translation, TF-11 quality_control, TF-14 step_materials) | 1 (TF-8 amounts) | 137/139 · 78/81 | long draft 6.8 s max |
| 3 | `g10-teacher-2026-11-26T01-16-36-724Z.json` (C1, D1, draft family) | one item per call (C1 and D1 only), template lines and counting kept | 4 (TF-8 joints, TF-15 original_specs, TF-15 original_components, TF-16 step_materials) + W2: the count rule lowered 2 expected-met cells (TF-3 original_specs, TF-9 original_components) | 1 (TF-8 amounts) | 125/127 · 73/73 (draft) | p95 3.7 s · 4.7 s; no item call failed |

| 4 | `g10-teacher-2026-11-26T05-51-46-771Z.json` (C1, D1, answer family) | drafts off (answers only), packs listed for the run | 0 (H3) | 0 (H3) | 11/12 · 5/8 (answers): W1 below 95%, did not pass; back to staged | — |
| 5 | `g10-teacher-2026-11-26T05-57-57-335Z.json` (C1, D1, answer family) | after the architect's split of battle 4's four misses: two D1 expectations widened to either (evidence, repeats: built wrong); answer path counts a listed quote by its items (test_count); C1 new_material names the materials in Chinese too | 0 (H3) | 0 (H3) | 12/12 · 6/6 (answers): passed, listed | — |

Predictions for battles 4 and 5, with the withdrawal written before each: `test/results/g10-teacher/prediction-answer-only.md`. Battle 4's misses replayed in memory before battle 5: the list counting changes one archived status only (D1-TA-test_count-met, not met → met); no should-not answer turns met (`test/g10-teacher-answer-list.test.ts`).

Fixed for good by the host and kept in code (pinned in `test/g10-teacher-pins.test.ts`): the template paste (C1-TF-17) and four counting cells replayed from battle 1. Never fixed by any round: D1-TF-8 amounts.

Predictions committed before rounds 2 and 3: `test/results/g10-teacher/prediction-fixround.md`, `prediction-fixround2.md`. Round 3's prediction (the five round-2 breaks not met) held for C1-TF-5, TF-7, TF-11, TF-14 and missed D1-TF-8; three new cells broke.
