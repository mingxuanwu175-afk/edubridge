/**
 * Fix round 5, item 3: the FA acceptance battle read against its prediction
 * (docs/fixround5_battles.md, committed before firing). Computed once, here,
 * and written to test/results/fixround5/check.json; the ledger transcribes it.
 *
 *   node scripts/bench/fixround5-check.mjs <fa-battle-….json>
 *
 * The control column is the union of the three 2026-09-29 Sonnet 5 FA battles
 * (test/results/fixround5/prediction-sets.json). Attribution rule, as
 * declared: the merge change acts only on an answer whose own cause is
 * coherence_mismatch AND whose model reported a demoted half present. An
 * out-of-set observation counts against item 3 only if its record shows that
 * shape (`demotionFired`, read from the battle's own record: the raw verdict
 * next to the recorded cause); any other is sampling variance.
 */
import fs from "node:fs";

const [faFile] = process.argv.slice(2);
if (!faFile) {
  console.error("usage: node scripts/bench/fixround5-check.mjs <fa-battle-….json>");
  process.exit(2);
}
const D = "test/results/fixround5";
const sets = JSON.parse(fs.readFileSync(`${D}/prediction-sets.json`, "utf8"));
const fa = JSON.parse(fs.readFileSync(`test/results/${faFile}`, "utf8"));
const meter = fs.readFileSync(`${D}/fa.meter.jsonl`, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
const calls = meter.filter((l) => !l.meta);
const ms = calls.map((c) => c.ms);

const demoted = new Set(sets.demotes);
const demotionFired = fa.observations
  .filter((o) => o.cause === "coherence_mismatch" && Object.entries(o.rawVerdict?.sub_elements ?? {}).some(([id, s]) => demoted.has(id) && s === "present"))
  .map((o) => ({ run: o.run, id: o.id }));
const outside = fa.observations
  .filter((o) => !sets.fa[o.id].includes(`${o.status}/${o.cause ?? "-"}`))
  .map((o) => ({
    run: o.run,
    id: o.id,
    got: `${o.status}/${o.cause ?? "-"}`,
    allowed: sets.fa[o.id],
    attributable: demotionFired.some((d) => d.run === o.run && d.id === o.id) ? "YES" : "no",
  }));

const check = {
  faFile,
  meta: meter.filter((l) => l.meta).map((m) => ({ head: m.head, judgmentTreeClean: m.judgmentTreeClean, analysisModel: m.analysisModel, baseHost: m.baseHost, keySource: m.keySource })),
  calls: {
    calls: calls.length,
    failed: calls.filter((c) => !c.ok).length,
    multiAttempt: calls.filter((c) => (c.attempts ?? []).length !== 1).length,
    answeredByOther: calls.filter((c) => c.ok && c.responseModel !== c.requestedModel).length,
    msMax: Math.max(...ms),
    msMedian: [...ms].sort((a, b) => a - b)[Math.floor(ms.length / 2)],
  },
  gatesPersisted: fa.gates ?? null,
  observations: fa.observations.length,
  outside,
  demotionFired,
  attributableToItem3: outside.filter((o) => o.attributable === "YES").length,
  fa6: fa.observations.filter((o) => o.id.startsWith("FA-6")).map((o) => ({ run: o.run, copyFrom: o.copyFrom })),
};
fs.writeFileSync(`${D}/check.json`, JSON.stringify(check, null, 2));
console.log(JSON.stringify(check, null, 2));
