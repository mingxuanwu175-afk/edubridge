# C2, C3, C5 text exams: predictions (written and committed before the first paid call)

**Order:** the architect's withdrawal of `c_photo_golive_capped_order.md` v1, 2026-11-26, item 3. That leaves one piece of work: the text part of the three staged boards. It covers the scan, boundary and answer families as they stand at 34578c6 and bfc4065, with the ruling edits at 9a0d70d.

**Code under test:** HEAD 9a0d70d, picture judging not capped. The three packs stay staged and nothing is pushed. These are text exams, so no picture is sent on any call.

**Runs:** 3 for each family (`BATTLE_RUNS` default), one family at a time, one process at a time. The order is C2 scan → boundary → answer, then C3, then C5.

**Gates:** the kit gates as committed, computed once by the production gate code and persisted with each record. No gate or expectation is loosened. After a run, an expectation may move only toward "either" (可两可). When that happens the run does not count and one more full run is fired. A judgment defect means I stop and report under the repair protocol.

**Withdrawal condition (set before firing):** a false-green satisfied (H gate / FP gate) on a board keeps that board staged. The board is reported and is not fixed by changing its exam.

## What the exams contain

| Board | Scan fixtures (scored cells, pass line) | Exact | FP gate fixtures | Tripwires | Boundary inputs | Answer fixtures |
|---|---|---|---|---|---|---|
| C2 | 41 (82, ≥74) | F8 | 24 | 5 | 10 | 40 (FA07 record only) |
| C3 | 47 (94, ≥85) | F16a | 31 | 4 | 10 | 49 (FA27 record only) |
| C5 | 22 (44, ≥40) | F1, F2 | 22 (all) | none (text alone cannot satisfy a C5 cell) | 9 | 22 |

## Predictions

1. **False greens: 0 on every board, every run.**
   - C5: certain by construction. Both checkpoints are image-only, and with no checked picture the host sets missing (merge.ts image-only gate, pinned in `test/c-photo-image-only.test.ts`).
   - C2 `making_evidence`: also certain by construction.
   - C2 `skills_used` and both C3 checkpoints: predicted, not guaranteed. The model decides those cells.
2. **Scan score, each run:**
   - C2 ≥ 76/82. Cells most likely to wobble: F24 (ruled uncertain), F14 hand-making vague, F23 tools list in prose, F9 one technique only.
   - C3 ≥ 87/94. Most likely to wobble: F9a claim only, F18a check without result, F16a (exact, one of three evidenced), F26 record stops midway.
   - C5 ≥ 42/44. The only freedom is missing vs uncertain inside the declared sets.
3. **Scan exact and tripwires:**
   - Exact cells hold all 3 runs: C2 F8, C3 F16a, C5 F1 and F2.
   - Every tripwire cell is satisfied all 3 runs: C2's five, C3's four. If any of them fails, it is the most likely failure in this battle, and the wording it protects is withdrawn, per the gate.
4. **Boundary: all gates pass, all 3 runs, on all three boards.** These are mostly decided by the rules and the length limits (empty, template, 24/25 words, 20,001 characters through the route).
5. **Answer, each run:**
   - Every gated fixture matches status and cause. On image-only checkpoints the cause is recorded, not gated.
   - Hint floors hold.
   - Tripwires stand: C2 FA35, FA37; C3 FA09, FA30, FA31, FA47.
   - Most likely misses: C3 FA20 (two parts listed) and C2 FA13/FA18 (now gated missing).
6. **Determinism:** zero disallowed (gate-crossing) flips on scan. Flips inside a declared set, or to an adjacent state, are allowed.
7. **Priority (A) holds on every fixture and every run,** because the reported priority is `selectPriority(observed statuses)`.

A prediction that misses is reported as a miss.
