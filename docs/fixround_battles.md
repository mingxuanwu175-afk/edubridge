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

**Result (fired 2026-09-23 03:24 SGT, after the prediction commit cabe37c) — EVERY GATE GREEN, and every declared set held.**

`claude-sonnet-5`, effort `low`. Scan 557 s, FA 67 s, PX 236 s. Results: `test/results/regression-2026-09-22T19-33-56-063Z.json`, `test/results/fa-battle-2026-09-22T19-33-57-497Z.json`, `test/results/px-A.json`.

Scan 82 / 83 / 83, zero false greens, zero hard-gate failures, zero gate-crossing flips. FA 9/9 × 3.

**PX, all three runs identical on every fixture:**

| # | justification | evidence | what it settles |
|---|---|---|---|
| PX-1 | missing, `restates_cause` ×3 | satisfied | the layer-1 lock is exactly as the investigation found |
| PX-2 | missing, `restates_cause` ×3 | missing | same |
| PX-3 | missing, `restates_cause` ×3 | missing | same — the negative control |
| PX-4 | missing ×3 | missing | a cause-shaped consequence does not pass |
| PX-5 | satisfied | **satisfied** ×3, both halves present | a photo described in words carries evidence |
| PX-6 | satisfied | **uncertain ×3, never satisfied** | the J2 gate holds |
| PX-7 | satisfied | satisfied | all five satisfied ×3 |

**J2 closes as a question about which span gets quoted, not a false green**: with the bare image line and the survey clause gone, evidence came back uncertain in all three runs. Twice it resolved `evidence.reason_codes.unsourced_claim.quantified` — correctly, because the persona line still carries survey percentages — and once it came back with cause `coherence_mismatch`.

**PX-5 is the cell worth watching**: with the photo described in a sentence and the evidence section deleted, evidence is satisfied with both halves present in all three runs. It is inside the declared set, so it is recorded, not a break.

**Disposition**: the baseline is established and the PX table is fixed. §六 may proceed.

## Battle B · the consequence lexicon learns tiredness (fix round §六), on `c05fdde`

One word each in one lexicon — `tired` and `fatigue` in `CONSEQUENCE` — plus
the `content_version` bump the cache key needs. Layer 1 only: the prompt, the
schema and the request body are byte-identical, which the regenerated recording
shows directly (nothing moved in it but the version string, the cache key and
the section hashes).

**What runs**: scan 17 × 3 and the PX family 7 × 3 (`RUN_PX_BATTLE=1`,
`PX_PHASE=B`). **FA does not run**: the answer path never reads a lexicon, and
the recording's answer sections are unchanged byte for byte. `claude-sonnet-5`,
effort `low`, cache cleared per run, clean tree.

**Prediction**

| what | prediction for B | why |
|---|---|---|
| the 17 fixtures | every existing gate holds, each run ≥ 77/85, FP 0, F2/F8 5/5, priority (A) and (B), ★2 determinism | no golden fixture's layer-1 output moved (`test/rules.test.ts` proves it deterministically), so only sampling variance is left |
| PX-1, PX-2 | justification ∈ {satisfied, uncertain}. Hard gates: `neverStatus {justification: [missing]}` and `forbiddenKeysFor [justification]` | the lock is gone, so the model rules. Either reading is honest; the old missing, and the sentence telling a student who named a cost that they named only a cause, are not |
| PX-3 | still the locked missing, hard gate unchanged | it names no consequence. If a word aimed at PX-1 unlocks this too, the word was the wrong instrument |
| PX-4 | justification never satisfied; status and sentence recorded against A | its tiredness is the cause of the problem, not the cost of leaving it unsolved. The lexicon decides jurisdiction, not the verdict — this is where that claim is tested |
| PX-5, PX-6, PX-7 | the phase-A sets verbatim, PX-6's `neverSatisfied [evidence]` included | nothing in this change touches evidence; a move here would mean the lexicon reached further than one checkpoint |

**Decision rules, declared before firing**:
- any hard-gate failure, or any cell outside its declared set, stops the round and is reported — no re-firing, no re-writing the exam or the spec to make it pass;
- sample size is three, fixed in advance;
- PX-1/2 coming back `uncertain` rather than `satisfied` is the repair working, not a partial result: the student is no longer told they named only a cause. The resolved sentence is recorded either way;
- PX-1/2 coming back `missing` means the unlock did not reach production, and the deterministic guards lied — that is an instrument failure, and it stops the round;
- the phase-B table is itself checked before firing (`test/px-gates.test.ts`): phase A is untouched, only PX-1/2 move, and both new gates are shown to convict the exact run phase A recorded three times.

**Result**: _(appended after the battle)_
