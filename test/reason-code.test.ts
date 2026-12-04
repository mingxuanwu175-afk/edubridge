import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { getContentPack } from "@/content/registry";
import { applyAnswerGates } from "@/lib/answer-merge";
import { normalizeReasonCode } from "@/lib/reason-code";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { D2_ANSWER_FIXTURES } from "./fixtures/d2-answer-samples";

/**
 * A model reason_code written as "<checkpoint id>:<code>" (the product owner's
 * consent, 2026-11-21). The two real replies below are D2 fire 2's FA49 and FA51,
 * verbatim from test/results/d2: both lost their screenshot cause on the old
 * exact-match gate.
 */
const RULES = getContentPack("D2")!.criterion.judgment_rules!;

function causeFor(fixtureId: string, rawCode: string, pointId: string) {
  const f = D2_ANSWER_FIXTURES.find((x) => x.id === fixtureId)!;
  const ai: AnswerVerdict = {
    verdict: "missing",
    reason_code: rawCode,
    frame_link: "unclear",
    evidence_role: "unclear",
    sub_elements: {},
    evidence_span: null,
  } as AnswerVerdict;
  return applyAnswerGates({
    checkpointId: pointId,
    ai,
    answers: [{ id: "a1", text: f.answer }],
    draftText: f.draft,
    frame: null,
    rules: RULES,
  });
}

describe("normalizeReasonCode", () => {
  it("strips only this checkpoint's own prefix", () => {
    expect(normalizeReasonCode("evidence:artifact_reference", "evidence")).toBe("artifact_reference");
    expect(normalizeReasonCode("artifact_reference", "evidence")).toBe("artifact_reference");
    expect(normalizeReasonCode("spec:artifact_reference", "evidence")).toBe("spec:artifact_reference");
    expect(normalizeReasonCode(null, "evidence")).toBeNull();
  });
});

describe("D2 fire 2 real replies", () => {
  it("FA49 keeps its screenshot cause with the prefixed code", () => {
    expect(causeFor("D2-FA49_v2-2_chart_screenshot", "evidence:artifact_reference", "evidence").cause).toBe("artifact_reference");
  });
  it("FA51 keeps its screenshot cause with the prefixed code", () => {
    expect(causeFor("D2-FA51_v1-3_attached_table", "spec:artifact_reference", "spec").cause).toBe("artifact_reference");
  });
  it("the guard bites: another checkpoint's prefix, or junk, is still dropped", () => {
    expect(causeFor("D2-FA49_v2-2_chart_screenshot", "spec:artifact_reference", "evidence").cause).toBeNull();
    expect(causeFor("D2-FA49_v2-2_chart_screenshot", "evidence:made_up", "evidence").cause).toBeNull();
  });
});

describe("replay of every recorded answer reply", () => {
  it("only replies written with their own checkpoint prefix change", () => {
    const root = path.join(__dirname, "results");
    let seen = 0;
    const changed: string[] = [];
    for (const d of fs.readdirSync(root)) {
      const dir = path.join(root, d);
      if (!fs.statSync(dir).isDirectory()) continue;
      for (const f of fs.readdirSync(dir)) {
        if (!/answer.*\.json$/.test(f) || /meter/.test(f)) continue;
        const rec = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
        for (const r of rec.records ?? []) {
          const code = r.rawVerdict?.reason_code;
          if (typeof code !== "string") continue;
          seen++;
          const point = code.includes(":") ? code.split(":")[0] : "";
          if (normalizeReasonCode(code, point) !== code) changed.push(`${r.id} ${code}`);
        }
      }
    }
    expect(seen).toBeGreaterThan(100);
    // D2 FA49, FA51 (fire 2, fire 3 and again the R55-R61 fire of 2026-11-26) and A3 FA18, FA107
    // (2026-11-12): all eight are replies written with their own checkpoint prefix. The D2 fire of
    // 2026-12-04 (three runs) adds six of the same kind: FA49 three times, FA51 once, FA52 twice;
    // the answer-reds fire of the same day adds six more (D2 FA49 three times and FA51 twice, kept as the screenshot cause; D3 FA25 once, dropped for want of a picture word)
    expect(changed.length).toBe(20);
  });
});
