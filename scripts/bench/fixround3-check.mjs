/**
 * Fix round 3, item 2: the acceptance battle read against its prediction
 * (docs/fixround3_battles.md, committed before firing). Computed once, here,
 * and written to test/results/fixround3/check.json; the ledger transcribes it.
 *
 *   node scripts/bench/fixround3-check.mjs <regression-….json> <fa-battle-….json>
 *
 * Attribution rule, as declared: an out-of-set scan cell counts against the
 * deadline only if its call was degraded, shortened (timeoutSent < 25000) or
 * retried. The scan runner calls the model once per fixture that is not
 * low-information, fixture by fixture, run by run, so with no retries the
 * n-th metered call belongs to the n-th such (run, fixture); with retries the
 * mapping is refused rather than guessed.
 */
import fs from "node:fs";

const [scanFile, faFile] = process.argv.slice(2);
if (!scanFile || !faFile) {
  console.error("usage: node scripts/bench/fixround3-check.mjs <regression-….json> <fa-battle-….json>");
  process.exit(2);
}
const D = "test/results/fixround3";
const FULL = 25_000;
const DEADLINE = 27_000;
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
    shortened: calls.filter((c) => c.timeoutSent !== FULL).length,
    maxRetriesNotZero: calls.filter((c) => c.maxRetriesSent !== 0).length,
    multiAttempt: calls.filter((c) => (c.attempts ?? []).length !== 1).length,
    non200: calls.flatMap((c) => (c.attempts ?? []).filter((a) => a.status !== 200)).length,
    answeredByOther: calls.filter((c) => c.ok && c.responseModel !== c.requestedModel).length,
    msMax: Math.max(...ms),
    msMedian: [...ms].sort((a, b) => a - b)[Math.floor(ms.length / 2)],
    headroomToDeadlineMs: DEADLINE - Math.max(...ms),
  };
}

// ── scan ──
const order = []; // (run, fixture) pairs that made a model call, in the runner's order
scan.rawVerdicts.forEach((byFixture, run) => {
  for (const r of scan.runs[run]) if (byFixture[r.fixtureId]) order.push([run + 1, r.fixtureId]);
});
const mappable = order.length === scanCalls.length;
const callFor = new Map(mappable ? order.map(([run, id], i) => [`${run}|${id}`, scanCalls[i]]) : []);
const outside = [];
scan.runs.forEach((run, i) => {
  for (const r of run) {
    for (const [p, s] of Object.entries(r.statuses)) {
      const allowed = sets.scan[`${r.fixtureId}.${p}`];
      if (!allowed.includes(s)) {
        const c = callFor.get(`${i + 1}|${r.fixtureId}`);
        const attributable = !c ? "unknown (no call mapped)" : !c.ok || c.timeoutSent !== FULL || (c.attempts ?? []).length !== 1 ? "YES" : "no";
        outside.push({ run: i + 1, cell: `${r.fixtureId}.${p}`, got: s, allowed, callMs: c?.ms ?? null, timeoutSent: c?.timeoutSent ?? null, attempts: c ? c.attempts.length : null, attributable });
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
  p1_zeroDegraded: { scanDegradedFixtures: scanDegraded, faGatesPersisted: fa.gates ?? null },
  p2_deadlineUntouched: { scan: callFacts(scanCalls), fa: callFacts(faCalls), scanCallsMappedToFixtures: mappable },
  p3_fa: { observations: fa.observations.length, outside: faOutside },
  p4_scan: {
    cellRuns: scan.runs.flat().length * 5,
    outside,
    attributableToDeadline: outside.filter((o) => o.attributable === "YES").length,
    gates: scan.gates.perRun.map((r) => ({ run: r.run, points: r.verdictPoints, fp: r.falsePositiveSatisfied, hard: r.hardGateFails, f2: r.f2, f8: r.f8, priorityA: r.priorityConsistencyA, priorityBFails: r.prioritySemanticFails })),
    disallowedFlips: scan.gates.disallowedFlips,
  },
};
fs.writeFileSync(`${D}/check.json`, JSON.stringify(check, null, 2));
console.log(JSON.stringify(check, null, 2));
