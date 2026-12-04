# Answer-reds round · 2026-12-04 · ledger

Orders: `~/edubridge-staging/orders/diagnosis_answer_reds_1204.md`, version 1 (diagnose only), then the architect's rulings on the diagnosis, sent the same day (released by the architect's ruling). Source: the red cells the eleven answer-family fires of 2026-12-04 showed (ROADMAP section 7). The three diagnosis tables, with their replays and probes, are in `~/edubridge-staging/orders/diagnosis_answer_reds_1204_report/`.

## The diagnosis in one paragraph

Twenty-two cells. One is host side and wrong only in its cause (D4-FA28). Fourteen are model side: the judge confirming an answer that never wrote what the definition asks to be written out (B3-FA31, FA35; C1-FA35, FA60; D4-FA18), a dot lit by a missing verdict (C1-FA45), boundary text or sampling (D4-FA36, D2-FA38), the hint picker (B2-FA08, FA40), and the standing family where half of what counts is in the draft and the judge lights the dots and says missing (B3-FA29; B2-FA06, FA19, FA20, FA25, FA42). Seven are expectation side: two readings of the definition's own words (D2-FA24, C1-FA39, D4-FA13, B2-FA05, FA32), with D4-FA36 and D2-FA38 having an expectation-side part.

## Probes (30 calls, to answer "why"; nothing was changed on their strength)

- B3-FA29, two wording arms, six calls each: neither released the satisfied (1 of 12 at the model, quoting the draft, refused by gate 1; 0 of 12 after the gates). The "unquotable span" reading is not confirmed. In 7 of the 12 the requirement dot fell to absent, which points at the judge reading the answer alone with the draft as background; not tested further.
- B2-FA08 (hint): its answer under q01 lists part 2 only, 3 of 3; FA02's answer under q02 lists part 2 only, 3 of 3. Only the original pairing lists part 1 (6 of 6 in the archive): the two together, not either alone.
- B2-FA40 (hint): as it stands, part 1, 3 of 3; with its two clauses in the other order, an empty list, 3 of 3. The pick follows clause order; why is not explained.
- B2-FA19 and FA20 against FA21 (judgment): the cart written as a full clause of use is satisfied 2 of 3; the ring tower written as a bare parts fragment is missing 3 of 3 with its dot present and no quote. Shape decides, not the idea.

## What the architect ruled

1. V1 (D4-FA28): do it.
2. The "half in the draft" family: stays registered (R60), no status change.
3. The two word gates (B3 `selection`, C1 `efficiency`): do them, as answer-path gates that may only prove missing, with the word lists widened and at least three new positive controls each, written before the fire.
4. Expectation side: D2-FA24 joins triage 2 (recorded only); C1-FA39, D4-FA13 and D4-FA36 become either-way without a text change; B2-FA05 and FA32 accept both readings of the hint's part 1 (and FA41 says so in its note); how D2-FA38's one slip is counted stays as it is, registered.
5. D4-FA18 and FA15: registered (R61), the output obligation unchanged.
6. V2 (a missing answer may not complete a checkpoint's dots): not done.
7. One fire: every answer family, three runs; the three changes attributed by replaying the fire's own raw replies.

## The changes (no model input moves: the four recordings are byte-identical, and no prompt, schema or definition is touched)

**V1.** `lib/answer-merge.ts`, gate 1. A satisfied that offers no quote at all, on a reply gate 6b refuses anyway (the model's own dots are not all present), used to take the cause `span_verification_failed`: the card said a quoted sentence could not be found when nothing was quoted, and the hint gate 6b's comment promises was skipped. It is now vetoed with no cause. A satisfied that quotes something found in no answer keeps the cause; so does a satisfied with no quote whose dots are all present.

**Gate 6e, `answer_needs_words`** (new, pack-declared; `lib/types.ts`, `lib/answer-merge.ts`). On a listed checkpoint a satisfied needs one of the pack's words in the student's answers; without one it is vetoed with no cause and the listed dot of this answer is set to absent. It stands aside when the board already holds the dot the words stand for. It lights nothing and names no cause.
- B3 `selection`: words that write a requirement out (specification, requirement, must, has to, should, supposed to, asks for, at least, no more than, maximum, limit and their forms; the Chinese 规格, 要求, 必须, 不超过, 至少 and others; `content/criteria/B3.json`). It stands aside when the board holds `against_spec`. Deliberately not in the list: "criterion", so the definition's own counter-example ("it meets criterion 3") stays refused.
- C1 `efficiency`: words that say a saving (save, waste, less, fewer, faster, instead of, only once, offcut, leftover, don't have to, waiting and their forms; 省, 节约, 浪费, 少用, 更快, 不用再, 边角料 and others; `content/criteria/C1.json`). Deliberately not in the list: "at once", "一起", "ready".

**The exam set.** D2-FA24 recorded only. C1-FA39 and D4-FA36 recorded only (either way), D4-FA36's tripwire withdrawn to a record. D4-FA13's dot floor removed, its status still gated. B2-FA05 and FA32: the hint floor on part 1 removed; FA41's note says both readings are accepted. `B2_FA_PARTS_NEVER_ALONE` is marked as documentation that no code reads (the smaller of the two choices). New positive controls, written before the fire with wordings the archives do not hold: B3-FA52 to FA55 (supposed to; asks for, no wider than; maximum; 不超过) and C1-FA63 to FA66 (hardly any offcut; not waiting; don't have to re-thread; 少用). These fixture files are generated in the staging area; the edits were made by hand in the repo and the generators are now behind on them.

Pins, red first (`test/answer-reds-1204.test.ts`, 12; 9 red on the code before): the two recorded D4-FA28 replies; the recorded false greens of B3-FA31, FA35 and C1-FA35, FA60, FA39; the word matcher; controls that stand.

## Predictions, written before the fire (fourteen families, three runs each)

Measured first, on the archives: every earlier answer record of the ten B, C and D text families (3,400 and more) was replayed through the new gates.

1. **Gate 6e.** On the archives it moves 19 records, all on five cells: B3-FA31 (4), B3-FA35 (4, one of them a dot only), C1-FA35 (5), C1-FA60 (5), C1-FA39 (1); 18 go from satisfied to missing, no positive control moves. In the fire: B3-FA31, B3-FA35, C1-FA35 and C1-FA60 are missing with no cause on 3 of 3, whatever the model says; no false green on B3 `selection` or C1 `efficiency`. The replay of the fire's raw replies will show gate 6e changing a status on those cells and on no fixture expected satisfied.
2. **The eight new positive controls.** Each holds a word, so gate 6e cannot refuse any of them; whether they come out satisfied is the judge's. Predicted: at least 6 of the 8 satisfied on 3 of 3. One that the judge itself calls missing is a finding about the text or the judge, to report, and by the replay not the gate's doing.
3. **V1.** On the archives it takes `span_verification_failed` off 18 records and changes no status: B3-FA14 (6), FA11 (2), FA12, FA16, FA39 (1 each), C4-FA27 (4), C4-FA19 (1), D4-FA28 (2). A3 and A4 declare the same dots rule and have no such record in any of their fires. In the fire: no status moves through V1; wherever the model returns a satisfied with no quote and not every dot, the cause is null. Predicted to be seen on B3-FA14 and C4-FA27 at least once each. Not replayable, so listed apart: with the cause gone a hint call is now made on those records; each such hint is a model call whose floors are gated as usual. Predicted: between 3 and 12 new hint calls across the fire, and no more than 2 hint-floor failures among them.
4. **The exam-set changes.** D2-FA24, C1-FA39, D4-FA36 gate nothing; D4-FA13 gates status only; B2-FA05 and FA32 no longer fail on the hint's part 1.
5. **Everything else.** For every other cell the old and new gates return the same thing for any reply, so each family is as its own last fire up to sampling. The cells expected to stay red, registered: B2-FA06, FA08, FA19, FA20, FA25, FA40, FA42; B3-FA29, FA14 (its status), FA07 if it shows; C1-FA19, FA21, FA45, FA49; D2-FA38 if it slips; D3-FA33, FA34; D4-FA03, FA05, FA15, FA18, FA38, FA39, FA54 if they show; B1-FA30, FA42; B4-FA06, FA07, FA27; C4-FA27 (status, if it shows). A false green anywhere other than D4-FA15 and FA18 (registered, R61) is a stop.
