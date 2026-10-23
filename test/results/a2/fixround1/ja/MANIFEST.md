# test/results/a2/fixround1/ja · manifest

Batch JA of A2 fix round 1 (`docs/A2_fixround1_order.md` section 1 item 4; ledger `docs/A2_fixround1_battles.md`, section "Batch JA"). The sha256 is over the bytes as committed (LF line endings).

| file | where it came from | sha256 |
|---|---|---|
| `prediction-a2-scan.json` | written before firing; committed in `ee259a6` | `341b174187d31146ffc01c7f73e661ab5e07c3bd69362e628e7d3b5b95cf78a3` |
| `prediction-a1-scan.json` | written before firing; committed in `ee259a6` | `ad01d02d4a19a5e4cafb6146b89af1bf1117edae5f0193171287c8d9992eeb49` |
| `a2-scan-2026-10-23T04-04-37-752Z.json` | the A2 scan runner (`test/a2-regression.test.ts`), fired on `ee259a6`; written to `test/results/a2/`, the runner's fixed output folder, and moved here with its bytes unchanged | `c1cf949be27e3c57cb7b27ab7ccac904b478cc99d2cd0bafde92f6cd4b2c470d` |
| `a2-scan.meter.jsonl` | the meter, written here directly by the firing command's `BENCH_METER_OUT` | `bb2afdcdc6b071edcc8f25248bcd70ac6dc115c941a66c3e766a066dece003ff` |
| `check.json` | `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/ja a2-scan=test/results/a2/fixround1/ja/a2-scan-2026-10-23T04-04-37-752Z.json`, run after the move | `9e4bbe58bb771b0b65f4168a47b2e2a57316ecaee9ae69a6bc06b8e56b5954fa` |

Not fired: the A1 scan battle. The A2 scan battle broke a gate and the batch stopped there (the order's section 9 item 1).
