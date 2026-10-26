# test/results/a2/fixround2/jl · manifest

Batch JL of A2 fix round 2 (`docs/A2_fixround2_order.md` section 5, L3; ledger `docs/A2_fixround2_battles.md`, section "JL"). The sha256 is over the bytes as committed (LF line endings).

| file | where it came from | sha256 |
|---|---|---|
| `prediction-a2-scan.json` | written before firing; committed in `aae8e6a` | `f6e545a1855eec68dca5e5375c7ae27b31ce39f1602fe741eb868df0fa62045e` |
| `prediction-a2-boundary.json` | written before firing; committed in `aae8e6a` | `82de56c1f7bf5921b90e81a04f655ad95ec59d82bdc618c91f7ef8679bed8089` |
| `prediction-a1-scan.json` | written before firing; committed in `aae8e6a` | `d440d6c1baed131cfe02ab2b0eccb8000ee6371165107add8c5c604b75e0ace3` |
| `a2-scan-2026-10-26T03-31-06-576Z.json` | the A2 scan runner (`test/a2-regression.test.ts`), fired on `aae8e6a`; written to `test/results/a2/`, the runner's fixed output folder, and moved here with its bytes unchanged | `b2b4cec166f86382d0d4c18bd9ad02e58a010ff383e32dd57dc1a852158dce60` |
| `a2-scan.meter.jsonl` | the A2 scan battle's meter, written here directly by the firing command's `BENCH_METER_OUT` | `784bad91e5d6537857f60828f8f2f3fdec27afc2332327fb8cdd754faca8bc4d` |
| `a2-boundary-2026-10-26T04-00-59-796Z.json` | the A2 boundary runner (`test/a2-boundary-regression.test.ts`), fired on `13b31a3` (product code that of `f2c8c88`), on the architect's instruction after the A2 scan battle broke; written to `test/results/a2/` and moved here with its bytes unchanged | `978db7e54cb8056fc1abfb304f5ab65434c9ab06280953c7e82e37b314b2aaee` |
| `a2-boundary.meter.jsonl` | the A2 boundary battle's meter, written here directly by the firing command's `BENCH_METER_OUT` | `f81d3619b8c77d96500a756b5f9b8659a944579040a20563818e691c9700b37c` |
| `regression-2026-10-26T04-10-12-924Z.json` | the A1 scan runner (`test/regression.test.ts`), fired on `13b31a3` after the boundary battle held; written to `test/results/`, the runner's fixed output folder, and moved here with its bytes unchanged | `89b76a2566bc0a010f6da88c4da252119ac83d60ccb96a6b6e5029f079f225e8` |
| `a1-scan.meter.jsonl` | the A1 scan battle's meter, written here directly by the firing command's `BENCH_METER_OUT` | `5a39bb1376138b4d5979e4f3a2b32639cea4ee32c7d49b8da02e027fa3f98ab1` |
| `check.json` | `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround2/jl a2-scan=… a2-boundary=… a1-scan=…` over the three records above, run after the moves; it rewrote the earlier `check.json` (sha256 `341fd1e2…`, committed in `e81f8d1`) whole, with the A2 scan battle's transcription unchanged | `0cc0e22edd036a436ceb286ecb8f3186ed951a9fd9fbf7503f18c0d7101b54af` |

The A2 scan battle broke a gate and the batch stopped. On the architect's instruction, the boundary and A1 battles then fired, their results recorded on their own. The A1 battle broke a hard gate.
