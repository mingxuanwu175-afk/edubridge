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
