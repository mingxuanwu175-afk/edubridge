# test/results/a2/fixround1/ja · manifest

Batch JA of A2 fix round 1 (`docs/A2_fixround1_order.md` section 1 item 4; ledger `docs/A2_fixround1_battles.md`, section "Batch JA"). The sha256 is over the bytes as committed (LF line endings).

| file | where it came from | sha256 |
|---|---|---|
| `prediction-a2-scan.json` | written before firing; committed in `ee259a6` | `341b174187d31146ffc01c7f73e661ab5e07c3bd69362e628e7d3b5b95cf78a3` |
| `prediction-a1-scan.json` | written before firing; committed in `ee259a6` | `ad01d02d4a19a5e4cafb6146b89af1bf1117edae5f0193171287c8d9992eeb49` |
| `a2-scan-2026-10-23T04-04-37-752Z.json` | the A2 scan runner (`test/a2-regression.test.ts`), fired on `ee259a6`; written to `test/results/a2/`, the runner's fixed output folder, and moved here with its bytes unchanged | `c1cf949be27e3c57cb7b27ab7ccac904b478cc99d2cd0bafde92f6cd4b2c470d` |
| `a2-scan.meter.jsonl` | the A2 scan battle's meter, written here directly by the firing command's `BENCH_METER_OUT` | `bb2afdcdc6b071edcc8f25248bcd70ac6dc115c941a66c3e766a066dece003ff` |
| `regression-2026-10-23T05-43-11-967Z.json` | the A1 scan runner (`test/regression.test.ts`), fired on `927a846` (product code and prediction those of `ee259a6`), after the product owner's ruling on the A2 scan battle; written to `test/results/`, the runner's fixed output folder, and moved here with its bytes unchanged | `91b98006574cb9cc53df6139363d622eb6c922b750874f03550468b4f697c139` |
| `a1-scan.meter.jsonl` | the A1 scan battle's meter, written here directly by the firing command's `BENCH_METER_OUT` | `2e97403545452980af4eea3ed562bace614afdd587dc437cd42d9c02ab50d61b` |
| `check.json` | `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/ja a1-scan=test/results/a2/fixround1/ja/regression-2026-10-23T05-43-11-967Z.json a2-scan=test/results/a2/fixround1/ja/a2-scan-2026-10-23T04-04-37-752Z.json`, run after both moves | `0930caa9179f8b803433469aa421a260c83b5393fa1ffb7cdca9c6ab52bb40c9` |
