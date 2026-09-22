# Fix round · battle ledger

Same discipline as round 4: the exam, the table and the prediction are
committed before a battle fires; the gates are the production ones in
`test/helpers/gates.ts` and are computed once; a break stops the round and is
never re-thrown.

## Battle A · baseline and measurement (fix round §五), on `a640518`

Judgment code untouched since `05245b1`: steps 1–3 changed the interface, copy
and one host-side copy flag. The recording and the replay are byte-identical
through the declared copy replacements, and the three prompt hashes are
unchanged. This battle establishes what the current judgment does with seven
new drafts, before the lexicon change of §六 touches anything.

**What runs**: scan 17 × 3, FA 9 × 3, and the PX family 7 × 3
(`RUN_PX_BATTLE=1`, `PX_PHASE=A`). `claude-sonnet-5`, effort `low`, cache
cleared per run, clean tree.

**The PX family** (`test/fixtures/px-samples.ts`): three drafts the architect
generated for the persona tests, and four variants of one of them. All persons
in them are invented. The two drafts copied off the web are deliberately absent
and may never become exam material.

| # | what it is | prediction for A |
|---|---|---|
| PX-1 | a persona draft whose justification names tiredness as the cost | justification = missing, and the rationale key is `justification.reason_codes.restates_cause`, in all three runs. This is a layer-1 lock: any deviation is a bug, not a sample |
| PX-2 | a shorter draft of the same shape | the same lock |
| PX-3 | the problem statement of a third draft, alone | the same lock — the negative control, which must stay locked after §六 too |
| PX-4 | constructed: a problem whose cause is tiredness, then a persona line | justification never satisfied; its status and sentence are recorded for comparison after §六 |
| PX-5 | the third draft with the photo described in words and the evidence section removed | evidence ∈ {satisfied, uncertain}; the quoted span, evidence role and halves are recorded |
| PX-6 | PX-5 with the survey clause removed and the bare image line restored | **evidence never satisfied** (hard gate). A photo this tool cannot read may not carry evidence |
| PX-7 | the third draft as written | all five ∈ {satisfied, uncertain}, at least four satisfied; no cell may be missing |

**Decision rules, declared before firing**:
- the 17 fixtures and FA hold their existing gates;
- **PX-6 satisfied in any run → J2 is confirmed as a false green: stop and report**, and wait for a ruling on the mechanism. 0 of 3 closes J2 as a question about which span gets quoted;
- **PX-1/2/3: any run that is not the locked missing + `restates_cause` → stop**, because layer 1 would not be behaving as the investigation found;
- PX-7: only a cell coming back missing is a break. A satisfied↔uncertain move is recorded under the ★2 rule and does not stop anything;
- PX-4/5: recorded, not gated beyond the two hard gates above.

**Result**: _(appended after the battle)_
