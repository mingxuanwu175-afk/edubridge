import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import type { FixtureRun } from "./helpers/gates";
import { a2DisallowedFlips, a2ScanRunFailures, a2ScanRunGates } from "./helpers/a2-scan-gates";

/**
 * A2 build, battle 3: counted as passed by the product owner's ruling of
 * 2026-10-17 (afternoon; A2 content order, addendum 6, section 2), with no
 * further fire. The confirmation battle's persisted record is re-read here
 * through the production gate functions, under the exam files as that ruling
 * left them (A2-F30's primary cell may be satisfied or uncertain, never
 * missing), after scripts/bench/regate.test.ts.
 *
 * Nothing here computes a gate. It reads the persisted `runs` and
 * `modelCalled` and calls a2ScanRunGates, a2ScanRunFailures and
 * a2DisallowedFlips exactly as test/a2-regression.test.ts does when it fires.
 * The record itself is never rewritten.
 *
 * It runs on every `npm test`, with no skip: a later change to A2's exam
 * files or gates that would undo the ruling turns it red. A2_REGATE_OUT=1
 * writes the re-read beside the record.
 *
 * The score line is the one the record was fired under, 285 cells and a line
 * of 257, as its own persisted gates say (checked below). A2 fix round 2 (L2)
 * grew the roster to 72 and the gate table's line to 306 of 340; a record that
 * never held the new exams cannot reach that, so the re-read stays frozen at
 * the record's line (the product owner's release of A2 fix round 2,
 * 2026-10-26: 「第 3 场裁定的重读冻结在当时的 285／257」).
 */
const BATTLE3_LINE = { scored: 285, passLine: 257 };

const RECORD = "test/results/a2/a2-scan-2026-10-17T09-20-56-568Z.json";
const OUT = "test/results/a2/a2-scan-2026-10-17T09-20-56-568Z.regate-after-ruling.json";
const EXAM_FILES = ["test/fixtures/a2-student-samples.ts", "test/fixtures/a2-gate-table.ts"];
const lfSha256 = (p: string) =>
  createHash("sha256").update(readFileSync(p, "utf8").replace(/\r/g, ""), "utf8").digest("hex");

interface PersistedScanRecord {
  model: string;
  effort: string;
  runs: FixtureRun[][];
  modelCalled: Record<string, boolean>[];
  gates: { perRun: Array<{ scored: number; passLine: number }> };
}

describe("A2 battle 3, counted as passed by the product owner's ruling", () => {
  it("re-reads the confirmation battle's record through the production gates: every gate holds on every run", () => {
    const record = JSON.parse(readFileSync(RECORD, "utf8")) as PersistedScanRecord;
    expect(record.runs).toHaveLength(3);
    // the line is transcribed from the record, never chosen to make it pass
    for (const g of record.gates.perRun) expect({ scored: g.scored, passLine: g.passLine }).toEqual(BATTLE3_LINE);

    const perRun = record.runs.map((run, i) => a2ScanRunGates(i + 1, run, record.modelCalled[i], BATTLE3_LINE));
    const failures = perRun.map((g) => a2ScanRunFailures(g));
    const disallowedFlips = a2DisallowedFlips(record.runs);

    if (process.env.A2_REGATE_OUT === "1") {
      writeFileSync(
        OUT,
        JSON.stringify(
          {
            about:
              "battle 3's confirmation battle, re-read through the production gates under the exam files after the product owner's ruling of 2026-10-17 (afternoon; A2 content order, addendum 6, section 2); the record is unchanged",
            record: RECORD,
            recordLfSha256: lfSha256(RECORD),
            examFiles: Object.fromEntries(EXAM_FILES.map((p) => [p, lfSha256(p)])),
            functions: [
              "a2ScanRunGates (test/helpers/a2-scan-gates.ts), per run, with the persisted modelCalled",
              "a2ScanRunFailures (test/helpers/a2-scan-gates.ts), per run",
              "a2DisallowedFlips (test/helpers/a2-scan-gates.ts), across the three runs",
            ],
            model: record.model,
            effort: record.effort,
            gates: { perRun, failures, disallowedFlips },
          },
          null,
          2
        ) + "\n"
      );
    }

    failures.forEach((f, i) => expect(f, `run ${i + 1}`).toEqual([]));
    expect(disallowedFlips, "disallowed cross-run flips").toEqual([]);
  });
});
