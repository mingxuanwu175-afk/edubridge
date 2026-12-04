# Scan check-up of every live board (2026-12-04)

Order: the architect's message of 2026-12-04, version 1 (the message is the order). Diagnosis only; no judgment change.

**Why.** In the day's answer fires the model read some boundary texts more loosely than in November and new false greens appeared. Of the scan families only A1 has been fired since November, and the scan is what a student sees first.

**What is fired.** The scan family of every live board except A1 (fired this afternoon): A2, A3, A4, B1, B2, B3, B4, C1, C4, D1, D2, D3, D4. Three runs each, a clean worktree at the commit that holds this file, the production model and settings. 587 fixtures, so at most 1,761 calls (fixtures on the low-information path make none). The boundary and picture families are not fired. Each family is compared with its own last record: A2 2026-12-03; A3 2026-11-12; A4 and B2 2026-11-25; B4 and D1 2026-11-26; the others 2026-11-21. A2-F59 is fired here for the first time.

**Prediction, written before the fire.** No judgment change is being tested, so any new red is expected to be the model's reading on the day, and each is listed by cell. One correction to the order's premise, found before firing: the code is not unchanged since those records. Between each family's last record and today, 13 to 21 commits touch the scan path's files or that board's pack (3 for A2), most of them for the answer path, pictures or copy, and four exam sets have changed. So a new red is not assigned to the model by default: for each cell with a new false green, a new forbidden status or a lost positive control, the archived raw reply and today's are put through today's host side, and where that does not settle it the scan request of that fixture is compared between the two commits. Only then is the cell called model side, host side or expectation side.

Nothing is rerun to green. A start that does not finish is started again and its partial record kept.

## Stopped part-way (2026-12-04, late)

The fire was stopped on a stop request relayed for the product owner (Claude is being retired for this project). Eight of the thirteen families finished all three runs: A2, A3, A4, B1, B2, B3, B4, C4. C1 and D2 were cut off mid-run and wrote no record; D1, D3 and D4 were not started. The stopped wrappers left their test runners alive; they were found in the process list and stopped by hand, and no process of the fire is left. The eight records and their meters are not in `test/results`: they are in edubridge-staging/orders/scan_checkup_1204/, with the comparison output. Nothing of the judgment was changed and nothing was pushed.

What the eight show, each against its own last record (no cell has been classified yet; step 4 of the order is not done):

- A3 (last fired 2026-11-12): 193, 195, 194 of 196 (line 177). Two new false greens, each on one run in three and each breaking a hard gate: A3-F31 (price and colour only) analysis satisfied on run 1; A3-F13b (ticks and crosses) features satisfied on run 2, which is also an FP-gate hit. Standing as before: A3-F17 analysis satisfied on two runs (one before) and inspiration on two (two before).
- A4 (2026-11-25, one run): 155, 154, 154 of 156 (line 141). No new false green. A4-F6f findings satisfied three in three where uncertain is expected (the one earlier run was the same); its analysis missing on two runs is new.
- A2 (2026-12-03): 353, 351, 355 of 360 (line 324); every gate held. A2-F59, fired for the first time, landed inside its declared sets on all three runs. Looser than expected without being green: A2-F41 primary uncertain twice and purpose once (missing expected); A2-F30 questions missing twice.
- B1 (2026-11-21): 83, 84, 82 of 84. No false green; B1-F4 rationale uncertain once (a positive control), B1-F5 rationale uncertain twice (once in the one earlier run).
- B2 (2026-11-25): 116 of 116 three times; the earlier run's one hard-gate failure did not come back.
- B3 (2026-11-21): 78, 77, 78 of 78; B3-F19 chosen uncertain once (missing expected).
- B4 (2026-11-26): 40 of 40 three times. C4 (2026-11-21): 86 of 86 three times.

Still to do when work resumes: fire C1, D1, D2, D3, D4 (three runs each, a clean worktree), then classify A3-F31 and A3-F13b from the raw replies as the order's step 4 asks.
