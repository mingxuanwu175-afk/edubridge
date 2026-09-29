/**
 * 2026-09 bench reducer (docs/model_bench_2026-09.md; rules declared in
 * docs/model_bench_report.md, round 4, before any paid call).
 *
 *   node scripts/bench/abench.mjs
 *
 * Reads test/results/bench-2609/columns.json — one entry per paid invocation:
 *   { model, family: "scan"|"fa"|"teacher", meter, result, resultAnswer? }
 * (paths relative to test/results). Writes summary.json (the verdicts) and
 * summary.md beside it.
 *
 * Gates are TRANSCRIBED from what each production runner persisted — never
 * recomputed (CLAUDE.md, "a gate is computed once"). The one thing computed
 * here is the latency rule, from the meter's per-call records, and this is the
 * only place it is computed; the report transcribes summary.md.
 */
import fs from "node:fs";

const DIR = "test/results/bench-2609";
const CONTROL = "claude-sonnet-5";
// expected create() calls per ×3 run, from the 09-29 control files: anything
// above is a hidden repair attempt (a first reply that failed validation)
const EXPECTED_CALLS = { scan: 48, answer: 27, "teacher-draft": 27, "teacher-answer": 54 };
// ceilings per logical call (one create(), SDK retries inside it)
const CEILING_MS = { scan: 25_000, answer: 25_000, "teacher-draft": 15_000, "teacher-answer": 15_000 };

const read = (p) => JSON.parse(fs.readFileSync(`test/results/${p}`, "utf8"));
const meterLines = (p) =>
  fs.readFileSync(`test/results/${p}`, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
const median = (xs) => {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
const pct = (xs, p) => {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
};
const pointsOf = (v) => Number(String(v).split("/")[0]);

const columns = JSON.parse(fs.readFileSync(`${DIR}/columns.json`, "utf8"));
const models = [...new Set(columns.map((c) => c.model))];

function pathOf(line) {
  if (line.kind === "scan") return "scan";
  if (line.kind === "answer") return "answer";
  if (line.kind === "teacher") return /answer/i.test(line.test ?? "") ? "teacher-answer" : "teacher-draft";
  return line.kind;
}

function latency(lines, path) {
  const calls = lines.filter((l) => !l.meta && pathOf(l) === path);
  const ms = calls.map((l) => l.ms);
  const attemptsNon200 = calls.flatMap((l) => (l.attempts ?? []).filter((a) => a.status !== 200).map((a) => a.status ?? a.error ?? "error"));
  const breaches = calls
    // a failed call, or one slower than its ceiling (an attempt that timed out and was
    // retried is already past it); a fast retry after a 429/5xx is recorded, not gated
    .filter((l) => !l.ok || l.ms > CEILING_MS[path])
    .map((l) => `${l.ok ? "" : `FAILED ${l.status ?? ""} `}${l.ms}ms attempts=${(l.attempts ?? []).length}`);
  const tok = (k) => median(calls.map((l) => l.usage?.[k]).filter((x) => typeof x === "number"));
  return {
    calls: calls.length,
    expectedCalls: EXPECTED_CALLS[path],
    failedCalls: calls.filter((l) => !l.ok).length,
    attemptsNon200,
    responseModelMismatch: calls.filter((l) => l.ok && l.responseModel !== l.requestedModel).map((l) => l.responseModel),
    effortOnWire: [...new Set(calls.flatMap((l) => (l.attempts ?? []).map((a) => a.effortOnWire)))],
    msMedian: median(ms),
    msP90: pct(ms, 90),
    msMax: ms.length ? Math.max(...ms) : null,
    ceilingMs: CEILING_MS[path],
    breaches,
    tokensMedian: { input: tok("input"), output: tok("output"), thinking: tok("thinking"), cacheRead: tok("cacheRead"), cacheWrite: tok("cacheWrite") },
    stopReasons: [...new Set(calls.map((l) => l.stop_reason).filter(Boolean))],
  };
}

const summary = { control: CONTROL, generatedAt: new Date().toISOString(), models: {} };
for (const model of models) {
  const mine = columns.filter((c) => c.model === model);
  const out = { gates: {}, latency: {}, meta: [] };
  for (const c of mine) {
    const lines = meterLines(c.meter).filter((l) => l.meta || l.requestedModel === model);
    out.meta.push(...lines.filter((l) => l.meta).map((l) => ({ family: c.family, head: l.head, judgmentTreeClean: l.judgmentTreeClean, baseHost: l.baseHost, keySource: l.keySource, analysisModel: l.analysisModel })));
    // an aborted column (the runner threw; only a PARTIAL file) has no gates: it fails, it does not crash the summary
    if (c.family !== "teacher" ? c.result === null : c.result === null || c.resultAnswer === null) {
      out.gates[c.family] = { aborted: true, partial: c.partial ?? [], exitCode: c.exitCode ?? null };
      if (c.family === "scan") out.latency.scan = latency(lines, "scan");
      if (c.family === "fa") out.latency.answer = latency(lines, "answer");
      if (c.family === "teacher") {
        out.latency["teacher-draft"] = latency(lines, "teacher-draft");
        out.latency["teacher-answer"] = latency(lines, "teacher-answer");
      }
      continue;
    }
    if (c.family === "scan") {
      const j = read(c.result);
      out.gates.scan = {
        file: c.result,
        model: j.model,
        effortRecorded: j.effort,
        perRun: j.gates.perRun.map((r) => ({
          points: r.verdictPoints, fp: r.falsePositiveSatisfied.length, hard: r.hardGateFails.length,
          f2: r.f2, f8: r.f8, priorityA: r.priorityConsistencyA, priorityB: r.prioritySemanticB, prioritySemanticFails: r.prioritySemanticFails.length,
          hardList: r.hardGateFails, fpList: r.falsePositiveSatisfied,
        })),
        disallowedFlips: j.gates.disallowedFlips,
      };
      out.latency.scan = latency(lines, "scan");
    } else if (c.family === "fa") {
      const j = read(c.result);
      out.gates.fa = { file: c.result, model: j.model, gates: j.gates };
      out.latency.answer = latency(lines, "answer");
    } else if (c.family === "teacher") {
      const d = read(c.result);
      const a = read(c.resultAnswer);
      out.gates.teacher = {
        draft: { file: c.result, model: d.model, fails: d.fails, missedMust: d.missedMust },
        answer: { file: c.resultAnswer, model: a.model, fails: a.fails, missed: a.missed },
      };
      out.latency["teacher-draft"] = latency(lines, "teacher-draft");
      out.latency["teacher-answer"] = latency(lines, "teacher-answer");
    }
  }
  summary.models[model] = out;
}

// ── the declared rules, applied to transcribed gates and the latency computed above ──
for (const [model, m] of Object.entries(summary.models)) {
  const why = [];
  const s = m.gates.scan;
  // rule 1 = every gate the production scan battle asserts (test/regression.test.ts), transcribed:
  // ≥77/85, FP 0, F2 and F8 5/5, hard 0, priority (A) clean and (B) no fail, ★2 disallowed flips 0
  const scanRunPasses = (r) =>
    pointsOf(r.points) >= 77 && r.fp === 0 && r.hard === 0 && r.f2 === "5/5" && r.f8 === "5/5" &&
    typeof r.priorityA === "string" && r.priorityA.startsWith("clean") && r.prioritySemanticFails === 0;
  const rule1 = !!s && !s.aborted && s.perRun.length === 3 && s.perRun.every(scanRunPasses) && s.disallowedFlips.length === 0;
  if (!s) why.push("no scan column");
  else if (s.aborted) why.push(`scan: column aborted (${s.partial.join(",") || "no partial file"})`);
  else {
    s.perRun.forEach((r, i) => {
      if (pointsOf(r.points) < 77) why.push(`scan run ${i + 1}: ${r.points}`);
      if (r.fp) why.push(`scan run ${i + 1}: FP ${r.fp}`);
      if (r.hard) why.push(`scan run ${i + 1}: hard ${r.hard}`);
      if (r.f2 !== "5/5") why.push(`scan run ${i + 1}: F2 ${r.f2}`);
      if (r.f8 !== "5/5") why.push(`scan run ${i + 1}: F8 ${r.f8}`);
      if (!(typeof r.priorityA === "string" && r.priorityA.startsWith("clean"))) why.push(`scan run ${i + 1}: priority (A) broken`);
      if (r.prioritySemanticFails) why.push(`scan run ${i + 1}: priority (B) ${r.prioritySemanticFails} fail(s)`);
    });
    if (s.disallowedFlips.length) why.push(`scan: disallowed flips ${s.disallowedFlips.length}`);
  }
  const fa = m.gates.fa?.gates;
  const faPass = !!fa && Object.values(fa).every((v) => Array.isArray(v) && v.length === 0);
  if (!m.gates.fa) why.push("no FA column");
  else if (m.gates.fa.aborted) why.push(`FA: column aborted (${m.gates.fa.partial.join(",") || "no partial file"})`);
  else if (!fa) why.push(`FA: gates not persisted in ${m.gates.fa.file}`);
  else for (const [k, v] of Object.entries(fa)) if (v.length) why.push(`FA ${k}: ${v.length}`);
  const t = m.gates.teacher;
  const tPass = !!t && !t.aborted && t.draft.fails.length === 0 && t.answer.fails.length === 0;
  if (!t) why.push("no teacher column");
  else if (t.aborted) why.push(`teacher: column aborted (${t.partial.join(",") || "no partial file"})`);
  else {
    if (t.draft.fails.length) why.push(`teacher draft fails: ${t.draft.fails.length}`);
    if (t.answer.fails.length) why.push(`teacher answer fails: ${t.answer.fails.length}`);
  }
  const rule2 = faPass && tPass;
  let rule3 = true;
  let void_ = false;
  for (const [path, l] of Object.entries(m.latency)) {
    // no calls metered is no evidence, never a pass
    if (l.calls === 0) { rule3 = false; why.push(`${path}: no calls metered`); }
    if (l.breaches.length) { rule3 = false; why.push(`${path}: ${l.breaches.length} call(s) over ${l.ceilingMs}ms, failed or retried`); }
    const ctl = summary.models[CONTROL]?.latency[path];
    if (model !== CONTROL && !ctl?.msMedian) {
      // no same-session control median for this path: the comparison cannot be made, so it is not passed
      rule3 = false;
      why.push(`${path}: no control median to compare with`);
    } else if (model !== CONTROL && l.msMedian > 1.5 * ctl.msMedian) {
      rule3 = false;
      why.push(`${path}: median ${l.msMedian}ms > 1.5 × control ${ctl.msMedian}ms`);
    }
    if (l.responseModelMismatch.length) {
      void_ = true;
      why.push(`${path}: answered by ${[...new Set(l.responseModelMismatch)].join(",")} — the column is void`);
    }
    if (l.calls !== l.expectedCalls) why.push(`${path}: ${l.calls} calls, expected ${l.expectedCalls}`);
  }
  m.rules = { rule1, rule2, rule3, void: void_, switchable: model !== CONTROL && !void_ && rule1 && rule2 && rule3, why };
}

fs.writeFileSync(`${DIR}/summary.json`, JSON.stringify(summary, null, 2));

const md = ["# 2026-09 bench — summary (computed by scripts/bench/abench.mjs)", ""];
for (const [model, m] of Object.entries(summary.models)) {
  md.push(`## ${model}${model === CONTROL ? " (control)" : ""}`, "");
  const s = m.gates.scan;
  if (s?.aborted) md.push(`scan: ABORTED (${s.partial.join(",") || "no partial file"})`);
  else if (s) {
    md.push(`scan \`${s.file}\` · disallowed flips ${s.disallowedFlips.length}`);
    s.perRun.forEach((r, i) => md.push(`- run ${i + 1}: ${r.points} · FP ${r.fp} · hard ${r.hard} · F2 ${r.f2} · F8 ${r.f8} · priority A ${typeof r.priorityA === "string" ? r.priorityA : "BROKEN"} · B ${r.priorityB}${[...r.hardList, ...r.fpList].map((x) => `\n  - !! ${x}`).join("")}`));
  }
  if (m.gates.fa?.aborted) md.push(`FA: ABORTED (${m.gates.fa.partial.join(",") || "no partial file"})`);
  else if (m.gates.fa) md.push(`FA \`${m.gates.fa.file}\`: ${Object.entries(m.gates.fa.gates ?? { gatesNotPersisted: ["!"] }).map(([k, v]) => `${k} ${v.length}`).join(" · ")}`);
  if (m.gates.teacher?.aborted) md.push(`teacher: ABORTED (${m.gates.teacher.partial.join(",") || "no partial file"})`);
  else if (m.gates.teacher) md.push(`teacher: draft fails ${m.gates.teacher.draft.fails.length} (missed-must ${m.gates.teacher.draft.missedMust.length}) · answer fails ${m.gates.teacher.answer.fails.length} (missed ${m.gates.teacher.answer.missed.length})`);
  md.push("", "| path | calls (expected) | median | p90 | max | ceiling | breaches | non-200 attempts | effort on wire | thinking tok (median) | output tok (median) |", "|---|---|---|---|---|---|---|---|---|---|---|");
  for (const [p, l] of Object.entries(m.latency)) {
    md.push(`| ${p} | ${l.calls} (${l.expectedCalls}) | ${l.msMedian} | ${l.msP90} | ${l.msMax} | ${l.ceilingMs} | ${l.breaches.length} | ${l.attemptsNon200.length ? l.attemptsNon200.join(",") : "0"} | ${l.effortOnWire.join("/")} | ${l.tokensMedian.thinking} | ${l.tokensMedian.output} |`);
  }
  md.push("", `rules: 1 ${m.rules.rule1 ? "pass" : "FAIL"} · 2 ${m.rules.rule2 ? "pass" : "FAIL"} · 3 ${m.rules.rule3 ? "pass" : "FAIL"}${m.rules.void ? " · VOID (another model answered)" : ""} → ${model === CONTROL ? "control" : m.rules.switchable ? "switchable candidate" : "not switchable"}`);
  if (m.rules.why.length) md.push(...m.rules.why.map((w) => `- ${w}`));
  md.push("");
}
fs.writeFileSync(`${DIR}/summary.md`, md.join("\n"));
console.log(md.join("\n"));
