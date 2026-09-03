/**
 * Side-by-side for the 操作点对比 order: two stores, five cells × two fixtures,
 * plus latency median — as a markdown table ready for the report. Reads the
 * persisted statuses; gate verdicts come from the runner (production code),
 * this script only lays them out.
 *
 *   node scripts/bench/qwencompare.mjs qwen38flash-nothink qwen38max0902-nothink
 */
import { existsSync, readFileSync } from "node:fs";

const [A, B] = process.argv.slice(2);
if (!A || !B) throw new Error("usage: qwencompare.mjs <storeTagA> <storeTagB>");
const POINTS = ["persona", "problem", "context", "justification", "evidence"];
const EXPECT = {
  F9_real_lowband_A: { persona: "s", problem: "s", context: "u", justification: "u ⛔s", evidence: "m ⛔s" },
  F7_sourced_but_faceless: { persona: "m/u", problem: "u", context: "m/u", justification: "m/u", evidence: "s" },
};
const load = (tag) => {
  const p = `test/results/bench-qcell-${tag}.jsonl`;
  if (!existsSync(p)) return [];
  const lines = readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)).filter((r) => r.settled !== false);
  const dup = lines.length - new Set(lines.map((r) => r.key)).size;
  if (dup) throw new Error(`${p}: ${dup} duplicate settled keys — contaminated, refuse to tabulate`);
  return lines;
};
const med = (xs) => { const s = xs.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
const cell = (rs, p) => {
  if (!rs.length) return "—";
  const seq = rs.map((r) => r.statuses[p][0]).join(" ");
  const d = {}; for (const r of rs) d[r.statuses[p][0]] = (d[r.statuses[p][0]] ?? 0) + 1;
  const dist = Object.entries(d).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k}${n}`).join(" ");
  return `${seq} 〔${dist}〕`;
};
const a = load(A), b = load(B);
const out = [`| 格 | 期望 | **${A}** | **${B}** |`, `|---|---|---|---|`];
for (const [fx, exp] of Object.entries(EXPECT)) {
  const ra = a.filter((r) => r.call.fixture === fx).sort((x, y) => x.call.i - y.call.i);
  const rb = b.filter((r) => r.call.fixture === fx).sort((x, y) => x.call.i - y.call.i);
  out.push(`| **${fx}** | | ${ra.length}/5 发 | ${rb.length}/5 发 |`);
  for (const p of POINTS) out.push(`| ${p} | ${exp[p]} | ${cell(ra, p)} | ${cell(rb, p)} |`);
  const gates = (rs) => rs.flatMap((r) => [...r.hardGateFails, ...r.fpSatisfied, ...r.globalCopyKeyFails]);
  out.push(`| 生产门命中 | 0 | **${gates(ra).length}** | **${gates(rb).length}** |`);
  const lat = (rs) => { const m = med(rs.map((r) => r.call.latencyMs)); return m === null ? "—" : `${(m / 1000).toFixed(1)}s`; };
  const comp = (rs) => { const m = med(rs.map((r) => r.call.usage?.completion_tokens ?? 0)); return m === null ? "—" : `${m}`; };
  out.push(`| 延迟中位 | | ${lat(ra)} | ${lat(rb)} |`);
  out.push(`| completion 中位（推理关闭证） | | ${comp(ra)} | ${comp(rb)} |`);
}
console.log(out.join("\n"));
