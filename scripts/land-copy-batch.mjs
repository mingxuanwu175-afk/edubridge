/**
 * Land one copy batch word for word from docs/copy_batches_{zh,en}.md
 * (fix round 2, item 10; A2 fix round 1, T1).
 *
 *   node scripts/land-copy-batch.mjs <zh|en> "<batch heading>" [--write]
 *        [--skip key1,key2] [--only key1,key2] [--new key1,key2]
 *        [--base <commit> --declared <out.json>] [--plan-json <out.json>]
 *        [--doc <batch file>]
 *
 * The text is parsed from the batch's tables, never retyped: a context line
 * names the file (and base path), rows are "| `key` | text |". "同上" repeats
 * the row above; "⏎" is a newline; "\|" in a cell is a literal "|". Each key
 * resolves to a JSON path: a path step may pick an array element by id
 * ("checkpoints[persona]", "sub_elements[sub:primary.method]": the id may hold
 * ":" and ".") or by index ("in_answer_parts_zh[0]"); by_cause keys contain
 * dots and are one key; question keys name the question id ("A2.purpose.q02.en").
 * Files that round-trip through JSON.stringify(…, 2) are rewritten that way;
 * content/criteria/A1.json keeps its own layout and gets an exact one-line
 * replacement. After writing, every file is re-parsed and compared with its old
 * object: only the targeted leaves may differ, or nothing is kept.
 *
 * A table may carry a third "why" column (copy batch 10 on). Its key cell may
 * name the key with a prefix instead of a context line — `ui.<path>` (the
 * language's ui file) or `rationale.<lang>.<path>` (the feedback pack of the
 * context line above, or A1's when the context is not a feedback pack) — and
 * may carry a note after the key, e.g. （新键，`content/ui.zh.json`）; a file
 * named in that note must be the file the key resolves to.
 *
 * --skip holds lines back unedited (a line the truth check refused); --only is
 * its complement: only the named lines are resolved and landed (a batch whose
 * rows land with different commits). Keys are named as the table writes them
 * (`ui.submit.x`, `A2.purpose.q02.en`), or as the path they resolve to.
 * --new names keys that do not exist yet and are created (a new key the batch
 * introduces); any other missing key is still an error.
 * --declared writes the recording declarations: one entry per old→new pair,
 * however many keys share it, counted once against the base commit's
 * recordings (A1's and A2's); a field that occurs in none carries no count,
 * which recording-compare.mjs checks as absence. Check the regenerated
 * recordings with scripts/recording-cells.mjs --declared.
 * --plan-json writes every row's file, resolved path and outcome (a dry run's
 * evidence; test/land-copy-batch.test.ts reads it).
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const [lang, heading, ...rest] = process.argv.slice(2);
if (!lang || !heading) {
  console.error('usage: node scripts/land-copy-batch.mjs <zh|en> "<batch heading>" [--write] [--skip a,b] [--only a,b] [--new a,b] [--base <commit> --declared <out.json>] [--plan-json <out.json>] [--doc <file>]');
  process.exit(2);
}
const WRITE = rest.includes("--write");
const arg = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : null; };
const list = (name) => new Set((arg(name) ?? "").split(",").filter(Boolean));
const SKIP = list("--skip");
const ONLY = arg("--only") === null ? null : list("--only");
const NEW = list("--new");
const BASE = arg("--base");
const DECLARED_OUT = arg("--declared");
const PLAN_OUT = arg("--plan-json");
const DOC = arg("--doc") ?? `docs/copy_batches_${lang}.md`;

const doc = fs.readFileSync(DOC, "utf8").replace(/\r\n/g, "\n");
const start = doc.indexOf(`\n## ${heading}`);
if (start < 0) throw new Error(`no section "## ${heading}"`);
const next = doc.indexOf("\n## ", start + 4);
const section = doc.slice(start, next < 0 ? doc.length : next);

const rows = [];
let ctx = null;
let cols = 2;
const lines = section.split("\n");
const UI_FILE = lang === "zh" ? "content/ui.zh.json" : "content/ui.json";
const FEEDBACK = /^content\/feedback\/[^/]+\.json$/;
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
    else if (key.startsWith(`rationale.${lang}.`)) {
      const file = ctx && FEEDBACK.test(ctx.file) ? ctx.file : "content/feedback/A1.json";
      target = { file, base: `rationale.${lang}`, key: key.slice(`rationale.${lang}.`.length) };
    } else if (ctx) target = { file: ctx.file, base: ctx.base, key };
    if (!target) throw new Error(`cannot place key ${key}`);
    if (named && named !== target.file) throw new Error(`${key}: its note names ${named}, the key resolves to ${target.file}`);
    rows.push({ ...target, raw: key, text });
    continue;
  }
  const fileM = /`(content\/[^`]+\.json)`(?:\s*›\s*`([^`]+)`)?/.exec(line);
  if (!line.startsWith("|") && fileM) ctx = { file: fileM[1], base: fileM[2] ?? null };
  const inline = /^\| `(content\/[^`]+\.json)` › `([^`]+)` \| (.+?) \|$/.exec(line);
  if (inline) { rows.push({ file: inline[1], base: null, key: inline[2], raw: inline[2], text: inline[3] }); continue; }
  const row = /^\| `([^`]+)` \| (.+?) \|$/.exec(line);
  if (row && ctx) rows.push({ file: ctx.file, base: ctx.base, key: row[1], raw: row[1], text: row[2] });
}
for (const [i, r] of rows.entries()) {
  if (r.text === "同上") r.text = rows[i - 1].text;
  r.text = r.text.replace(/⏎/g, "\n").replace(/\\\|/g, "|");
}

/** Split a path on the dots that sit outside brackets: an id in brackets may hold dots. */
function steps(path) {
  const out = [];
  let cur = "";
  let depth = 0;
  for (const ch of path) {
    if (ch === "[") depth++;
    if (ch === "]") depth--;
    if (ch === "." && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out;
}

/** Walk one step: "name", "name[id]" (an array element by its id) or "name[3]" (by index). */
function stepInto(o, s, file, where) {
  const m = /^([^[\]]+)\[([^\]]+)\]$/.exec(s);
  const next = !m ? o?.[s] : /^\d+$/.test(m[2]) ? o?.[m[1]]?.[Number(m[2])] : o?.[m[1]]?.find?.((x) => x?.id === m[2]);
  if (next === undefined) throw new Error(`${file}: path ${where} breaks at ${s}`);
  return next;
}

/** [parent, leaf, label]: the object holding the leaf, the leaf's key, and the path as a readable label. */
function resolve(obj, file, base, key) {
  if (FEEDBACK.test(file) && base && /^rationale\./.test(base) && key.startsWith("by_cause.")) {
    const leaf = key.slice("by_cause.".length);
    let o = obj;
    for (const s of [...steps(base), "by_cause"]) o = stepInto(o, s, file, `${base}.${key}`);
    return [o, leaf, `${base}.by_cause[${leaf}]`];
  }
  if (/questions\/A\d\.json$/.test(file)) {
    const [, id, field, idx] = /^(A\d\.[a-z]+\.q\d+)\.(\w+)(?:\[(\d+)\])?$/.exec(key) ?? [];
    if (!id) throw new Error(`${file}: cannot read question key ${key}`);
    for (const [set, arr] of Object.entries(obj.sets)) {
      const q = arr.find((x) => x.id === id);
      if (!q) continue;
      if (idx === undefined) return [q, field, `sets.${set}[${id}].${field}`];
      if (!Array.isArray(q[field])) throw new Error(`${file}: ${id}.${field} is not a list`);
      return [q[field], Number(idx), `sets.${set}[${id}].${field}[${idx}]`];
    }
    throw new Error(`no question ${id}`);
  }
  if (/tasks\//.test(file)) {
    const [, item, restPath] = /^items\[(\w+)\]\.(.+)$/.exec(key) ?? [];
    const it = obj.display.items.find((x) => x.id.endsWith(`.${item}`));
    if (!it) throw new Error(`no teacher item ${item}`);
    const p = restPath.split(".");
    let o = it;
    for (const s of p.slice(0, -1)) o = o[s];
    return [o, p.at(-1), `display.items[${item}].${restPath}`];
  }
  const segs = [...(base ? steps(base) : []), ...steps(key)];
  const where = segs.join(".");
  let o = obj;
  for (const s of segs.slice(0, -1)) o = stepInto(o, s, file, where);
  const last = segs.at(-1);
  const im = /^([^[\]]+)\[(\d+)\]$/.exec(last);
  if (im) {
    const arr = o?.[im[1]];
    if (!Array.isArray(arr)) throw new Error(`${file}: path ${where}: ${im[1]} is not a list`);
    return [arr, Number(im[2]), where];
  }
  return [o, last, where];
}

/** A row is named by the key as the table writes it, or by the key it resolves to. */
const named = (set, r) => set.has(r.raw) || set.has(r.key);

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
    if (named(SKIP, r) || (ONLY && !named(ONLY, r))) {
      plan.push({ file, key: r.key, raw: r.raw, path: null, old: null, new: r.text, same: false, skipped: true, created: false });
      continue;
    }
    const [parent, leaf, label] = resolve(obj, file, r.base, r.key);
    const creating = !(leaf in parent);
    if (creating && !named(NEW, r)) throw new Error(`${file} ${r.key}: key does not exist`);
    if (creating && !roundtrips) throw new Error(`${file} ${r.key}: a new key can only be created in a file that round-trips`);
    if (!creating && typeof parent[leaf] !== "string") throw new Error(`${file} ${r.key}: not a string`);
    const old = creating ? null : parent[leaf];
    plan.push({ file, key: r.key, raw: r.raw, path: label, old, new: r.text, same: old === r.text, skipped: false, created: creating });
    if (old === r.text) continue;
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
if (PLAN_OUT) fs.writeFileSync(PLAN_OUT, JSON.stringify({ doc: DOC, heading, rows: plan }, null, 2) + "\n");

if (DECLARED_OUT && BASE) {
  const FILES = ["test/recording/a1-recording.txt", "test/recording/a1-replay.txt", "test/recording/a2-recording.txt", "test/recording/a2-replay.txt"];
  const base = {};
  for (const f of FILES) {
    // a base older than A2 has no A2 recordings: nothing to count there
    try { base[f] = execFileSync("git", ["show", `${BASE}:${f}`], { maxBuffer: 1 << 27, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8"); } catch { /* absent at this base */ }
  }
  // One entry per old→new pair: two keys that share an old sentence and a new
  // one (secondary q01–q03 in batch 11) are one string swap in the recordings,
  // and the compare scripts count a pair once. A created key has no old value
  // to count; it is declared by its own entry if it records anywhere.
  const pairs = new Map();
  for (const p of plan.filter((x) => !x.same && !x.skipped && !x.created)) {
    const from = JSON.stringify(p.old), to = JSON.stringify(p.new);
    const k = `${from}\u0000${to}`;
    if (!pairs.has(k)) pairs.set(k, { from, to, keys: [] });
    pairs.get(k).keys.push(`${p.file.replace("content/", "")} ${p.raw}`);
  }
  const changes = [...pairs.values()].map(({ from, to, keys }) => {
    const count = {};
    for (const [f, t] of Object.entries(base)) { const n = t.split(from).length - 1; if (n > 0) count[f] = n; }
    return { why: `${lang} copy "${heading}": ${keys.join("; ")}`, count, from, to };
  });
  fs.writeFileSync(DECLARED_OUT, JSON.stringify({ _note: `docs/copy_batches_${lang}.md "${heading}", landed word for word by scripts/land-copy-batch.mjs. A field with no count occurs in none of the recordings; that is checked, not assumed.`, base: BASE, changes }, null, 2) + "\n");
  console.log(`declared ${changes.length} change(s) -> ${DECLARED_OUT}`);
}
