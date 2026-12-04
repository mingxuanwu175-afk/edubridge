# Fix round · the 2026-12-04 second persona run (pictures, layout) · ledger

Order: `~/edubridge-staging/orders/fixround_persona1204b_order.md`, version 1 (architect, 2026-12-04), eight items. Source: two sub-agent testers on the live site at `34905be`, with two invented files (an 8-slide desk-lamp deck, a sketch of three lamp ideas). Released by the architect's ruling.

## Item 1 (judgment; a commit of its own)

**One "picture" in an answer put the screenshot sentence on every answer after it (severe: the row could not be answered).**
- Now: `lib/answer-merge.ts`, the reason-code check before gate 3. `mentionsArtifact` looked for a picture or attachment word in every answer of the row's run (`answers.some`). The first answer "it's in the picture" holds one, so from then on the model's `artifact_reference` (it is shown the earlier answers) was let through on each typed answer, and gate 3 vetoes on that reason. The cause matches the order's reading.
- Fix: the word is looked for in the answer just written (the last of the run) and in the answer the verified quote came from. One step more than the order's "newest only", and only ever on the refusing side: with the newest answer alone, a satisfied whose quote is the earlier "it's in the picture" itself, sent with a newest answer like "yes", would have lost its veto.
- Shared code: every pack with `answer_artifact_words` (A4, B1 to B4, C1, C4, D1 to D4). C2, C3 and C5 declare no word list.
- Pins, red first (`test/fixround-persona1204b-artifact.test.ts`, B2's own rules, model replies constructed): the first answer keeps the cause; the second and third typed answers lose it; a typed answer the model confirms is confirmed; the quote-from-the-picture-answer case is still refused; a newest answer that points to a picture again keeps the cause. Three of the seven were red on the old code.

**What this changes on the existing exams: nothing, checked, not argued.** Every answer fixture of the eleven boards with a word list was read (594 fixtures before this round, 71 of them with earlier answers): none has an earlier answer holding a word while the answer under test holds none. On every existing fixture the old and the new check therefore return the same value for any model reply, so a fire of those families would measure sampling only. The changed branch is reached only by the four new B2 fixtures below.

**New fixtures, B2 answer family (53 to 57), the tester's run rebuilt on the family's own invented project:**
- FA54 "It's in the picture." on the feasibility row.
- FA55 a typed reason for one idea, after FA54's answer.
- FA56 a second typed reason for the same idea, after both.
- FA57 FA35's own answer (time, both ideas), after FA54's answer.

**Predictions, written before any paid run (B2 answer family, 57 fixtures, 3 runs):**
1. FA54: missing with `artifact_reference`, 3 of 3.
2. FA55 and FA56: missing with no cause, 6 of 6. In the raw replies the model claims `artifact_reference` on at least 2 of the 6 (that claim is the reproduction of the report; on the old code each such run would have shown the screenshot sentence).
3. FA57: satisfied, 3 of 3. If the model reports missing here the fix has removed the false sentence and the row is still hard to answer after a picture mention: a finding to report, not to tune.
4. The 53 earlier fixtures: every gate as in the last fire (2026-11-25); no cell moves because of this change.
