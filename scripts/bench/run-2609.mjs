/**
 * 2026-09 bench driver: one paid column per invocation, always the same way.
 *
 *   node scripts/bench/run-2609.mjs <scan|fa|teacher> <model>
 *   node scripts/bench/run-2609.mjs <entrance-enum|entrance-cell|warmup> <model,model,...>
 *
 * Before: refuses unless the judgment-bearing tree (lib, content, app,
 * test/fixtures, test/helpers) is clean and no other bench column is running.
 * During: exactly one runner file, one vitest process, the meter on, the
 * whole console kept as the column's log (a 400 lives only in console.warn).
 * After: the column is appended to test/results/bench-2609/columns.json with
 * the result files the runner wrote, start and end time, and exit code — a
 * failing gate exits non-zero and is still a column; it is never re-run.
 */
import { spawnSync, execFileSync } from "node:child_process";
import fs from "node:fs";

const [family, models] = process.argv.slice(2);
const DIR = "test/results/bench-2609";
const RUNNERS = {
  scan: { file: "test/regression.test.ts", env: { RUN_REGRESSION: "1" }, results: [/^regression-(?!PARTIAL)\d{4}-.*\.json$/] },
  fa: { file: "test/answer-regression.test.ts", env: { RUN_ANSWER_BATTLE: "1" }, results: [/^fa-battle-(?!PARTIAL)\d{4}-.*\.json$/] },
  teacher: {
    file: "test/teacher-regression.test.ts",
    env: { RUN_TEACHER_BATTLE: "1" },
    results: [/^teacher-battle-(?!PARTIAL)\d{4}-.*\.json$/, /^teacher-answer-battle-(?!PARTIAL)\d{4}-.*\.json$/],
  },
  "entrance-enum": { file: "scripts/bench/aprobe.test.ts", env: { RUN_BENCH: "1" }, results: [] },
  "entrance-cell": { file: "scripts/bench/acell.test.ts", env: { RUN_BENCH: "1" }, results: [] },
  warmup: { file: "scripts/bench/awarm.test.ts", env: { RUN_BENCH: "1" }, results: [] },
};
const r = RUNNERS[family];
if (!r || !models) {
  console.error("usage: node scripts/bench/run-2609.mjs <scan|fa|teacher|entrance-enum|entrance-cell|warmup> <model[,model]>");
  process.exit(2);
}
const dirty = execFileSync("git", ["status", "--porcelain", "--", "lib", "content", "app", "test/fixtures", "test/helpers"], { encoding: "utf8" }).trim();
if (dirty) {
  console.error(`refusing: the judgment-bearing tree is not clean:\n${dirty}`);
  process.exit(3);
}
fs.mkdirSync(DIR, { recursive: true });
const lock = `${DIR}/.running`;
if (fs.existsSync(lock)) {
  console.error(`refusing: another column is running (${fs.readFileSync(lock, "utf8")})`);
  process.exit(4);
}

const label = `${family}-${models.replace(/[^a-z0-9,]/gi, "").replace(/,/g, "+")}`;
const meter = `${DIR}/${label}.meter.jsonl`;
const log = `${DIR}/${label}.log`;
if (fs.existsSync(meter)) {
  console.error(`refusing: ${meter} exists — a column is run once`);
  process.exit(5);
}
const before = new Set(fs.readdirSync("test/results"));
const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const startedAt = new Date().toISOString();
fs.writeFileSync(lock, `${label} since ${startedAt}`);

const env = {
  ...process.env,
  ...r.env,
  BENCH_COLUMN: label,
  BENCH_METER_OUT: meter,
  ...(family.startsWith("entrance") || family === "warmup" ? { BENCH_MODELS: models } : { ANALYSIS_MODEL: models }),
};
let res;
try {
  res = spawnSync("npx", ["vitest", "run", "--config", "scripts/bench/anthropic.vitest.config.ts", r.file], {
    env,
    encoding: "utf8",
    shell: true,
    maxBuffer: 256 * 1024 * 1024,
  });
} finally {
  fs.rmSync(lock, { force: true });
}
const endedAt = new Date().toISOString();
// the log goes into the repo: the absolute repo path (it carries the machine's user name) becomes "."
const root = process.cwd().split("\\").join("/");
const scrub = (t) => [root.split("/").join("\\\\"), root.split("/").join("\\"), root].reduce((s, v) => s.split(v).join("."), t);
fs.writeFileSync(log, scrub(`${res.stdout ?? ""}\n----- stderr -----\n${res.stderr ?? ""}`));

const fresh = fs.readdirSync("test/results").filter((f) => !before.has(f));
const results = r.results.map((re) => fresh.filter((f) => re.test(f)).sort().pop() ?? null);
const partial = fresh.filter((f) => /PARTIAL/.test(f));
const four00 = `${res.stdout}\n${res.stderr}`.split("\n").filter((l) => /\b400\b/.test(l) && /(failed|error)/i.test(l));

if (!family.startsWith("entrance") && family !== "warmup") {
  const colsPath = `${DIR}/columns.json`;
  const cols = fs.existsSync(colsPath) ? JSON.parse(fs.readFileSync(colsPath, "utf8")) : [];
  cols.push({
    model: models,
    family,
    meter: meter.replace(/^test\/results\//, ""),
    result: results[0],
    ...(results[1] !== undefined ? { resultAnswer: results[1] } : {}),
    partial,
    head,
    startedAt,
    endedAt,
    exitCode: res.status,
    log: log.replace(/^test\/results\//, ""),
  });
  fs.writeFileSync(colsPath, JSON.stringify(cols, null, 2));
}

const tail = (res.stdout ?? "").split("\n").filter((l) => /Tests |Test Files|×|FAIL|model .* effort|PASS|CLOSED|NOT JUDGED|→/.test(l)).slice(-25);
console.log(tail.join("\n"));
console.log(`\ncolumn ${label}: exit ${res.status} · ${startedAt} → ${endedAt} · results ${JSON.stringify(results)}${partial.length ? ` · PARTIAL ${partial.join(",")}` : ""}`);
if (four00.length) console.log(`\n!! STOP: a 400 was logged — check the adaptation before anything else:\n${four00.slice(0, 5).join("\n")}`);
