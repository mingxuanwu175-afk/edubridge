# A4 · battles ledger

## Release (the product owner, in the builder's chat, 2026-11-12)

A4 is section 2 of the A3/A4 order v1, released with A3 by the same six consents: start; both boards' student-visible words land first and are reviewed after go-live; both boards' judgment content; four zod changes plus `fflate@0.8.2` (landed with A3; A4 uses the same fields); go live when every gate holds (A4 once); on a broken gate the architect rules by the three-way method. The product owner, 2026-11-13: 「继续跑呀 你自己跟架构师联系 别停下来」.

## Landing

- `57a5469` the A4 content pack, byte for byte the staging build (criteria sha256 c09cbc6e8a38094b…). A4 declares `satisfied_needs_present_dots` on findings, analysis and brief: the architect added it to the staging pack as A4's own judgment content (consent ③); the product owner consented to the rule itself on 2026-11-12 (scan path) and 2026-11-13 (answer path). The key reaches no prompt; A4's three prompt pins equal the staging build's. All four parts of Criterion A are registered, so the "only these parts are live" line leaves every page. Design Brief stays banned on every board but A4. The staged `a4-pack.test.ts` casts through `unknown` at line 40 so `tsc` passes (the architect agreed); it asserts the same thing.
- `a431578` the runway: scan 52, boundary 11, answer 66; the runners are A3's, registered with the metered config; 28 offline gate tests.

**The A4 request builder (the architect agreed, 2026-11-13).** A2's and A3's drafts light no dot, so their builder reads every lit dot on a fixture's board as lit by an earlier answer, and stops when there are more lit dots than earlier answers. Some A4 drafts light dots by themselves (one_finding, unsourced, half_sourced, full, full_analysis), so 42 A4 exams stopped. A4's builder: counts only the answered checkpoint's dots (an attempt on one checkpoint never lit another's; FA53, FA54, FA57, FA58's extra dots are all another checkpoint's); sets aside the dots the draft lights by itself, read off the exams themselves (the board of a fixture with the same draft, the same checkpoint and no earlier answer); and still stops if one draft shows two different boards on one checkpoint, or if more lit dots remain than earlier answers. All 66 exams build. A runner change; judgment untouched.

**Re-cut .pptx exams (the architect's ruling, 2026-11-13).** As with A3's F7 and F8: F35's cells no longer break a row and its "Click to add" line is gone; F36 is the typed titles, a header row and two empty table rows (tabs only), 29 words, its hard gates unchanged; B-A4-pptx-cells-without-tabs loses its placeholder line. Expectations and gates unchanged (`a4-student-samples.ts` sha256 dbf615ea55d2…).

## Predictions (written before firing; `test/results/a4/prediction-a4-*.json`)

Scan ×3, then boundary ×3; when both hold every gate, answer ×3. Production model and effort, metered.
- **Scan** (52 exams): zero degraded; 150 scan calls (F6a and F40 are below the word threshold); every gate on every run, the line 141 of 156; about 145–153 a run, transcribed only.
- **Boundary** (11 inputs): zero degraded; 24 model calls; every gate.
- **Answer** (66 exams, 63 gated): zero degraded; 198 judgment calls; no false green, every tripwire, every floor.
- **Named risk.** A new board's first battle: A3 broke on boundary definitions on its first fires, so a break here is likely and goes to the architect. Stop rule as A3's.

## A4 scan, fire 1, 2026-11-13 on `412932b`: one hard gate broken once; stopped

`test/results/a4/a4-scan-2026-11-12T18-33-25-528Z.json`, claude-sonnet-5, effort low, 825 s, 150 scan calls metered, zero degraded. Scores 155 / 155 / 154 (line 141/156). Runs 1 and 2 held every gate.

Run 3: **F9.findings** (an A1-style problem statement with one survey figure: "In a survey I did of 20 classmates, 15 said they have nowhere to put their umbrella when they come in") came back satisfied, inside the FP gate and a hard gate; ★2 uncertain/uncertain/satisfied [HARD]. Runs 1 and 2 were uncertain, cause `elements_unlinked`. All three runs reported both findings dots present with the same span, so the present-dots rule cannot catch it. The same shape as A3's F31 (one in three, the row's "at least two" not met). Stopped for the architect; nothing re-fired, no push.

## The architect's ruling on scan fire 1 (2026-11-13, consent ⑥): sampling variance, tested by a pre-declared confirmation battle

As A3's F31: F9.findings's gate is right and stays (one sourced finding, and the row asks for at least two); the judge's words are not changed.

**Confirmation battle, declared before firing** (same commit, no code or exam changes): A4 scan ×3, the gate table unchanged.
- **Passes** if every gate holds on all three runs: fire 1 is booked as "sampling variance, confirmation battle passed", and boundary and answer follow.
- **Fails** if F9.findings comes back satisfied again (a lean, not chance: stop and report; the architect issues a structural fix), or if any other gate breaks.
- As with A3, this is a re-fire after a broken gate; both outcomes are written down before it fires and the failing one stops the batch.

**R58** (registered): A4's findings row occasionally passes one sourced finding as satisfied (1 of 3 in fire 1). Trigger: it recurs in the confirmation battle, or a student reports it on the live site.

## A4 scan, confirmation battle, 2026-11-13 on `2c51f07`: F9 held; F22.analysis broke twice; stopped

`test/results/a4/a4-scan-2026-11-12T18-47-59-999Z.json`, claude-sonnet-5, effort low, 773 s, 150 scan calls metered, zero degraded. Scores 154 / 155 / 153 (line 141/156). **F9.findings uncertain on all three runs** (the declared failure did not happen). Run 2 held every gate.

Runs 1 and 3: **F22.analysis** (the "Analysis" paragraph only restates the two findings: "This finding is important. It shows that …") came back satisfied, a hard gate; ★2 satisfied/uncertain/satisfied [HARD]. In fire 1 it was uncertain on all three runs. Both satisfied runs quoted **the design brief's sentence** as the analysis: "I will design a class phone station with 30 separate slots lined with felt, made from plywood, so every phone stands on its own and no screen touches another." The model read the brief's "so that" (what the product must do about the findings) as the analysis (what the findings mean for the design). The uncertain runs quoted the restating paragraph, dot absent. 2 of 6 runs over the two fires. Stopped for the architect: the confirmation battle's "any other gate breaks" branch.

## The architect's ruling on the confirmation battle (2026-11-13, consent ⑥)

- **F9.findings** held: scan fire 1 is booked as **sampling variance, confirmation battle passed**. R58 stays registered.
- **F22.analysis, the expectation reads two ways**: both satisfied runs quoted the brief's sentence, which says what the product must do because of the findings; the official text calls the design brief a summary of the analysis of the research, so that sentence read as analysis holds, and the analysis confirmation ("You've written what one of your findings means for your product") is true of it. The restating paragraph still does not count. F22.analysis → uncertain | missing | satisfied, neverSatisfied removed, neverStatus unchanged; the judge's words unchanged (exams sha256 6fe17067351aa7a5…). **review.md's F22 line was not regenerated: F22 2026-11-13 改成可两可，理由见源稿 readings.**
- The confirmation battle is not counted; the scan re-fires ×3 on the same pack, then boundary and answer.

## Scan fire 3 · predictions (written before firing; `test/results/a4/prediction-a4-scan-fire3.json`)

Same exams but F22, same order. 150 scan calls, zero degraded, every gate on every run, scores in the 150s. F22.analysis may land on any of its three values. Named risks: F9.findings (R58) and the boundary readings any first battles show; a break stops the batch.

## A4 scan, fire 3, 2026-11-13 on `6786cef`: R58 triggered, and F11.analysis broke once; stopped

`test/results/a4/a4-scan-2026-11-12T19-02-41-312Z.json`, claude-sonnet-5, effort low, 776 s, 150 scan calls metered, zero degraded. Scores 151 / 155 / 155 (line 141/156). Runs 2 and 3 held every gate. F22.analysis uncertain ×3.

Run 1:
- **F9.findings satisfied again** (FP gate and hard gate; ★2 satisfied/uncertain/uncertain [HARD]): the same span, both dots present. Across three fires that is 2 of 9. **R58's trigger is met** (it recurred); the architect issues a structural fix.
- **F11.analysis satisfied** (hard gate; ★2 satisfied/missing/missing [HARD]): span "with a rubber pad on the clamp so it does not scratch the desk", from the A4 brief. This exam's A4 section has no research finding at all (findings missing on all nine runs); the "does not scratch" comes from the A3 section's product conclusion. The same shape as F22 (a brief clause read as analysis), but here there is no finding for it to mean anything about, so it is a false green. 1 of 9 runs. The F22 ruling's reading does not carry over.

Stopped for the architect; nothing re-fired, nothing changed, no push.

**Correction (2026-11-13, same hour):** above, "findings missing on all nine runs" is wrong. F11.findings was missing on eight runs and **uncertain** on fire 3 run 1, the very run where its analysis came back satisfied. Read off the records, not recomputed: across all nine A4 scan runs, analysis was satisfied on 257 cells, never with findings missing, and on 37 with findings uncertain (F13, F14, F20, F37, and F11 once). So a host rule "analysis may not be satisfied while findings is missing" would catch nothing here; one keyed on "uncertain" would also lower the 36 cells whose analysis is expected satisfied.

## The architect's ruling on scan fire 3 (2026-11-13, consent ⑥): unresolved, held for the product owner

The architect first ruled a structural fix (a short note per dot in A4's scan prompt `rule_11`, with conditions such as "only one finding: report absent"). The builder held it: CLAUDE.md, "Sub-element definitions are NOT a judgment input, and reintroducing them is a judgment change (2026-08-08, measured) … Rule first, then attempt", and "Never patch one fixture's behavior with a GENERAL prompt rule" (0 wins, 4 losses). The architect withdrew it (consent ⑥ cannot override a measured ban in CLAUDE.md) and restored the staging pack (criteria sha256 c09cbc6e…, content_version 1, equal to the repo's).

1. **Scan fire 3 stands as recorded: two cells broken and unresolved**, not booked as sampling variance: F9.findings (2 of 9 runs across three fires), F11.analysis (1 of 9).
   - **R58** now reads: recurred after the confirmation battle; the structural fix waits for the product owner.
   - **R59** (new): F11, a brief's "so …" read as analysis when the A4 section holds no finding at all, 1 of 9.
2. **Boundary and answer fire now**, on the unchanged pack, so that when the product owner wakes the scan is the one thing left for him. A note: the boundary battle runs the scan path (`runQuickScan`), so it does read the scan prompt; it stands as long as that prompt is unchanged, and must re-fire if he chooses to change it.
3. **No push**: A4 does not go live while the two scan cells are unsettled.

For the product owner, from the architect: (1) lift the ban and try dot notes in the scan prompt, then re-fire the whole board; or (2) register F9 and F11 as known low-frequency false greens, go live as is, and fix them first next round.

## Boundary and answer · predictions (written before firing)

As `test/results/a4/prediction-a4-boundary.json` and `prediction-a4-answer.json` (committed before the first scan fire), unchanged: boundary 24 model calls, every gate; answer 198 judgment calls, every gate, no false green. The answer battle fires after the boundary regardless of the scan's open cells (the architect's ruling), and stops on any broken gate.

## A4 boundary, 2026-11-13 on `79b7f0a`: passed

`test/results/a4/a4-boundary-2026-11-12T19-18-54-015Z.json`, claude-sonnet-5, effort low, 100 s, zero degraded. 33 observations; `a4BoundaryGateFailures` empty for every one; 24 real model calls metered, as predicted. Answer next.

## A4 answer, fire 1, 2026-11-13 on `2737214`: broken; stopped

`test/results/a4/a4-answer-2026-11-12T19-20-50-092Z.json` (and `.md`), claude-sonnet-5, effort low, 414 s, 198 observations, zero degraded; hint calls 66, all read. No tripwire broke. Transcribed, by kind (runs failing of 3):

- **One finding lights `what_found`** (status right, floor broken; the fixtures say the dot counts two and must not light): FA02, FA05, FA11, FA13, FA55, FA56, FA62 — 3 each. Example FA02: "From my survey of 18 Year 7 students, 13 said their snack gets crushed by break time." The same root as the scan's F9 (the dot's "at least two" is in the row's definition, not in the dot id).
- **Research named, no finding, lights `from_research`**: FA19, FA23 — 3 each.
- **False greens**: FA26 ×3 (a design decision with no finding behind it: "It means the holder has to be hard so it can't be squashed."; the same shape as the scan's F11, R59); FA07 ×2 (a fact from the problem statement counted as the second finding: "In my test, 9 of 12 crackers broke …").
- **Hint floor**: FA27 ×3 (the answer names "the survey result"; the card lists part 1, "which finding it is").
- **Wrong cause**: FA41 ×2 and FA63 ×1 came back `artifact_reference` (a quoted teacher brief; a product only); status right, the card would show the screenshot sentence.

Stopped for the architect; nothing re-fired, nothing changed, no push.

## The product owner's decision (in the builder's chat, 2026-11-21)

Verbatim: 「A4 那两条规则（没有发现时分析不给完成；没提截图就不给截图原因）我同意；"一条发现当两条"那类偶发假绿先登记，A4 照现状上线。」

1. **Two host rules, A4 only** (`858daf4`): `anchor_veto` (analysis rests on findings) and `answer_artifact_words`. Pinned with the real records: the scan replay over all nine A4 scan runs changes nothing, and the boundary record's 24 judged observations replay unchanged too, so **neither the scan nor the boundary battle re-fires**; on the answer path the rule vetoes FA26's three real replies once the request carries findings as missing; the artifact words correct FA41 ×2 and FA63 ×1 and nothing else, and on A3's fire-3 record change 0 of 18. Both shown failing on the code before.
2. **The findings dot's label** no longer says two (「具体的研究发现」 / "a specific finding from research"; the architect's ruling under consent ②).
3. **Answer exams re-issued** (`c3cff9d`, sha256 551a58d400b7…): one-finding and research-only dot floors dropped (as A3's one-product floor), FA27's part 1 recorded only (R57).
4. **FA26's request** (`9b84807`, runner only): built with findings missing, as a real client would send for a draft that states no finding.
5. **Scan fire 3** is booked as **broken, known, go-live ruled by the product owner**: F9.findings (R58, 2 of 9) and F11.analysis (R59, 1 of 9), with FA07 (a problem-statement fact counted as the second finding) — "one finding read as two" false greens, registered, fixed first next round.

## Answer fire 2 · predictions (written before firing; `test/results/a4/prediction-a4-answer-fire2.json`)

66 exams ×3, 198 judgment calls, zero degraded. Every gate on every run. Expected moves: FA26 missing with no cause (the anchor rule; it was a false green ×3); FA41 and FA63 cause null (the artifact words); the dot floors dropped on FA02, FA05, FA11, FA13, FA55, FA56, FA62, FA19, FA23 no longer fire; FA27's part 1 recorded. **FA07 stays gated** (status missing): it broke twice in fire 1 and is registered as a known false green, so a recurrence is reported, not silently passed. If every gate holds, A4 goes live (consent ⑤ and the decision above).

## A4 answer, fire 2, 2026-11-21 on `f518bd9`: every gate held but FA07, the registered known false green

`test/results/a4/a4-answer-2026-11-21T12-54-19-195Z.json` (and `.md`), claude-sonnet-5, effort low, 481 s, 198 observations, zero degraded; hint calls 69, all read. No tripwire broke. Transcribed: **the only gate failure is FA07** (a fact from the problem statement counted as the second finding): satisfied on runs 1 and 3, and its `what_found` dot present on all three. FA07 is the "one finding read as two" class the product owner ruled to register and go live with (2026-11-21); it broke 2 of 3 in fire 1 too, so it is a known false green, not new. Every other gate held on every run.

What the changes did: FA26 missing with no cause ×3 (the anchor rule; it was a false green ×3); FA41 and FA63 cause null on every run (the artifact words); the nine exams whose one-finding / research-only dot floors were dropped no longer fire; FA27's part 1 is recorded only. **R58, R59 and FA07** stay registered: the findings row can pass one finding as two (scan F9, answer FA07), and a brief's "so …" can read as analysis when the section holds no finding (scan F11).

**Gate status for go-live.** Scan: broken, known, go-live ruled by the product owner (2026-11-21), the two host rules replay with no change on the nine runs. Boundary: passed. Answer: passed but for FA07, registered. Next: the full checks, the walkthrough, then the push.

## Walkthrough (2026-11-21, local dev server, real model)

A complete A4 draft (findings table, a design brief) lit 3 of 3 with the new dot label and A4's own two board lines; a draft holding only a design brief lit 1 of 3 (the analysis stayed open). Desktop and phone (375), light and dark, English and Chinese: no horizontal scroll, no console errors; the all-confirmed card keeps "design brief" in English, A4's one allowance. The .pptx reader is A3's code, walked on A3.

## Go-live (2026-11-21)

Consent ⑤ and the product owner's typed decision of the same day. Pushed as a plain fast-forward, `5fd852d..7263b4b`, 22 commits (A3's go-live record included). Before the push: 3950 tests passed, `tsc` and the build clean, the whole range privacy-scanned (77,663 added lines, zero hits).

**Live check** on https://edubridge-weld.vercel.app: the page for A4 loads; a complete A4 draft pasted into it lit 3 of 3 with the new dot label ("a specific finding from research"), not degraded; one A3 and one A4 exam through the live `/api/analyze`: 200, full mode, not degraded; A1 and A2 pages carry no .pptx key, A3 and A4 carry it. (The wait for the deploy first matched on a phrase that the server-rendered HTML escapes, so it ran long; the site had been serving A4 for minutes.)

**Criterion A is whole**: A1, A2, A3, A4 all live. Registered and open: R55, R56, R57, R58, R59.
