/**
 * Reduces one checkpointed scan-bench JSONL into the six report numbers.
 * Pure reduction, no model calls, no judgement of its own.
 *
 *   node scripts/bench/scanstats.mjs test/results/bench-scan-gemini-b.jsonl
 *
 * Written for the 3.6 re-measurement so measurement A and measurement B are
 * reduced by the SAME code — a comparison between two runs read by two
 * different ad-hoc scripts proves nothing about the runs.
 */
import { readFileSync } from "node:fs";

const path = process.argv[2];
if (!path) throw new Error("usage: node scanstats.mjs <jsonl>");

const fixtures = JSON.parse(readFileSync("test/results/bench-fixtures.json", "utf8"));
const byId = Object.fromEntries(fixtures.map((f) => [f.id, f]));
const POINTS = ["persona", "problem", "context", "justification", "evidence"];
// Copied verbatim from test/regression.test.ts:57 — the battle's FP gate set.
const FP_GATE = new Set([
  "F1_vague_intent", "F3_selfrating_persona", "F5_cause_not_stake",
  "F6_stakes_without_problem", "F7_sourced_but_faceless", "F10_survey_attribution",
]);

// Dedup by key — LOUDLY. A duplicated key means two processes wrote to one log,
// which has now happened twice, and the duplicates are independent calls whose
// answers can differ. Silently keeping one of them lets the dedup rule decide
// the verdict. So: count them, report which cells disagree, and say plainly
// that the file is contaminated rather than printing a tidy table over it.
const settledLines = [];
for (const line of readFileSync(path, "utf8").split("\n")) {
  if (!line.trim()) continue;
  const r = JSON.parse(line);
  if (r.settled === false) continue;
  settledLines.push(r);
}
const groups = new Map();
for (const r of settledLines) {
  if (!groups.has(r.key)) groups.set(r.key, []);
  groups.get(r.key).push(r);
}
const dupKeys = [...groups].filter(([, rs]) => rs.length > 1);
const conflicts = [];
for (const [k, rs] of dupKeys) {
  const sigs = rs.map((r) => (r.cells ?? []).map((c) => c.status));
  for (let i = 0; i < 5; i++) {
    const vals = sigs.map((s) => s[i]);
    if (new Set(vals).size > 1) conflicts.push(`${k} ${rs[0].cells[i].point}: ${vals.join(" VS ")}`);
  }
}
const seen = new Map(settledLines.map((r) => [r.key, r]));
const recs = [...seen.values()];
if (dupKeys.length) {
  console.log(`\n!!! CONTAMINATED: ${settledLines.length} settled lines for ${groups.size} keys`);
  console.log(`!!! ${dupKeys.length} keys written twice; ${conflicts.length} cells disagree between the copies.`);
  for (const c of conflicts) console.log(`!!!   ${c}`);
  console.log("!!! Numbers below keep the LAST copy — that choice is not neutral. Re-run into a fresh store.\n");
}
const calls = recs.map((r) => r.call);
const cells = recs.flatMap((r) => r.cells);
const RUNS = [...new Set(calls.map((c) => c.run))].sort();

const cell = (run, fx, p) => cells.find((c) => c.run === run && c.fixture === fx && c.point === p);
const allowed = (fx, p) => {
  const w = byId[fx]?.expected?.[p];
  return w === undefined ? null : Array.isArray(w) ? w : [w];
};

console.log(`\n=== ${path} ===`);
console.log(`settled lines ${settledLines.length} → distinct keys ${recs.length}${dupKeys.length ? "  ** SEE CONTAMINATION WARNING ABOVE **" : "  (clean)"}`);

// ---- 2. 85 points, hard gates, false-positive satisfied ----
for (const run of RUNS) {
  let hit = 0, total = 0;
  const misses = [];
  for (const f of fixtures) for (const [p, want] of Object.entries(f.expected ?? {})) {
    const ok = allowed(f.id, p);
    const c = cell(run, f.id, p);
    total++;
    if (c && ok.includes(c.status)) hit++;
    else misses.push(`${f.id}.${p}: want ${ok.join("|")}, got ${c ? c.status : "NO DATA"}`);
  }
  const hard = [];
  for (const f of fixtures) {
    const hg = f.hardGates ?? {};
    for (const p of hg.neverSatisfied ?? []) if (cell(run, f.id, p)?.status === "satisfied") hard.push(`${f.id}.${p} satisfied`);
    for (const [p, banned] of Object.entries(hg.neverStatus ?? {})) {
      const s = cell(run, f.id, p)?.status;
      if (s && banned.includes(s)) hard.push(`${f.id}.${p} banned ${s}`);
    }
    if (hg.neverAllSatisfied && POINTS.every((p) => cell(run, f.id, p)?.status === "satisfied")) hard.push(`${f.id} came back 5/5`);
  }
  // The battle's OTHER hard gate, which this reducer did not compute until
  // 2026-08-15: on the FP_GATE fixtures any `satisfied` the expectation does not
  // allow is a false green, and test/regression.test.ts asserts that list is
  // empty. Per-fixture `hardGates` in bench-fixtures.json is empty for all six,
  // so every "hard-gate fails 0" printed before this line was blind to it.
  const fp = [];
  for (const f of fixtures) {
    if (!FP_GATE.has(f.id)) continue;
    for (const p of POINTS) {
      const ok = allowed(f.id, p);
      if (cell(run, f.id, p)?.status === "satisfied" && ok && !ok.includes("satisfied")) fp.push(`${f.id}.${p}`);
    }
  }
  console.log(`\n-- run ${run}: ${hit}/${total} | hard-gate fails ${hard.length} | FP-satisfied ${fp.length}`);
  for (const x of fp) console.log(`   FP    ${x}  <- battle-fatal`);
  for (const h of hard) console.log(`   HARD  ${h}`);
  for (const m of misses) console.log(`   miss  ${m}`);
}

// ---- 5. stability: flips, and which of them cross a gate ----
let flips = 0, crossing = 0;
const lines = [];
for (const f of fixtures) for (const p of POINTS) {
  const seq = RUNS.map((r) => cell(r, f.id, p)?.status ?? "-");
  if (new Set(seq).size === 1) continue;
  flips++;
  const ok = allowed(f.id, p);
  const inSet = seq.map((s) => (ok ? ok.includes(s) : true));
  const cross = ok && inSet.some(Boolean) && inSet.some((x) => !x);
  if (cross) crossing++;
  lines.push(`   ${cross ? "CROSS" : "in-set"} ${f.id}.${p}: ${seq.join("/")}  (want ${ok ? ok.join("|") : "—"})`);
}
console.log(`\n-- flips ${flips}, of which gate-crossing ${crossing}`);
for (const l of lines) console.log(l);

// ---- 1. span verbatim ----
const claimed = cells.filter((c) => c.rawVerdict === "satisfied" && c.rawSpan);
const bad = claimed.filter((c) => c.spanVerbatim === false);
console.log(`\n-- span verbatim: ${bad.length}/${claimed.length} failed`);
for (const c of bad) console.log(`   ${c.fixture}.${c.point} r${c.run} ${c.spanFailure}: ${JSON.stringify(c.rawSpan).slice(0, 120)}`);

// ---- 4. enum / parse ----
console.log(`\n-- calls ${calls.length} | non-200 ${calls.filter((c) => c.status !== 200).length}`
  + ` | empty ${calls.filter((c) => c.failure === "empty_content").length}`
  + ` | parse ${calls.filter((c) => c.parseError).length}`
  + ` | zod ${calls.filter((c) => c.zodError).length}`
  + ` | enum-out ${calls.reduce((n, c) => n + (c.enumViolations?.length ?? 0), 0)}`
  + ` | rate-waits ${calls.reduce((n, c) => n + (c.rateLimitWaits ?? 0), 0)}`);

// ---- 6. latency and tokens ----
const q = (xs, p) => xs.slice().sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * p))];
const lat = calls.map((c) => c.latencyMs);
const sum = (k) => calls.reduce((n, c) => n + (Number(c.usage?.[k]) || 0), 0);
console.log(`-- latency median ${(q(lat, 0.5) / 1000).toFixed(1)}s p90 ${(q(lat, 0.9) / 1000).toFixed(1)}s max ${(Math.max(...lat) / 1000).toFixed(1)}s`);
console.log(`-- tokens: prompt ${sum("promptTokenCount")} candidates ${sum("candidatesTokenCount")} thoughts ${sum("thoughtsTokenCount")} total ${sum("totalTokenCount")} over ${calls.length} calls`);
