/**
 * Seventh-column gate numbers, read from the PERSISTED production-gate verdicts
 * (test/helpers/gates.ts, called by the runner on each fixture-run). This
 * script only counts; it never decides a gate.
 *
 *   node scripts/bench/qwenfullgates.mjs
 */
import { readFileSync } from "node:fs";

const p = "test/results/bench-scan-qwen38max0902-nothink.jsonl";
const lines = readFileSync(p, "utf8")
  .split("\n")
  .filter((l) => l.trim())
  .map((l) => JSON.parse(l))
  .filter((r) => r.settled !== false);
const distinct = new Set(lines.map((r) => r.key)).size;
if (lines.length !== distinct) throw new Error(`${lines.length - distinct} duplicate settled keys — contaminated`);
console.log(`settled ${lines.length}/51, distinct keys ${distinct}`);

for (const run of [1, 2, 3]) {
  const rs = lines.filter((r) => r.call.run === run);
  const hard = rs.flatMap((r) => r.gates.hardGateFails);
  const fp = rs.flatMap((r) => r.gates.fpSatisfied);
  const ck = rs.flatMap((r) => r.gates.globalCopyKeyFails);
  const f9 = rs.find((r) => r.call.fixture === "F9_real_lowband_A");
  const cellOf = (rec, point) => (rec ? rec.cells.find((c) => c.point === point).status : "—");
  console.log(
    `run ${run}: ${rs.length}/17 fixtures | hard-gate ${hard.length} | FP ${fp.length} | copy-key ${ck.length}` +
      ` | F9 J=${cellOf(f9, "justification")} E=${cellOf(f9, "evidence")}`
  );
  for (const h of [...hard, ...fp, ...ck]) console.log(`   !! ${h}`);
}
