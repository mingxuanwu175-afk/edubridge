# Fix round · the 2026-11-27 persona test · ledger

Order: `~/edubridge-staging/orders/fixround_persona1127_order.md`, version 1 (architect, 2026-11-27; item 11 and the correction "items 8-10 are the judgment ones" added the same day). Source: seven AI testers on the live site at `9894800`; their reports stay on the product owner's machine. Released by the architect's ruling. Rulings during the round came from the architect in the builder's chat.

Pins: `test/fixround-persona1127.test.ts`. Exam text only.

## Part one · no judgment change

**1. A teacher layer judged from answers only lost its ticks on a scan (severe).**
- Now: `hooks/useQuickCheck.ts` SCAN_OK emptied `teacher.litByAnswer` on every scan (a new generation), and `lib/ai/teacher.ts:365` returns every item not met for a draft when the pack's `draft_call` is `off`. So on C1 and D1 with the G10 teacher, five answered ticks went back to 0 of 10 after the scan the Summary itself asked for.
- Fix: the catalog carries which tasks are answers-only for this board (`TeacherCatalogVM.answersOnly`, a yes/no; the judge block still never crosses). The teacher slice keeps the flag; a scan keeps `litByAnswer` for such a pack; changing the task clears as before. The Summary's teacher sentence reads "all confirmed" instead of "insert and scan again" there. A1 and A3 packs behave as before.
- Copy (batch 16): the note above the teacher block and under the Summary's teacher heading, only for such a pack. Truth check found three more lines sending the student to the draft, false on these packs; the architect wrote variants (not confirmed, exhausted, the hint frame). "Scan again to answer it again" is true: a scan resets each item's tries.
- Pins (red first): C1 and D1 keep answered ticks across a scan; a task change clears; A1 still starts a new generation; the catalog names G10 on C1 and D1 only; the note renders only there; no answers-only line mentions the draft.
- Real page, local, `?mock`, C1 + the G10 teacher, an exam plan: 0 of 10, two answered, 2 of 10; Summary shows the note and no "insert and scan again"; scanned again: still 2 of 10.

**2. The walkthrough's "Next" skipping a sentence and pausing: not reproduced.** Twelve presses of Next on A1's walkthrough stepped one scene at a time. Next stopping the automatic play is written into `lib/explain-player.ts` ("a manual step stops the automatic one"). No change.

**3. Phone, 375 wide: the sort page zoomed in and cut off on the right.**
- Reproduced at 375×812: no element is wider than the screen (scroll width 375), on the empty page and on the sort result. Cause: the part dropdowns on the sort result were 14px, and iOS zooms the page when a form control under 16px takes focus.
- Fix: those dropdowns are 16px (`components/PortfolioSortTable.tsx`). The same cause on the classmate-reply page's two 14px fields, fixed too.
- Found on the live check after the first push, fixed in the next commit: at 16px the longest option is wider than a phone, so the dropdown itself pushed the page to 406px at 375 wide, a real overflow the first fix introduced. The dropdown now takes its row's width on a phone (316px at 375; scroll width 375, nothing past the edge). I checked the first fix only on the empty page and by font size, not on the sort result at 16px; the live walk caught it.

**4. The trophy dialog arriving late: void**, replaced by item 11.

**5. The sort dropdown's part names.** `content/portfolio.json` named C2, C3, C5 "C ii · …", "C iii · …", "C v · …"; now "C2 · …" as on the home page, both languages, and the page's note says "C2, C3 and C5". Checked: the misconception cards' sub-headings for A4 use A4's own checkpoints (findings, analysis, brief), which is right.

**6. Home nodes show their part's short name** under each node (`components/HomePath.tsx`), the board's own name, no new words. At 375 wide all 17 fit with no overlap and no sideways scroll, so they show on every row.

**7. The explain page ends with a Start button** to its own board, the home page's word ("Start"), only for a part this tool checks. The page already listed its own misconceptions with links and had a small footer link.

**11. All green is no longer a "level cleared" (the product owner, 2026-11-27).**
- Removed: the trophy dialog, its title "All confirmed!", its close label, the pop-once state, its styles (`components/CelebrationDialog.tsx`, `lib/celebrate.ts`, `test/celebrate.test.ts` deleted by the architect's ruling).
- Added: one line in the page, the board's all-clear lead and then the shared note (`lib/all-green.ts`). It shows exactly when the Summary's all-clear line would. The Summary itself is unchanged: every live board's second sentence already opens with "Read it through once more", so the note is not joined there.
- Ruling written into `docs/DESIGN_LAWS.md` §七.

**What did not change in part one.** The four recordings, regenerated and compared with this round's starting commit: identical. Full suite, tsc, lint at its 16-warning baseline.

## Part two · the three judgment items

**8. A3, the G10 teacher's "a weakness and how to fix it": not reproduced, nothing changed.**
- Exams added before firing (constructed, in the fixture's own product): three draft cards with a weakness and no fix (one line; with its consequence; as an opinion in prose), one declared either (a weakness and a bare "It should be shorter"), one positive control, and three answers. Prediction: `test/results/g10-teacher/prediction-persona1127-item8-baseline.md`.
- Run (unchanged code, A3 only, draft and answer families, 3 runs; record `test/results/g10-teacher/g10-teacher-2026-11-26T19-35-02-242Z.json`): the weakness-only cards never lit, 0 of 9 on drafts and 0 of 6 on answers; the older card (weakness then strengths) 0 of 3. The control lit 3 of 3 on both paths. 90 of 90 must cells met. No false blue tick anywhere (H1, H2, H3, H5 empty).
- The either card lit 2 of 3. The teacher material draws no line on whether a bare wish for another size is a fix; by the architect's ruling it stays either and is registered (ROADMAP §7).
- One gate entry: H4, `A3-TF-9` run 3 came back unavailable, a failed call. Recorded, not fired again.
- The prediction missed: it said the report would reproduce in at least one of three runs.

**9. A heading that names two parts ("Final Product and Modifications").** The cause was not the one the order named.
- Reproduced offline: the section went to C5, which this tool doesn't check, by the deterministic heading rule (`lib/portfolio-split.ts`: the longest name the heading starts with), with no model call. The tester reported C iii; C5 is what the code gives. "Modifications and Final Product" already went to C4.
- Fix: when a heading names two strands joined by and, &, +, /, 和, 与, 及 or 、, and exactly the second is one this tool checks while the first is not, the section goes to the checked one. Both checked, neither, or a caller that does not say: as before.
- Pins (red first): the heading in four forms and the whole section land in C4; a single name, the checked part first, and two checked parts are unchanged.
- No paid run: this path makes no model call (the architect's ruling). "Design Brief" and "Impact" on a line of their own split correctly in every form tried (plain, ##, **, numbered, with a colon, upper case, "My Design Brief", "Impact of the Product", with and without blank lines): not reproduced.

**10. A student's own view shown as "a fact or number with no source given".**
- Now: `lib/expression/gates.ts` kept a reported `unsourced_claim` whenever the sentence held a number or a generic word; "people" is one, so "I thought … not much people use it" passed.
- Fix, in the host only: a sentence marked as the student's own view, with no number in it, drops the flag. The prompt, schema, model and effort are unchanged.
- Pins (red first): five view sentences dropped, English and Chinese; the same claim as a fact still flagged; a view with a number still flagged.
- Offline replay before firing: the 51 archived calls of 2026-11-25 come out identical, 37 flags before and after.
- Evaluation (21 fixtures × 3; record `test/results/expression/expression-eval-2026-11-26T19-43-57-563Z.json`; prediction `prediction-persona1127-item10.md`): all six gates held. Must-hit 21 of 21 (20 of 21 last time), no false positive, quiet clean, no unparsed reply, p95 4.8 s, no timeout.
- The run also reproduced the report through the real model: it reported the view sentence as unsourced on N8 in 3 of 3 runs, Z5 in 3 of 3 and N7 (the report's own shape) in 1 of 3, and the host dropped every one. The view with a number (I2) was reported 3 of 3 and kept, as designed.

**What did not change in part two.** No scan or answer prompt, schema or merge of any board; the teacher judgment (item 8 changed nothing); the expression request.

## Go-live (2026-11-27)

**The pushes.** `9894800..116afd1` (7 commits, plain fast-forward), then `116afd1..f6cfad9` (the dropdown overflow found on the live check). Before each: every outgoing commit privacy-scanned with zero hits; the full suite (11,512), tsc clean, lint at its 16-warning baseline; the four recordings byte-identical to the round's start.

**The live check**, on the production site, exam text only, the `?mock` demo channel:
- Item 1, C1 with the G10 teacher: 0 of 10 after the scan, with the answers-only line; two answered, 2 of 10; the Summary shows the line and no "insert and scan again"; scanned again: still 2 of 10.
- Items 3, 5, 9 at 375 wide, the whole-portfolio page with four headed sections: scroll width 375, nothing past the edge; the dropdowns are 16px and 315px wide and list C2, C3, C5; "Final Product and Modifications" is preselected into C4, Design Brief into A4, Impact into D4.
- Item 6: all 17 home nodes show their names at 375 wide, none past the edge.
- Item 7: A3's explain page ends with a Start button to `/?board=A3`.
- Item 11: the served page no longer carries "All confirmed!" and carries the new line. An all-green page was **not driven live** (the demo channel's scan doesn't confirm every checkpoint); the line and its condition are pinned offline.
- Item 10 was not driven live; the evaluation above ran the production functions on the real model.

This record goes out with the next push.
