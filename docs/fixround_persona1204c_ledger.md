# Fix round · the 2026-12-04 third persona run (D3, A3, A2) · ledger

Order: `~/edubridge-staging/orders/fixround_persona1204c_order.md`, version 1 (architect, 2026-12-04), thirteen items. Source: three sub-agent testers on the live site (D3 on a desktop; A3 in the Chinese interface with a whole portfolio pasted; A2 at 375 wide). Their drafts were written by the architect and are in the order. Released by the architect's ruling.

## Items 1 to 3: diagnosed only, nothing changed

Full reports (with file:line and the raw rows) are in `~/edubridge-staging/orders/diagnosis_answer_reds_1204_report/`: `a3_next_question.md`, `probes_1204c.md`.

**1. A3 `analysis`: three questions in a row about parts, never the one about the conclusion.** Host selection code, not the hint picker (no hint call was made on that run). The next question is aimed at the heaviest dot not lit on the board (`lib/orchestration.ts selectTarget`); when every dot is lit and the checkpoint is still not confirmed, it returns no target, and the question taken is simply the next one not yet asked in the bank's order (`lib/questions.ts`). A3's analysis bank is q01 to q03 (parts) and then q04 to q06 (the conclusion and what it rests on), and the checkpoint is closed for the sitting after three answers that light nothing new. So with both dots lit, the three part questions are served and the conclusion questions are never reached. The bank already holds the right questions. In the scan archives 15 to 18 of 144 analysis cells per fire are uncertain with both dots lit, so the state is common. No test pins the all-lit state on a real pack's question order.

**2. A2: one sentence, two paths.** Twelve model calls, three per probe, through the real paths.
- "2. How big should it be?": the scan confirmed Research Questions on 2 of 3 and called it uncertain on 1 of 3 (no reason code; it never called the line a design requirement); the answer path confirmed 3 of 3. Not a stable disagreement: the scan varies on a line with two defensible readings.
- "I will ask my friends" / "ask my friends": the scan left primary research uncertain on 3 of 3 (the activity found, "what or who" unclear); the answer path confirmed 2 of 3. Stable in direction. By the letter of the definition ("what it will find out or who it will ask") the answer path's reading holds: an activity and who is asked are both there. The two paths are given the same definition and different instructions: three verdicts and "when unsure, uncertain" on the scan against two verdicts on the answer path; and the answer prompt's rule 5 for A2 carries an example ("a survey of my classmates names a first-hand activity and who it will ask") that is nearly this answer's shape, which the scan prompt does not have. No host gate reads the content on either path for these two checkpoints.

**3. A1: the difficulty in "The sauce often leaks into the rice." was not detected.** Reproduced 3 of 3, and it is the rules layer, not the model: the layer-1 absence proof for `problem` looks for a word of deficiency from the pack's lexicon, "leak" is not in it, and merge then holds the row at missing and sets the model's reading aside (the model reported the deficiency present on 3 of 3 and called the row satisfied once). The sentence shown, that no difficulty was detected, is an absence claim the text does not support. By the letter the row's fair range is uncertain to satisfied (the difficulty is stated; it is not tied to the user in the same sentence).

## Items 4 to 13 (no judgment change)

Pins: `test/fixround-persona1204c.test.ts` (10). The four recordings are byte-identical.

**4. D3: after "Insert into draft" the page moved and the next press on "Scan this draft again" landed in the text box.** `components/SubmitReadiness.tsx`: after an insert the box is focused and scrolled to; the scan button sits under the box and was not itself brought on screen. It now is (the button's row is scrolled into view after the box). Local, 375 wide: an insert from the answers list moves the page so that the box and the button are both in view.

**5. A2: the confirmation's button read "Back to the checklist" and showed the next question; every card said "Start here".** The button now reads "Answer the next question" (the existing line) when a question is waiting and "Back to the checklist" otherwise. "Start here" is passed to the card only before any answer of this scan and before the student has chosen a checkpoint.

**6. Whole portfolio: "All done." beside "0 of 5 checkpoints complete".** The English line now opens "Checked." in front of its approved second half; the Chinese already said 查完了.

**7. The Summary opened in its middle.** It kept the page's scroll position. A Summary the student opens now starts from the top; a restored session is left where it is.

**8. Every row green, and a tester would have handed in the draft as it was.** When every row is confirmed and at least one stands on an answer that is not in the draft, a line over the checklist says so, with the way into the Summary (batch 21). The all-done card already says the same in its own words when it is on screen; the new line is by the checklist, where the green rows are.

**9. Start over next to the Summary button.** Start over is on a line of its own, under a rule, 61 px below the Summary button at 375 wide, with its note under it. Read as the pair under the checklist; inside the Summary the two buttons are "Scan this draft again" and "Back to Quick Check", and no Start over is drawn there.

**10. Answers that were not confirmed are not in the Summary's "Your answers from this session". By design, reported.** `lib/submit.ts`: the list holds the answers that carried a checkpoint or newly lit a dot when they were sent; an attempt that did neither is not collected (A2 fix round 1, U2b). The tester's three answers on `analysis` lit nothing new (the draft's scan had lit both dots already), so none is listed. Nothing changed.

**11. After a miss, is the requirement shown twice? Not on one screen; nothing changed.** The miss panel lists what is still missing ("Still missing (any one will do): ..."); the question card that follows, when the same question comes again, shows the question with its "Your answer should include" line. They are two screens, one after the other. Taking the line off the second would leave the student answering with no statement of what to include, so both stay. Seen at 375 wide on the real path.

**12. A1's tab title stayed "A1 Quick Check" on the Chinese page.** A1 declared no title, so the layout's English one stood. It now declares both, written as A3's are. Two older pins that held A1 to declaring none are rewritten to this.

**13. The page zoomed and its right edge was cut on a phone. Not reproduced; suspected emulation.** At 375 wide on the A2 answer page, through a miss and a confirmation: the document is 375 wide, nothing overflows, and the only field is 16 px (below 16 px is what makes iOS zoom on focus). A real phone was not available here.

**What did not change.** No prompt, schema, merge or gate. Full suite, tsc, lint at its baseline.

## Go-live (2026-12-04)

**The push.** `4ed049c..b2c7a94`, a plain fast-forward; the full suite was run on the committed tree and its line read (11,681 passed, none failed) before the push was made as a step of its own; the outgoing diff scanned for private strings. The live check waited for the commit's deployment status to read success.

**The live check**, on the production site at 375 wide, the demo channel, invented text:
- Item 5: on A2 the first card says "Start here"; after a confirmed answer the button reads "Answer the next question" and the next card has no "Start here". On B4 (one checkpoint) the button reads "Back to the checklist".
- Item 8: B4, every row green from an answer: "Some ticks came from your answers, not your draft. Put those answers into your draft before you hand it in." with "Go to Summary" under it.
- Item 7: pressed from 1,200 px down the page, the Summary opens with the page's main at the top of the screen.
- Item 4: "Insert into draft" pressed from the answers list: the scan button is on screen (593 to 637 px of 812).
- Item 9: Start over is 61 px below the Summary button, on its own line.
- Item 6: the portfolio page serves "Checked. Open each part to see its results and answer its questions." Item 12: the Chinese A1 page's title is "EduBridge — A1 快速检查".

## After the architect's rulings on this round (2026-12-04)

**Item 8, one line and not two.** The line over the checklist stays. While it is shown the all-done card no longer carries its own sentence about answers or its Summary button (`allDoneCopy` is handed `answersPending: false` then); in the set-aside state, where the line over the checklist is not shown, the card says it as before.

**Item 10, the design changed (batch 21b).** The Summary now lists the answers that carried nothing and lit nothing new, in a group of their own under "Answers not confirmed yet" / "还没确认的回答", each once, as typed, with the same Insert and Copy buttons (`lib/submit.ts`, `report.unconfirmed`; `components/SubmitReadiness.tsx`). An answer already listed among the confirmed ones is not repeated. Truth check: the heading is said only of answers the session holds with no quote and no newly lit dot; an answer whose words were later confirmed in another answer of the same text is under the confirmed group only.

**Item 1, written and set aside, waiting for a ruling.** The rule the architect chose (every dot lit and the checkpoint not confirmed: aim at the half asked about least) was written beside `selectTarget` and walks the tester's sitting as q01, q04, q02 through the route's own continuation. It changes which question is shown on every two-dot checkpoint, A1's five rows and A2's two among them: the A1 recording's view models and replies and the A2 replay's answer sections change (64 and 114 lines; the requests in both are byte-identical). A1's question order is the product owner's. Reported with two choices (a pack switch declared on A3 alone; or every board, with the recordings' changes declared line by line); the change is not committed.

Pins: `test/fixround-persona1204c.test.ts`, now 15.

**Item 3, A1 problem: the absence proof reads a second list (the architect's ruling; a judgment change).**

- Now: `lib/rules/engine.ts`, family `problem`: `absent = !deficiency && !negation`. The tester's "The sauce often leaks into the rice." holds no word of `DEFICIENCY` and no "no/not/without/never", so the row was locked at missing and the model's reading thrown away (three scans in three; the model read the difficulty each time).
- Cause: the list that proves absence is the list that scores presence. It was written for words about a lack ("not enough", "hard to"), and a draft that says plainly what goes wrong uses none of them.
- Smallest fix: a second list, `DEFICIENCY_STATED` (61 English entries, in `content/criteria/A1.json`), read in one place only: `absent = !deficiency && !negation && !stated`. It is not in the score, not in the wished-attribute code, not in the evidence row. The only thing it can do is lock fewer rows at missing; what the row then gets is the model's verdict.
- Two things found while writing it. (1) Words for what is at stake ("lose", "lost", "fall", "drop", "runs out", "trouble", "slip") unlocked exam fixture F6, whose point is consequences with no problem; they are not in the list. (2) Chinese drafts never meet this proof (the gate steps aside for them), so Chinese entries would be dead words; the list holds none, and a nail says so.
- Nails, red on the old engine first (3 of 7 red): `test/a1-deficiency-stated.test.ts`. The tester's draft unlocks and nothing else about its row moves; word forms; the list is read in one place; F6 still proven absent; every one of the 17 exam fixtures' rules-layer output is exactly what it was; no other pack reads the family.

Predictions, written before the fire (A1 scan family, 17 fixtures, three runs):

1. Archived cells that leave "locked at missing": 0. The archive is the 17 exam fixtures, and on all 17 the rules layer returns what it returned before (the nail above). Across every stored text in `test/fixtures/` read as an A1 draft (4,436 strings, 97 files), 168 would unlock; none of them is an A1 scan text (they are other boards' drafts and notes), and the rules layer runs only in the scan pipeline (`lib/pipeline.ts`).
2. So every scan request of the exam set is byte-identical (`test/results/model-inputs.txt` and the A1 recording have no content change), and the fire measures the model on unchanged input: every run at or above 77 of 85, FP gate 0, F2 and F8 5/5, F9 justification and evidence never satisfied, F10 evidence satisfied, hard gates and priority (A) clean, no gate-crossing flip. Any miss would be the model's sampling on the day, not this change, and is reported as it lands; none is rerun.
3. New false greens: 0.
4. After go-live, the tester's draft scanned five times: problem is not missing in at least four (the model's own verdict, satisfied or uncertain).

**Item 2, A2: the same words read differently by the scan and by the answer path (the architect's ruling: register it, no judgment change, three exam fixtures).**

- Not changed: the scan prompt. Adding the answer rule's example to it is shipping a definition's example into the scan prompt, the channel CLAUDE.md closed on evidence on 2026-08-08; and a general prompt rule aimed at one cell has lost four times in four.
- Registered in the roadmap (section 7): the scan is stricter than the answer path on a bare "ask X" in the draft; known, lawful on both sides, watched.
- Exam set. `A2-F59_short_plan_bare_ask` (scan; the tester's draft as the architect wrote it): questions satisfied or uncertain, primary uncertain or satisfied, secondary uncertain or missing, purpose and priority missing; secondary, purpose and priority never satisfied. `A2-FA120_q1-1_short_plan_two_things` (answer, gated satisfied): "what students want in a lunch box and how big it should be". `A2-FA121_h1-1_ask_my_friends` (answer, record only). The declared sets were written after the diagnosis probe (three scans, three and three answers, on the code that is live), not before it, and say so in their notes; no new paid run was made for them. They are first fired with the next A2 fire.
- Counts that follow: the A2 scan roster is 76, its scored cells 360 and its line 324 (ceil of 0.9 x 360); the A2 answer roster is 98, four of them record only. Two pins that read archived records by the roster's size now name the size those records have (96 fixtures, three runs); the tester's short plan is a draft of another project than the shared ones, and its pin names the two fixtures that use it.

**Item 1, landed as a switch on A3 alone (the architect's ruling: choice (a)).** `orchestration.alternate_dots_when_all_lit`, declared in `content/criteria/A3.json` and nowhere else. When every dot of a checkpoint is lit and the checkpoint is still not confirmed, the next question is aimed at the dot whose questions have been asked least (`lib/orchestration.ts linkTarget`, `lib/questions.ts askedPerTarget`; read at the two places a next question is chosen, `lib/answer-continuation.ts` and `lib/viewmodel.ts`, each behind the switch). It chooses which question is asked; it is in no request and decides no verdict. The tester's sitting on A3's analysis now walks q01, q04, q02 through the route's own continuation, where it walked three questions about parts. Every recording of every board is byte-identical, A1's and A2's among them. Pins: the sitting, `linkTarget`'s refusals, the switch declared on A3 alone, both call sites behind it.

**Item 3, the fire (A1 scan family, 17 fixtures, three runs; a clean worktree at `2ce6a3a`; record `test/results/regression-2026-12-04T12-03-47-890Z.json`, meter `test/results/persona1204c/a1-scan.meter.jsonl`, 48 calls).** Every gate held on every run: 81, 81 and 83 of 85 (line 77); FP gate empty; F2 and F8 5/5; no hard gate failed; priority (A) clean on 17 of 17, (B) 7/7, 7/7, 8/8; no gate-crossing flip. Against the predictions: (1) no cell left "locked at missing" (problem is missing on F1 and F6 in all three runs, as before); (2) the misses are the cells that miss on unchanged input, the same ones as the fire of 2026-12-03 (F3 context, F3 evidence, F7 evidence, F10 problem) and one more that day's record does not have, F10 context uncertain in run 1, a satisfied cell read as uncertain; (3) new false greens: 0. Nothing was rerun.

**Go-live of items 1, 2 and 3 (2026-12-04, `6d5cd8f`; four commits, pushed after the whole suite read 11,701 passed and none failed; live checks made after the commit's deployment status read success).**

- Item 3, live: the tester's draft sent to the scan route five times as A1. problem satisfied five in five (it was locked at missing three in three before); persona satisfied, context uncertain, justification and evidence missing each time; no run degraded. The five requests are the same text, so the route may have answered some of them from its verdict cache: read it as "no longer locked, and the model's reading is satisfied", not as five independent samples.
- Item 1, live, in the page: the same draft scanned as A3 (Analysis: partly complete, "Both showed up..."), the tester's own answer typed under the first Analysis question (the one about parts) and not confirmed; the Analysis question shown next is "The last step of analysing is reaching a conclusion from the parts you've broken down...", the fourth of the bank and the first about the conclusion. One thing seen on the way: after the unconfirmed answer the button "Answer the next question" went to Inspiration, the checkpoint that comes first by priority, and Analysis was reopened from "Work on a different checkpoint"; that is the page's order as it was, not part of this change.
- Item 2: exam set and roadmap only, nothing to check live.
