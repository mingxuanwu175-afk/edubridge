# Fix round R35-R53 · ledger

Order: `~/edubridge-staging/orders/fixround_r49_r53_order.md`, version 1 (architect, 2026-11-27). Released by the architect's ruling (the product owner's rule of 2026-11-26). Rulings during the round came from the architect in the builder's chat, 2026-11-27.

Every pin is in `test/fixround-r35-r53.test.ts`; each was run red on the code before its change, and each has a control that stands.

## Items, each as: now (file:line) → cause → smallest fix → pin

**R50, crash screen.**
- Now: `components/ErrorBoundary.tsx:33-36`, the one button called `clearSession()` (every board's session, both caches, the selection) and reloaded, under a line saying the draft stays.
- Fix: the button only reloads. On a crash the boundary writes a mark in sessionStorage; a page that mounts cleanly removes it. When the mark is still there at a crash (the reloaded page broke before mounting), the screen shows the second line and a second button that clears and reloads.
- Truth check: a crash below the boundary still lets QuickCheckScreen commit, so its save effect (`hooks/useQuickCheck.ts:1473-1475`) runs and the session holds the last keystroke. Pasted screenshots live only in `hooks/useImageTray.ts` state and are never stored, so the line speaks of text only (architect's wording). Copy: batch 15.
- Pins: one button, pressing it reloads and leaves the session and selection; after a repeat crash both buttons, the second clears; a clean mount takes the mark off.
- Found in the local browser walk, fixed before push: the session is restored in an effect after the first mount, so a corrupt snapshot breaks a page that has already mounted. Taking the mark off at mount meant the second button never appeared in exactly the case it exists for. The mark now comes off only once the restored session has rendered (`ready={sessionChecked}`). Pin: mounted, not yet restored, then the restore crashes → both buttons (red on the first version).
- Local walk (dev build, A1, `?mock`, an exam draft; a corrupt row name written into the saved snapshot): first crash, one button and the first line, the draft still in sessionStorage; reload, crash again, both buttons and the repeat line; clear, the page loads with an empty box.

**R53, a heading with tabs.**
- Now: `lib/label-only.ts:35-36` took any line holding a tab as a table row, so "Primary Research\t\t" on its own line matched.
- Fix: trim the line first, so tabs at its ends are blank space as spaces are.
- Not a judgment input (read only by `lib/viewmodel.ts`; no prompt, merge or route reads it), so no battle.
- Pins: a heading with trailing or surrounding tabs doesn't match; a row with the label in a cell, and one with trailing empty cells, still does.

**R38, the teacher block's Chinese-answer line.**
- Now: `components/TeacherSummaryBlock.tsx:60` called `answerNeedsEnglishReminder` with two arguments, so inserted Chinese answers counted in the draft's language and hid the line (V10 fixed only the official side).
- Fix: the block takes `listedAnswers`; the Summary passes every answer it lists, official and teacher. Wording unchanged.
- Pins: three inserted Chinese answers show the line three times; a Chinese draft shows none.

**Slides, singular.**
- Now: `lib/pptx-layout/display.ts` filled `font_item`, `colour_item` ("slides {slides}") and `more_slides` whatever the count.
- Fix: `font_item_one`, `colour_item_one` for one slide, `more_slides_one` for exactly one more (English singular, Chinese the same text).
- Pins: "Arial: slide 6", "slides 6, 7", "and 1 more slide", "and 2 more slides", Chinese unchanged. Two existing pins moved with the ruling (`test/pptx-layout-copy.test.ts` key count, `test/pptx-layout-display.test.ts` the more-line).

**R35, hard-coded separators.**
- Now: the since-last-scan strip moved to `components/DeltaStrip.tsx` in V8; its " · " and the space before the count were still in the component. No hard-coded quotes are left in QuickCheckScreen.
- Fix: `checklist.delta_name_separator`, `delta_remaining_line_template`, the same characters.
- Pins: a separator from the copy is the one drawn; with the copy's own values the text is what it was, in both languages.

## Closed without a change (the cause did not match the entry)

- R49, R51, R52: fixed and live since 2026-11-12 (663fcf8, cea2dce; `docs/A2_fixround3_battles.md`). No R49 battle; the lock was not taken.
- R20: fixed in A2 fix round 2, V2 (`lib/pointer.ts`, 81a8fd1).
- R36: the teacher route's mock branch is used by the `?mock` demo channel and `MOCK_MODE`; kept.

## What did not change

- Every live board's scan, answer and picture prompts and schemas, hashed on origin/main and on this tree (14 boards): identical. The prompt-dump pins pass.
- The four recordings (A1 and A2, recording and replay), regenerated and compared with `scripts/recording-compare.mjs` against this round's starting commit: identical, so nothing to declare.
- Registered in ROADMAP §7: the white screen when QuickCheckScreen's own body throws; the font and colour rows listing at most 5 slides with no count; the curly quotes still written in EvidenceLine, StructureMap and ExpressionPanel.
