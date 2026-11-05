# A2 fix round 2 · closing report

The architect's order `docs/A2_fixround2_order.md` (second version), with V12, the architect's rulings, and the product owner's words below. Ledger: `docs/A2_fixround2_battles.md`. Battle records: `test/results/a2/fixround2/`. Kept to one page on the architect's ruling of 2026-11-05.

## What changed for students

- **A2's scan limit went from 4,000 to 20,000 characters** (L), so a whole Criterion A reaches the judge. The paste screen and the Summary say so. A1 stays at 4,000.
- **A sentence outside the research plan no longer completes a checkpoint** (JM, R34). If the draft's own headings name its plan, and every occurrence of the quote sits under another part's heading, the row becomes "Partly complete" with a new line saying why. A confirmed answer inserted anywhere keeps its tick.
- **The footer** now says the text goes to an AI and that this tool doesn't save it in a database (V12, shared with A1).
- **V1–V11:**
  - V1: a plan that only labels research Primary is told a label alone doesn't count.
  - V2: a picture caption in the draft gets a notice that the tool can't open it.
  - V3: the demo channel's lines (shared).
  - V4: the line when a quote can't be found.
  - V5: the miss card's "Confirmed when you sent this answer" (shared).
  - V6: the footer's session sentence (shared).
  - V7: the all-confirmed close, which reminds the student to copy answers back only when there are some.
  - V8: stray spaces after Chinese colons (shared).
  - V9: the Summary keeps an earlier answer (shared).
  - V10: the per-answer English reminder (shared).
  - V11: the "nothing left to answer" card's button, now unit-tested.

## The battles

| battle | commit | result |
|---|---|---|
| JL A2 scan, 72 exams ×3 | `aae8e6a` | 332, 331, 335 of 340. Broke ★2 on `A2-F29m.purpose`. **Counted as passed by the product owner's ruling** (R49) |
| JL A2 boundary, 11 ×3 | `13b31a3` | every gate held |
| JL A1 scan ×3 | `13b31a3` | 81, 84, 83 of 85. Broke the hard gate on `F10.evidence`, run 1 |
| A1 confirmation ×3, declared in advance | `88eb997` | 83, 82, 83. Every gate held |
| **JM A2 scan, 75 exams ×3** | `f008d83` | **348, 349, 347 of 355 (line 320). Every gate held** |
| **JM A2 boundary, 11 ×3** | `f008d83` | **every gate held** |
| **JM A1 scan ×3** | `f008d83` | **83, 83, 82 of 85 (gate 77). Every gate held** |

No scan went over 25 s and none degraded. The slowest call was 24.2 s (A2-F58), which is close (R48). The walk's shape, exam A2-F56: the section gate lowered primary and secondary on all three runs; no false Complete.

## The product owner's words

- 2026-10-26, about 02:07: the release (the order's section 11 sentence).
- 2026-11-05, 18:36: V12 released; JL's A2 scan counted as passed by ruling, R49 next round.
- 2026-11-05, after the walk's finding: 「修」; the first version of the new line; 「全过就上线」. All three JM families held every gate, so this went live under that word.

## What was not done

- **Cut on the architect's ruling of 2026-11-05 (procedure only; no gate or red line moved):** a judge on the footer's truth check; the screenshot matrix (one shot of each, `docs/screenshots/a2-fixround2/closing/`); this report's adversarial fact check; the live check's light, dark and phone matrix; a separate walkthrough file (the walkthrough is in the ledger).
- **The batch 12, 12b and 13 copy** goes to the product owner's after-launch review, with the misreading risks in the ledger.
- **Vercel's own settings** (`ANTHROPIC_LOG`, log drains, retention) can't be seen from the repository.

## Registered (full text in `docs/ROADMAP_V2.md` §7)

- **Next round, first items:** R49 (`A2-F29m.purpose` false Complete); R51 (a degraded scan stays in the client cache); R52 (Skip never reaches the next scan). R51 and R52 change A1 too, so they need his word.
- **Others:** R19 (narrowed); R33–R38; R39–R48; R50 (crash screen); R53 (a heading cell with a tab reads as label only); R54 (a whole draft with no plan heading is not covered by the section gate, so the false Complete can still occur there).

已按条件式授权上线
