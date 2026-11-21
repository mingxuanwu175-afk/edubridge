# B1–B4 · battles ledger

## Release (the product owner, in the builder's chat, 2026-11-21)

For 《B、C、D 十板＋三条不判说明＋查整份作品集》第 1 版, by his answers to three questions: start, and the ten boards' student-visible words (authorised to land, reviewed after go-live), C2/C3/C5's static notes and the ten boards' judgment content, including each board's `answer_artifact_words` and no `anchor_veto`; the portfolio's four items; **test tier 乙** (each board scan, boundary and answer once; FP gate and hard gate breaks block, the other gates are recorded and do not), go-live in batches (B; C and D; the portfolio), a break ruled by the architect.

## Landing

- `8b41d80` the parts note counts each criterion on its own (ids sharing the board's first letter, held against that criterion's number of parts: A 4, B 4, C 5, D 4). Interface only.
- `94aae5a` the B1–B4 content packs (criteria sha256 a6b3660a268d, a18edff6f47b, fb40453f034d, 313bc909fd81), registered, with the question masters, the twelve prompt pins (equal to the staging build's) and the per-board tests. A1–A4 content, recordings, replays and pins unchanged.
- `1100c8c` the runway: B1–B4's scan (42, 39, 39, 40 exams), boundary (11, 10, 10, 10) and answer (46, 53, 47, 36) exams, and **one shared set** of gates, request builder and runners for the B, C and D boards. New in it: single record-only cells (B2-F30's features), `BATTLE_RUNS`, and an answer request that passes the draft's statuses and dots unchanged, keyed by checkpoint, as these exam sets require (A4's builder filled the other checkpoints in as satisfied). 60 offline tests show each gate biting and check every exam set against its pack.

The B exams that look like slide-reader output are already in the reader's real shape (rows by line, cells by tab, no layout prompts).

## Predictions (written before firing; `test/results/b/prediction-b-fire1.json`)

Tier 乙, once per board per battle. Per board: scan calls B1 40, B2 37, B3 37, B4 38; boundary model calls B1 8, B2 7, B3 7, B4 7; answer judgment calls B1 46, B2 53, B3 47, B4 36; zero degraded. The blocking gates per battle are in the file. Named risk: four new boards at once, one run each; A3 and A4 broke on definition-boundary cells on their first fires, so a break on at least one board is likely and goes to the architect.

## Fire 1, 2026-11-21 on `3ce7767` (tier 乙, each battle once): breaks on all four boards; stopped, no push

Twelve battles, claude-sonnet-5, effort low, zero degraded; records under `test/results/b1…b4/`. **Boundary: all four boards held every gate.** **Scan:** B3 78/78 and B4 40/40 held every gate; B1 83/84 and B2 115/116 each broke one blocking gate. **Answer:** every board broke gates. Transcribed from the persisted gates; one run each, so none of these can be told apart as steady or chance.

**Blocking (FP gate, hard gate, false green, tripwire):**

| board | battle | cell | what the model said |
|---|---|---|---|
| B1 | scan | F15.rationale satisfied (hard) | a research named for each criterion, no result: span "Based on my interview with the PE teacher, the carrier must hold at least 20 cones"; both declared readings exclude satisfied |
| B2 | scan | F11.features satisfied (FP and hard) | only the chosen design written; "a wooden stick 15 cm tall on a round base, and the hair ties slide down over it" lit key_features; expected uncertain |
| B1 | answer | FA02, FA16, FA24, FA25 false greens | "one criterion", "one with its check", "criterion only", "method with no criterion" each came back satisfied, both `criteria` dots present: one thing counted as the list of at least two checkable ones |
| B1 | answer | FA46 false green | a research result with no criterion anywhere ("3 of the 8 posters still got wet") lit `rationale` |
| B3 | answer | FA07, FA35, FA38 false greens | features of ideas still open read as a chosen design; "Criterion 3. The lid has a rubber seal …" and "My specification says..., and my chosen design has two strong handles, so it meets that one" (the requirement slot left as "...") read as a selection against the specification |
| B4 | answer | FA14 false green | "The cardboard I wrote in my specification." (names no material of its own, the specification section is the other section) satisfied |
| B2 | answer | tripwires FA06, FA42 | missing where the draft already holds the other half and the answer adds it |
| B3 | answer | tripwire FA29; its `against_spec` floor | the same: judged the answer alone |

**Recorded, not blocking under 乙:** hint floors (a written part listed as still missing): B1 FA30, FA42; B2 FA05, FA08, FA32, FA40, FA47; B4 FA27. Positive controls the model refused (status missing, expected satisfied): B2 FA19, FA20; B3 FA43; B4 FA09, FA16.

Same shapes as A's: "at least two" met by one (B1 criteria, the R58 class), a part of the answer read as the whole, and the draft-and-answers-together rule failing on three tripwires. The answer request here passes the draft's statuses as given (a new builder), so a tripwire that fails may be the builder or the exam, not the judge: the architect rules. Nothing re-fired, nothing changed, no push.

## The architect's ruling on B fire 1 (2026-11-21, consent 6) and fire 2

Not counted; B's scan and answer re-fire (and the boundary, see below). Landed in `a1ef09f` (packs, pins) and `12a43ff` (exams):
1. **"At least two" met by one** (B1 FA02, FA16, FA24, FA25; B2 F11): a structural fix, **not** a definition: the dots that carry a count now say so in their id (B1 `two_listed`, `two_measurable`; B2 `two_ideas_featured`, `two_ideas_covered`; B3 `two_reasons`; C1, D1 and D2 likewise). The ids were already in the scan prompt; no dot definition is added to it (the 2026-08-08 ban stands). When the model reports such a dot as absent, the declared `satisfied_needs_present_dots` rule lowers the satisfied deterministically.
2. **B1 FA46**: B1 declares `anchor_veto` {rationale on criteria}. The product owner consented in this chat, 2026-11-21 (the question named exactly this), after the builder noted it exceeded what he had agreed to for the ten boards.
3. **Tripwires B2 FA06, FA42, B3 FA29**: the builder checked and reported that the whole draft reaches the judge, and that B2's and B3's answer rule 6 lacks A3's sentence that the draft's own section counts toward the number. Fix: every board's rule 6 gains it; B2's `own_names` gains "feasibility", B3's the "why I chose" headings. Checked with the repository's heading code: B3 FA29 and FA34's "Why I chose it" fall in B3's section, "Design ideas" in B3 correctly counts as another section, B2 FA42's "Feasibility" is its own, B4 FA04's materials line is its own.
4. **Expectations written wrong**: B1 F15.rationale becomes two readings; B4 FA14 becomes record-only.
5. **B3 FA07, FA35, FA38**: one run cannot tell chance from lean; the re-fire is the confirmation, and a recurrence stops for the architect's structural fix.
6. Hint floors and refused positive controls: recorded under tier 乙.

**A discrepancy with the ruling (the builder's):** the architect said the boundary battle stands. B1–B3's point ids changed, so their scan prompts changed, and the boundary battle runs the scan path; the first boundary results no longer strictly stand. They are re-fired too (about half a minute a board).

## C4, D3 and D4 scan and boundary (first part), 2026-11-21 on `df15779`

Scan: C4 86/86 and D4 88/88 held every gate; **D3 77/78, one hard gate**: F18.change satisfied ("To fix this I would add 2 mm and use a stronger glue, and I would also make it 1 cm bigger", `where_how` present; amounts with no part named, expected uncertain or missing). Boundary: all three held every gate. D3's break goes to the architect with fire 2's results.

## Fire 2 · predictions (written before firing; `test/results/cd/prediction-bcd-fire2.json`)

Twenty-four battles, tier 乙, once each: B1–B4 scan, boundary and answer; C1, D1, D2 scan, boundary and answer; C4, D3, D4 answer. Expected moves and risks are in the file.

## Fire 2, 2026-11-21 on `b3b48e2` (tier 乙, 24 battles once each): blocking breaks remain; stopped, no push

claude-sonnet-5, effort low, zero degraded. Transcribed from the persisted gates; one run each. **Boundary held on all seven boards re-fired.** Scan: B2 116/116, B4 40/40 held every gate; B1 83/84, C1 123/126, D1 117/120 and D2 124/126 broke no blocking gate; **B3 76/78 and C1 broke a hard gate**. Answer: every board has blocking breaks.

**What the architect's fixes did.** B1 FA02, FA16, FA46 and B2 FA06 and B2 F11 (fire 1's blocking breaks) held; B2 scan is clean. They did not hold on: B1 FA24, FA25 (still false greens), B2 FA42 (still a tripwire), B3 FA07 (false green again: the one-run recurrence rule), B3 FA29, FA34 (tripwires: the draft's section counts, and "Why I chose it" is B3's own heading, yet the judge reported both dots present and still returned missing).

**Blocking, by board** (a false green, a tripwire, or a hard/FP gate):

| board | battle | cells |
|---|---|---|
| B1 | answer | false greens FA24 ("To find out whether this one is met, I'll look at whether the posters stay dry."), FA25 ("I'll ask 10 people to try it and write down what they say.") |
| B2 | answer | tripwire FA42 |
| B3 | scan | **new:** F11_compare_only.selection satisfied (hard): "It is better than Idea 1 because Idea 1 had no top…" (comparison only; it held in fire 1) |
| B3 | answer | false green FA07; tripwires FA29, FA34 |
| C1 | scan | F33_zh_no_time.time_resources came back missing against a hard floor "never missing" (the Chinese plan names tools and a saw; only time is absent) |
| C1 | answer | false greens FA07 ("…I could do the pocket, the seams and the casing in any order, I haven't picked one."), FA25 ("It takes about 40 minutes, in lesson 4.": both `time_resources` dots reported present, no resource named), FA35, FA52, FA60 |
| C4 | answer | false green FA21 ("It moved to Lesson 5."), tripwire FA44 |
| D1 | answer | false green FA15 (`two_procedures` present); tripwire FA33 |
| D2 | answer | false greens FA18, FA21, FA55 (`two_met_or_not` present); tripwire FA41 |
| D3 | answer | false greens FA03, FA06 (`where_how` present) |
| D4 | answer | false greens FA15, FA43 |

**Recorded, not blocking under 乙:** hint floors B1 FA30, FA42, B2 FA05, FA08, FA32, FA40, FA47, B3 FA35, B4 FA27; refused positive controls B1 FA39, B2 FA19, FA20, FA25, B3 (the two tripwires), B4 FA06, C1 FA21, D3 FA33, FA34, D4 FA03, FA05, FA38, FA39, FA54, and **C4: 11 of 67** (FA01, FA04, FA07, FA19, FA22, FA44, FA53, FA55, FA57, FA64, FA65, e.g. "I changed the wheels. In my drawing they were bottle caps, but I made them from 4 cm wooden discs." returned missing with `what` present and `why` absent). Wrong causes: D2 FA49, FA51 (below); span-verification causes C4 FA27, D1 FA33, D3 FA33, FA34, B3 FA14.

**Two facts worth the architect's eye.**
1. **D2 FA49 and FA51 lost their screenshot cause because the model wrote the code with a prefix**: reason_code `evidence:artifact_reference` and `spec:artifact_reference`, copying the "checkpoint: code" layout of rule 7; the gate accepts only the bare `artifact_reference`, so the cause came back null. The answers do contain "screenshot" and "attached", so the new word list is not the cause. Rule 7's layout is the same as A3's and B1's, where this never happened.
2. **B3 FA29 and FA34: both dots reported present, status missing, span null.** The judge contradicted itself in the other direction from the present-dots rule's case; the host may not grant a satisfied from dots (a rule proves only absence).

C4 and D3 and D4's scan and boundary battles were not re-fired (their scan prompts are byte-identical to the first part, see above); D3 F18 is the architect's two-reading ruling, to land with this round.

Nothing re-fired, nothing changed, no push.
