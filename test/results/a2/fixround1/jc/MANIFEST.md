# test/results/a2/fixround1/jc · manifest

Batch JC of A2 fix round 1 (`docs/A2_fixround1_order.md` section 1 item 4; ledger `docs/A2_fixround1_battles.md`, section "Batch JC"). The sha256 is over the bytes as committed (LF line endings). The two fires that ended as PARTIAL are in `partial-1/` and `partial-2/`, each with its own manifest.

| file | where it came from | sha256 |
|---|---|---|
| `prediction-a2-answer.json` | written before firing; committed in `df54fe4` | `916e5dbf84bf8775ef55ce72a0f66568c49a1ede388846f9b236fd9b5b1aef33` |
| `a2-answer-2026-10-23T06-14-34-953Z.json` | the A2 answer runner (`test/a2-answer-regression.test.ts`), the third fire, on `000f4b5` (product code and prediction those of `df54fe4`); written to `test/results/a2/`, the runner's fixed output folder, and moved here with its bytes unchanged | `8850a4a40ef55cfbb28c4e678976cd1b11b93898d872f71de0a9f150f4ac366c` |
| `a2-answer-2026-10-23T06-14-34-953Z.md` | the same runner's report, written beside the record and moved here with its bytes unchanged | `a4109c76c05a5db0a5e3e5560b005ba3b096b61761e54820e22144d33e25119c` |
| `a2-answer.meter.jsonl` | the third fire's meter, written here directly by the firing command's `BENCH_METER_OUT` | `b22f8ba8e2033cbc689a30b6dd5dc4187627dcd2d6f1e983e3894ba5dc1376cb` |
| `check.json` | `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/jc a2-answer=test/results/a2/fixround1/jc/a2-answer-2026-10-23T06-14-34-953Z.json`, run after the move | `43b266b5f0e03bd849d3d85a8134ae39cb44c20593a7cac282d38a73e538d46c` |
