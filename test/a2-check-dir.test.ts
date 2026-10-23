import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * scripts/bench/a2-check.mjs with a directory (A2 fix round 1, T2): a round's
 * battles transcribe into their own batch directory — meters and predictions
 * read from it, check.json written to it — and the A2 build's
 * test/results/a2/check.json is never rewritten. Run here on archived battles,
 * whose transcription must come out exactly as the archive's.
 */

const ARCHIVE = "test/results/a2";
const sha = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");
const archived = JSON.parse(readFileSync(`${ARCHIVE}/check.json`, "utf8")).battles;

describe("a2-check.mjs dir=<batch directory>", () => {
  it("reads meters and predictions from the directory, writes check.json there, and leaves the archive's alone", () => {
    const dir = mkdtempSync(join(tmpdir(), "a2-check-"));
    for (const b of ["a1-scan", "a2-boundary"]) {
      copyFileSync(`${ARCHIVE}/${b}.meter.jsonl`, join(dir, `${b}.meter.jsonl`));
      copyFileSync(`${ARCHIVE}/prediction-${b}.json`, join(dir, `prediction-${b}.json`));
    }
    const before = sha(`${ARCHIVE}/check.json`);
    execFileSync(
      "node",
      [
        "scripts/bench/a2-check.mjs",
        `dir=${dir}`,
        `a1-scan=${archived["a1-scan"].file}`,
        `a2-boundary=${archived["a2-boundary"].file}`,
      ],
      { stdio: "pipe" }
    );
    expect(sha(`${ARCHIVE}/check.json`)).toBe(before);
    expect(existsSync(join(dir, "check.json"))).toBe(true);
    const out = JSON.parse(readFileSync(join(dir, "check.json"), "utf8"));
    expect(out.dir).toBe(dir);
    // the same transcription as the archive's, from the directory's own meter and prediction
    const { meanGate, ...a1 } = out.battles["a1-scan"];
    const { meanGate: archivedMean, ...a1Archived } = archived["a1-scan"];
    expect(a1).toEqual(a1Archived);
    expect(out.battles["a2-boundary"]).toEqual(archived["a2-boundary"]);
    // the A1 mean is the A2 build's gate; in another round's directory it is transcribed, not a gate
    expect({ ...meanGate, recordOnly: undefined, note: undefined }).toEqual({ ...archivedMean, recordOnly: undefined, note: undefined });
    expect(meanGate.recordOnly).toBe(true);
  });

  // The closing review (A2 fix round 1) found the test above cannot tell the directory's files from the
  // archive's, since they are byte-identical copies: here the directory's prediction carries a marker and
  // its meter one call fewer, so reading the archive's instead turns this red.
  it("reads the directory's own meter and prediction, not the archive's", () => {
    const dir = mkdtempSync(join(tmpdir(), "a2-check-own-"));
    const prediction = JSON.parse(readFileSync(`${ARCHIVE}/prediction-a1-scan.json`, "utf8"));
    writeFileSync(join(dir, "prediction-a1-scan.json"), JSON.stringify({ ...prediction, marker: "this directory's" }));
    const meter = readFileSync(`${ARCHIVE}/a1-scan.meter.jsonl`, "utf8").trimEnd().split("\n");
    writeFileSync(join(dir, "a1-scan.meter.jsonl"), meter.slice(0, -1).join("\n") + "\n");
    execFileSync("node", ["scripts/bench/a2-check.mjs", `dir=${dir}`, `a1-scan=${archived["a1-scan"].file}`], { stdio: "pipe" });
    const out = JSON.parse(readFileSync(join(dir, "check.json"), "utf8")).battles["a1-scan"];
    expect(out.prediction.marker).toBe("this directory's");
    expect(out.meter.calls).toBe(archived["a1-scan"].meter.calls - 1);
  });
});
