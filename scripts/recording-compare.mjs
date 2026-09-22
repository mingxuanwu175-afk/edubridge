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
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const base = process.argv[2];
const PATH = process.argv[3] || "test/recording/a1-recording.txt";
if (!base) {
  console.error("usage: node scripts/recording-compare.mjs <base-commit> [path]");
  process.exit(2);
}
const expected = execFileSync("git", ["show", `${base}:${PATH}`], { maxBuffer: 64 * 1024 * 1024 });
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
