import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { FIXTURES } from "./fixtures/student-samples";
import { BOUNDARY_INPUTS } from "./fixtures/boundary-inputs";
import golden from "./golden/layer1.json";

/**
 * Layer-1 golden snapshot (round 4, B2).
 *
 * test/rules.test.ts pins a single synthetic input; the priors of the 17 exam
 * fixtures were never pinned by anyone — and a prior is not internal trivia:
 * it is sent INTO the scan prompt ("possibly_present", "likely_absent" …), so
 * a silent change to one moves what the model is told. This pins every
 * fixture and the seven boundary inputs, value for value, in the same
 * serialisation as the B0 recording's layer1 section (which it was generated
 * alongside and must equal):
 *   { input, gateSkipped, wordCount, points: [{ pointId, absent, prior, reasonCode }] }
 *
 * Step 3 moves the engine's per-checkpoint switch into declared families;
 * this must stay green through that move without being regenerated.
 * Regenerate ONLY for an approved judgment change:
 *   WRITE_LAYER1_GOLDEN=1 npx vitest run test/rules-golden.test.ts
 */

const pack = getContentPack("A1")!;
const inputs = [...FIXTURES.map((f) => ({ id: f.id, text: f.text })), ...BOUNDARY_INPUTS];

function snapshot() {
  return inputs.map(({ id, text }) => {
    const r = runRules(pack.criterion, text);
    return {
      input: id,
      gateSkipped: r.gateSkipped,
      wordCount: r.text.wordCount,
      points: r.points.map((p) => ({ pointId: p.pointId, absent: p.absent, prior: p.prior, reasonCode: p.reasonCode })),
    };
  });
}

if (process.env.WRITE_LAYER1_GOLDEN === "1") {
  writeFileSync("test/golden/layer1.json", JSON.stringify(snapshot(), null, 2) + "\n", "utf8");
}

describe("layer 1 golden snapshot", () => {
  it("covers the 17 fixtures and 7 boundary inputs", () => {
    expect((golden as unknown[]).length).toBe(24);
  });
  it("every input's layer-1 result equals the pinned value", () => {
    expect(snapshot()).toEqual(golden);
  });
});
