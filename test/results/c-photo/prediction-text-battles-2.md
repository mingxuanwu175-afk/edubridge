# C2, C3, C5 text exams, second battle: predictions (committed before the first paid call)

**Order:** the architect's rulings of 2026-11-26 on the first text exams, items ① to ⑥.

**Code under test:** the rulings commit (4e426e3 + the item ①-⑥ commit), uncapped. The three packs stay staged and nothing is pushed.

**Runs:** each of the nine families × 3, one process at a time: C2 scan → boundary → answer, then C3, then C5. The gates, expectations and tolerance sets are the committed ones; not a word of them moves.

**Withdrawal conditions (set before firing):**
- C2 and C3 each: one false green (FP gate, or a satisfied an answer fixture forbids) on the scan or the answer family keeps that board staged.
- C3 answer: one more false green and C3 stays staged and is entered in ROADMAP §7. No third approach is tried.
- C5: stays staged whatever the text exams show, until the picture batch.
- An expectation found wrong may move only toward "either"; that run does not count and one full run is fired again. A judgment defect means stop and report.

**Prompts that change:**
- C2: the skills_used definition gains "gives the part for only some of them, or". It appears in the scan prompt, answer prompt, picture prompt and answer-picture prompt. No C2 schema changes.
- C3: the answer system prompt gains a "## THE FUNCTION LIST" section (the pack's `function_list_rule`) and a `"functions"` line in its output schema. The wire schema gains a required `functions` array only on works_as_intended calls. The C3 scan prompt and scan schemas do not change.
- Byte-identical, checked by hash before and after: A1, B2, B4, D1, C1 and C5 (scan, answer, picture prompts and schemas).

## Which cells are expected to move

Items ②, ③ and ⑥ and the picture-only dots were computed by replaying the archived raw verdicts of the first battle through the new code, in memory. Items ① and ④ change what the judge is asked, so replay cannot compute them; those lines are predictions.

- **① C2 definition.**
  - C2-F24 skills_used (ruled uncertain) should come back uncertain more often.
  - C2-FA13 and FA18 (one part for several techniques, gated missing) should come back missing. FA13 was 1/3 satisfied; predicted 0/3.
  - Risk: positive controls that give one part per technique for every technique (F1, the tripwires F7b, F11m, F13, F16, F19) are untouched in meaning. A drop of one of them to uncertain would be the model reading "only some" too widely, and it would show as a hard-gate or tripwire break.
- **② C3 missing_needs_absent_dots.**
  - The replay raises C3-F12 (3/3), F17 (2/3) and F20a (2/3) works_as_intended from missing to uncertain (by_cause.works_as_intended.model_uncertain).
  - Predicted: the four "banned missing" hard gates of the first battle clear, and the two scan flips (F17, F20a) disappear.
  - C3-F9a (expected missing, came back uncertain) and C3-F13 (expected uncertain, came back satisfied, not FP-gated) stay misses. Predicted C3 scan 91-93/94 per run.
- **③ C3 answer draft-echo gate.**
  - The replay turns C3-FA36 satisfied → missing in all 3 runs. No other followed_plan answer fixture is touched; FA33, FA39, FA43, FA46, FA47 and FA48 quote nothing that is in the draft.
- **④ C3 answer function list.**
  - Predicted: FA12, FA20, FA16 and FA17 (each has a function in the draft with no evidence) come back missing in all runs, because the judge lists the function with evidence_quote "" or the host finds no evidence for it.
  - Risk: works_as_intended positive controls (FA09, FA15, FA19, FA24-26, FA28-31; FA09, FA30, FA31 are tripwires) need the judge to list every function with a quote that is found verbatim. A paraphrased quote or a missed function turns a true pass into a missing. That would show as a tripwire break or a gate fail, not a false green, and it is the most likely failure of this battle.
  - On the answer path, a satisfied resting on pictures is not list-checked (the evidence there is the pictures). The text exams send none.
- **⑥ C2 missing_reason_uncertain.**
  - The replay raises C2-F11 skills_used missing → uncertain in all 3 runs, with the non_technical_skill line shown instead of the cold-start line. Its hard gate (banned missing) clears.
  - It also raises C2-F14 skills_used (3/3); F14 allows missing or uncertain.
  - F11m and every true missing are untouched.
- **Picture-only dots (4e426e3).**
  - The replay clears to absent every typed or unclear process_image, complete, angles and close_up dot. Affected: C2 F20, F21, FA19, FA22, FA24-27, FA31; C5 F11, F15, F20, FA01, FA03-14, FA16-19.
  - With the runner now passing imageOnly, the C2 FA19/24/27/31 and C5 FA16/17 statuses come back missing (image_count_short, recorded only).
  - Predicted: every "banned state present" dot failure of the first battle clears, and C5's answer family passes all 3 runs.

## Gate-level predictions

| Family | Prediction |
|---|---|
| C2 scan | False greens 0. ≥ 79/82 per run. F11 hard gate cleared. F1 3/3 satisfied (its confirmation run). |
| C2 answer | False greens 0. Tripwires FA35, FA37 hold. |
| C3 scan | False greens 0. No hard-gate fails. No disallowed flips. |
| C3 answer | False greens 0. The tripwires (FA09, FA30, FA31, FA47) are the risk, as above. |
| C5 | Scan 44/44 × 3. Answer all gates × 3. |
| Boundary | All three boards pass all gates × 3. |

A prediction that misses is reported as a miss.
