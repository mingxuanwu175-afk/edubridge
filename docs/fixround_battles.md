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

**Result (fired 2026-09-23 03:48 SGT, after the prediction commit `6368d55`) — THE SCAN BATTLE BROKE. The round stops here.**

`claude-sonnet-5`, effort `low`. Scan 466 s, PX 264 s. Results:
`test/results/regression-2026-09-22T19-56-17-735Z.json`, `test/results/px-B.json`.
Every number below is transcribed from those files, not recomputed.

**The break**, run 2 of 3, one cell:

> `F13_three_topic_platter.context cause must be one of coherence_mismatch|duplicate_span|model_uncertain, got elements_unlinked`

Everything else in the scan battle held: 83 / 83 / 82 (gate ≥ 77), zero false
greens, F2 and F8 exact 5/5 in all three runs, priority (A) clean 17/17 and (B)
8/8 in scope in all three runs, zero gate-crossing flips.

**The PX family passed in full — zero failures, zero cells outside a declared
set, and the two predicted cells moved exactly as predicted:**

| # | phase A | phase B | |
|---|---|---|---|
| PX-1 | justification missing + `restates_cause` ×3 | **satisfied ×3** | the lock is gone |
| PX-2 | justification missing + `restates_cause` ×3 | **satisfied ×3** | the lock is gone |
| PX-3 | missing + `restates_cause` ×3 | missing + `restates_cause` ×3 | the negative control held |
| PX-4 | justification missing ×3 | uncertain ×3, `by_cause.justification.model_uncertain` | jurisdiction moved, the verdict did not: a cause-shaped tiredness still does not pass |
| PX-5 | evidence satisfied ×3 | evidence satisfied ×3 | unchanged |
| PX-6 | evidence uncertain ×3 | evidence uncertain ×3 | the J2 gate held |
| PX-7 | five satisfied ×3 | five satisfied ×3 | unchanged |

**What the break is and is not.** Three facts, each measured rather than argued:

1. Layer 1 does not move on any of the 17. Running `runRules` over all 17
   fixture texts with the pre-change criterion JSON (`cabe37c`) and the
   post-change one gives byte-identical reports — the lexicon reaches F13 not
   at all. The recording says the same thing for the request side: no prompt
   byte changed.
2. `elements_unlinked` is set in exactly one place (`lib/merge.ts:251`) and its
   trigger is the model's own sub-element report: uncertain, no cause, no reason
   code, every sub-element returned present. Layer 1 is not an input to it.
3. F13's context cause was already unstable before this change. Battle A:
   `model_uncertain / model_uncertain / duplicate_span`. Battle B:
   `duplicate_span / elements_unlinked / model_uncertain`. Two of B's three
   values are the ones A produced; the third is new.

So the evidence points at sampling variance on a cell that was already varying,
not at the lexicon. **That is an attribution, not a verdict, and it is not mine
to rule.** The declared rule was "any hard-gate failure stops the round and is
reported — no re-firing, no re-writing the exam or the spec to make it pass",
and re-firing is precisely what a variance hypothesis would tempt one into. The
run stands as it is.

For the ruling, what run 2 would have told the student: *"A place and an
occasion were each detected, but this scan could not confirm they describe the
same moment of use."* That sentence asserts only what its trigger guarantees,
so it is not a false explanation under invariant 8 — but it does not name what
is actually wrong with F13, which is that its context belongs to a different
project than its problem. The three causes the gate admits all do name it, or
claim nothing specific.

**Disposition**: stopped, pending the product owner's ruling. Not pushed, not
deployed.

**Ruling (architect, 2026-09-24): broken — the root cause is a merge-layer
defect, not sampling variance; step 5 is excluded because the model's inputs
are byte-identical.** F13's gate is not changed: this time it caught a real bug.

The attribution above was wrong, and how it went wrong is worth keeping. The
three facts were true. The inference was not: fact 2 traced `elements_unlinked`
to the line that assigns it and stopped there, without asking whether anything
later was supposed to replace it. The coherence section was, and could not: its
overwrite list was hand-written (null / `benefit_source_only` /
`model_uncertain`) and never gained `elements_unlinked` when that cause joined
`DOWNGRADE_CAUSE_PRIORITY` on 2026-08-08. Run 2's raw verdict says
`frame_link: "different"` on context, both halves present — the model saw the
very thing F13 exists to catch, and merge dropped it. Calling the outcome
"variance" was reading the cell's instability as the explanation, when the
instability was the symptom.

## Step 6 · the coherence overwrite set is derived from the priority table, on `83543d9`

The section now overwrites null and every cause the table ranks below
`coherence_mismatch`; the hand-written list is gone. The only member this adds
is `elements_unlinked`. Reproduced first with the real code (battle B run 2's
recorded F13 verdict through `mergeVerdicts` and through `runQuickScan` from the
verdict cache — statuses, causes and copy keys identical to the record); pins
in `test/coherence-priority.test.ts`, each shown failing against the old code
first.

**Prediction for the recording and the replay: no cell changes, so both
regenerate byte-identical to `c05fdde`.**

How it was computed, in memory, before either file was regenerated for this
commit: `mergeVerdicts` was wrapped so that every call the two instruments make
ran through both the pre-fix merge (a verbatim copy of `lib/merge.ts` at
`692da06`) and the fixed one, on the identical input.

- 140 calls — 96 from the replay, 44 from the recording; no difference in any
  cell and none outside the assessments.
- Twelve cells carried `elements_unlinked` under the old merge: recording F7
  problem and F8 context, replay runs 2 and 3 F3 problem and F8 evidence, each
  in en and zh. Their `frame_link`s are `unclear` or `same` — none `different`,
  so none meets the defect's condition.
- The harness was shown to bite before its silence was believed: given battle
  B run 2's F13 verdict, it reports exactly one changed cell — context,
  `elements_unlinked` → `coherence_mismatch`, status unchanged, and only
  `cause`, `rationaleKey` and `rationale` differ.

So neither instrument contains the defect's cell. The recording's coverage
claim — every merge rule fires at least once — held rule by rule; what it never
contained was this interaction between two rules. That is recorded as a
finding, not repaired here.

Disclosure: both instruments regenerate their files whenever they run. They ran
twice between the fix and this commit — once inside the full suite, once inside
the harness — and both times the files were restored with `git checkout`
without being read.

**What the fix would have done to every archived battle.** All six battles that
kept their raw verdicts (18 runs, 288 fixture-runs with a model verdict) were
put through the old and the fixed merge and scored with the production gates
(`toRun`, `hardGateFailures`, `globalCopyKeyFailures`, `fpSatisfiedFailures`):

- cells changed: **1** — battle B run 2, F13 context, `elements_unlinked` →
  `coherence_mismatch` (`frame_link` different);
- statuses changed: **0**;
- gate outcomes changed: **1** — the same fixture-run, from the recorded
  failure to none. The old side reproduces battle B's recorded failure message
  word for word.

The risk worth naming: the fix removes a mask. F14 and F15 carry zero-coherence
gates, so a cell where `elements_unlinked` had been hiding a model
`frame_link: different` would now show `coherence_mismatch` and break them. In
288 archived fixture-runs that never happened.

## Battle C · after the coherence fix, on `83543d9`

**What runs**: scan 17 × 3 with every standard gate, F13's unchanged; the PX
family 7 × 3 on the phase-B table (`PX_PHASE=B`). `claude-sonnet-5`, effort
`low`, cache cleared per run, clean tree.

**FA does not run.** The answer path never reaches `lib/merge.ts`: only
`lib/pipeline.ts` imports it, and only `/api/analyze` imports the pipeline.
`/api/answer` goes through `applyAnswerGates` in `lib/answer-merge.ts`, which
collects every applicable cause and picks one with its own table
(`ANSWER_CAUSE_PRIORITY.find`) — no overwrite guard for a list to be
missing from — and no answer gate produces `elements_unlinked`. The measured
backing is the prediction above: the recording's and the replay's answer
sections regenerate byte-identical.

**Prediction**

| what | prediction for C | why |
|---|---|---|
| the 17 fixtures | every standard gate holds in all three runs: ≥ 77/85, FP 0, F2/F8 5/5, priority (A) and (B), ★2 determinism, every per-fixture hard gate | the fix cannot move a status; it changes a cause only where the model returns uncertain, both halves present, no reason code and `frame_link: different` on context, evidence or justification |
| F13 context | the cause is in its unchanged set in every run; when the model reports `frame_link: different` with both halves present, it reads `coherence_mismatch` | what battle B run 2 should have shown |
| F14, F15 | zero coherence, as always | the mask risk above; 0 of 288 archived fixture-runs |
| PX family | the phase-B sets, verbatim | nothing about the PX cells depends on this interaction |

**Decision rules, declared before firing**:
- any hard-gate failure, or any cell outside its declared set, stops the round
  and is reported — no re-firing, no editing the exam, the spec or a gate;
- sample size three, fixed in advance;
- the recording and the replay are regenerated after this commit and compared
  with `scripts/recording-compare.mjs c05fdde`; anything but IDENTICAL for both
  stops the round, because the prediction said no cell moves.

**Result (fired 2026-09-24 08:42 SGT, after the prediction commit `bfd115a`) — EVERY GATE GREEN, every declared set held, and the recording prediction held.**

**The recording and the replay**, regenerated after the prediction commit:
`recording-compare.mjs c05fdde` reports **IDENTICAL** (`Buffer.compare = 0`)
for both — 1 123 524 and 1 433 847 bytes. No cell moved, as predicted, and the
answer sections with them. (Git then listed both files as modified with no
content difference — `git diff --quiet` passes; it is the autocrlf blind spot
the compare script exists to get around. Nothing was added; the checkout form
was restored.)

`claude-sonnet-5`, effort `low`. Scan 383 s, PX 184 s. Results:
`test/results/regression-2026-09-24T00-49-13-864Z.json`, `test/results/px-C.json`.
Transcribed, not recomputed.

**Scan**: 82 / 83 / 83 (gate ≥ 77), zero false greens, F2 and F8 exact 5/5 in all
three runs, priority (A) clean 17/17 and (B) 8/8 in scope in all three, **zero
hard-gate failures**, zero gate-crossing flips. F14 and F15: zero coherence
cells in every run.

**F13 context**: `duplicate_span / duplicate_span / model_uncertain` — all in its
unchanged set. **What this battle does not show**: in all three runs the model
reported F13's context with `frame_link: "same"`, so the repaired path never
fired live here. The evidence that the repair works is pin (a), which runs
battle B's actual verdict through the real merge and the real scan; what
battle C shows is that the repair broke nothing.

**PX, zero failures, zero cells outside a declared set:**

| # | battle C | against battle B |
|---|---|---|
| PX-1 | justification satisfied ×3 | same |
| PX-2 | justification satisfied ×3 | same |
| PX-3 | missing + `restates_cause` ×3 | same — the negative control holds |
| PX-4 | justification uncertain ×3, `by_cause.justification.model_uncertain` | same |
| PX-5 | evidence **uncertain ×3**, `unsourced_claim.quantified`; justification uncertain in run 3 (`model_uncertain`) | B had evidence satisfied ×3 |
| PX-6 | evidence uncertain ×3 (never satisfied — the J2 gate holds); run 3 also context `duplicate_span`, justification `model_uncertain`, evidence `benefit_source_only` | B had context and justification satisfied ×3 |
| PX-7 | all five satisfied ×3 | same |

PX-5 and PX-6 moved inside their declared sets, and not by the repair: none of
the moved cells carries `coherence_mismatch`, so the coherence section did not
act on any of them. Their causes are the model's own reason codes and the other
gates. PX-5 is the cell the phase-A entry called worth watching: with the photo
described in words and the evidence section gone, three runs of A and three of
B read it as evidence, three runs of C read its percentages as an unsourced
statistic. Both readings are inside the set declared before battle A.

**An instrument defect found on the way**: the PX runner names its output by
table phase, so battle C — fired on the phase-B table — wrote over battle B's
committed `px-B.json`. Its output was moved to `px-C.json` and battle B's file
restored from git before anything was read or committed; `px-B.json` is
byte-for-byte battle B's record. Registered, not repaired mid-round.

**Disposition**: battle C accepted. Step 6 closes. The re-baseline follows as its
own commit.

## Correction · what step 6 changes on screen (found by the closing-report fact-check, 2026-09-24)

Step 6's commit message, and the comments that went with it, said a context the
model placed in a different project "kept 'a place and an occasion were each
detected'" — implying the repair changes that sentence. It does not. Measured
by running battle B run 2's F13 verdict through the old and the fixed merge,
the real `buildScanViewModel`, and the real `ChecklistRow` rendered to markup:

| F13 context | old merge | fixed merge |
|---|---|---|
| recorded cause | `elements_unlinked` | `coherence_mismatch` |
| guiding question | `A1.context.q01` | `A1.context.q02` — the question that targets `coherence_mismatch` |
| the row's sentence | "A place and an occasion were each detected, but this scan could not confirm they describe the same moment of use." | **the same sentence** |

The row holds both strings: `rationale` (now the coherence sentence) and
`rationaleAllLit`. `ChecklistRow` shows the second whenever the row is not
satisfied and every half is lit — whatever the cause — and `elements_unlinked`
can only ever arise with every half lit. So on the scan board, every cell this
repair touches renders exactly what it rendered before. The repair reaches the
student through the question, not the sentence. The answer path has the same
order (`selectAnswerRevise`: all halves lit on the board comes before the
cause's own sentence), so an off-frame answer with every half lit is told
"each part was found" rather than that it belongs to a different matter.

This is the defect CLAUDE.md names in its instrument rules — a report built on
the recorded key while the screen renders another sentence first — and pin (a)
fell into it: it checks `rationaleKey`, not what renders. Both display orders
are product decisions (the all-lit sentence was introduced on purpose,
`5711f83`), so they are reported for a ruling and not changed. The comments were
corrected in `5bad7bf`.

**A correction to the ruling's fact 3, too.** "The other eleven both-present
runs were caught first by `duplicate_span`" describes a race that cannot
happen: `elements_unlinked` fires only when the model itself returns uncertain;
`duplicate_span` fires only on a row still satisfied. Six of the eleven kept
their raw verdicts, and in all six — and in battle C's two more — the model had
returned context satisfied with `frame_link: "same"`; for the five without raw
verdicts, a `duplicate_span` cause is itself proof the model said satisfied.
Battle B run 2 was the
first run in which the model returned that context uncertain with both halves
present — the first run that could show the defect at all. The conclusion of
the ruling is untouched.
