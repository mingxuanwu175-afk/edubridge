/**
 * Fix round 4, item 6: the acceptance battle read against its prediction
 * (docs/fixround4_battles.md, committed before firing). Computed once, here,
 * and written to test/results/fixround4/check.json; the ledger transcribes it.
 *
 *   node scripts/bench/fixround4-check.mjs <regression-….json> <fa-battle-….json>
 *
 * The control column is the union of the two 2026-09-29 Sonnet 5 battles on
 * the unchanged judgment code (test/results/fixround4/prediction-sets.json).
 * Attribution rule, as declared: item 6 changes only layer-1 reason codes, and
 * layer 1's output on every fixture text is pinned identical before and after
 * (test/rules-narrowing.test.ts); the request the model receives is byte-for-
 * byte what it was (test/recording: only the content-version stamp and the
 * cache key move). An out-of-set cell is therefore sampling variance unless a
 * fixture's recorded layer-1-derived reason code departs from the pinned table
 * — which this script checks, cell by cell, from the battle's own record.
 */
import fs from "node:fs";

const [scanFile, faFile] = process.argv.slice(2);
if (!scanFile || !faFile) {
  console.error("usage: node scripts/bench/fixround4-check.mjs <regression-….json> <fa-battle-….json>");
  process.exit(2);
}
const D = "test/results/fixround4";
const sets = JSON.parse(fs.readFileSync(`${D}/prediction-sets.json`, "utf8"));
const scan = JSON.parse(fs.readFileSync(`test/results/${scanFile}`, "utf8"));
const fa = JSON.parse(fs.readFileSync(`test/results/${faFile}`, "utf8"));
const meter = (f) => fs.readFileSync(`${D}/${f}`, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
const scanCalls = meter("scan.meter.jsonl").filter((l) => !l.meta);
const faCalls = meter("fa.meter.jsonl").filter((l) => !l.meta);
const metaOf = (f) => meter(f).filter((l) => l.meta).map((m) => ({ head: m.head, judgmentTreeClean: m.judgmentTreeClean, analysisModel: m.analysisModel, baseHost: m.baseHost, keySource: m.keySource }));

function callFacts(calls) {
  const ms = calls.map((c) => c.ms);
  return {
    calls: calls.length,
    failed: calls.filter((c) => !c.ok).length,
    multiAttempt: calls.filter((c) => (c.attempts ?? []).length !== 1).length,
    answeredByOther: calls.filter((c) => c.ok && c.responseModel !== c.requestedModel).length,
    msMax: Math.max(...ms),
    msMedian: [...ms].sort((a, b) => a - b)[Math.floor(ms.length / 2)],
  };
}

// ── scan ──
// The pinned layer-1 codes (test/rules-narrowing.test.ts). A layer-1 code, when
// it fires, is the cell's reason code on any non-satisfied cell (merge.ts), so
// a recorded code on such a cell that differs from the pin would mean layer 1
// behaved differently in the battle than the pin says.
const L1 = sets.layer1Pinned;
const outside = [];
const l1Departures = [];
scan.runs.forEach((run, i) => {
  for (const r of run) {
    for (const [p, s] of Object.entries(r.statuses)) {
      const allowed = sets.scan[`${r.fixtureId}.${p}`];
      if (!allowed.includes(s)) outside.push({ run: i + 1, cell: `${r.fixtureId}.${p}`, got: s, allowed });
      const pinned = L1[`${r.fixtureId}.${p}`] ?? null;
      if (pinned && s !== "satisfied" && r.reasonCodes[p] !== pinned) {
        l1Departures.push({ run: i + 1, cell: `${r.fixtureId}.${p}`, recorded: r.reasonCodes[p], pinned });
      }
    }
  }
});
const scanDegraded = scan.runs.flat().filter((r) => r.degraded).length;

// ── FA ──
const faOutside = fa.observations
  .filter((o) => !sets.fa[o.id].includes(`${o.status}/${o.cause ?? "-"}`))
  .map((o) => ({ run: o.run, id: o.id, got: `${o.status}/${o.cause ?? "-"}`, allowed: sets.fa[o.id] }));

const check = {
  scanFile,
  faFile,
  meta: { scan: metaOf("scan.meter.jsonl"), fa: metaOf("fa.meter.jsonl") },
  zeroDegraded: { scanDegradedFixtures: scanDegraded, faGatesPersisted: fa.gates ?? null },
  calls: { scan: callFacts(scanCalls), fa: callFacts(faCalls) },
  fa: { observations: fa.observations.length, outside: faOutside },
  scan: {
    cellRuns: scan.runs.flat().length * 5,
    outside,
    layer1Departures: l1Departures,
    attributableToItem6: l1Departures.length,
    gates: scan.gates.perRun.map((r) => ({ run: r.run, points: r.verdictPoints, fp: r.falsePositiveSatisfied, hard: r.hardGateFails, f2: r.f2, f8: r.f8, priorityA: r.priorityConsistencyA, priorityBFails: r.prioritySemanticFails })),
    disallowedFlips: scan.gates.disallowedFlips,
  },
};
fs.writeFileSync(`${D}/check.json`, JSON.stringify(check, null, 2));
console.log(JSON.stringify(check, null, 2));
