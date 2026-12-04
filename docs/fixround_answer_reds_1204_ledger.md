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

## The fire (2026-12-04, fourteen answer families, three runs each, claude-sonnet-5 at low, clean tree at `e0c53b7`)

All fourteen finished on their first start, in two streams side by side. Records: `test/results/<board>/<board>-answer-2026-12-04T03*` and `T04*` (A1: `test/results/fa-battle-2026-12-04T03-59-35-607Z.json`).

**Attribution, by replaying the fire's own raw replies through the gates with and without each change** (1,617 records of the ten B, C and D families; A2, A3 and A4 declare no word rule and hold no satisfied without a quote, so neither change can touch a record of theirs):
- Gate 6e moved 8 records, each from satisfied to missing with no cause, all on the diagnosed cells: B3-FA31 (2), B3-FA35 (3), C1-FA35 (1), C1-FA60 (2). No fixture expected satisfied was touched.
- V1 took the false cause off 10 records and changed no status: B3-FA11 (3), B3-FA14 (2), B3-FA16 (1), C4-FA22 (1), D4-FA28 (3).
- Every other cell below is therefore neither change's doing.

**Predictions.**
1. Gate 6e: hit. B3-FA31, C1-FA35, C1-FA60 are missing with no cause on 3 of 3 and green; no false green on B3 `selection` or C1 `efficiency`. B3-FA35 is missing with no cause on 3 of 3 as predicted, and is still red for another reason: now that it is always refused, the hint is always asked for, and the hint lists part 2, which the answer gives (the fixture's hint floor). That is the hint picker, a defect the fixture already showed on its missing runs before this round.
2. The eight new positive controls: hit (predicted at least 6 of 8 on 3 of 3). Seven are satisfied 3 of 3: B3-FA52, FA53, FA54; C1-FA63, FA64, FA65, FA66. B3-FA55 (Chinese) is satisfied 2 of 3; on run 2 the judge itself said missing with both dots present and no quote, the standing R60 shape, and the gate did not act.
3. V1: hit. No status moved. Seen on B3-FA14 (predicted) and not on C4-FA27 (predicted; the model did not return that shape there this time, and the cell is green). Hint calls now made where the cause used to stop them: 9 (B3-FA11 three, B3-FA14 two, B3-FA16 one, D4-FA28 three), inside the predicted 3 to 12, with no hint-floor failure among them (predicted at most 2). D4-FA28 is green on 3 of 3. B3-FA14 is green on runs 1 and 3; on run 2 the model quoted words that are in no answer, and the cause stands as designed.
4. The exam-set changes: hit. D2-FA24, C1-FA39, D4-FA36 gate nothing; D4-FA13 holds its status; B2-FA05 and FA32 are green.
5. Everything else: **not hit.** A false green outside D4-FA15 and FA18 was named as a stop, and there are three, with cells red that were green on their family's last fire:

| family | red in this fire (runs) | against its own earlier fires |
|---|---|---|
| A1 | none | holds every gate |
| A2 | none | holds every gate |
| A4 | none | holds every gate |
| D2 | none | FA24 now recorded only; FA38 did not slip |
| B4 | FA06 (2), FA07 (3), FA27 (2) | the same three as before |
| D3 | FA33, FA34 (3 each) | as before (R60) |
| B2 | FA06, FA08, FA19, FA20, FA40 (3 each), FA25 (2), FA42 (2) | as before; FA05 and FA32 green |
| D4 | FA38, FA39 (3 each), FA03 (1), FA05 (1) | as before; FA13, FA18, FA28, FA36 green |
| C1 | FA19, FA21, FA45 (3 each), FA49 (2) | as before; FA35, FA39, FA60 green. FA45 is the dot lit by a missing verdict (registered) |
| B3 | FA29 (3), FA35 (3, hint floor), FA14 (1), FA55 (1) | FA31 green. FA55 is new this round (above) |
| C4 | FA23 (1): a missing verdict with the "what changed" dot present, a banned state | never red before; FA27 green |
| B1 | FA30, FA42 (3 each), **FA31 (3)**, FA20 (1, tripwire) | FA31 never red before: the hint lists parts 1 and 2 where all seven earlier records list part 2 only. FA20 red once before |
| D1 | **FA25, false green on run 1** | never red before: the judge said satisfied; missing on the other two runs and on all six earlier records |
| A3 | **FA14 and FA94, each a false green on run 1**; FA09 (2, hint floor) | each was a false green once before, in the board's first fire of 2026-11-12, and green on the ten records since; FA09's hint listed part 1 once before |

None of these four families is reachable by gate 6e (not declared there), and V1 moved no record in them, so the two changes cannot have produced these cells. They are the judge and the hint picker, on inputs that are byte for byte what they were. Several point the same way as the morning's fires (B3-FA31 and D2-FA24 turning green, then D1-FA25, A3-FA14 and FA94 now): the judge reads more generously today than it did in November on a handful of boundary texts. Whether that is the model behind the alias or sampling, the records cannot say.

By the architect's condition (every gate holds: push; a new red or a false green: stop and report), the push waits for the architect.

**The architect's ruling on the fire (2026-12-04): push.** The attribution is certain: the three changes moved only the diagnosed cells, closed five false-green cells and fifteen false causes (archives and this fire), and refused no positive control; the new cells on D1, A3, B1 and C4 were not touched by either change and holding the push would repair none of them. They are registered in ROADMAP section 7 as the next round.

**Probe on the three false-green cells (30 judgment calls, the same day, for the rate only; nothing changed on its strength):** D1-FA25 satisfied 0 of 10; A3-FA14 1 of 10; A3-FA94 3 of 10.

## Go-live (2026-12-04)

**The pushes.** `73033c5..2dc2b2d` (the round and its records), then `2dc2b2d..6421061` (the registration and the probe rates). Plain fast-forwards; the outgoing ranges scanned for private strings. Full suite 11,654 passing, tsc clean, lint at its baseline, the four recordings byte-identical.

**The live check**, on the production site's own answer route, with the exam set's requests as the battle builds them (invented text only):
- B3 `selection`: "It's light because it's made of thin plastic." and "Criterion 3. The lid has a rubber seal all the way round." come back not confirmed, with no cause and the requirement dot not lit; the new control "It is supposed to survive a drop from the table, which is 75 cm high. …" comes back confirmed with its confirmation.
- C1 `efficiency`: "I fold the canvas double and cut both panels at once." comes back not confirmed, with no cause and the dot not lit; the new control "While the glue on the cord channel dries I sew the pocket, so I am not waiting around for those fifteen minutes." comes back confirmed.
- D4-FA28's answer ("The client/target audience."), three times: not confirmed with no cause each time, so the card cannot say that a quoted sentence was not found. Whether the model returned the no-quote shape on these three calls is not visible from outside; the cause that shape used to produce did not appear.

## A3 inspiration, the word gate (the architect's ruling, 2026-12-04, after a short diagnosis of A3-FA94 and FA14)

**Diagnosis.** Both are model side: on every false green the model itself said satisfied, lit its own dot and quoted the answer, so gates 1 and 6b had nothing to refuse, and nothing is miscounted.
- A3-FA94 (`inspiration`; the question asks what in an existing product the student would use or change; the answer is "The hinged lid of the b.box Mini Lunchbox."): satisfied once in the ten records of November, once in the day's fire and 3 times in the 10 probe calls: 4 of 13 on the day. The answer names a part of a product and says nothing of the student's own product or of what will be done with it; the definition asks for both, and the question's "use as it is, or change a little" leaves the choice unsaid.
- A3-FA14 (`products`; the draft names one product in its A1 section only, the answer adds one name): satisfied 2 of 13 on the day. The model reports the dot present on most runs where its verdict is missing as well: it counts the A1 product nearly every time and only the verdict holds. No clean host gate: "a single name alone cannot confirm" would refuse FA12, a positive control, on 13 records; what separates the two is whether the draft's own analysis names a product, which production has in the request and A3's exam requests do not carry. Registered beside D4-FA18 (ROADMAP section 7), with that direction and its precondition.

**The gate.** No new code: `answer_needs_words` on A3 `inspiration` (`content/criteria/A3.json`). A satisfied needs, in the answers, either a first-person word (I, I'd, I'll, my, we, our; 我) or a verb of using or changing (use, change, adapt, copy, borrow, keep, avoid, take, make, modify, add, remove, replace, improve, their forms, "instead", "but with", "without"; 用, 改, 借, 避开, 照着, 保留, 去掉, 换成); with neither it is refused with no cause and the dot is not lit. The first diagnosis proposed first-person words only; the architect widened it, because a student who answers in the imperative ("Use the Yumbox tray, but make it deeper.") must not be refused.

**New positive controls, written before the fire, none with a first-person word:** A3-FA110 (the architect's imperative), FA111 (keep one part and add to it), FA112 (a noun phrase with "borrowed but changed"), FA113 (Chinese, 照着 … 改成).

Pins (`test/a3-inspiration-word-gate.test.ts`; the file does not load on the pack before the rule): FA94's answer holds no word and every positive control of the checkpoint holds one; the two recorded false greens of FA94 are refused; the replay below.

**Predictions, written before the fire (A3 answer family only, 98 fixtures, three runs; no other family declares this rule, and no code changed).**
1. On the archives (every A3 answer record, 1,200 and more) the gate moves two records, FA94's two false greens, and no other.
2. In the fire FA94 is missing with no cause on 3 of 3 whatever the model says, and the replay of the fire's raw replies shows the gate acting on FA94 alone: no record of a fixture expected satisfied is moved.
3. The four new controls: the gate cannot refuse them (each holds a word). At least 3 of the 4 satisfied on 3 of 3; one the judge itself calls missing is a finding to report.
4. A3-FA14 may show again (2 of 13 on the day): registered, not this gate's. A3-FA09's hint floor may show again: the hint picker, registered. Any other false green, or a cell red that was green on A3's last two fires and is not one of these, is a stop.

**The A3 fire (2026-12-04, 98 fixtures, three runs, claude-sonnet-5 at low, clean tree at `4e005f2`; finished on its first start).** Record: `test/results/a3/a3-answer-2026-12-04T04-27-51-537Z.json`.
- Prediction 1, checked before the fire: two archived records move, FA94's two false greens.
- Prediction 2: FA94 is missing with no cause on 3 of 3. The model itself said missing on all three, so the gate had nothing to refuse: the replay of this fire's 294 raw replies shows it moving no record at all, and so no record of a fixture expected satisfied. What it does when the model says satisfied is in the pins (the two recorded replies) and not in this fire.
- Prediction 3, hit: the four new controls are satisfied on 3 of 3 each, the imperative "Use the Yumbox tray, but make it deeper." among them.
- Prediction 4: A3-FA14 is a false green on **3 of 3** (it was 1 of 3 in the morning's fire and 1 of 10 in the probe an hour before). It is the registered cell, `products` carries no word rule, and the answer prompt reads nothing of `judgment_rules` but the dual-role switch (`lib/ai/answer.ts`), so the request is byte for byte what it was; the rate on this cell is moving within the day. A3-FA09's hint floor did not show. No other gate failed: every other fixture of the family holds on all three runs.

**Pushed** on the gate's own result (FA94 held, no control refused, no new red cell), with FA14's 3 of 3 reported to the architect as the one thing that got worse on the day.

**Go-live of the A3 gate (2026-12-04).** `c474126..2cdc899`, a plain fast-forward. Live check on the production answer route with the exam set's own requests. A first set of calls was made before the deployment had finished (the commit's status was still pending) and so ran the code before the gate: FA94's answer came back confirmed on 2 of 6, the day's rate. Once the deployment's status was success: FA94's answer, 12 calls, not confirmed with no cause and the dot not lit on all 12; the imperative control (FA110) and the Chinese control (FA113) confirmed.

## A3-FA14, at the root: the answer path is given only the board's own part of the draft (the architect's ruling, 2026-12-04)

**Raised.** FA14 was a false green 5 times in 16 on the day (1 of 3, 1 of 10, then 3 of 3) and getting worse; the architect raised it from registered to a trust-killer.

**What was found.** The answer route sends the whole draft, as it arrives (`app/api/answer/route.ts:53`, `:116`), and the judgment call puts all of it in its user message as "draft_context (background only ...)" (`lib/ai/answer.ts`, `buildAnswerUserPrompt`). `lib/section-gate.ts` was used on the answer path only to check a quote (C3's draft-echo gate), never to cut the draft. What kept the A1 part's product out of the count was one sentence of A3's answer rule 6, "read only the part of the draft that analyses existing products, never another section pasted with it": a prompt-layer instruction, and the fifth such in this project measured as not holding. The hint call is given the whole draft too (`lib/ai/answer-hint.ts`).
- Cutting on every board with a section gate was looked at and not done: the request of every fixture would change on B3, C4, D1, D2, D3 and D4 (their exam drafts open with parts that hold what the project and the problem are), and of one or two fixtures on A4, B1, B2, B4 and C1.

**The change.** A pack-declared switch, `judgment_rules.answer_draft_own_section`, declared on A3 only. With it, both model calls of the answer path (the judgment and the hint) are given the draft with the lines under another part's heading cut, heading included (`lib/section-gate.ts draftForAnswerModel`, reached through `answerJudgmentUserPrompt` and `answerHintUserPrompt`, the one place each call builds its user message). The rule is quoteOutsideOwnSection's: only when the draft has a heading for the board's own part; text under no heading, or under one that cannot be read, stays. The host's gates still read the whole draft. A3's rule 6 sentence is now idle; it is left as it is (a prompt edit is its own change) and registered for removal the next time A3's prompt is opened.

**Every other board, to the byte.** `test/recording/answer-requests-baseline.json` holds one hash per answer fixture for the judgment request (system and user message) and one for the hint request: 911 fixtures on sixteen boards (A2 to D4, the three staged boards included), written from the commit that only routed both calls through the new function while it still returned the draft unchanged (`60ef82c`; the four recordings byte-identical). `test/answer-draft-own-section.test.ts` recomputes them through the functions the calls themselves use: all fifteen other boards identical on every fixture; on A3, 97 identical and exactly one moved, FA14. A1 has no section gate and its exam format carries no per-fixture draft: pinned separately (a board without the switch is handed back the very same string). The scan path is not touched: its requests stay under the existing pins (the recordings, the per-board request hashes, the prompt dumps), all green. Because identity is shown to the byte, not argued from equal outcomes, only A3's answer family fires.

Pins, red first (10; 5 red without the declaration): the two baseline comparisons; the check bites (D4 given the switch in memory moves); what is cut and what stays; the unsure cases; the judgment request holds nothing of the A1 part.

**Predictions, written before the fire (A3 answer family, 98 fixtures, three runs).**
1. FA14: missing with no cause on 3 of 3, and its dot not reported present by the model on any run (it no longer sees the A1 product; in the records so far it reported the dot present on most runs).
2. The other 97 fixtures are sent the requests they were sent before, so each behaves at its own rate of the day: FA94 held by its word gate whatever the model says; FA09's hint floor may show (it did on 2 of 3 in the morning and 0 of 3 in the afternoon); the four new controls of the word gate satisfied.
3. No false green anywhere. Any false green, or a cell red that was green in both of the day's earlier A3 fires and is not FA09, is a stop.

**The A3 fire (2026-12-04, 98 fixtures, three runs, claude-sonnet-5 at low, clean tree at `795e0b2`; finished on its first start).** Record: `test/results/a3/a3-answer-2026-12-04T04-51-00-585Z.json`. **Every gate holds on all three runs: no failure of any kind, no false green, no tripwire.** It is the first A3 answer fire of the day with none.
- Prediction 1, hit: FA14 is missing with no cause on 3 of 3, and the model reports its dot absent on 3 of 3 (it had reported it present on most runs while it could see the A1 part).
- Prediction 2, hit: the rest of the family holds. FA12, FA14's pair (the draft's own analysis names one product, the answer the second), is satisfied 3 of 3. FA94: on runs 2 and 3 the model said satisfied and the word gate refused it, on run 1 the model said missing itself; missing with no cause on all three. That is the word gate seen acting in a fire, which the afternoon's fire had not shown. FA09's hint floor did not show.
- Prediction 3, hit: no false green.

**Go-live of the own-section switch (2026-12-04).** `c39c252..e75234f`, then `bc3bd56`. The first of these pushes went out with one pin red: the word gate's replay pin read every A3 record before a cutoff that took in this fire, in which the gate itself refused FA94 twice, so its count of moved records was two too low. A count over the archive, not a fault in the gate; the cutoff was moved to before the gate's first fire and pushed a few minutes later. The suite was run before the push and its result was not read before the push was made, in one chained command; the push now waits for the suite's line.

Live check on the production answer route, after the deployment's status read success, with the exam set's own requests: FA14's answer, 10 calls, not confirmed with no cause and the dot not lit on all 10; its pair FA12 (the draft's own analysis names one product, the answer the second), confirmed on 2 of 2.

## R60, the whole fire (2026-12-04; the architect's ruling after the pilot)

**The change, one sentence.** In the answer judgment's user message the line over the draft read "draft_context (background only — spans must NOT come from here):". It now reads "draft (counts together with the answers; spans must NOT come from here):" (`lib/ai/answer.ts`). Nothing else in any request moves: `test/answer-draft-own-section.test.ts` puts the old line back before comparing with the baseline written on 2026-12-04, and every other byte of every judgment request and every hint request of the sixteen boards still matches it; a new pin holds the new line once in every judgment request and never in a hint request. The A1 and A2 recordings change on that line of each answer request and on nothing else. The teacher path has its own prompt and is not touched.

**Why.** The R60 family: half of what counts is in the draft, the answer supplies the other half, the judge lights both dots and still says missing. The probe of 51 calls ruled out the fragment shape and the quote position; of three framing sentences, this label was the one whose removal released cells. Pilot (15 + 5 + 35 calls): B2 FA19 1/5, B2 FA20 2/5, B3 FA29 5/5 (8 of 15, the bar exactly); B2 FA06 5/5 against 0/5; the seven counter-controls 0 false green in 35.

**Predictions, written before the fire (every answer family, three runs each, a clean worktree; each family compared with its own last fire).**

1. Released, most runs: B3 FA29, B2 FA06.
2. Released sometimes: B2 FA19 and FA20, about three runs in ten between them on the pilot's showing. Said here so it is not read as a miss; it is not a gate of this fire.
3. The rest of the family (B2 FA25, FA42; B3 FA34; C1 FA19; D1 FA33; D2 FA41; D3 FA33, FA34; D4 FA38, FA39): expected to move towards satisfied or stay; no number claimed, the pilot did not run them.
4. The seven counter-controls (B2 two, B3 two, A3, D2, D4; half in the draft and the answer does not supply the rest): missing on every run. One satisfied is a false green of this change's own kind.
5. New false greens, any family: 0. "New" means a fixture expected missing that comes back satisfied here and did not in its family's last fire. One is enough to stop and report; the change is then not pushed.
6. The risk this change carries, named: a judge told the draft counts may credit an answer for what only the draft says. Where to look first: the counter-controls, each family's false-green guards, and A3, whose judge is shown only its own part of the draft.
7. Cells already registered as standing (R61 and the rest of the roadmap's section 7) are expected to stand as they were; they are reported, not counted as this change's.

Nothing is rerun to green. A start that does not finish (PARTIAL) is started again and its partial record kept.

**The fire (2026-12-04, a clean worktree at `f921e66`; 17 answer families, three runs each, every family finished on its first start; each compared with its own last fire). The change is not landed: it was reverted (`2ca6928`) and never pushed. The 17 records are not in `test/results` (a later "compare with the last fire" must not meet a fire of a change that never landed); they are kept in edubridge-staging/orders/diagnosis_answer_reds_1204_report/r60_fire/.**

Against the predictions:

1. Hit. B2 FA06: missing three in three before, satisfied three in three. B3 FA29: two in three (none in three before).
2. As said. B2 FA20 two in three, FA19 none in three: two runs in six between them. B2 FA42 two in three (one before).
4. Hit. The seven counter-controls are missing on every run (B2 FA58, FA59; B3 FA56, FA57; A3 FA114; D2 FA58; D4 FA55). A3: no gate failed and no false green in the whole family.
5. Missed, and this is what stops it. New false greens, fixtures expected missing that were missing three in three in their family's last fire: D4 FA18 (a feature with no impact) three in three; B2 FA29 (a shop's features) two in three; C3 FA12 (one function only) three in three and C3 FA14 one in three; A2 FA97, C4 FA27 and C1 FA45 one in three each. Standing as before: D1 FA25 one in three; C3 FA16 and FA20 three in three.
6. The risk named was the right kind and the wrong place: no false green came on the shape the counter-controls guard; they came on other boards and other shapes.

Not predicted, the other way: positive controls that were satisfied three in three and are not now. B3 FA54, A4 FA18 and D2 FA21 missing three in three; D2 FA37 and D1 FA26 (both "the draft gives one half, the answer the other", both tripwires, the very shape this change was for) missing two in three; D3 FA12 and B2 FA28 missing two in three; C2 FA37 once, with a cause; A1 FA-9 once (its tripwire); A2 FA47 (record only) twice. Released without being aimed at: B4 FA06 and FA07, C4 FA19, FA21 and FA22, C3 FA25 and FA31, D1 FA14, all to three in three.

Reading. One sentence told every board's judge that the draft counts. The cells it was aimed at loosened; elsewhere the judge credited answers from the draft (three of the new false greens are stable, two or three runs in three), and some positive controls tightened. It is the fifth time a general prompt rule written for one family of cells fired elsewhere: 0 wins, 5 losses.

The architect's rulings after the fire: revert; R60 stays registered; a version switched on for B2 and B3 alone is not made (B2's own family has FA29 two in three in this fire). His own note for the record: the pilot carried only counter-controls for the shape aimed at, no sentinels for other boards and other shapes, which is why the pilot passed and the whole fire did not. From now on a pilot of a change to a shared prompt carries a set of cross-board sentinels, a few historical false-green cells and a few positive controls from each family, and goes to a whole fire only when they hold. The next direction is written down and not started: leave the shared prompt alone and, on the host side, send "every dot lit, verdict missing, no quote in the answer" down a separate re-check. Trigger: the product owner asks, or it shows up in real students' data.
