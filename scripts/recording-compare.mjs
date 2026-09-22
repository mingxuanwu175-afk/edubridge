/**
 * Byte-compare the regenerated recording with the blob committed at a base
 * commit (round 4's zero-judgment-change check).
 *
 *   npx vitest run test/recording.test.ts      # regenerate first
 *   node scripts/recording-compare.mjs <base-commit> [path]
 *
 * [path] defaults to the B0 recording; the step-3 replay file
 * (test/recording/a1-replay.txt) is compared the same way.
 *
 * Reads the base as a raw git blob (`git show <base>:<path>`, no eol
 * conversion) and the working file as raw bytes, and compares with
 * Buffer.compare — never git diff, never text mode: the repo has
 * core.autocrlf=true and no .gitattributes, so git would not show a CR change.
 * On a mismatch it names the sections whose sha256 differs. Exit 1 on mismatch.
 *
 *   node scripts/recording-compare.mjs <base> [path] --declared test/recording/declared-changes.json
 *
 * --declared: approved COPY changes that a recorded view model carries (round 4:
 * C20 replaced the provenance line). Each entry's `from` is replaced by `to`
 * in the BASE, and must occur exactly its declared count for this path — a
 * change that no longer matches, or matches more or less than declared, fails.
 * Then every section's sha256 line is recomputed from its body, and the result
 * must equal the regenerated file byte for byte. Anything not declared still
 * fails, so this admits a named copy change and nothing else.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const argv = process.argv.slice(2);
const di = argv.indexOf("--declared");
const DECLARED = di >= 0 ? argv[di + 1] : null;
if (di >= 0) argv.splice(di, 2);
const base = argv[0];
const PATH = argv[1] || "test/recording/a1-recording.txt";
if (!base) {
  console.error("usage: node scripts/recording-compare.mjs <base-commit> [path]");
  process.exit(2);
}
let expected = execFileSync("git", ["show", `${base}:${PATH}`], { maxBuffer: 64 * 1024 * 1024 });
const shaText = (t) => createHash("sha256").update(t, "utf8").digest("hex");

if (DECLARED) {
  const { changes } = JSON.parse(readFileSync(DECLARED, "utf8"));
  let text = expected.toString("utf8");
  for (const c of changes) {
    // A count is given only for the file a change actually occurs in, so a
    // declaration never carries a zero. An omitted count therefore asserts
    // "this string is not in this file" — and is checked, not assumed.
    const want = c.count?.[PATH] ?? 0;
    if (want === 0 && PATH in (c.count ?? {})) {
      console.error(`declared change "${c.why}": a count of 0 is not written — omit the file instead`);
      process.exit(1);
    }
    const got = text.split(c.from).length - 1;
    if (got !== want) {
      console.error(`declared change "${c.why}": ${got} occurrence(s) in the base, declared ${want || "none"}`);
      process.exit(1);
    }
    if (want === 0) continue;
    text = text.split(c.from).join(c.to);
    console.log(`declared  ${String(want).padStart(4)} × ${c.why}`);
  }
  // Layout: '== <name> ==', 'sha256: <hex of body>', the body, a blank line;
  // sections joined by '\n'. Recompute each hash from its (changed) body.
  const lines = text.split("\n");
  const heads = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    if (/^== .+ ==$/.test(lines[i]) && /^sha256: [0-9a-f]{64}$/.test(lines[i + 1])) heads.push(i);
  }
  heads.forEach((h, k) => {
    const end = k + 1 < heads.length ? heads[k + 1] - 1 : lines.length - 1; // the blank line after the body
    lines[h + 1] = `sha256: ${shaText(lines.slice(h + 2, end).join("\n"))}`;
  });
  expected = Buffer.from(lines.join("\n"), "utf8");
}
const actual = readFileSync(PATH);
const sha = (b) => createHash("sha256").update(b).digest("hex");

console.log(`base   ${base}:${PATH}  ${expected.length} bytes  sha256 ${sha(expected)}`);
console.log(`actual ${PATH}  ${actual.length} bytes  sha256 ${sha(actual)}`);
if (actual.includes(13)) console.log("!! the regenerated file contains CR bytes — regenerate it with the test");

if (Buffer.compare(expected, actual) === 0) {
  console.log("IDENTICAL (Buffer.compare = 0)");
  process.exit(0);
}

const sections = (buf) => {
  const out = new Map();
  let name = "(header)";
  let lines = [];
  for (const line of buf.toString("utf8").split("\n")) {
    const m = /^== (.+) ==$/.exec(line);
    if (m) {
      out.set(name, lines.join("\n"));
      name = m[1];
      lines = [];
    } else lines.push(line);
  }
  out.set(name, lines.join("\n"));
  return out;
};
const a = sections(expected);
const b = sections(actual);
console.log("MISMATCH — sections:");
for (const name of new Set([...a.keys(), ...b.keys()])) {
  const x = a.get(name);
  const y = b.get(name);
  const state = x === undefined ? "ADDED" : y === undefined ? "REMOVED" : x === y ? "same" : "DIFFERS";
  console.log(`  ${state.padEnd(8)} ${name}`);
}
process.exit(1);
