# test/results/a2/fixround2/jm · manifest

Batch JM of A2 fix round 2: the section gate (ledger `docs/A2_fixround2_battles.md`, section "JM"). The sha256 is over the bytes as committed (LF line endings).

| file | where it came from | sha256 |
|---|---|---|
| `prediction-a2-scan.json` | written before firing; committed in `f008d83` | `f91e1dad9f850957376e039ecee0f8a7a4a487dc8c7e2622e6281a0a1d3757d0` |
| `prediction-a2-boundary.json` | written before firing; committed in `f008d83` | `e25ad95346c9ea23ea090a444cfa56c944de9681a0cfa7f41129f9517246a75f` |
| `prediction-a1-scan.json` | written before firing; committed in `f008d83` | `5d03bd679e70717e3d506142b5c64e2976b28078870d1a1407e9c5493b1f43b1` |
| `a2-scan-2026-11-05T12-05-37-714Z.json` | the A2 scan runner, fired on `f008d83`; moved here with its bytes unchanged | `914744c84cbb4d34b9820d55585a1f946930bd123a483941ef4313064e1672bf` |
| `a2-scan.meter.jsonl` | its meter, written here by `BENCH_METER_OUT` | `65ae4d014b40a0ab534360dcd5a975d817b433067b0a941d96ed484e4a7d740c` |
| `a2-boundary-2026-11-05T12-34-41-988Z.json` | the A2 boundary runner, fired on `f008d83`; moved here with its bytes unchanged | `b30bbd6088beda9bf40c3d91f5fad4c2ca7c94242d1732e0a72146829bb46b1c` |
| `a2-boundary.meter.jsonl` | its meter | `fb7b3cedc973856a522a0a43e4835896097371dbce7cb111db3fe6e18babe657` |
| `regression-2026-11-05T12-43-56-387Z.json` | the A1 scan runner, fired on `f008d83`; moved here with its bytes unchanged | `909377c82d71d8a04164859797e56d5dd4ac210d664e1fcb3fe38a4f1e7cf173` |
| `a1-scan.meter.jsonl` | its meter | `878a95c587b9847b9b4ca6ddc28debb31a917bebac21c9da6fed82c1c33b83c7` |
| `check.json` | `node scripts/bench/a2-check.mjs dir=test/results/a2/fixround2/jm a2-scan=… a2-boundary=… a1-scan=…`, run after the moves | `9f5f78e562a2736d1912f9c02bf0e92c6b9695bf87cd4b7a8445be65e6937cd7` |
