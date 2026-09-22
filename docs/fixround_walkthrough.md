# Fix round · step 1 walkthrough (§二 acceptance)

2026-09-23, local dev server, real browser. vitest runs in node with no DOM, so
where a caret lands, what is on screen and where focus went can only be checked
here. Every step below was driven through the page's own handlers and measured
in the page.

Widths: 390 × 844 (phone) and 1280 × 900 (desktop). The scans marked *real* used
the live model; the rest ran on `?mock=1`.

## ① Insert with a draft box the student never touched

| check | phone | desktop |
|---|---|---|
| lands at the end, as its own paragraph | yes | yes |
| first line untouched | yes | yes |
| the inserted paragraph is exactly what is selected | yes | yes |
| the box takes focus | yes | yes |
| the box is on screen afterwards (it was not before) | yes | yes |
| the paragraph is inside the box's own scroll | yes | yes |

**A defect this step caught.** The first run had the paragraph in the right
place but the selection collapsed and focus nowhere: the selection was being set
straight after `onDraftChange`, and the re-render that carries the new value
landed afterwards and reset it. It now happens in an effect keyed to the
rendered value. Nothing in node could have caught this — the unit tests cover
the placement, not the paint.

## ② A caret left in the middle of a word

Clicked inside "user" on the first line, then inserted.

- `My user is Mei, a Grade 9 student.` — intact;
- the answer sits on its own line after that line, with a blank line between;
- space count = the draft's + the answer's, so no space was introduced;
- the inserted paragraph is what is selected.

## ③ The same answer twice

- draft length unchanged by the second press;
- exactly one copy in the draft;
- the existing paragraph is selected again, so the student is shown where it is;
- the button reads "Inserted." both times.

## ④ Phone: the scan button pushed to the bottom of the screen

Scrolled until the button's bottom edge was the viewport's (844 px), then pressed
it (*real* scan).

- the scanning stages (`[role=status]`) appeared and their rectangle was 680–844: inside the viewport, not below the fold;
- when the results landed, `<main>` was scrolled to the top of the viewport (`top = 0`).

## ⑤ The selector

- the button reads "Choose my school or teacher" on the checklist too, not only on the paste screen — it only becomes "Change" once a teacher is chosen;
- `aria-expanded` is `false`, `true` while open, `false` after Done;
- the panel is the element named by `aria-controls`, and it lists the school and "My school isn't listed";
- after Done the panel is gone and focus is back on the button.

## Also checked here

- The dot legend renders once, under the progress bars, on a board whose rows carry dots.
- The official answer card's button reads "Check this answer" — no minutes.
- The integrity notice is full text on the paste screen and one expandable line on every other screen (screenshots).

## Screenshots

`docs/screenshots/fixround/`, five states × {desktop, phone} × {light, dark}:
the paste screen in both languages (the new selector card), and the teacher
checklist and Summary.
