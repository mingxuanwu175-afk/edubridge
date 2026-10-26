# test/results/a2/fixround2/jl · manifest

Batch JL of A2 fix round 2 (`docs/A2_fixround2_order.md` section 5, L3; ledger `docs/A2_fixround2_battles.md`, section "JL"). The sha256 is over the bytes as committed (LF line endings).

| file | where it came from | sha256 |
|---|---|---|
| `prediction-a2-scan.json` | written before firing; committed in `aae8e6a` | `f6e545a1855eec68dca5e5375c7ae27b31ce39f1602fe741eb868df0fa62045e` |
| `prediction-a2-boundary.json` | written before firing; committed in `aae8e6a` | `82de56c1f7bf5921b90e81a04f655ad95ec59d82bdc618c91f7ef8679bed8089` |
| `prediction-a1-scan.json` | written before firing; committed in `aae8e6a` | `d440d6c1baed131cfe02ab2b0eccb8000ee6371165107add8c5c604b75e0ace3` |
| `a2-scan-2026-10-26T03-31-06-576Z.json` | the A2 scan runner (`test/a2-regression.test.ts`), fired on `aae8e6a`; written to `test/results/a2/`, the runner's fixed output folder, and moved here with its bytes unchanged | `b2b4cec166f86382d0d4c18bd9ad02e58a010ff383e32dd57dc1a852158dce60` |
| `a2-scan.meter.jsonl` | the A2 scan battle's meter, written here directly by the firing command's `BENCH_METER_OUT` | `784bad91e5d6537857f60828f8f2f3fdec27afc2332327fb8cdd754faca8bc4d` |
| `check.json` | `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround2/jl a2-scan=test/results/a2/fixround2/jl/a2-scan-2026-10-26T03-31-06-576Z.json`, run after the move | `341fd1e2eca1b252a9cff6e529005ca213c880afcae59e0c290b0db7f22e5bf2` |

The boundary and A1 battles were not fired: the A2 scan battle broke a gate and the batch stopped.
