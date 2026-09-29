/**
 * Land one copy batch word for word from docs/copy_batches_{zh,en}.md
 * (fix round 2, item 10).
 *
 *   node scripts/land-copy-batch.mjs <zh|en> "<batch heading>" [--write]
 *        [--skip key1,key2] [--base <commit> --declared <out.json>]
 *
 * The text is parsed from the batch's tables, never retyped: a context line
 * names the file (and base path), rows are "| `key` | text |". "同上" repeats
 * the row above; "⏎" is a newline. Each key resolves to a JSON path (by_cause
 * keys contain dots and are one key; "checkpoints[persona]" and "items[quote]"
 * pick by id). Files that round-trip through JSON.stringify(…, 2) are rewritten
 * that way; content/criteria/A1.json keeps its own layout and gets an exact
 * one-line replacement. After writing, every file is re-parsed and compared
 * with its old object: only the targeted leaves may differ, or nothing is kept.
 *
 * A table may carry a third "why" column (copy batch 10 on). Its key cell may
 * name the key with a prefix instead of a context line — `ui.<path>` (the
 * language's ui file) or `rationale.<lang>.<path>` (the feedback pack) — and
 * may carry a note after the key, e.g. （新键，`content/ui.zh.json`）; a file
 * named in that note must be the file the key resolves to.
 *
 * --skip holds lines back unedited (a line the truth check refused).
 * --new names keys that do not exist yet and are created (a new key the batch
 * introduces); any other missing key is still an error.
 * --declared writes the recording declarations: each replacement as JSON
 * literals, counted against the base commit's recordings; a field that occurs
 * in neither carries no count, which recording-compare.mjs checks as absence.
 * Check the regenerated recordings with scripts/recording-cells.mjs --declared.
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const [lang, heading, ...rest] = process.argv.slice(2);
if (!lang || !heading) {
  console.error('usage: node scripts/land-copy-batch.mjs <zh|en> "<batch heading>" [--write] [--skip a,b] [--base <commit> --declared <out.json>]');
  process.exit(2);
}
const WRITE = rest.includes("--write");
const arg = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : null; };
const SKIP = new Set((arg("--skip") ?? "").split(",").filter(Boolean));
const NEW = new Set((arg("--new") ?? "").split(",").filter(Boolean));
const BASE = arg("--base");
const DECLARED_OUT = arg("--declared");

const doc = fs.readFileSync(`docs/copy_batches_${lang}.md`, "utf8").replace(/\r\n/g, "\n");
const start = doc.indexOf(`\n## ${heading}`);
if (start < 0) throw new Error(`no section "## ${heading}"`);
const next = doc.indexOf("\n## ", start + 4);
const section = doc.slice(start, next < 0 ? doc.length : next);

const rows = [];
let ctx = null;
let cols = 2;
const lines = section.split("\n");
const UI_FILE = lang === "zh" ? "content/ui.zh.json" : "content/ui.json";
for (const [li, line] of lines.entries()) {
  // a table header (the line before its |---| separator) sets the column count
  if (line.startsWith("|") && /^\|[-| :]+\|$/.test(lines[li + 1] ?? "")) { cols = line.split("|").length - 2; continue; }
  if (cols === 3 && line.startsWith("|")) {
    const r3 = /^\| `([^`]+)`([^|]*)\| (.+?) \| (.+?) \|$/.exec(line);
    if (!r3) continue;
    const [, key, note, text] = r3;
    const named = /`(content\/[^`]+\.json)`/.exec(note)?.[1] ?? null;
    let target = null;
    if (key.startsWith("ui.")) target = { file: UI_FILE, base: null, key: key.slice(3) };
    else if (key.startsWith(`rationale.${lang}.`)) target = { file: "content/feedback/A1.json", base: `rationale.${lang}`, key: key.slice(`rationale.${lang}.`.length) };
    else if (ctx) target = { file: ctx.file, base: ctx.base, key };
    if (!target) throw new Error(`cannot place key ${key}`);
    if (named && named !== target.file) throw new Error(`${key}: its note names ${named}, the key resolves to ${target.file}`);
    rows.push({ ...target, text });
    continue;
  }
  const fileM = /`(content\/[^`]+\.json)`(?:\s*›\s*`([^`]+)`)?/.exec(line);
  if (!line.startsWith("|") && fileM) ctx = { file: fileM[1], base: fileM[2] ?? null };
  const inline = /^\| `(content\/[^`]+\.json)` › `([^`]+)` \| (.+?) \|$/.exec(line);
  if (inline) { rows.push({ file: inline[1], base: null, key: inline[2], text: inline[3] }); continue; }
  const row = /^\| `([^`]+)` \| (.+?) \|$/.exec(line);
  if (row && ctx) rows.push({ file: ctx.file, base: ctx.base, key: row[1], text: row[2] });
}
for (const [i, r] of rows.entries()) {
  if (r.text === "同上") r.text = rows[i - 1].text;
  r.text = r.text.replace(/⏎/g, "\n");
}

function resolve(obj, file, base, key) {
  let segs;
  if (/feedback\/A1\.json$/.test(file) && base && /^rationale\./.test(base) && key.startsWith("by_cause.")) {
    segs = [...base.split("."), "by_cause", key.slice("by_cause.".length)];
  } else if (/questions\/A1\.json$/.test(file)) {
    const [, id, field] = /^(A1\.[a-z]+\.q\d+)\.(\w+)$/.exec(key) ?? [];
    for (const arr of Object.values(obj.sets)) { const q = arr.find((x) => x.id === id); if (q) return [q, field]; }
    throw new Error(`no question ${id}`);
  } else if (/tasks\//.test(file)) {
    const [, item, restPath] = /^items\[(\w+)\]\.(.+)$/.exec(key) ?? [];
    const it = obj.display.items.find((x) => x.id.endsWith(`.${item}`));
    if (!it) throw new Error(`no teacher item ${item}`);
    const p = restPath.split(".");
    let o = it;
    for (const s of p.slice(0, -1)) o = o[s];
    return [o, p.at(-1)];
  } else {
    segs = [...(base ? base.split(".") : []), ...key.split(".")];
  }
  let o = obj;
  for (let i = 0; i < segs.length - 1; i++) {
    const s = segs[i];
    const byId = /^(\w+)\[(\w+)\]$/.exec(s);
    o = byId ? o[byId[1]].find((x) => x.id === byId[2]) : o[s];
    if (o === undefined) throw new Error(`${file}: path ${segs.join(".")} breaks at ${s}`);
  }
  return [o, segs.at(-1)];
}

const byFile = new Map();
for (const r of rows) { if (!byFile.has(r.file)) byFile.set(r.file, []); byFile.get(r.file).push(r); }
const plan = [];
for (const [file, rs] of byFile) {
  const raw = fs.readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  const text = raw.replace(/\r\n/g, "\n");
  const before = JSON.parse(text);
  const obj = JSON.parse(text);
  const roundtrips = JSON.stringify(before, null, 2) + "\n" === text;
  let out = text;
  for (const r of rs) {
    // a held line is never touched — nor resolved, since a new key that lands
    // by another commit does not exist yet
    if (SKIP.has(r.key)) {
      plan.push({ file, key: r.key, old: null, new: r.text, same: false, skipped: true });
      continue;
    }
    const [parent, leaf] = resolve(obj, file, r.base, r.key);
    const creating = !(leaf in parent);
    if (creating && !NEW.has(r.key)) throw new Error(`${file} ${r.key}: key does not exist`);
    if (creating && !roundtrips) throw new Error(`${file} ${r.key}: a new key can only be created in a file that round-trips`);
    if (!creating && typeof parent[leaf] !== "string") throw new Error(`${file} ${r.key}: not a string`);
    const old = creating ? null : parent[leaf];
    const skipped = SKIP.has(r.key);
    plan.push({ file, key: r.key, old, new: r.text, same: old === r.text, skipped, created: creating });
    if (skipped || old === r.text) continue;
    parent[leaf] = r.text;
    if (!roundtrips) {
      const from = `${JSON.stringify(leaf)}: ${JSON.stringify(old)}`;
      const n = out.split(from).length - 1;
      if (n !== 1) throw new Error(`${file} ${r.key}: literal line found ${n}x`);
      out = out.replace(from, `${JSON.stringify(leaf)}: ${JSON.stringify(r.text)}`);
    }
  }
  if (roundtrips) out = JSON.stringify(obj, null, 2) + "\n";
  const check = JSON.parse(out);
  const changed = [];
  const walk = (a, b, p) => {
    if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) { if (JSON.stringify(a) !== JSON.stringify(b)) changed.push(p); return; }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], `${p}/${k}`);
  };
  walk(before, check, "");
  const intended = plan.filter((x) => x.file === file && !x.skipped && !x.same).length;
  if (changed.length !== intended) throw new Error(`${file}: ${changed.length} leaves changed, ${intended} intended: ${changed.join(" ")}`);
  if (JSON.stringify(check) !== JSON.stringify(obj)) throw new Error(`${file}: written content differs from the intended object`);
  if (WRITE) fs.writeFileSync(file, crlf ? out.replace(/\n/g, "\r\n") : out);
}

for (const p of plan) console.log(`${p.skipped ? "SKIP" : p.same ? "same" : "SET "} ${p.file.replace("content/", "")} ${p.key}\n      old: ${JSON.stringify(p.old)}\n      new: ${JSON.stringify(p.new)}`);
console.log(`${rows.length} rows parsed; ${plan.filter((p) => !p.same && !p.skipped).length} to set, ${plan.filter((p) => p.same).length} already equal, ${plan.filter((p) => p.skipped).length} skipped${WRITE ? " — WRITTEN" : " (dry run)"}`);

if (DECLARED_OUT && BASE) {
  const FILES = ["test/recording/a1-recording.txt", "test/recording/a1-replay.txt"];
  const base = Object.fromEntries(FILES.map((f) => [f, execFileSync("git", ["show", `${BASE}:${f}`], { maxBuffer: 1 << 26 }).toString("utf8")]));
  // a created key has no old value to count; it is declared by its own entry if it records anywhere
  const changes = plan.filter((p) => !p.same && !p.skipped && !p.created).map((p) => {
    const from = JSON.stringify(p.old), to = JSON.stringify(p.new);
    const count = {};
    for (const f of FILES) { const n = base[f].split(from).length - 1; if (n > 0) count[f] = n; }
    return { why: `${lang} copy "${heading}": ${p.file.replace("content/", "")} ${p.key}`, count, from, to };
  });
  fs.writeFileSync(DECLARED_OUT, JSON.stringify({ _note: `docs/copy_batches_${lang}.md "${heading}", landed word for word by scripts/land-copy-batch.mjs. A field with no count occurs in neither recording; that is checked, not assumed.`, base: BASE, changes }, null, 2) + "\n");
  console.log(`declared ${changes.length} change(s) -> ${DECLARED_OUT}`);
}
