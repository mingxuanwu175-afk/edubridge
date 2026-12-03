# Fix round · the 2026-12-04 persona test · ledger

Order: `~/edubridge-staging/orders/fixround_persona1204_order.md`, version 1 (architect, 2026-12-04), six items. Source: three sub-agent testers on the live site at `3450d64`. The portfolio text used for items 1 and 2 is the architect's own constructed one (`test/fixtures/portfolio-sam.ts`). Released by the architect's ruling.

Pins: `test/fixround-persona1204.test.ts`, `test/portfolio-run.test.ts`. Constructed text only.

**1. The last heading of a pasted portfolio was not cut out, and its section was lost into the one above (severe).**
- Reproduced with the order's text, offline, with no model call: 7 sections where the text has a title and seven headed ones. `lib/portfolio-split.ts splitPaste` cut only at lines that name a strand it knows; "Testing" on its own is in no part's heading list (D1 knows "testing methods", "test plan"), so the line was body text and its section stayed inside "Final Product and Modifications", sorted into C4, with nothing on the page saying so. Not because it is one word, and not because it is last.
- Fix: in a paste that has headings the tool does know, a line that looks like a heading and names no known strand starts its own section. Shape only: a short line of its own (the existing heading test), at most five words, not a list item, a blank line above it (or the start), text directly under it. Such a section is placed by no rule of the tool's own: it goes to the existing sort call like any unheaded page, with no criterion hint, and if that gives nothing it shows as "Not recognised: pick a part". Its text enters no part's box until a part is chosen.
- The cut is deterministic; the sort call's prompt and schema are unchanged, and it is not a judgment of any board. No paid run (there is no sort exam family; the same reading as on 2026-11-27).
- What it costs: a short sub-heading inside a part ("Primary research" under a research plan, set off by a blank line) is now its own row, placed by the sort call or left for the student, where before it rode along with its part.
- Pins (red first): the order's text cuts into 8 with Testing alone; that section is not in the one above, has no part chosen and no hint; left unplaced, its text is in no box; the known headings sort as before; a list item, a sentence, a short line with nothing under it and a line with no blank line above do not cut; a paste with no known heading is cut by paragraphs as before.

**2. Checking the parts again cleared a part whose text had not changed (severe).**
- Now: `lib/portfolio-run.ts runPart` scanned every part again on each run. A tick earned by an answer on that board is not in the draft, so the scan dropped it: D4 went from 1 of 2 back to 0 of 2 with its text unchanged.
- Fix: a part that already holds this exact text and a scan result is left as it is: no request, no change to its session. The "will be replaced" line names only the parts whose saved draft differs from the text going in (`partsReplacing`; the existing template, no new words).
- Pins (red first): the same text again sends no request and leaves the session, its answer included, byte for byte; changed text is scanned; the same text with no scan result yet is scanned; the replace list.
- Real page, local, `?mock`: the order's text, six parts checked; one D4 question answered on D4's page, 1 of 2; back on the portfolio page D1 added to the seventh section, "CHECK THESE 7 PARTS": D4 still 1 of 2 with its answer, D1 newly scanned, no "will be replaced" line.

**3. Two blank pills at the top of a part's page on a phone.** They are the segment bar (one segment per checkpoint), drawn grey before any scan. It is a drawing of the checklist's state and before a scan there is none, so it now draws nothing until a scan has landed; after a scan it is as before. The count passed in only for the pre-scan drawing is gone. Found on the live check and added: after a scan that confirmed nothing, every segment is an empty outline, the same row of blank pills, and that is the state a tester arriving from a whole-portfolio run sees first; with no segment filled the bar draws nothing either.

**4. The walkthrough left blocks out while its first line says it plays the page's text section by section.** `lib/explain-script.ts` played the intro, the things to write and the first three pitfalls: no command terms, no pitfall after the third, no closing line. It now plays every block in the page's order, on all 17 pages in both languages: intro, command terms, what to write, every pitfall, the closing line. Next already goes no further once the last scene has been passed (pinned). The walkthroughs are longer than the first design's two and a half minutes; the student sets the pace with Next, and nothing is said on the page about how long it takes.
- Pins (red first): per page and language, the number of blocks played equals the page's own, in order, each with its own words; D1 has its command terms and all its pitfalls.

**5. "CHECK THESE N PARTS" and "Start over" side by side on a phone.** Start over is on its own line under a rule, 37 px below the main button at 375 wide, with a full-height touch target.

**6. Truth check only: "Both parts were confirmed from what you have written, but the checkpoint as a whole isn't confirmed yet." (D4, after an answer).**
- Where it comes from: `content/feedback/D4.json`, `impact.elements_unlinked`, chosen in `lib/answer-copy.ts` when an answer was not confirmed AND every half of the checkpoint is lit on the board AND the checkpoint has at least two halves AND the scan did not mark it a different matter or refuse its quote. "Lit on the board" is the union of what the scan reported for the draft and what the judge reported for this checkpoint's answers (`lib/answer-continuation.ts`).
- D4's Impact has two halves: "what changes for them" and "who is affected". Its definition wants one impact that states a specific change AND the people affected, and says the problem written again does not count.
- In the reported case the answer was "rice not soggy, less food wasted": a change, with no one named. The draft's Impact section names students and their parents, but as the problem (their lunch gets soggy), not as the solution's impact. So each half was found somewhere in what the student wrote, and no single impact carries both. The sentence is true of that: both parts were reported, and the whole is not confirmed.
- What it does not say is why, or what to do: that the two parts have to be said about the same impact. That is a matter for new words, which are the architect's.

**What did not change.** The four recordings: byte-identical to the round's start. No prompt, schema or merge of any board; the sort call's request shape. Full suite, tsc, lint at its 16-warning baseline.

## Go-live (2026-12-04)

**The pushes.** `3450d64..6e72682` (the round, with the earlier go-live record `499daba`), then one more commit for the segment bar's nothing-confirmed case found on the live check. Plain fast-forwards; every outgoing commit privacy-scanned with zero hits; the full suite (11,587), tsc clean, lint at its 16-warning baseline; recordings byte-identical.

**The live check**, on the production site at 375 wide, the `?mock` demo channel, constructed text only:
- Item 1: the order's text is cut into 8, "Testing" on its own row ("In no part" on the demo channel, for the student to choose); the six known headings sort as before.
- Item 2: six parts checked; one D4 question answered on D4's page, 1 of 2; D1 added to the seventh section and "CHECK THESE 7 PARTS": D4 still 1 of 2 with its answer, D1 newly scanned.
- Item 3: a part's page with no scan has no bar at its top.
- Item 4: D1's walkthrough, stepped with Next to the end: 4 command-term scenes for the page's 4 terms, all 5 pitfalls, the closing line last, then "That's the end" and Next disabled.
- Item 5: Start over is on its own line, 37 px below the main button.

This record goes out with the next push.

## Item 6, the new words (the architect, 2026-12-04; batch 18)

`content/feedback/D4.json`, `impact.elements_unlinked`, both languages; wording only, the conditions that choose it untouched, so no battle.

**Truth check, against every place the key renders** (three, not one):
1. The scan row, when the merge writes the cause `elements_unlinked` (`lib/merge.ts`): the verdict is uncertain, every half is reported present, there are at least two halves, and the model gave no reason code.
2. The scan row's all-lit line (`lib/viewmodel.ts rationaleAllLit`), which takes the place of a sentence that would deny a lit half.
3. The answer card (`lib/answer-copy.ts`): the answer was not confirmed and every half is lit on the board (the scan's report and the answers' together).
- In all three: both halves reported, the whole not confirmed. By the halves' own definitions a generic impact, the need written again and an impact on the student are each not a present half, so what is left is that the two are not said of the same impact, which is what this cause has meant since it was introduced ("every half detected, none confirmed as joined into one statement"). The second sentence asks for exactly what the checkpoint's definition asks for and names no content.
- One limit, recorded: on the answer card the line is chosen without looking at the judge's reason code, and "reported present" is the model's own report. A reply that marks both halves present and withholds the checkpoint for some other reason would get this line too; "not in the same impact" would then say more than the pipeline found. Not seen in the records; the condition was left as it is by the ruling.
- Red-line check: clean, both languages.

**One pin moved with it.** `test/recording/vision-switch-off-baseline.json` hashes each board's whole reply, and D4's view model carries this sentence; D4's `reply` hash was updated by hand (the file refuses to be rewritten whole). D4's request, both cache keys and body hashes are unchanged, as are all four of every other board's. The four recordings are byte-identical.

**Other boards that carry an `elements_unlinked` line, untouched:** A1 (persona, problem, context, justification, evidence), A2 (primary, secondary), A3 (analysis), A4 (findings), B1 (criteria), B3 (chosen, selection), B4 (requirements), C1 (steps, time_resources), C4 (design_change, plan_change), and the staged C2, C3, C5. B2, D1, D2 and D3 have none.

## Copy batch 19 (the architect, 2026-12-04): the same line on 12 checkpoints of eight boards

`~/edubridge-staging/orders/copy_batch19_unlinked.md`. A2 (primary, secondary), A3 (analysis), A4 (findings), B1 (criteria), B3 (chosen, selection), B4 (requirements), C1 (steps, time_resources), C4 (design_change, plan_change), both languages, landed word for word from the order's table by script. Wording only; the conditions that choose the line are unchanged, so no battle. A1 and the staged C2, C3, C5 untouched.

**Red-line check:** all 24 clean.

**Truth check.** Each line renders in the same three places as D4's (the scan row's cause, the scan row's all-lit line, the answer card), always with both halves reported and the whole not confirmed. "Both showed up" is that condition. The second sentence was held against the checkpoint's own `satisfied_test_en` and the two halves' notes, cell by cell:
- Exact restatements: A2 primary, A2 secondary, A4 findings, B1 criteria, B3 chosen, B3 selection, B4 requirements, C1 time_resources, C4 design_change, C4 plan_change. The four with "at least two" (A4, B1, B3 selection, C1) match their definitions' counts and the halves' own counts.
- Two that say a little less or more than the definition, landed and reported to the architect:
  - A3 analysis says a part "linked to how it works". The definition also counts what the part does for the product or its user, and why it is made that way.
  - C1 steps says each such step says "what is done, to what, and with what". The definition asks for the tool or machine only "where one is used", and "to what" is a part or a material.
  Neither asserts anything about what the pipeline found; each understates or overstates the requirement by a clause.
- The limit recorded for D4 holds here too: the answer card chooses the line without the judge's reason code.

**Byte-level pins that moved, each shown to move only by these sentences.**
- `test/recording/vision-switch-off-baseline.json`: the `reply` hash of the eight boards, and nothing else (every board's request, both cache keys and body hashes unchanged; the other six boards wholly unchanged). The file was rewritten whole and compared field by field with the old one.
- A2's recording and replay: 92 and 860 lines, each one of these sentences (A2's two, both languages), with the same number of lines before and after; no status, cause, key or request line differs. Declared in `test/recording/declared-changes-copy-batch19-a2-recording.json` and `-a2-replay.json`; under them both files are byte-identical to the base. A1's recording and replay: byte-identical with no declaration.

## Copy batch 19b (the architect, 2026-12-04): the two lines made exact

A3 `analysis` and C1 `steps`, both languages, replacing batch 19's wording for them; checked word for word against the architect's updated order file. Red-line check clean. Held against the definitions again: A3 now names all three links the definition counts (how it works, what it does, why it is made that way) and the conclusion with what it rests on; C1 now says what is done and to which part or material, and the tool where one is used. Both exact.

Pins: the `reply` hash of A3 and C1 in `test/recording/vision-switch-off-baseline.json`, and nothing else in it. The four recordings are byte-identical to the previous push (neither board is in them). Full suite 11,587.
