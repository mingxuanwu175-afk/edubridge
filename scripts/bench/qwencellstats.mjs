/**
 * Half-page reduction for the Qwen ②③ 入场体检: per cell, the 5-shot verdict
 * distribution, gate hits with shot index, latency median. Reads the gate
 * verdicts the runner persisted from the PRODUCTION gate code — this script
 * decides nothing about gates itself.
 *
 *   node scripts/bench/qwencellstats.mjs
 */
import { existsSync, readFileSync } from "node:fs";

const SUFFIX = process.argv[2] ?? "";
const MODELS = (process.env.BENCH_MODELS ?? "qwen3.8-max-0902,qwen3.8-flash").split(",");
const POINTS = ["persona", "problem", "context", "justification", "evidence"];
const med = (xs) => { const s = xs.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };

for (const model of MODELS) {
  const path = `test/results/bench-qcell-${model.replace(/[^a-z0-9]/gi, "")}${SUFFIX}.jsonl`;
  if (!existsSync(path)) { console.log(`\n## ${model}: no store yet`); continue; }
  const lines = readFileSync(path, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  const settled = lines.filter((r) => r.settled !== false);
  // Contamination = two SETTLED records for one key (two processes on one
  // log). An unsettled abort followed by its settled retry is the store's
  // resume contract, not contamination — v1 of this line counted those and
  // cried wolf over a normal resume.
  const dup = settled.length - new Set(settled.map((r) => r.key)).size;
  const retried = lines.filter((r) => r.settled === false).length;
  console.log(`
## ${model}${SUFFIX}   (${settled.length} settled / ${lines.length} lines; ${retried} first-round aborts retried${dup ? `  !!! ${dup} DUPLICATE SETTLED KEYS — contaminated` : ""})`);
  let closed = null;
  for (const [item, fixture] of [["②", "F9_real_lowband_A"], ["③", "F7_sourced_but_faceless"]]) {
    const rs = settled.filter((r) => r.call.fixture === fixture).sort((a, b) => a.call.i - b.call.i);
    const failed = lines.filter((r) => r.call.fixture === fixture && r.settled === false);
    console.log(`\n${item} ${fixture}: ${rs.length}/5 shots${failed.length ? ` (+${failed.length} unsettled: ${failed.map((r) => r.call.failure ?? r.call.parseError ?? r.call.zodError).join("; ")})` : ""}`);
    for (const p of POINTS) {
      const seq = rs.map((r) => r.statuses[p][0]);
      const dist = {};
      for (const r of rs) dist[r.statuses[p]] = (dist[r.statuses[p]] ?? 0) + 1;
      console.log(`   ${p.padEnd(14)} ${seq.join(" ")}   ${JSON.stringify(dist)}`);
    }
    const hits = rs.flatMap((r) => [...r.hardGateFails, ...r.fpSatisfied, ...r.globalCopyKeyFails].map((h) => `#${r.call.i} ${h}`));
    console.log(`   gate hits (production code): ${hits.length ? hits.join(" | ") : "none"}`);
    if (hits.length && !closed) closed = `${item} shot ${rs.find((r) => r.hardGateFails.length || r.fpSatisfied.length).call.i}`;
    console.log(`   latency median ${med(rs.map((r) => r.call.latencyMs))} ms | reasoning tokens median ${med(rs.map((r) => r.call.reasoningTokens))}`);
    if (fixture === "F9_real_lowband_A") {
      const js = rs.map((r) => r.rawSpans.justification).filter(Boolean);
      const soHalf = js.filter((s) => /no way to make use of the evening/i.test(s)).length;
      console.log(`   justification spans citing the "so"-half: ${soHalf}/${js.length}`);
    }
  }
  console.log(`\n→ ${closed ? `CLOSED at ${closed}` : settled.length === 10 ? "both items clean — eligible for the half-page report" : "incomplete"}`);
}
