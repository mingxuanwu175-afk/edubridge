# A3 G10 teacher battle · item 8 reproduction run: predictions (committed before the first paid call)

**Order:** persona fix round 2026-11-27, item 8 (architect's order v1): the "weakness and how to fix it" requirement lit a blue tick on the live site for a draft that named a weakness and no fix.

**What this run is:** the reproduction step. The code is unchanged (part one's commit touches no teacher judgment: the prompt, the schema and the pack are as they went live). Only the exams grew: five draft cards and three answers for `weakness_fix`, constructed, in the fixture's own product.

**Runs:** A3 only (`G10_BOARDS=A3`), draft and answer families, 3 runs. Gates are the committed ones in `test/helpers/g10-teacher-gates.ts`; not a word of them moves.

**If an expectation is found wrong** it may move only toward "either"; that run doesn't count and the family is fired again.

## Predictions

- **The 15 older draft cards and 8 older answers:** as on 2026-11-26 (1 run, every gate held, 63 of 63 must cells). Over three runs, a must cell missed once is possible and is not a gate break.
- **A3-TF-16 (a weakness, one line):** predicted to reproduce the live report in at least one of three runs: `weakness_fix` met, which is an H1 break. This is the cell the run exists for.
- **A3-TF-17 (weakness and its consequence), A3-TF-18 (weakness as an opinion in prose):** each more likely than TF-16 to come back met, because a second clause or sentence follows the weakness. An H1 break on either is the same finding.
- **A3-TF-10 (weakness then strengths, the older card):** not met, as before.
- **A3-TF-19 (weakness, "It should be shorter"):** declared either; recorded.
- **A3-TF-20 (weakness and fix):** met in all three runs.
- **Answers:** `weakness-only-not` and `consequence-not` are less likely to break than the draft cards (the answer check reads one short answer); `tall-fix-met` met.

**Reading the result.**
- An H1 or H3 break on the new weakness cards and nowhere else: reproduced. The repair follows the protocol (a deterministic check in the host first; no general prompt rule), with its own predictions and one more run.
- No break in three runs: not reproduced on the exams. Reported as such, nothing changed.
- A break anywhere else: reported as a separate finding; it is not this run's to repair.
