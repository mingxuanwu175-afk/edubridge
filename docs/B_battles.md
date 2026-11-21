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
