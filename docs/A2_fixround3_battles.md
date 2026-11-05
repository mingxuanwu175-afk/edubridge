# A2 fix round 3 · ledger

The architect's instruction of 2026-11-05: three items, no long order. Items R49, R51 and R52 were registered by A2 fix round 2 (`docs/A2_fixround2_battles.md`).

## Release (the product owner, in the builder's chat, 2026-11-05)

Asked, with the three items set out and the battles named, he chose 「开始」. That covers R49's judgment change and R51's and R52's change to A1's behaviour. On the new line he chose the first version, in both languages. On go-live, the option he chose says: when the three items are fixed and both battles hold every gate, ask him once.

## The three items

**R49: a purpose quote that is only a question doesn't complete the row.**
- **The defect, reproduced.** JL's run 1 raw reply for `A2-F29m`, through the merge, gave satisfied, quoting "How heavy does the base need to be so the lamp does not tip over?".
- **The rule** (`lib/question-span.ts`, `lib/merge.ts`, declared in `judgment_rules.question_span_gate`). On the checkpoints the pack names (A2: purpose only), a satisfied quote that ends in a question mark and holds none of the pack's use phrases ("so I can", "to decide", "以便"…) is lowered to uncertain, with the new cause `question_without_use`. Its lit dot becomes unclear. The host only ever lowers.
- **Offline replay.** Across all 9 complete A2 scan records, 816 satisfied purpose verdicts: it lowers 2 (`A2-F29m` once, `A2-F41` once, both expected missing). **False lowers: 0.** No other satisfied purpose quote on record is a question.
- **Copy.** Batch 14, `by_cause.purpose.question_without_use`, the line he chose.
- **What it can't see.** "Which bulb colour should I choose?" is lowered and "…so I can choose the LED?" isn't, by phrase. A use written in words outside the list costs a student one more question, never a false Complete.

**R51: a degraded scan is never stored in the client's cache** (`lib/scan-cache.ts` `mayCacheScan`). Shared with A1. Before, A2's banner told the student to scan again, and an unchanged draft replayed the failure.

**R52: a skipped row reaches the next scan** (`knownStatusesOf`, from the statuses, which is where the skip is written). Shared with A1. The field it used to read had no writer, and is removed. The server already kept a row it was told was skipped, unless the draft now completes it, as the skip dialog says.

## The real path, once, for R51 and R52

Local production build, English, A2-F45, the same tab throughout; the real model; nothing rewritten.
1. **Server with an invalid key:** the scan degraded, the banner showed, and the client's cache held 0 entries.
2. **Server restored, draft unchanged, scan again:** the banner was gone and all five rows were judged, Research Questions complete; the cache held 1 entry.
3. **Secondary Research skipped:** the row reads "Skipped".
4. **Scan again:** the row still reads "Skipped". Before this fix it came back unfinished.

**Tests.** `test/fixround3.test.ts` pins all three, R49 on the model's real reply from the record. Recordings and replays do not change.

## JN · predictions (written before firing; also `test/results/a2/fixround3/prediction-*.json`)

R49 is a merge change, so the battles run on the unchanged exams: A2 scan ×3 and A1 scan ×3 (the merge is shared; an inertness argument does not exempt A1). The boundary family doesn't fire: the change has nothing to do with length. R51 and R52 don't touch the judgment.

- **A2 scan ×3** (75 exams): zero degraded; 219 scan calls; every gate on every run, the line 320 of 355; score 343–351 a run (JM 348, 349, 347).
- **A1 scan ×3:** zero degraded; 48 scan calls; every gate; mean about 82–84, transcribed only; 0–3 of 255 cell-runs outside the control column.
- **The gate is rare by design.** It would fire on 2 of 816 recorded verdicts, so most likely it doesn't fire in these runs, and the battle then says nothing about it. What the battle checks is that nothing else moved. The pin is what proves the gate works.
- **Named risks, none from this fix:** `A2-F27.purpose` (1 of 27 runs); `F10.evidence` on A1 (2 of 48 runs, about one in eight over three runs); a call past 25 s (JM's slowest was 24.2 s; R48). Any of them stops the batch and goes to the product owner, with no re-fire of my own.
- **Attribution.** The prompt, the schema sent to the model, the model and the exams are JM's, so a difference from JM is the model's sampling.

**Commands.** A2 first, then A1 only if it held. Records and meters go to `test/results/a2/fixround3/`.
- `BENCH_COLUMN=fr3-a2-scan BENCH_METER_OUT=test/results/a2/fixround3/a2-scan.meter.jsonl RUN_A2_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/a2-regression.test.ts`
- `BENCH_COLUMN=fr3-a1-scan BENCH_METER_OUT=test/results/a2/fixround3/a1-scan.meter.jsonl RUN_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/regression.test.ts`
