/**
 * The A2 build's battles read back (A2 content order, section 5.4), after
 * scripts/bench/fixround5-check.mjs. It TRANSCRIBES what each battle's runner
 * persisted — never recomputes a gate ("A gate is computed once") — and adds
 * the numbers that are not gates: the control columns of the A1 battles, the
 * predictions beside the results, and what the meter saw go on the wire. One
 * gate lives here and only here: the A1 scan's three-run mean ≥ 81.00 (the
 * order's numeric gate, written before firing), read from the A1 scan runner's
 * persisted per-run scores.
 *
 * Run after EVERY battle (the architect's ruling at release): it transcribes
 * the battles finished so far and rewrites test/results/a2/check.json whole,
 * committed with that battle's results.
 *
 *   node scripts/bench/a2-check.mjs a1-scan=test/results/regression-….json \
 *     [a1-answer=test/results/fa-battle-….json] [a2-scan=test/results/a2/a2-scan-….json] \
 *     [a2-answer=test/results/a2/a2-answer-….json] [a2-boundary=test/results/a2/a2-boundary-….json]
 *
 * Meter files: test/results/a2/<battle>.meter.jsonl (the commands in section 7).
 * A record whose stamped model or effort differs from what the meter saw on
 * the wire is listed under `wireMismatch` — an instrument stop.
 *
 *   node scripts/bench/a2-check.mjs dir=test/results/a2/fixround1/<batch> <battle>=<results file> …
 *
 * dir= (A2 fix round 1, T2): a later round's batch directory. Meters
 * (<battle>.meter.jsonl) and predictions (prediction-<battle>.json) are read
 * from it and check.json is written to it, so the A2 build's
 * test/results/a2/check.json is never rewritten. There the A1 mean is
 * transcribed only: it was the A2 build's gate, and A1's gates in another
 * round are docs/TESTING.md's, persisted per run by the A1 runner.
 */
import fs from "node:fs";

const BATTLES = ["a1-scan", "a1-answer", "a2-scan", "a2-answer", "a2-boundary"];
const DEFAULT_D = "test/results/a2";
let D = DEFAULT_D;
const A1_MEAN_THRESHOLD = 81.0;

const files = {};
for (const arg of process.argv.slice(2)) {
  const at = arg.indexOf("=");
  const [k, v] = at < 0 ? [arg, ""] : [arg.slice(0, at), arg.slice(at + 1)];
  if (k === "dir" && v) { D = v; continue; }
  if (!BATTLES.includes(k) || !v) {
    console.error(`usage: node scripts/bench/a2-check.mjs <battle>=<results file> …  (battles: ${BATTLES.join(", ")})`);
    process.exit(2);
  }
  files[k] = v;
}
if (Object.keys(files).length === 0) {
  console.error("a2-check: name at least one finished battle");
  process.exit(2);
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const readMeter = (battle) => {
  const p = `${D}/${battle}.meter.jsonl`;
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
};
const median = (xs) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : null);

/** What the meter saw: per call kind, and every model / effort that went on the wire. */
function meterFacts(lines, stamped) {
  if (!lines) return { missing: true };
  const calls = lines.filter((l) => !l.meta);
  const attempts = calls.flatMap((c) => c.attempts ?? []);
  const kinds = {};
  for (const c of calls) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
  const modelsOnWire = [...new Set(attempts.map((a) => a.modelOnWire))];
  const effortsOnWire = [...new Set(attempts.map((a) => a.effortValueOnWire))];
  const responseModels = [...new Set(calls.filter((c) => c.ok).map((c) => c.responseModel))];
  const wireMismatch = [];
  for (const m of modelsOnWire) if (m !== stamped.model) wireMismatch.push(`model on the wire ${m}, results stamped ${stamped.model}`);
  for (const e of effortsOnWire) if (e !== stamped.effort) wireMismatch.push(`effort on the wire ${e}, results stamped ${stamped.effort}`);
  const ms = calls.map((c) => c.ms);
  return {
    meta: lines.filter((l) => l.meta).map((m) => ({ head: m.head, judgmentTreeClean: m.judgmentTreeClean, analysisModel: m.analysisModel, baseHost: m.baseHost, keySource: m.keySource })),
    calls: calls.length,
    kinds,
    failed: calls.filter((c) => !c.ok).length,
    multiAttempt: calls.filter((c) => (c.attempts ?? []).length !== 1).length,
    answeredByOther: calls.filter((c) => c.ok && c.responseModel !== c.requestedModel).length,
    modelsOnWire,
    effortsOnWire,
    responseModels,
    stopReasons: [...new Set(calls.map((c) => c.stop_reason))],
    msMax: ms.length ? Math.max(...ms) : null,
    msMedian: median(ms),
    wireMismatch,
  };
}

/** The prediction committed before this battle, if any, beside what was transcribed (record only). */
function prediction(battle) {
  const p = `${D}/prediction-${battle}.json`;
  return fs.existsSync(p) ? readJson(p) : null;
}

const check = { ...(D !== DEFAULT_D ? { dir: D } : {}), generatedFrom: files, battles: {} };

// ── A1 scan (test/regression.test.ts, unchanged): its persisted gates, the mean gate, the control column ──
if (files["a1-scan"]) {
  const r = readJson(files["a1-scan"]);
  const perRun = r.gates.perRun.map((g) => ({
    run: g.run,
    verdictPoints: g.verdictPoints,
    falsePositiveSatisfied: g.falsePositiveSatisfied,
    f2: g.f2,
    f8: g.f8,
    hardGateFails: g.hardGateFails,
    priorityConsistencyA: g.priorityConsistencyA,
    prioritySemanticFails: g.prioritySemanticFails,
  }));
  // THE ONE GATE COMPUTED HERE: the three-run mean of the persisted scores.
  const scores = r.gates.perRun.map((g) => Number(String(g.verdictPoints).split("/")[0]));
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  // control column, record only: the union of fix round 4's scan sets and the 2026-09-29 control battle
  const sets = readJson("test/results/fixround4/prediction-sets.json").scan;
  const ctrl = readJson("test/results/regression-2026-09-29T10-26-56-608Z.json");
  const union = {};
  for (const [cell, allowed] of Object.entries(sets)) union[cell] = new Set(allowed);
  for (const run of ctrl.runs) for (const fr of run) for (const [p, s] of Object.entries(fr.statuses)) (union[`${fr.fixtureId}.${p}`] ??= new Set()).add(s);
  const outsideControl = r.runs.map((run, i) =>
    run.flatMap((fr) => Object.entries(fr.statuses).filter(([p, s]) => !union[`${fr.fixtureId}.${p}`]?.has(s)).map(([p, s]) => `run ${i + 1}: ${fr.fixtureId}.${p} ${s}`))
  );
  check.battles["a1-scan"] = {
    file: files["a1-scan"],
    stamped: { model: r.model, effort: r.effort },
    gatesTranscribed: { perRun, disallowedFlips: r.gates.disallowedFlips },
    meanGate: {
      scores,
      mean: Number(mean.toFixed(2)),
      threshold: A1_MEAN_THRESHOLD,
      pass: mean >= A1_MEAN_THRESHOLD,
      ...(D !== DEFAULT_D ? { recordOnly: true, note: "the A2 build's gate; in this round it is transcribed only (A1's gates: docs/TESTING.md, persisted per run above)" } : {}),
    },
    controlColumn: { source: "fixround4 prediction-sets scan ∪ regression-2026-09-29T10-26-56-608Z", outside: outsideControl, recordOnly: true },
    meter: meterFacts(readMeter("a1-scan"), { model: r.model, effort: r.effort }),
    prediction: prediction("a1-scan"),
  };
}

// ── A1 answer (test/answer-regression.test.ts, unchanged) ──
if (files["a1-answer"]) {
  const r = readJson(files["a1-answer"]);
  const sets = readJson("test/results/fixround5/prediction-sets.json").fa;
  const ctrl = readJson("test/results/fa-battle-2026-09-29T14-54-04-400Z.json");
  const union = {};
  for (const [id, allowed] of Object.entries(sets)) union[id] = new Set(allowed);
  for (const o of ctrl.observations) (union[o.id] ??= new Set()).add(`${o.status}/${o.cause ?? "-"}`);
  const outsideControl = r.observations
    .filter((o) => !union[o.id]?.has(`${o.status}/${o.cause ?? "-"}`))
    .map((o) => `run ${o.run}: ${o.id} ${o.status}/${o.cause ?? "-"}`);
  check.battles["a1-answer"] = {
    file: files["a1-answer"],
    stamped: { model: r.model, effort: r.effort },
    gatesTranscribed: r.gates,
    observations: r.observations.length,
    controlColumn: { source: "fixround5 prediction-sets fa ∪ fa-battle-2026-09-29T14-54-04-400Z", outside: outsideControl, recordOnly: true },
    meter: meterFacts(readMeter("a1-answer"), { model: r.model, effort: r.effort }),
    prediction: prediction("a1-answer"),
  };
}

// ── A2 scan, answer, boundary (the A2 runners persist their gates with the record) ──
if (files["a2-scan"]) {
  const r = readJson(files["a2-scan"]);
  check.battles["a2-scan"] = {
    file: files["a2-scan"],
    stamped: { model: r.model, effort: r.effort },
    gatesTranscribed: {
      scores: r.gates.perRun.map((g) => `${g.score}/${g.scored} (line ${g.passLine})`),
      failures: r.gates.failures,
      disallowedFlips: r.gates.disallowedFlips,
    },
    meter: meterFacts(readMeter("a2-scan"), { model: r.model, effort: r.effort }),
    prediction: prediction("a2-scan"),
  };
}
if (files["a2-answer"]) {
  const r = readJson(files["a2-answer"]);
  check.battles["a2-answer"] = {
    file: files["a2-answer"],
    stamped: { model: r.model, effort: r.effort },
    gatesTranscribed: r.gates,
    hintStats: r.hintStats,
    // addendum 7's two gates, as the runner gathered them (absent before it)
    ...(r.hostGates ? { hostGates: r.hostGates } : {}),
    observations: r.records.length,
    meter: meterFacts(readMeter("a2-answer"), { model: r.model, effort: r.effort }),
    prediction: prediction("a2-answer"),
  };
}
if (files["a2-boundary"]) {
  const r = readJson(files["a2-boundary"]);
  check.battles["a2-boundary"] = {
    file: files["a2-boundary"],
    stamped: { model: r.model, effort: r.effort },
    gatesTranscribed: r.gates,
    observations: r.records.length,
    meter: meterFacts(readMeter("a2-boundary"), { model: r.model, effort: r.effort }),
    prediction: prediction("a2-boundary"),
  };
}

check.wireMismatch = Object.entries(check.battles).flatMap(([b, x]) => (x.meter?.wireMismatch ?? []).map((m) => `${b}: ${m}`));
fs.mkdirSync(D, { recursive: true });
fs.writeFileSync(`${D}/check.json`, JSON.stringify(check, null, 2) + "\n");
console.log(JSON.stringify(check, null, 2));
