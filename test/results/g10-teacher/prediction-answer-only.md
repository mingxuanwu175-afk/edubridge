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
