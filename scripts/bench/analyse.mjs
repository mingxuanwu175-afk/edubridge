/**
 * Turns bench-raw.json into the report tables. Pure reduction — no model calls,
 * no judgement of its own. Node, zero deps.
 *
 *   node scripts/bench/analyse.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const raw = JSON.parse(readFileSync("test/results/bench-raw.json", "utf8"));
const { cells, calls } = raw;
const MODELS = [...new Set(calls.map((c) => c.model))];
const RUNS = [...new Set(calls.map((c) => c.run))].sort();

const fixtures = JSON.parse(readFileSync("test/results/bench-fixtures.json", "utf8"));
const byId = Object.fromEntries(fixtures.map((f) => [f.id, f]));

const pct = (n, d) => (d === 0 ? "—" : `${((n / d) * 100).toFixed(1)}%`);
const out = [];

// ---------- metric 1: span verbatim failure (the generation-1 line) ----------
out.push("## 1. span 逐字校验（生死线）\n");
out.push("| | " + MODELS.join(" | ") + " |");
out.push("|---|" + MODELS.map(() => "---").join("|") + "|");
const spanRow = (label, fn) =>
  out.push(`| ${label} | ` + MODELS.map((m) => fn(cells.filter((c) => c.model === m))).join(" | ") + " |");
spanRow("模型声称 satisfied 且给了 span 的格数", (cs) => cs.filter((c) => c.rawVerdict === "satisfied" && c.rawSpan).length);
spanRow("其中未通过逐字校验", (cs) => {
  const d = cs.filter((c) => c.rawVerdict === "satisfied" && c.rawSpan);
  const f = d.filter((c) => c.spanVerbatim === false);
  return `${f.length} (${pct(f.length, d.length)})`;
});
for (const kind of ["rewrite", "spelling", "spliced", "absent"]) {
  spanRow(`　└ ${kind}`, (cs) => cs.filter((c) => c.spanFailure === kind).length);
}

// ---------- metric 4: enum integrity / parse ----------
out.push("\n## 4. enum 完整性与解析\n");
out.push("| | " + MODELS.join(" | ") + " |");
out.push("|---|" + MODELS.map(() => "---").join("|") + "|");
const callRow = (label, fn) =>
  out.push(`| ${label} | ` + MODELS.map((m) => fn(calls.filter((c) => c.model === m))).join(" | ") + " |");
callRow("调用总数", (cs) => cs.length);
callRow("HTTP 非 200", (cs) => cs.filter((c) => c.status !== 200).length);
callRow("content 为空", (cs) => cs.filter((c) => c.failure === "empty_content").length);
callRow("JSON 解析失败", (cs) => cs.filter((c) => c.parseError).length);
callRow("zod 校验失败", (cs) => cs.filter((c) => c.zodError).length);
callRow("枚举外取值（verdict/checkpoint_id）", (cs) => cs.reduce((n, c) => n + c.enumViolations.length, 0));
callRow("重试次数（协议为零适配，不重试）", () => 0);

// ---------- metric 6: latency ----------
out.push("\n## 6. 运维\n");
out.push("| | " + MODELS.join(" | ") + " |");
out.push("|---|" + MODELS.map(() => "---").join("|") + "|");
const q = (xs, p) => xs.length ? xs.slice().sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * p))] : 0;
callRow("延迟中位数", (cs) => `${(q(cs.map((c) => c.latencyMs), 0.5) / 1000).toFixed(1)}s`);
callRow("延迟 p90", (cs) => `${(q(cs.map((c) => c.latencyMs), 0.9) / 1000).toFixed(1)}s`);
callRow("最慢", (cs) => `${(Math.max(...cs.map((c) => c.latencyMs)) / 1000).toFixed(1)}s`);
callRow("推理链平均字符", (cs) => Math.round(cs.reduce((n, c) => n + c.reasoningChars, 0) / Math.max(1, cs.length)));

// ---------- metric 2: 85 points + hard gates ----------
const score = (m, run) => {
  let hit = 0, total = 0;
  const misses = [];
  for (const f of fixtures) {
    for (const [p, want] of Object.entries(f.expected ?? {})) {
      const allowed = Array.isArray(want) ? want : [want];
      const cell = cells.find((c) => c.model === m && c.run === run && c.fixture === f.id && c.point === p);
      total++;
      if (cell && allowed.includes(cell.status)) hit++;
      else misses.push(`${f.id}.${p}: want ${allowed.join("|")}, got ${cell ? cell.status : "NO DATA"}`);
    }
  }
  return { hit, total, misses };
};
const hardFails = (m, run) => {
  const fails = [];
  for (const f of fixtures) {
    const hg = f.hardGates ?? {};
    const cell = (p) => cells.find((c) => c.model === m && c.run === run && c.fixture === f.id && c.point === p);
    for (const p of hg.neverSatisfied ?? []) if (cell(p)?.status === "satisfied") fails.push(`${f.id}.${p} satisfied`);
    for (const [p, banned] of Object.entries(hg.neverStatus ?? {})) {
      const s = cell(p)?.status;
      if (s && banned.includes(s)) fails.push(`${f.id}.${p} hit banned ${s}`);
    }
    if (hg.neverAllSatisfied) {
      const all = ["persona", "problem", "context", "justification", "evidence"].every((p) => cell(p)?.status === "satisfied");
      if (all) fails.push(`${f.id} came back 5/5`);
    }
  }
  return fails;
};
out.push("\n## 2. 85 点与硬门（本 bench 计算；口径见导言）\n");
out.push("| | " + MODELS.map((m) => RUNS.map((r) => `${m} r${r}`).join(" | ")).join(" | ") + " |");
out.push("|---|" + MODELS.flatMap(() => RUNS.map(() => "---")).join("|") + "|");
const gridRow = (label, fn) =>
  out.push(`| ${label} | ` + MODELS.flatMap((m) => RUNS.map((r) => fn(m, r))).join(" | ") + " |");
gridRow("命中 / 总点", (m, r) => { const s = score(m, r); return `${s.hit}/${s.total}`; });
gridRow("硬门失败数", (m, r) => hardFails(m, r).length);
gridRow("假阳性 satisfied", (m, r) => cells.filter((c) => c.model === m && c.run === r && c.status === "satisfied" && (byId[c.fixture]?.hardGates?.neverSatisfied ?? []).includes(c.point)).length);

out.push("\n### 硬门失败明细\n");
for (const m of MODELS) for (const r of RUNS) {
  const f = hardFails(m, r);
  out.push(`- **${m} run ${r}**: ${f.length ? f.join("; ") : "none"}`);
}

// ---------- metric 5: stability ----------
out.push("\n## 5. 稳定性形态（×3）\n");
for (const m of MODELS) {
  const flips = [];
  for (const f of fixtures) for (const p of ["persona", "problem", "context", "justification", "evidence"]) {
    const seq = RUNS.map((r) => cells.find((c) => c.model === m && c.run === r && c.fixture === f.id && c.point === p)?.status ?? "-");
    if (new Set(seq).size > 1) flips.push(`${f.id}.${p}: ${seq.join("/")}`);
  }
  out.push(`- **${m}**: ${flips.length} 格翻转`);
  for (const x of flips) out.push(`  - ${x}`);
}

// ---------- appendix A ----------
out.push("\n---\n\n# 附录 A · 逐题逐格明细\n");
out.push("| fixture | point | " + MODELS.flatMap((m) => RUNS.map((r) => `${m.replace("deepseek-v4-", "")} r${r}`)).join(" | ") + " |");
out.push("|---|---|" + MODELS.flatMap(() => RUNS.map(() => "---")).join("|") + "|");
for (const f of fixtures) for (const p of ["persona", "problem", "context", "justification", "evidence"]) {
  const want = f.expected?.[p];
  const w = want ? (Array.isArray(want) ? want.join("|") : want) : "—";
  const vals = MODELS.flatMap((m) => RUNS.map((r) => {
    const c = cells.find((x) => x.model === m && x.run === r && x.fixture === f.id && x.point === p);
    if (!c) return "—";
    const ok = want && (Array.isArray(want) ? want : [want]).includes(c.status);
    return `${c.status}${want ? (ok ? "" : " ✗") : ""}`;
  }));
  out.push(`| ${f.id} | ${p} (期望 ${w}) | ${vals.join(" | ")} |`);
}

// ---------- appendix C ----------
out.push("\n---\n\n# 附录 C · span 校验失败样本\n");
for (const kind of ["rewrite", "spelling", "spliced", "absent"]) {
  const ex = cells.filter((c) => c.spanFailure === kind).slice(0, 2);
  out.push(`\n**${kind}** — ${cells.filter((c) => c.spanFailure === kind).length} 例`);
  if (!ex.length) { out.push("- 无"); continue; }
  for (const c of ex) {
    out.push(`- \`${c.model}\` ${c.fixture}.${c.point} run ${c.run}`);
    out.push(`  - 模型产出：\`${c.rawSpan}\``);
    const t = byId[c.fixture]?.text ?? "";
    const w = (c.rawSpan || "").split(/\s+/).slice(0, 3).join(" ");
    const at = t.toLowerCase().indexOf(w.toLowerCase());
    out.push(`  - 原文附近：\`${at >= 0 ? t.slice(Math.max(0, at - 20), at + 140) : t.slice(0, 140)}…\``);
  }
}

writeFileSync("test/results/bench-tables.md", out.join("\n"), "utf8");
console.log("wrote test/results/bench-tables.md");
