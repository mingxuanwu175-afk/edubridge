# G10 F13 wrap-up (C1 and D1 judged from answers only): prediction, before any run

Order: `teacher_g10_answer_only_order.md` v1 (architect, 2026-11-26). C1 and D1 packs set `judge.draft_call: "off"`: a draft makes no model call and no host check, every item stays not confirmed yet; the answer path (one item, one answer, one call) is unchanged. The packs move from staged to listed. A3 and G9 unchanged.

## Prediction (written before firing)

1. **Draft path:** C1 and D1 make zero model calls on a draft and light zero blue ticks. Shown without the model: `test/g10-teacher-answer-only.test.ts`, red on the code before this change (C1 170 calls, D1 98 calls over the judged-length exam drafts; both packs staged), green after.
2. **Answer path:** the C1 and D1 answer family fired once (tier 乙, as the three earlier battles): H3 false blue ticks = 0, W1 must hit ≥ 95%. Base: the answer family had 0 false blue ticks in 2 × 74 should-not answers on C1 and D1 over the earlier battles, and its must hit was 139/139 and 81/81 (both families, battle 1).
3. **A3 and G9:** the teacher prompt-dump pins and recordings byte for byte unchanged (`test/prompt-dump.test.ts`, `test/recording.test.ts` green on this commit).

## Withdrawal (written before firing)

One false blue tick on the answer path: C1 and D1 stay staged, the ROADMAP §7 registration returns, and no fifth approach is tried.

## How it fires

`RUN_G10_TEACHER_BATTLE=1 G10_BOARDS=C1,D1 G10_FAMILY=answer BATTLE_RUNS=1`, through `scripts/bench/anthropic.vitest.config.ts`. `G10_FAMILY=answer` (added for this order) skips the draft family: drafts no longer enter the gates, so W1 counts answer cells only, and the mock check is not run.

---

# Second answer-only battle (after the first missed W1): prediction, before firing

The first answer-only battle (`g10-teacher-2026-11-26T05-51-46-771Z.json`): no false blue tick; W1 11/12 on C1 and 5/8 on D1, below 95%, so it does not pass and C1 and D1 stayed staged. The architect's ruling split the four misses:

- **Expectations built wrong, widened to either (never narrowed):** D1-TA-evidence-met (evidence needs most of the tests; one answer with two tests' evidence and no total cannot show "most"); D1-TA-repeats-met (only the angle test is named with a count; "3 readings of each dimension" names no test; the Chinese twin with the same content was met in the same battle).
- **Judge defects, gates unchanged:**
  - D1-TA-test_count-met: the model quoted the five tests as one sentence and the host counted one. Fix, answer path only: a quote listing items with commas, semicolons or "and" (and 、，；和) counts as that many (`listedCount` in `lib/ai/teacher.ts`). Pinned in `test/g10-teacher-answer-list.test.ts`, red before the fix and green after. Replayed in memory through every archived answer reply of the four battles: the only status that changes is this cell (not met → met); no should-not answer turns met.
  - C1-TA-new_material-zh-met: the criterion named the four materials in English only; met in battle 1, not met in battle 2 and in the first answer-only battle. Fix: the Chinese names added beside the English ones in C1's new_material criterion (胶合板, 松木, 亚克力, PLA 线材). C1 pack only; A3 and G9 byte for byte unchanged (prompt-dump and recording pins green).

## Prediction

C1 and D1 answer family, one run (tier 乙): H3 false blue ticks = 0 on both; W1 ≥ 95% on both (must cells now C1 12, D1 6 after the two widened). Least sure: C1-TA-new_material-zh-met (a prompt fix, no replay possible) and the other should-met cells that sit on boundaries (variance seen across the earlier battles).

## Withdrawal (unchanged, written before firing)

Any false blue tick, or W1 below 95% on either board: C1 and D1 stay staged for good, registered in ROADMAP §7, and no further approach is tried. Passing: listed and live.
