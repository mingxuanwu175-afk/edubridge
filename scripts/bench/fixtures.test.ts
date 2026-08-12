import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { FIXTURES } from "../../test/fixtures/student-samples";

/** Offline: dumps fixture expectations so the analyser can score without TS. */
describe("dump fixtures", () => {
  it("writes the expectation table", () => {
    mkdirSync("test/results", { recursive: true });
    writeFileSync(
      "test/results/bench-fixtures.json",
      JSON.stringify(
        FIXTURES.map((f) => ({
          id: f.id,
          text: f.text,
          expected: f.expected,
          expectedPriority: f.expectedPriority,
          hardGates: f.hardGates ?? {},
        })),
        null,
        1
      ),
      "utf8"
    );
    expect(FIXTURES.length).toBe(17);
  });
});
