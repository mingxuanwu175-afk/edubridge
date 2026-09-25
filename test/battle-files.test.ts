import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { pxResultName } from "./helpers/battle-files";

/** Fix round 2, item 5: the PX runner writes one file per firing. */

describe("pxResultName", () => {
  const t1 = new Date("2026-09-24T00:49:13.864Z");
  const t2 = new Date("2026-09-24T03:12:05.001Z");

  it("two firings on the same table get two files", () => {
    expect(pxResultName("B", t1)).not.toBe(pxResultName("B", t2));
  });

  it("keeps the table phase in the name, with the stamp the other runners use", () => {
    expect(pxResultName("B", t1)).toBe("px-B-2026-09-24T00-49-13-864Z.json");
  });

  it("never lands on a table-named record like the committed px-B.json", () => {
    expect(pxResultName("B", t1)).not.toBe("px-B.json");
  });
});

describe("the runner uses it", () => {
  it("writes through pxResultName with the wx flag, never a table-only name", () => {
    const src = readFileSync("test/px-regression.test.ts", "utf8").replace(/\r\n/g, "\n");
    expect(src).toMatch(/join\(dir, pxResultName\(PHASE, new Date\(startedAt\)\)\)/);
    expect(src).toMatch(/\{ flag: "wx" \}/);
    expect(src).not.toMatch(/`px-\$\{PHASE\}\.json`/);
  });
});
