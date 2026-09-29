/**
 * List, value by value, how a regenerated recording differs from the blob
 * committed at a base commit (fix round 2).
 *
 *   node scripts/recording-cells.mjs <base-commit> [path]
 *
 * recording-compare.mjs answers "identical or not"; a change that is declared
 * cell by cell — "these rows' rationaleAllLit go to null, nothing else moves" —
 * needs the list of cells that actually moved, to compare with the list that
 * was predicted. Records are the pretty-printed JSON objects each section is
 * made of; the same-index record of the base and the working file are compared
 * field by field. Reads the base as a raw git blob and the working file as raw
 * bytes (see recording-compare.mjs for why). Prints one line per changed value
 * and a count; exit 0 either way — the verdict is the comparison with the
 * prediction, not this script's.
 *
 *   node scripts/recording-cells.mjs <base> [path] --declared <changes.json>
 *
 * --declared: every changed value must be one declared replacement (`from` →
 * `to`, JSON literals, as in recording-compare.mjs), and each replacement must
 * account for exactly its declared count in this file. An entry may also name
 * a `rationaleKey`: it then matches only a rationale whose row resolved that
 * key. That is for two keys that share one old sentence but get different new
 * ones (copy batch 4 of fix round 2) — a string swap cannot tell their
 * occurrences apart, and the view model rows do not carry the key, so a row's
 * key is read from the same scan's assessment for that checkpoint. Exit 1 on
 * any undeclared change or count mismatch.
 *
 * An entry { added: true, path: "<regex>" } declares values the base does not
 * have at all (a field the recording gained), matched on the changed path.
 * An entry { addedRecords: true, section: "<regex>" } declares whole records
 * appended after every base record of a section (a scenario it gained).
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const argv = process.argv.slice(2);
const di = argv.indexOf("--declared");
const DECLARED = di >= 0 ? argv[di + 1] : null;
if (di >= 0) argv.splice(di, 2);
const [base, PATH = "test/recording/a1-recording.txt"] = argv;
if (!base) {
  console.error("usage: node scripts/recording-cells.mjs <base-commit> [path] [--declared <changes.json>]");
  process.exit(2);
}
const oldText = execFileSync("git", ["show", `${base}:${PATH}`], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
const newText = readFileSync(PATH, "utf8");

function sections(text) {
  const lines = text.split("\n");
  const out = new Map();
  let name = null;
  let body = [];
  const flush = () => { if (name !== null) out.set(name, body); };
  for (let i = 0; i < lines.length; i++) {
    const m = /^== (.+) ==$/.exec(lines[i]);
    if (m && /^sha256: [0-9a-f]{64}$/.test(lines[i + 1] ?? "")) {
      flush();
      name = m[1];
      body = [];
      i++;
      continue;
    }
    if (name !== null) body.push(lines[i]);
  }
  flush();
  return out;
}

/** Records: a line that is exactly "{" opens one, the next line exactly "}" closes it. */
function records(body) {
  const recs = [];
  let cur = null;
  for (const l of body) {
    if (cur === null && l === "{") cur = [l];
    else if (cur !== null) {
      cur.push(l);
      if (l === "}") {
        try { recs.push(JSON.parse(cur.join("\n"))); } catch { return null; }
        cur = null;
      }
    }
  }
  return cur === null ? recs : null;
}

function label(r) {
  if (!r || typeof r !== "object") return "";
  return ["run", "fixture", "input", "id", "lang"].filter((k) => k in r).map((k) => `${k}=${r[k]}`).join(" ");
}

function diff(a, b, path, out, parent = null) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], `${path}.${k}`, out, b);
    return;
  }
  out.push({ path, a, b, parent });
}

const so = sections(oldText);
const sn = sections(newText);
let changed = 0;

// --declared bookkeeping
const declared = DECLARED ? JSON.parse(readFileSync(DECLARED, "utf8")).changes : null;
const hits = declared ? declared.map(() => 0) : null;
const undeclared = [];
const resultsByInput = new Map(); // recording: "input|lang" -> assessments, from the working file
if (declared) {
  for (const [name, body] of sn) {
    if (!name.startsWith("scan.results")) continue;
    for (const r of records(body) ?? []) resultsByInput.set(`${r.input}|${r.lang}`, r.result?.assessments ?? []);
  }
}
/** The rationale key a changed value was resolved through, when it is a rationale. */
function keyFor(record, d) {
  if (d.parent && typeof d.parent === "object" && "rationaleKey" in d.parent && /\.rationale$/.test(d.path)) return d.parent.rationaleKey;
  const row = /\.rows\.(\d+)\.rationale$/.exec(d.path);
  if (!row) return null;
  const pointId = record.vm?.rows?.[Number(row[1])]?.pointId;
  const assessments = record.result?.assessments ?? resultsByInput.get(`${record.input}|${record.lang}`) ?? [];
  return assessments.find((a) => a.pointId === pointId)?.rationaleKey ?? null;
}
function account(name, i, record, d) {
  const from = JSON.stringify(d.a);
  const to = JSON.stringify(d.b);
  const key = keyFor(record, d);
  // A value with no counterpart in the base (a field the recording gained, fix
  // round 4) is declared by where it appears: { added: true, path: "<regex>" }.
  // Its value is not declared here — what it must be is the unit tests' job.
  if (d.a === undefined) {
    const idx = declared.findIndex((e) => e.added === true && new RegExp(e.path).test(d.path));
    if (idx >= 0) hits[idx]++;
    else undeclared.push(`[${name}] #${i} ${label(record)} ${d.path}: added ${to?.slice(0, 80)}`);
    return;
  }
  const idx = declared.findIndex((e) => !e.added && e.from === from && e.to === to && (!e.rationaleKey || e.rationaleKey === key));
  if (idx >= 0) hits[idx]++;
  else undeclared.push(`[${name}] #${i} ${label(record)} ${d.path} (key ${key}): ${from.slice(0, 80)} -> ${to.slice(0, 80)}`);
}
for (const name of new Set([...so.keys(), ...sn.keys()])) {
  const bo = so.get(name);
  const bn = sn.get(name);
  if (!bo || !bn) { console.log(`[${name}] section only in ${bo ? "base" : "working file"}`); changed++; continue; }
  if (bo.join("\n") === bn.join("\n")) continue;
  const ro = records(bo);
  const rn = records(bn);
  const before = changed;
  // Records appended after every base record (a scenario the recording
  // gained, fix round 5) are compared index by index over the common prefix,
  // and each extra one is declared as a whole: { addedRecords: true,
  // section: "<regex>" }. A record inserted anywhere else misaligns the
  // prefix and shows up as undeclared value changes, which is the point.
  if (ro && rn && rn.length > ro.length && declared) {
    for (let i = ro.length; i < rn.length; i++) {
      changed++;
      const idx = declared.findIndex((e) => e.addedRecords === true && new RegExp(e.section).test(name));
      if (idx >= 0) hits[idx]++;
      else undeclared.push(`[${name}] #${i} ${label(rn[i])}: an added record`);
    }
  }
  if (ro && rn && (ro.length === rn.length || (rn.length > ro.length && declared))) {
    ro.forEach((r, i) => {
      const out = [];
      diff(r, rn[i], "", out);
      for (const d of out) {
        changed++;
        if (declared) { account(name, i, rn[i], d); continue; }
        const s = (v) => { const t = JSON.stringify(v); return t === undefined ? "undefined" : t.length > 140 ? `${t.slice(0, 137)}...` : t; };
        console.log(`[${name}] #${i} ${label(r)} ${d.path}: ${s(d.a)} -> ${s(d.b)}`);
      }
    });
  }
  // The body differs but no record-level value was listed: a section that is
  // not made of JSON records (coverage), or records that do not line up. Never
  // stay silent about a section that changed — list the lines instead.
  if (changed === before) {
    const inNew = new Set(bn);
    const inOld = new Set(bo);
    // A declared entry may name such a line: { line, side: "base" | "working" }
    // (fix round 4: a coverage marker the recording is meant to lose or gain).
    const say = (m, line, side) => {
      changed++;
      if (!declared) return console.log(m);
      const idx = line === undefined ? -1 : declared.findIndex((e) => e.line === line && e.side === side);
      if (idx >= 0) hits[idx]++;
      else undeclared.push(m);
    };
    for (const l of bo) if (!inNew.has(l)) say(`[${name}] line only in base: ${l}`, l, "base");
    for (const l of bn) if (!inOld.has(l)) say(`[${name}] line only in working file: ${l}`, l, "working");
    if (changed === before) say(`[${name}] same lines, different order`);
  }
}
if (declared) {
  let bad = undeclared.length;
  for (const m of undeclared) console.log(`UNDECLARED ${m}`);
  declared.forEach((e, k) => {
    const want = e.count?.[PATH] ?? 0;
    if (hits[k] !== want) { bad++; console.log(`COUNT ${hits[k]} (declared ${want}) · ${e.why}`); }
  });
  console.log(bad === 0 ? `DECLARED OK · ${changed} changed value(s), every one declared, every count exact` : `DECLARED MISMATCH · ${bad} problem(s)`);
  process.exit(bad === 0 ? 0 : 1);
}
console.log(`${changed} changed value(s) in ${PATH} against ${base}`);
