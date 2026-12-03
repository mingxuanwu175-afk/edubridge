# Fix round · section 7 close-out · ledger

Order: `~/edubridge-staging/orders/fixround_s7_1204_order.md`, version 1 (architect, 2026-12-04), 16 items. Released by the architect's ruling (the product owner, 2026-12-04: 「自己去做决策然后全力去跑」). Rulings during the round came from the architect in the builder's chat.

Pins: `test/fixround-s7-1204.test.ts`. Exam text only.

## Already live: nine items whose cause did not match the order

The order was written from the "A2 fix round 1" register, whose entries were never closed. All nine were fixed in A2 fix round 2 (live 2026-11-05). Nothing was changed for them; ROADMAP §7 now says so.

| Item | Register | Fixed by |
|---|---|---|
| 4 | R26, the space after the quote caption | V8, `991ede9` (`checklist.evidence_line_template`) |
| 5 | R21, the demo channel's confirmation | V3, `614663d` (batch 12's two demo lines; not replaced by the order's new wording) |
| 6 | R23, the miss card's "confirmed" line | V5, `9e80942` (worded by when the answer was sent, true of what the judge read together) |
| 7 | R24, the footer | V6, `da4d37b`. The order's replacement failed the truth check: the session is in sessionStorage and goes when the tab closes, so "stays in this browser until you clear it" would be false |
| 8 | R25, the closing line after all confirmed | V7, `c970f3c` (while an answer's text is still word for word in the draft) |
| 9 | R31, the Chinese-answer reminder | V10, `59c4d58`; the teacher block in fix round R35-R53 |
| 10 | R30, the Summary dropping an earlier answer | V9, `a7c2c5b` |
| 11 | R32, the all-done card's button test | V11, `46f5c41` |
| 16 | R27, `A2-F43.questions` | three-way since A2 fix round 2 (`docs/A2_fixround2_battles.md`) |

## Done

**1. An error in QuickCheckScreen's own body left a white page.**
- Now: the boundary sat inside the JSX the screen returns, so it caught its children's errors and nothing thrown by the screen's own hooks or view assembly.
- Fix: the exported `QuickCheckScreen` is a hook-free boundary around the body (`QuickCheckScreenBody`), with the crash copy of the language the page opened in. No new words. The boundary takes a function child that tells it when the restored session has rendered; until then the crash mark stays, so a snapshot that breaks the body on restore reaches the repeat screen and its clear button.
- **Found on the local walk and fixed:** with the body crashing on restore, the crash screen showed but the stored draft was gone. The hook's save effect ran in the same pass that started the restore, while the state was still the empty initial one, and overwrote the snapshot; the restored render then threw, so nothing wrote it back. The screen's line "the text you wrote and pasted here is still in this browser" was false there. The save now waits until the restore check has rendered (`sessionChecked`). An ordinary save and reload was walked afterwards and is unchanged.
- Walk (dev build, A1, `?mock`, an exam draft, the saved session's `answers` set to null so the body throws): the crash screen, the draft still stored; reload: the repeat screen with both buttons; clear: the page back with an empty box. Then: type, reload, the draft is back in the box.
- One limit, recorded: when a change itself makes the body throw (not a restore), that last change was never committed, so storage holds the draft as it was just before it.
- Pins: the export is a boundary with the page language's crash copy and a function child; the body throwing shows the crash screen with the stored draft untouched; the mark stays until the child says ready; the save guard.

**2. A font or colour on more than five slides listed five and said nothing of the rest.** `lib/pptx-layout/display.ts`: the line now ends with the count, in the words the capped lists already use ("and 2 more slides", "and 1 more slide", 「另外还有 2 页」), joined by a new punctuation key `more_join` (", " and 「，」). Pins: seven slides, six slides, five and fewer unchanged, a font name with braces still shown as written.

**3. Curly quotes written in three components.** `checklist.quote_template` ("“{quote}”" in both languages) and `lib/quotes.ts quoted()`; EvidenceLine, StructureMap and ExpressionPanel draw the marks from it. The characters are unchanged. Pins: a template from the copy is the one drawn; the copy's own draws what was drawn; a quote with its own marks is not wrapped again; no curly quote is left in the three components' code.

**13. The scan request carries the language the page opened in: diagnosed, behaviour kept, the comment now says why.** The route judges once and returns both languages' views; the screen renders `views[state.lang]` and shows nothing from the reply's own language-rendered strings, so a scan after the toggle looks the same. Sending the current language would change the request and its cache key, and the same text would be judged again after a toggle, against the same-text guarantee.

**14. The zero-byte untracked file in the repo root.** Created 2026-11-26 02:29, between the two commits of the usage-statistics go-live: a leftover of a redirected command. Its name is not in `.env.local` nor in any commit. Deleted; nothing committed.

**12. A short draft's notice beside a tick from the last scan: reproduced, not changed (the architect's ruling).** A sentence confirmed earlier, left word for word in a draft now under 25 words, and scanned again: the short-draft notice shows and that checkpoint is still confirmed, with its quote. The tick is carried (`lib/pipeline.ts`, rules-only carry) and true: the sentence is in the draft and was judged. Hiding it would break invariant 3 (a tick never disappears silently) and make the row disagree with its status. Registered: a line of its own for this case, if a student is ever confused by it.

**15 (R22). A satisfied with no quote at all has its own cause.**
- Now: `lib/merge.ts`, the span gate, filed "no quote" and "a quote not in the text" both under `span_verification_failed`, whose sentence says a quoted sentence wasn't found (invariant 8).
- Fix: `quote_missing` for a null or blank quote, one below `span_verification_failed` in the cause table; the status is uncertain either way. The two readers that treated a refused quote specially treat it the same (`lib/viewmodel.ts`, the answer route's follow-the-row rule). All 17 feedback packs gain the sentence (batch 17) and an empty denial row. Scan path only; on the answer path the same case stays `span_verification_failed` (A1's two lines are R37).
- The architect's first English sentence hit the score-word red line ("point"); replaced by his second.
- Pins (red first): null, empty, blank; a quote not in the text; a quote in the text; the sentence on A1 and A2; every live board carries it in both languages. Four existing pins moved with the rule (`coherence-priority`, `span-failed-copy`, `vision-judge`, the denial table).
- Recordings: A1's recording changes in two cells, `F2_causal_trap` problem and context (a satisfied with no quote in the recorded reply): cause, key and sentence, in both languages, and the coverage section. No status changes (578 status lines identical). Declared in `test/recording/declared-changes-s7-item15.json`; under it the regenerated file is byte-identical. A1 replay, A2 recording and A2 replay: byte-identical with no declaration.
- Prediction: `test/results/s7-1204/prediction-item15.md`.

## The two scan battles for item 15 (unchanged requests; 3 runs each)

**A1 scan** (`test/results/regression-2026-12-03T20-52-20-922Z.json`): 82, 82, 82 of 85 (gate 77). No false-positive satisfied; F2 and F8 5 of 5 in every run; no hard-gate failure; priority (A) clean on all 17 and (B) clean; no disallowed flip (two legal flips, `F3.evidence` and `F10.problem`). 147 satisfied verdicts in the raw replies, none without a quote, so no cell took `quote_missing`.

**A2 scan** (`test/results/a2/a2-scan-2026-12-03T20-52-44-205Z.json`): 346, 347, 348 of 355 (pass line 320), no gate failure in any run, no disallowed flip, no degraded scan. 619 satisfied verdicts in the raw replies, none without a quote.

**Against the prediction.** Statuses: nothing moved because of the change, as it cannot. Causes: 0 cells took the new cause on either board (predicted 0 to 2 on A1, 0 on A2). As written before firing, the battles show that nothing else moved; the new cause and its sentence are proven by the pins and by the two declared cells of the A1 recording. The withdrawal condition was not met.

## Go-live (2026-12-04)

**The push.** `f6cfad9..3450d64`, a plain fast-forward of 4 commits (the earlier go-live record `3df7200` with them). Before it: every outgoing commit privacy-scanned with zero hits; the full suite (11,571), tsc clean, lint at its 16-warning baseline; the recordings as stated above.

**The live check**, on the production site, exam text only, the `?mock` demo channel:
- Layout (item 2), driven end to end this time with a seven-slide test deck on A3: "Arial: slides 1, 2, 3, 4, 5, and 2 more slides"; the fonts on one slide read "slide 1".
- Quote marks and the caption's space (items 3, 4) on an A1 result: "From your text: “My user is a Grade 9 student…", as before.
- The demo channel's answer line (item 5, already live): "Demo mode: this answer wasn't judged, so it counts as complete."
- The footer (item 7, not changed): "Your session is kept in this browser only."
- White screen (item 1): the saved session made to break the page's body, then reload: the crash screen, and the draft still in storage.
- Item 15 was not driven live: it needs a reply that says satisfied with no quote, which cannot be produced on demand (none in 766 satisfied verdicts of the two battles); the pins and the A1 recording's two declared cells show it.

This record goes out with the next push.
