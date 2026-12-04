# Fix round · the 2026-12-04 second persona run (pictures, layout) · ledger

Order: `~/edubridge-staging/orders/fixround_persona1204b_order.md`, version 1 (architect, 2026-12-04), eight items. Source: two sub-agent testers on the live site at `34905be`, with two invented files (an 8-slide desk-lamp deck, a sketch of three lamp ideas). Released by the architect's ruling.

## Item 1 (judgment; a commit of its own)

**One "picture" in an answer put the screenshot sentence on every answer after it (severe: the row could not be answered).**
- Now: `lib/answer-merge.ts`, the reason-code check before gate 3. `mentionsArtifact` looked for a picture or attachment word in every answer of the row's run (`answers.some`). The first answer "it's in the picture" holds one, so from then on the model's `artifact_reference` (it is shown the earlier answers) was let through on each typed answer, and gate 3 vetoes on that reason. The cause matches the order's reading.
- Fix: the word is looked for in the answer just written (the last of the run) and in the answer the verified quote came from. One step more than the order's "newest only", and only ever on the refusing side: with the newest answer alone, a satisfied whose quote is the earlier "it's in the picture" itself, sent with a newest answer like "yes", would have lost its veto.
- Shared code: every pack with `answer_artifact_words` (A4, B1 to B4, C1, C4, D1 to D4). C2, C3 and C5 declare no word list.
- Pins, red first (`test/fixround-persona1204b-artifact.test.ts`, B2's own rules, model replies constructed): the first answer keeps the cause; the second and third typed answers lose it; a typed answer the model confirms is confirmed; the quote-from-the-picture-answer case is still refused; a newest answer that points to a picture again keeps the cause. Three of the seven were red on the old code.

**What this changes on the existing exams: nothing, checked, not argued.** Every answer fixture of the eleven boards with a word list was read (594 fixtures before this round, 71 of them with earlier answers): none has an earlier answer holding a word while the answer under test holds none. On every existing fixture the old and the new check therefore return the same value for any model reply, so a fire of those families would measure sampling only. The changed branch is reached only by the four new B2 fixtures below.

**New fixtures, B2 answer family (53 to 57), the tester's run rebuilt on the family's own invented project:**
- FA54 "It's in the picture." on the feasibility row.
- FA55 a typed reason for one idea, after FA54's answer.
- FA56 a second typed reason for the same idea, after both.
- FA57 FA35's own answer (time, both ideas), after FA54's answer.

**Predictions, written before any paid run (B2 answer family, 57 fixtures, 3 runs):**
1. FA54: missing with `artifact_reference`, 3 of 3.
2. FA55 and FA56: missing with no cause, 6 of 6. In the raw replies the model claims `artifact_reference` on at least 2 of the 6 (that claim is the reproduction of the report; on the old code each such run would have shown the screenshot sentence).
3. FA57: satisfied, 3 of 3. If the model reports missing here the fix has removed the false sentence and the row is still hard to answer after a picture mention: a finding to report, not to tune.
4. The 53 earlier fixtures: every gate as in the last fire (2026-11-25); no cell moves because of this change.

**The fire (2026-12-04, 57 fixtures, 3 runs, claude-sonnet-5 at low, on a clean tree at `de1244d`).** Record: `test/results/b2/b2-answer-2026-12-04T01-43-11-052Z.json`.
- Two starts before it did not finish: a hint call timed out (8 s) on run 1 and on run 2. Both wrote a PARTIAL file, kept; by the runner's own rule an unfinished start is not a judgment. The second ran with display-only edits uncommitted and its meter marked the tree as not clean, so the third start ran in a separate clean checkout of `de1244d`.
- Prediction 1, hit: FA54 missing with `artifact_reference`, 3 of 3.
- Prediction 2, hit: FA55 and FA56 missing with no cause, 6 of 6. The model's raw reply named `artifact_reference` on 6 of 6: on the old check all six would have shown the screenshot sentence.
- Prediction 3, hit: FA57 satisfied 3 of 3, and the raw reply named `artifact_reference` on 3 of 3: on the old check all three would have been vetoed to missing. This is the tester's "cannot be answered" case, measured.
- Prediction 4, as far as it can be said: no false green. The family is not green and was not before this change. Red on this fire: FA05, FA08, FA32, FA40 (the hint lists a part already written, 3 of 3 each), FA06, FA19, FA20 (missing where satisfied is expected, 3 of 3 each), FA25 (2 of 3), FA42 (2 of 3); tripwires FA06 three times and FA42 twice. The board's three earlier fires (2026-11-21 twice, 2026-11-25; one run each) were red on the same cells in turn (FA05, 06, 08, 19, 20, 25, 32, 40, 42, 47), and B2 went live with that on record. Against the 2026-11-25 fire: FA42 is red on two runs (red in both 11-21 fires, green on 11-25) and FA47 is green on all three (red in all three earlier fires). None of these fixtures has an earlier answer with a picture word, so the old and new check agree on every one of them for any reply: the red cells are the family's standing model-side failures, not this change. Reported to the architect before any push.

## Items 2 to 8 (no judgment change)

Pins: `test/fixround-persona1204b.test.ts` (24; 20 red on the code before). Constructed decks only; the master background and theme fill list in them are the strings PowerPoint 16's own blank template writes (read from a file it saved here; that file is not in the repo).

**2. B2 said it reads only typed words, and then showed "Evidence: picture 1 you added" (severe).** B2 takes pictures (`input_images`), and its picture rule makes words written on a sent picture count. The words landed (batch 20): the line over the box (`display.genre_note`) and two lines of the explain page's intro, both languages; the legend on a board that takes pictures (B2, B4, D1) now reads "confirmed from what you've written or a picture you ticked" (`ui.checklist.sub_element_legend_images`, chosen in `lib/chrome.ts`; the second half of the legend is the approved one, kept).
- Truth checks: "words written on them can count" against `prompts.scan_images.rule_2_images`; "a picture you don't tick isn't read" against `lib/image-tray.ts requestImages` (only ticked pictures are put in the request).
- Not landed: `coverage_note` and `limits_note`. Their Chinese holds a praise word the red-line table refuses; neither language was landed, so the two stay as they were (and still say the tool doesn't look at pictures). Reported; the architect's words are awaited.
- Reported, not written: one more B2 line in the same state (the explain page's first "doesn't count" entry), and the same kind of line on B4 (six) and D1 (three). C2, C3 and C5 are staged and already written for photos.

**3. After "CHECK THESE N PARTS" the layout result could not be found again (severe).** The result lived in the panel's own state, and the panel was drawn only on the sort table: the run list had none, and once the page had been left and opened again the file was no longer in memory, so there was not even a button.
- Fix: a finished result is kept by the portfolio page for the visit, under a key of its own (`edubridge.portfolio.layout.v1`), read back through its schema. The panel is drawn on the sort table and under the run list, with the file while it is in memory and with the kept result once it is not. "Start over", another file or pasted text clears it.
- This changes one line of the layout design (F15 section 7, L10: "never in browser storage"). What that line protected still holds and is pinned: the result is in no request, not in the portfolio's snapshot and in no part's session; `lib/pptx-layout/` and the panel still hold no storage call (the page's hook does).
- Real page, local, the tester's deck: measured, parts checked, the result is under the run list; a part's page opened and the portfolio page opened again: the result is under the run list and on "Change the sorting", with no button to press again.

**4. Contrast was never measured on most real decks, and nothing said so (severe).** Confirmed with a deck saved from PowerPoint's blank template: its master states the background as `<p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef>`, and `lib/pptx-layout/resolve.ts background` took any `bgRef` as unknown.
- Fix: a `bgRef` with idx 1001 or above is worked out when entry (idx - 1000) of the theme's `bgFillStyleLst` is a solid fill of the placeholder colour with no transform: the background is then the `bgRef`'s own colour through the colour map in force. A tinted or gradient entry, a colour with a transform, a theme with no fill list and idx below 1001 stay unknown.
- And a line for what was not measured: a visible slide whose background is unknown, with text that has only that background behind it and no text box measured against a fill of its own, is listed ("Contrast wasn't checked on slide ..."). A slide where some text was measured is left out, since the sentence would not be true of it.
- Real files: the blank-template deck with light grey text reports "Slide 1: text #C8C8C8 on #FFFFFF"; the tester's deck (no background stated anywhere) says contrast wasn't checked on slide 1-8, every slide with text.

**5. Small text named the slide and not the text.** Each line now ends with the start of the paragraph the smallest size was read from: six words, or twenty characters when it is mostly Chinese, the ellipsis only when something was left off (so it sits in the value, not in the template). The student's own words, shown as they are (red line 5); the finding's schema takes at most 64 characters. This is the first text of the file, other than a font name, that the panel shows; the display pin's rule is widened by exactly this one field.

**6. "1 picture wasn't read" did not say where.** The sort table adds "Pictures not read: slide N.", from the pages' own picture counts.

**7. A page with a heading and a picture was called "a heading only; the pages after it go under it" while the next page had a heading of its own, so its part stayed empty and nothing said why.** The cut is deterministic (`lib/portfolio-split.ts assign`; no model call), so this is not a judgment change. Such a page, when it holds a strand's heading and at least one picture, is not hidden, and the next page with text has a heading of its own (or there is none), is now its part's own section; its heading is the text that part's box gets. The row says the new line while that page is all its part holds.
- Left as it was: the same page with no picture (the new line would be false of it). Registered.
- The tester's deck, local: slide 3 is B2's, and B2 is in the run list with 0 of 3.

**8. After "Start over", choosing the deck again said "The draft already in B1 ... will be replaced." Reported, nothing changed.** The portfolio page's Start over clears the portfolio's own state (the sort table, and now the kept layout result) and leaves every part's saved draft and answers, by design (`hooks/usePortfolio.ts`, the header comment and `startOver`). The page has no words saying what Start over clears: the button stands alone. So the line was true: B1's saved draft was still there, and the second sort put the cover page into B1, which made the text going in differ from it. Not a clearing fault and not words that say too much; the page says nothing. Whether Start over should say what it keeps, or clear the parts too, is the architect's.

## Item 1, the other answer families (the architect's ruling, 2026-12-04)

The architect ruled that "the old and new check agree on every existing fixture" is an inertness argument and does not excuse the battle: every live board with `answer_artifact_words` fires its answer family, three runs each, before the push. B2's fire above stands (the check has not changed since). The ten others: A4, B1, B3, B4, C1, C4, D1, D2, D3, D4. The architect also ruled on B2's fire: its red cells are the family's account from before this change and do not hold item 1 back.

**Predictions, written before any of the ten is fired:**
1. On every record of every family, the old check and the new one give the same status and cause when the recorded raw reply is run through both (replayed after the fire from the persisted records; the old check is `answers.some`).
2. No false green in any family.
3. Each family compared with its own last fire: no fixture red here that was green there on every earlier fire of that board. If one is, it is listed, and prediction 1 says it is not this change; the push still waits for the architect.
An unfinished start (a call that did not come back) is started again, as the runner's rule allows; every PARTIAL file is kept.

## After the architect's replies (2026-12-04)

- **Item 2, the two notes held back:** landed with the architect's new Chinese (English as in the order): B2 `coverage_note` and `limits_note`. Red lines clean.
- **Batch 20b (the architect's words):** the other lines that said pictures can't be read, on the three live boards that take them. B2: the explain page's first "doesn't count" entry. B4: `genre_note`, the first sentence of `coverage_note`, the first part of `limits_note`, the explain page's `intro[3]` first sentence, the last clause of `terms[0].def`, one clause of `pitfalls[0].body`. D1: the last sentence of `genre_note` and of `limits_note`, the explain page's `intro[4]`. Only the sentence or clause the architect wrote was replaced; the rest of each entry is as it was.
  - Truth checks: "only if you tick" against `lib/image-tray.ts requestImages`; "the drawing itself isn't judged" against B4's `rule_2_images` ("The drawing itself - its views, lines, dimensions and scale - is still not judged; only the materials and tools written on it are"); D1's and B2's rules give words on a sent picture the standing of written words and judge nothing of how a picture is drawn.
  - Reported to the architect, not changed: (a) B4's new Chinese first used another name for planning drawings than the rest of the B4 pack; the architect ruled for the pack's own name, and the four sentences were changed to it; (b) one more line of the same kind, in a feedback pack: B2 `features.label_only` ("this tool reads only typed words"), with no pictures-sent version; the architect wrote its second half anew, true with or without pictures, and it is landed.
  - Pin: no display or explain string of B2, B4 or D1 holds any of the old phrases.
- **Item 3:** the design's L10 line is rewritten to what is now true, with the ruling's date (`edubridge-staging/layout/design.md`).
- **Item 7 (batch 20c):** the row's line now ends "so this part has only its heading so far", which is exactly what the part's box holds.
- **Item 8 (batch 20c):** behaviour unchanged; a line under each Start over on the portfolio page says what it clears and what stays. Start over also clears the kept layout result, so while one is kept the line names it ("this sorting and the layout result"); otherwise the architect's sentence as written. Pinned against the code of `startOver` (it removes the portfolio's own keys and touches no part's session).

## The ten other families, fired (2026-12-04, three runs each, claude-sonnet-5 at low, clean tree at `a8faee3`)

All ten finished on their first start. Records: `test/results/<board>/<board>-answer-2026-12-04T0*.json`.

**Prediction 1, hit.** Every record of the ten families was run through the old check and the new one with its recorded raw reply: 1,623 records, no difference in whether the screenshot reason is kept. The same replay over B2's fire differs on nine records, the three new fixtures after "it's in the picture" on three runs each, and on no other.

**Predictions 2 and 3, not hit: four families have false greens or cells red here that were green on their last fire.** The architect's condition for the push (each family against its own last fire: no new red, no false green) is met by six and not by four, so the push waits for the architect.

| family | this fire (runs red) | against its own earlier fires |
|---|---|---|
| A4 | none; no false green | condition met (its last fire had FA48 red) |
| B1 | FA30, FA42 (3 of 3 each); no false green | condition met: both red on all four earlier fires |
| B4 | FA06 (2), FA07 (3), FA27 (2); no false green | condition met: the same three as its last fire |
| C4 | FA27 (2); no false green | condition met: red on its last fire |
| D1 | none; no false green | condition met |
| D3 | FA33, FA34 (3 each); no false green | condition met: both red on all three earlier fires |
| B3 | FA14, FA29, FA31, FA35 (3 each); false green FA31 (3), FA35 (2); tripwire FA29 (3) | FA31 green on its last fire, false green on the fire before; FA35 false green on two of the 11-21 fires |
| C1 | FA19, FA21, FA35, FA49 (3 each), FA60 (2), FA39 (1), FA45 (1); false green FA35 (3), FA60 (2), FA39 (1) | FA35, FA45 green on its last fire and red on both before; FA39 never red before |
| D2 | FA24 (3), FA38 (1); false green FA24 (3); tripwire FA38 (1) | FA24 false green on its last fire too; FA38 never red before |
| D4 | FA13, FA38, FA39 (3 each), FA03, FA05, FA28 (2 each), FA18 (1), FA36 (1); false green FA18 (1); tripwire FA36 (1) | FA13, FA36 red on earlier 11-25 fires and green on its last; FA18 and FA28 never red before |

Cells red here and on no earlier fire of their board: C1-FA39 (1 of 3), D2-FA38 (1 of 3), D4-FA18 (1 of 3), D4-FA28 (2 of 3). The earlier fires were one run each, so a cell that fails one time in three had a two-in-three chance of not showing on any one of them. By prediction 1 none of these cells can have been moved by this change: for each of their records the old and the new check return the same thing. They are what these families do today.

**The architect's ruling on the ten fires (2026-12-04): push.** The replay shows none of the four families' red cells is this change; they are how those families are on the live site today, and holding the push would repair none of them while leaving the row that cannot be answered. The cells are registered in ROADMAP section 7 as the next round, in three parts: false greens first, then banned states, tripwires and the cause mismatch, then B2's standing cells.

## Go-live (2026-12-04)

**The push.** `34905be..01b33c7`, a plain fast-forward of eight commits; the outgoing range scanned for private strings. Full suite 11,640 passing, tsc clean, lint at its 16-warning baseline, the four recordings byte-identical to `34905be`.

**The live check**, on the production site. The testers' files cannot be handed to the live page from here, so two decks were built in the page itself with the same structure: one like the tester's (no background stated; a 10 pt body; a slide with only "Design ideas" and a picture, followed by "Chosen design"), one with the blank template's master background and theme fill list and light grey text.
- Item 1, the real answer path (no demo channel), B2, an invented draft with two ideas and nothing on making them: "it's in the picture" gets the screenshot sentence; "idea 1 is easy because its just a clamp and a LED" and "I'm able to make idea 1 because we have 6 lessons left", in that order after it, do not: each says the answer is not confirmed and what is still open (a reason for one idea does not cover the range).
- Item 2: B2's line over the box, its two notes and the legend ("…or a picture you ticked") show the new words; B4's and D1's lines and the explain pages serve the new sentences.
- Item 3: measured, "CHECK THESE 3 PARTS", the result is under the run list; B2's page opened and the portfolio page opened again: the result is under the run list and on "Change the sorting", with no button.
- Item 4: the template-background deck reports "Slide 1: text #C8C8C8 on #FFFFFF" and has no "wasn't checked" line; the other says "Contrast wasn't checked on slide 1–4".
- Item 5: "Slide 2: smallest 10 pt, in "1. Fits a desk 60 cm…"". Item 6: "Pictures not read: slide 3."
- Item 7: slide 3 is B2's, with "A heading and a picture only. The picture isn't read, so this part has only its heading so far."; B2 is in the run list at 0 of 3.
- Item 8: the line under Start over names the layout result while one is kept, and not after Start over.
