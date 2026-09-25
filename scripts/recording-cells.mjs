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
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const [base, PATH = "test/recording/a1-recording.txt"] = process.argv.slice(2);
if (!base) {
  console.error("usage: node scripts/recording-cells.mjs <base-commit> [path]");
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

function diff(a, b, path, out) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], `${path}.${k}`, out);
    return;
  }
  out.push({ path, a, b });
}

const so = sections(oldText);
const sn = sections(newText);
let changed = 0;
for (const name of new Set([...so.keys(), ...sn.keys()])) {
  const bo = so.get(name);
  const bn = sn.get(name);
  if (!bo || !bn) { console.log(`[${name}] section only in ${bo ? "base" : "working file"}`); changed++; continue; }
  if (bo.join("\n") === bn.join("\n")) continue;
  const ro = records(bo);
  const rn = records(bn);
  const before = changed;
  if (ro && rn && ro.length === rn.length) {
    ro.forEach((r, i) => {
      const out = [];
      diff(r, rn[i], "", out);
      for (const d of out) {
        changed++;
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
    for (const l of bo) if (!inNew.has(l)) { changed++; console.log(`[${name}] line only in base: ${l}`); }
    for (const l of bn) if (!inOld.has(l)) { changed++; console.log(`[${name}] line only in working file: ${l}`); }
    if (changed === before) { changed++; console.log(`[${name}] same lines, different order`); }
  }
}
console.log(`${changed} changed value(s) in ${PATH} against ${base}`);
