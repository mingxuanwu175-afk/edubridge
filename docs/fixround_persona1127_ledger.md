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

**4. The trophy dialog arriving late: void**, replaced by item 11.

**5. The sort dropdown's part names.** `content/portfolio.json` named C2, C3, C5 "C ii · …", "C iii · …", "C v · …"; now "C2 · …" as on the home page, both languages, and the page's note says "C2, C3 and C5". Checked: the misconception cards' sub-headings for A4 use A4's own checkpoints (findings, analysis, brief), which is right.

**6. Home nodes show their part's short name** under each node (`components/HomePath.tsx`), the board's own name, no new words. At 375 wide all 17 fit with no overlap and no sideways scroll, so they show on every row.

**7. The explain page ends with a Start button** to its own board, the home page's word ("Start"), only for a part this tool checks. The page already listed its own misconceptions with links and had a small footer link.

**11. All green is no longer a "level cleared" (the product owner, 2026-11-27).**
- Removed: the trophy dialog, its title "All confirmed!", its close label, the pop-once state, its styles (`components/CelebrationDialog.tsx`, `lib/celebrate.ts`, `test/celebrate.test.ts` deleted by the architect's ruling).
- Added: one line in the page, the board's all-clear lead and then the shared note (`lib/all-green.ts`). It shows exactly when the Summary's all-clear line would. The Summary itself is unchanged: every live board's second sentence already opens with "Read it through once more", so the note is not joined there.
- Ruling written into `docs/DESIGN_LAWS.md` §七.

**What did not change in part one.** The four recordings, regenerated and compared with this round's starting commit: identical. Full suite, tsc, lint at its 16-warning baseline.
