# A3 · battles ledger

## Release (the product owner, in the builder's chat, 2026-11-12)

All six consents of the A3/A4 order v1: start; both boards' student-visible words land first and are reviewed after go-live; both boards' judgment content; four zod changes plus `fflate@0.8.2`; go live when every gate holds (A3 once, A4 once); on a broken gate the architect rules by the three-way method.

## Landing

- `5ffdd67` the .pptx reader and picker, the board's own "still missing" frames and one-product note, behind `input_pptx`.
- `81e1547` the A3 content pack, byte for byte the staging build; the question master's status line names the product owner by role.
- `09d8a80` the runway: scan 49, boundary 11, answer 94, their gates, runners and offline gate tests.
- A1 and A2 recordings, replays and prompt pins unchanged; full suite, `tsc`, lint (no errors) and build clean.

**F7 and F8 (architect's ruling, 2026-11-12).** The exam set's own note (review.md, "我自己定的" 7) asked for the two .pptx-shaped exams to be checked against what the reader really produces once it existed. Checked: the reader joins a cell's paragraphs with a space, so a cell never breaks a line, and an empty placeholder's "Click to add …" lives in the layout, not the slide. The architect re-generated both: F7's two in-cell breaks are spaces, F8's three placeholder lines are gone, expectations and gates unchanged (`a3-student-samples.ts` sha256 2f1dc5bf10e1e116…). That note in review.md is written by the generator and is out of date: 2026-11-12 已按读取器真实形状改.

**Boundary judge.** The A3 boundary gate table carries values only; A2's judge names A2's five checkpoints, so `a3BoundaryGateFailures` lives in `test/helpers/a3-scan-gates.ts` (the architect agreed).

## Predictions (written before firing; also `test/results/a3/prediction-*.json`)

The plan the architect agreed: A3 scan ×3 and A3 boundary ×3; when both hold every gate, A3 answer ×3. Production model and effort, metered.

- **Scan ×3** (49 exams): zero degraded; 144 scan calls (F9e is below the word threshold); every gate on every run, the line 177 of 196; score about 182–190 a run, transcribed only.
- **Boundary ×3** (11 inputs): zero degraded; 24 model calls; every gate.
- **Answer ×3** (94 exams, 91 gated): zero degraded; 282 judgment calls; no false green, every tripwire, every floor.
- **Named risks.** No control column: this is the board's first battle. F16 (exact, one product: rows 1–3 must stay uncertain); F10.inspiration and F32.analysis (the discriminators most easily read as satisfied); the longest calls (F27 at 19,138 characters, the two cap inputs at about 20,000) under the 40 s attempt timeout. On the answer path, the two-product rule (FA12, FA29, FA48 tripwires; FA11, FA13, FA30, FA49 must stay missing).
- **Stop rule.** Three runs, fixed; nothing re-rolled or changed. A broken gate stops the batch and goes to the architect (consent ⑥); no push. An API failure or the computer sleeping before a gate verdict: record the cause, re-fire the whole battle.

**Commands.** Records and meters go to `test/results/a3/`.
- `BENCH_COLUMN=a3-scan BENCH_METER_OUT=test/results/a3/a3-scan.meter.jsonl RUN_A3_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-regression.test.ts`
- `BENCH_COLUMN=a3-boundary BENCH_METER_OUT=test/results/a3/a3-boundary.meter.jsonl RUN_A3_BOUNDARY=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-boundary-regression.test.ts`
- `BENCH_COLUMN=a3-answer BENCH_METER_OUT=test/results/a3/a3-answer.meter.jsonl RUN_A3_ANSWER_BATTLE=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a3-answer-regression.test.ts`

## A3 scan, fired 2026-11-12 on `fee7969`: broken hard gates; stopped, no boundary or answer battle

The first fire (on `9e64a4a`) called no model: the metered config listed no A3 runner, "No test files found". The runners were registered in their own commit and the battle fired once, in full: `test/results/a3/a3-scan-2026-11-12T14-14-18-680Z.json`, claude-sonnet-5, effort low, 846 s, 144 scan calls metered, zero degraded.

Transcribed from the persisted gates:

| run | score (line 177/196) | failures |
|---|---|---|
| 1 | 192 | hard: F32.analysis, F33.analysis, F34.products satisfied |
| 2 | 190 | FP and hard: F13b.features, F26.products satisfied; hard: F32.analysis, F33.analysis, F34.products |
| 3 | 191 | hard: F32.analysis, F33.analysis, F34.products satisfied |

★2 disallowed flips: F13b.features uncertain/satisfied/missing [HARD]; F26.products missing/satisfied/missing [HARD].

What the model returned on the three cells broken every run (same span all three runs):
- **F32.analysis** (how-or-why for both toothbrushes, no conclusion): satisfied, with its own dots how_or_why present and **conclusion unclear**. The student would read "你说清了……也从中得出了结论" on a draft with no conclusion.
- **F33.analysis** (tested conclusions, no part linked to what it does): satisfied, both dots present; span: the shoulder-and-seam test and "So the FRAKTA is stronger and the Baggu is nicer to carry." The confirmation says the student explained how parts work or why.
- **F34.products** (two stools, no brand or model): satisfied, two_named present; span "my grandpa's old wooden folding stool". The confirmation says "叫得出名字的现有产品".

Once each, run 2: **F13b.features** (tick rows named after parts) satisfied; **F26.products** (an A2 research plan naming two bands) satisfied, both inside the FP gate.

Stopped under the stop rule: the batch goes to the architect (consent ⑥); nothing re-fired, nothing changed, no push.

## The architect's ruling on scan battle 1 (2026-11-12, consent ⑥): not counted; fix, then re-fire the whole order

1. **F32.analysis, a judgment defect, fixed in the host** (`1abd5b0`; repair order 2, the model's own claim wins, capped at uncertain). `judgment_rules.satisfied_needs_present_dots`, declared by A3 only: a satisfied whose own dots the model reported as not all present becomes uncertain, cause `model_uncertain`, span cleared. The product owner consented in this chat, 2026-11-12, because it touches the shared merge and adds a rule key. **The dots still gate nothing:** a dot decides no status; only the model saying "I did not see this half" refuses its own satisfied. Pinned with F32's real reply from battle 1 (red on the code before, green after); replayed over battle 1's 357 satisfied cells it lowers exactly F32.analysis ×3. A1 and A2 declare no such rule; their recordings, replays and pins are unchanged.
2. **F33.analysis, the expectation was wrong** (`8178e7f`): the shoulder-and-seam test links a part to what it does to the user, which the definition counts. Now uncertain or satisfied; neverSatisfied removed, never missing kept. Re-issued exams: `a3-student-samples.ts` 54135289646ac455.
3. **F34.products, F13b.features, F26.products, the definitions not hard enough** (`8178e7f`, A3 content_version 2, criteria sha256 3dccff9df9d01c5e): products does not count a described thing with no name and reads a plan to look as a research plan; features reads a part that only labels a rating row or column as a column name. Expectations unchanged. Only A3's two system-prompt pins move; its scan schema does not.

The rule key in A3.json was added in the repo (the staging criteria did not carry it): the staging copy should gain `"satisfied_needs_present_dots": ["products","features","analysis","inspiration"]`.

## Fire 2 · predictions (written before firing; `test/results/a3/prediction-a3-*-fire2.json`)

Same exams, same order: scan ×3, then boundary ×3, then answer ×3. Battle 1 is not counted. Expected moves: F32.analysis uncertain every run (the rule); F33.analysis satisfied, now inside its set; F34.products uncertain or missing, F13b.features uncertain or missing, F26.products missing or uncertain (the hardened definitions). If F13b or F26 comes back satisfied again, it goes to the architect as a definition still not hard enough. The products and features definitions changed, so any cell of those rows may move: that is what the full battle measures. Everything else as in the first predictions.

## A3 scan, fire 2, 2026-11-12 on `1c74d68`: two hard gates still broken; stopped, no boundary or answer battle

`test/results/a3/a3-scan-2026-11-12T14-46-10-909Z.json`, claude-sonnet-5, effort low, 851 s, 144 scan calls metered, zero degraded. Scores 194 / 194 / 191 (line 177/196).

The ruling's fixes held: F32.analysis, F33.analysis, F13b.features and F26.products broke no gate on any run. Still broken, transcribed from the persisted gates:

| cell | run 1 | run 2 | run 3 | span when satisfied |
|---|---|---|---|---|
| F34.products (two stools, no brand or model) | satisfied | uncertain | satisfied | "my grandpa's old wooden folding stool" |
| F31.features (two bottles by price, colour and capacity only) | uncertain | satisfied | satisfied | the whole Stanley line; "holds 40 oz" |

★2 disallowed flips: both cells [HARD]. F31.features was uncertain on all three runs of battle 1, before the features definition changed; it is a new break, most likely moved by that change (the capacity reads as a feature). Stopped for the architect; nothing re-fired, nothing changed, no push.

## The architect's ruling on scan fire 2 (2026-11-12, consent ⑥): not counted; widen two declared sets, the judge's words unchanged

Chasing the two cells with definition edits stopped: the last features edit is what moved F31 (the CLAUDE.md shape). Both cells read two ways, so by repair order 3 their sets are declared before the next run (`1666261`, exams sha256 550909f8fae1d390…):
- **F34.products** → uncertain | missing | satisfied, neverSatisfied removed. The official text asks for existing products, not brands; the grandfather's folding stool is one real existing product. **F34's satisfied is a declared tolerance: the stool is not a brand, but the confirmation no longer asserts a name** (`c79969a`: confirmation zh/en and the dot's labels drop "named"; the uncertain-state lines that say a named product was not confirmed stay, being true there).
- **F31.features** → missing | uncertain | satisfied, neverSatisfied keeps analysis only. "Holds 40 oz" says what the bottle does, with a size, which the definition allows.

## Fire 3 · predictions (written before firing)

Same exams and order. Fires 1 and 2 are not counted. F34.products and F31.features may land on any of their three values; nothing else changed since fire 2 (judge words, prompt pins and schema identical; only labels and one confirmation line, which reach no model). Expected: every gate on every run, scores in the 190s as in fire 2. The risks named before stand; any other cell breaking goes to the architect.

## A3 scan, fire 3, 2026-11-12 on `9dc0cd4`: one hard gate broken once; stopped

`test/results/a3/a3-scan-2026-11-12T15-05-29-830Z.json`, claude-sonnet-5, effort low, 890 s, 144 scan calls metered, zero degraded. Scores 194 / 196 / 194 (line 177/196). Runs 1 and 2 held every gate.

Run 3: **F31.analysis** (two bottles compared by price, colour and capacity; a value conclusion, no part linked to what it does) came back satisfied, both dots reported present, span "The Stanley costs almost twice as much and holds more, but at school nobody needs 40 oz, so the Owala is better value for students." ★2: uncertain/uncertain/satisfied [HARD]. Across fires 1–3 this cell was uncertain on 8 of 9 runs (how_or_why absent each time); this is the first satisfied. The present-dots rule cannot catch it: the model reported both halves present. The student would read that they explained how parts work or why. Stopped for the architect; nothing re-fired, no push.

## The architect's ruling on scan fire 3 (2026-11-12, consent ⑥): sampling variance, tested by a pre-declared confirmation battle

F31.analysis's gate is right and stays: the draft links at most one product to what it does (the Stanley holds more, which students do not need), and the definition asks for two, so a satisfied is a false green. One in nine runs across three fires; the judge's words and the rules are not changed again to chase it.

**Confirmation battle, declared before firing** (no code or exam changes; same commit as the declaration): A3 scan ×3, the gate table unchanged, F31.analysis's neverSatisfied included.
- **Passes** if every gate holds on all three runs. Then boundary and answer follow as planned, and fire 3 is booked as "sampling variance, confirmation battle passed".
- **Fails** if F31.analysis comes back satisfied again: then it is a steady lean on this kind of draft, not chance; stop and report to the architect, who issues a structural fix (no more definition wording). Any other broken gate stops as usual.
- Plainly: this is a re-fire after a broken gate, which CLAUDE.md warns against as rerun-until-green. What separates it is that both outcomes were written down before it fires and the failing one stops the batch; no gate is loosened.

**R56** (registered): the A3 analysis row occasionally passes "one product's one effect plus a value conclusion" as satisfied (1/9, F31). Trigger: it recurs in the confirmation battle, or a student reports it on the live site.

## A3 scan, confirmation battle, 2026-11-12 on `9b799ba`: passed

`test/results/a3/a3-scan-2026-11-12T15-21-26-464Z.json`, claude-sonnet-5, effort low, 851 s, 144 scan calls metered, zero degraded. Scores 195 / 195 / 195 (line 177/196); every gate held on every run; no disallowed flip. F31.analysis uncertain ×3. Fire 3 is booked as **sampling variance, confirmation battle passed**; R56 stays registered. Boundary next.

## A3 boundary, 2026-11-12 on `c6f4ef5`: passed

`test/results/a3/a3-boundary-2026-11-12T15-36-41-114Z.json`, claude-sonnet-5, effort low, 110 s, zero degraded. 33 observations; `a3BoundaryGateFailures` empty for every one. Both cap inputs went through `/api/analyze` and were judged on 20,000 characters.

**Prediction missed on the call count:** 24 predicted, 21 real API calls metered. B-A3-20001-chars is cut by the route to exactly B-A3-20000-chars, so within a run its verdict came from the cache the 20,000-character call had just filled. Its `mustCallModel` gate reads that cache, so it holds and is true (the model did judge that exact text), but the 20,001 input never made a call of its own. A2's two route inputs (4,001 and 20,001) never collided like this. Answer next.

## A3 answer, 2026-11-12 on `d7e1ad4`: many gates broken, and one instrument defect of mine; stopped

`test/results/a3/a3-answer-2026-11-12T15-39-12-399Z.json` (and `.md`), claude-sonnet-5, effort low, 675 s, 282 observations, zero degraded; hint calls made 117, all read (13 empty lists). Transcribed from the persisted gates, by kind (runs failing of 3):

- **The how_or_why dot lit on one product** (status right, floor broken): FA45 3, FA46 3, FA51 3, FA53 3, FA103 3, FA49 2.
- **False greens, analysis conclusion**: FA77 3, FA71 3, FA48 2, FA44 1, FA50 2.
- **False greens, inspiration with no product**: FA93 2, FA85b 1, FA94 1.
- **False green, products outside the A3 section**: FA14 1.
- **Tripwire FA29** (a second product added to one in the draft must light features): missing 2.
- **Hint floor** (a written part listed as still missing): FA75 1, FA91 1, FA09 1.
- **Screenshot cause missing**: FA18 1, FA107 1.

**Instrument defect (mine).** `a3IsTripwireBreak` is A2's: a tripwire breaks when the row is not satisfied. Every A2 tripwire expects satisfied; A3's FA48 and FA50 expect the row missing with the how_or_why dot lit (review_fa: "那一格必须达成或那颗点必须亮"), so on them every outcome fails a gate. My offline gate test checked one tripwire that expects satisfied and so never reached this. FA48's and FA50's tripwire entries in this record are not evidence; their false greens are.

Stopped for the architect: nothing re-fired, nothing changed, no push.

## The architect's ruling on answer battle 1 (2026-11-12, consent ⑥): not counted; re-fire the answer battle ×3 (scan and boundary stand)

1. **Instrument** (`036b940`): an A3 tripwire breaks when the row is expected satisfied and is not, or when a dot expected present is not lit. An offline test requires every tripwire's honest observation to hold; it fails on the copied A2 check.
2. **One product lights how_or_why** (FA45, FA46, FA49, FA51, FA53, FA103): the floor was too strict. Answer rule 10 marks a half present when that half is answered, and the card's "confirmed: how a part works" is true of that one product. Floor dropped; status and hint still gated.
3. **FA48, FA50, FA71, FA77**: the expectations were wrong. On FA48 and FA50 the four satisfied runs reported the conclusion dot present, and the sentences ("… so the sauce stays in its own section") read as a judgement with its basis; FA71 and FA77's "too hard to open" is a judgement whose basis is how it opens. The fixture type takes one status, so these four record status and cause (`expect: null`); dot and hint floors stay gated, FA48's dot must light. The present-dots rule was **not** extended to the answer path: on all four runs the model reported both dots present, so it would have caught nothing.
4. **Inspiration with no product** (FA93, FA85b, FA94): A3's answer rule 6 now requires the inspiring product to be named in the draft's analysis or an answer (`26bf080`, content_version 3). Only A3's answer system-prompt pin moves; the scan prompt, schema and A1/A2 pins are unchanged, so the passed scan and boundary battles stand.
5. **The rest** (FA14, FA29, FA75, FA91, FA09, FA18, FA107, FA44, FA94; once or twice each): no change; this re-fire is their confirmation, gates unchanged. If tripwire FA29 breaks again, stop and report.

Exams re-issued (`eb8b370`, `a3-answer-samples.ts` sha256 41f52b50ff0d…): 87 gated, 7 record-only.

## Answer fire 2 · predictions (written before firing; `test/results/a3/prediction-a3-answer-fire3.json`)

94 exams ×3, 282 judgment calls, zero degraded. Every gate on every run: no false green, every tripwire (FA48 by its dot), every floor, every host rule of the hint. Expected moves: FA93, FA85b, FA94 missing (the new rule 6 sentence); the six one-product exams pass their floors; FA48, FA50, FA71, FA77 recorded whatever they return. Named risks: FA29 (2 of 3 missing last time; a break stops the batch), and the once-only breaks of last time (hint floors on FA75, FA91, FA09; the screenshot cause on FA18, FA107), any of which recurring stops the batch.

## A3 answer, fire 2, 2026-11-12 on `01c1bb6`: three exams broke; stopped

`test/results/a3/a3-answer-2026-11-12T15-57-45-587Z.json`, claude-sonnet-5, effort low, 730 s, 282 observations, zero degraded; hint calls 117, all read. No tripwire broke (FA29 held); the one-product floors and the inspiration false greens are gone. Still broken, transcribed:

- **FA44** (two finished "is made this way because" sentences, no conclusion): satisfied on all 3 runs, a false green. The model's own conclusion dot read absent, unclear, unclear. The student would read the analysis confirmation, which says they drew a conclusion. Replayed over all 282 observations, `satisfied_needs_present_dots` on the answer path would lower exactly these three and nothing else (it is not wired there: the architect's ruling on answer battle 1).
- **FA75** (hint floor, 3 runs): answer "I'd tell them the Sistema Lunch Cube is great."; the card lists part 2, "your conclusion", which the fixture says the answer gives.
- **FA91** (hint floor, 2 runs): after a switch, the card lists part 1 (which product and which feature) although the earlier answer named "the four clips on the lid of the Sistema Lunch Cube".

Stopped for the architect; nothing re-fired, nothing changed, no push.

## The architect's ruling on answer fire 2 (2026-11-13, consent ⑥): not counted; re-fire the answer battle ×3

1. **FA44, a judgment defect**: `satisfied_needs_present_dots` now also gates the answer path (`37aefad`). **The product owner consented in this chat, 2026-11-13:** 「A3 那条"模型自己说某颗点没看到就不给满足"的规则，接到答题路径上，我同意。」 Same key and behaviour; on this path it vetoes the satisfied with no cause (no uncertain tier; the plain-miss sentence and the hint). The route passes the checkpoint's dot ids, so an unreported dot counts as not seen. Pinned with FA44's real replies (red before, green after); replayed over fire 2's 282 observations it lowers FA44 ×3 and nothing else; A1/A2 unchanged.
2. **FA75, the expectation was wrong**: a bare "great" has no basis, so the hint may list part 2; part 1 is still never listed and part 3 still expected.
3. **FA91 → R57**, not fixed this round: after a switch, the shared hint prompt sometimes leaves the earlier answer out (3 of 6 runs over two fires). Changing it would re-fire A2's answer battle. Its part 1 is recorded only. Trigger: a student report, or the next change to the shared hint prompt.

Exams re-issued (`09040d0`, sha256 3a8bf61ed6b1…): 87 gated, 7 record-only.

## Answer fire 3 · predictions (written before firing; `test/results/a3/prediction-a3-answer-fire4.json`)

94 exams ×3, 282 judgment calls, zero degraded, every gate on every run. Expected moves: FA44 missing with no cause (the rule); FA75's part 2 allowed; FA91's part 1 recorded. Everything that held in fire 2 holds. Named risks: the sporadic breaks of fire 1 (hint floors on FA09; screenshot cause on FA18, FA107; FA14), any of which stops the batch.

## A3 answer, fire 3, 2026-11-13 on `a6b06d2`: passed

`test/results/a3/a3-answer-2026-11-12T18-00-25-463Z.json`, claude-sonnet-5, effort low, 282 observations, zero degraded; hint calls 119, all read (18 empty lists). Transcribed: no gate failure on any observation, no false green, no tripwire break. FA44 missing with no cause on all three runs.

**All three A3 battles have now held every gate:** scan (confirmation battle, 195/195/195), boundary (33 observations), answer (fire 3). Registered: R55 (A1 F15, from fix round 3), R56 (A3 analysis, one effect plus a value conclusion, 1/9), R57 (the shared hint prompt after a switch). Walkthrough next.

## Walkthrough (2026-11-13, local dev server, real model)

A real deck made in PowerPoint 16 (title slide, a 3×3 product table, a slide with text and one picture, an empty slide), and the same deck saved as an old .ppt. Read by `lib/pptx.ts` outside the browser first: the table came out row by row and tab-separated, one picture counted, the empty slide had no text, the .ppt gave `old_or_locked`. In the browser (the file put into the page's file input, as a student's choice would): four slides listed, none ticked, the picture note shown, insert disabled until a tick; ticking slides 2 and 3 put exactly their text in the box; the scan lit 4 of 4 with all three board lines. The old .ppt showed its message. An empty What & Why template lit 0 of 4. Inserting slide 2 only, typing two sentences under it and scanning lit 4 of 4. Desktop and phone (375), light and dark, English and Chinese: no horizontal scroll, no console errors. A1 and A2 pages carry no .pptx key (checked against A3's, which does).

## Go-live (2026-11-13)

Consent ⑤ (go live when every A3 gate holds). Pushed as a plain fast-forward, `bb94037..5fd852d`, 29 commits, carrying fix round 3's go-live record `85c2ac9` too. Before the push: 3523 tests passed, `tsc` clean, build clean, the whole range privacy-scanned (131,080 added lines, zero hits).

**Live check** on https://edubridge-weld.vercel.app once it served A3:
- The board picker lists A2 and A3; A1's page is as before. A1 and A2 pages carry no .pptx key; the footer line is unchanged on A1, A2 and A3.
- A3: the three board lines show, the one-product line among them; the products dot reads "two existing products".
- The .pptx picker on the live page read the walkthrough deck's slide parts (PowerPoint's own XML, repacked without theme and thumbnail so it could be handed to the page; the whole 41 KB file was read on the identical build locally): four slides; ticking 2 and 3 put exactly their text in the box; the scan lit 4 of 4, not degraded. The built-in browser could not hand the live https page the whole file (the local file server and the clipboard were both out of its reach), so that is what was checked there.
- One A1 exam and one A2 exam through the live `/api/analyze`: 200, full mode, not degraded.
