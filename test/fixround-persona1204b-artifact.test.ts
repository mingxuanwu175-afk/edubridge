import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { applyAnswerGates } from "@/lib/answer-merge";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";

/**
 * Persona fix round 2026-12-04 (second run), item 1. A tester on B2's feasibility row said
 * "it's in the picture" once, and both typed answers after it got the screenshot sentence:
 * the word check read every answer of the row, so one early "picture" let the model's
 * artifact_reference through for good. The reason now needs a picture or attachment word in
 * the answer just written, or in the answer its quote came from.
 */

const B2 = getContentPack("B2")!;
const rules = B2.criterion.judgment_rules;
const subs = (B2.criterion.checkpoints.find((c) => c.id === "feasibility")?.sub_elements ?? []).map((s) => s.id);

const A1 = "it's in the picture";
const A2 = "idea 1 is easy because its just a clamp and a LED strip and we have those in the workshop";
const A3 = "I'm able to make idea 1 because we have 6 lessons left and I already know how to solder";

const reply = (verdict: "satisfied" | "missing", span: string | null): AnswerVerdict =>
  ({ verdict, evidence_span: span, reason_code: "artifact_reference", sub_elements: Object.fromEntries(subs.map((id) => [id, verdict === "satisfied" ? "present" : "absent"])) }) as unknown as AnswerVerdict;

const gate = (texts: string[], ai: AnswerVerdict) =>
  applyAnswerGates({
    checkpointId: "feasibility",
    ai,
    answers: texts.map((text, i) => (i === texts.length - 1 ? { id: "current", text } : { id: `prior:${i}:B2.feasibility.q01`, text })),
    draftText: "Design ideas",
    frame: null,
    rules,
    subElementIds: subs,
  });

describe("the screenshot reason reads the answer just written, not the whole run", () => {
  it("the pack admits the reason on this row and has the word list (or nothing below is being tested)", () => {
    expect(rules.answer_reason_codes?.feasibility).toContain("artifact_reference");
    expect(rules.answer_artifact_words).toContain("picture");
  });

  it("first answer, 'it's in the picture': the reason stands, as before", () => {
    const r = gate([A1], reply("missing", null));
    expect(r.cause).toBe("artifact_reference");
    expect(r.status).toBe("missing");
  });

  it("second answer, typed text only: the reason is dropped although the first answer said picture", () => {
    const r = gate([A1, A2], reply("missing", null));
    expect(r.applied).not.toContain("artifact_reference");
    expect(r.cause).toBeNull();
  });

  it("third answer, typed text only, after both: dropped as well", () => {
    const r = gate([A1, A2, A3], reply("missing", null));
    expect(r.applied).not.toContain("artifact_reference");
    expect(r.cause).toBeNull();
  });

  it("a typed answer the model confirms with its own words is confirmed, whatever was said before", () => {
    const span = "we have 6 lessons left and I already know how to solder";
    const r = gate([A1, A2, A3], reply("satisfied", span));
    expect(r.status).toBe("satisfied");
    expect(r.sourceAnswerId).toBe("current");
  });

  it("no hole: a satisfied whose quote is the earlier picture answer is still refused", () => {
    const r = gate([A1, "yes"], reply("satisfied", "it's in the picture"));
    expect(r.status).toBe("missing");
    expect(r.cause).toBe("artifact_reference");
  });

  it("the newest answer points to a picture again: the reason stands", () => {
    const r = gate([A2, "like I said its in the picture"], reply("missing", null));
    expect(r.cause).toBe("artifact_reference");
  });
});
