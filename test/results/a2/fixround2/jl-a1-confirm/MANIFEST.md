# test/results/a2/fixround2/jl-a1-confirm · manifest

The A1 scan family's confirmation battle of A2 fix round 2, batch JL, declared in advance on the architect's ruling after the A1 break (ledger `docs/A2_fixround2_battles.md`, section "The architect's ruling after the A1 break"). The sha256 is over the bytes as committed (LF line endings).

| file | where it came from | sha256 |
|---|---|---|
| `prediction-a1-scan.json` | the declaration, written before firing; committed in `88eb997` | `bab3a8dc4a5c4d0c865438b883dcca7e15fd225a37f230f0ca24cd1417e6fcb1` |
| `regression-2026-10-26T04-21-22-390Z.json` | the A1 scan runner (`test/regression.test.ts`), fired on `88eb997` (product code that of `767c9df` and `f2c8c88`); written to `test/results/`, the runner's fixed output folder, and moved here with its bytes unchanged | `704851e636c90739443beebbbf964d639fca1ee204c84f97694ebfd55a6b6c3d` |
| `a1-scan.meter.jsonl` | the battle's meter, written here directly by the firing command's `BENCH_METER_OUT` | `67ae8b426f9e03e29fbf2ec1e56f57ec0c689ccc82eeb64484ded4d556ee16ab` |
| `check.json` | `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround2/jl-a1-confirm a1-scan=test/results/a2/fixround2/jl-a1-confirm/regression-2026-10-26T04-21-22-390Z.json`, run after the move | `d1539d8d78a105f0ee7d7adbec06cc4df4bf4b2120ac8ac60832dc9945e3fbe3` |
