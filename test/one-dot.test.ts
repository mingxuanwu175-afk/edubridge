import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy, type ContentPack } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import type { AnalysisResult } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * A2 code order, item 9: a checkpoint with exactly one dot. When that dot is
 * lit and the row is not confirmed, a sentence that denies the dot (or says
 * the scan could not tell, model_uncertain) would contradict the mark; the row
 * says instead "confirmed from what you have written: X; the checkpoint as a
 * whole isn't confirmed yet". Through the real view model and row choice, on a
 * synthetic pack: A1's, with the context checkpoint cut to one dot (place).
 */

const ui = getUiCopy("en");
const PLACE = "sub:context.place";
const NAMED = "sub:persona.named_user";
const ATTR = "sub:persona.distinguishing_attribute";

function synthetic(denies: Record<string, string[]>): ContentPack {
  const p = structuredClone(getContentPack("A1")!);
  const ctx = p.criterion.checkpoints.find((c) => c.id === "context")!;
  ctx.sub_elements = ctx.sub_elements!.filter((s) => s.id === PLACE);
  Object.assign(p.feedback.rationale_denies!, denies);
  return p;
}

type Assess = AnalysisResult["assessments"][number];
/** A scan result whose `pointId` row is replaced by the given fields. */
function rowFor(p: ContentPack, pointId: string, over: Partial<Assess>) {
  const base = runMockScan(p, FIXTURES.find((f) => f.id === "F4_full_pass")!.text, {}, "en");
  const result: AnalysisResult = {
    ...base,
    assessments: base.assessments.map((a) => (a.pointId === pointId ? { ...a, status: "uncertain", evidenceQuote: null, ...over } : a)),
  };
  return buildScanViewModel(p, ui, result, "en").rows.find((r) => r.pointId === pointId)!;
}
const NEW = (label: string) => ui.checklist.sub_element_whole_unconfirmed.replace("{landed}", label);

describe("a one-dot checkpoint whose dot is lit while the row is not confirmed", () => {
  it("the sentence denies the dot: the row says the dot is confirmed and the whole is not", () => {
    const p = synthetic({ "by_cause.context.artifact_reference": [PLACE] });
    const row = rowFor(p, "context", { cause: "artifact_reference", rationaleKey: "by_cause.context.artifact_reference", subElements: { [PLACE]: "present" } });
    const label = row.subElementsDefined![0].label;
    expect(checklistRowRationale(row)).toBe(NEW(label));
  });

  it("the cause is model_uncertain: the same", () => {
    const p = synthetic({ "by_cause.context.model_uncertain": [] });
    const row = rowFor(p, "context", { cause: "model_uncertain", rationaleKey: "by_cause.context.model_uncertain", subElements: { [PLACE]: "present" } });
    expect(checklistRowRationale(row)).toBe(NEW(row.subElementsDefined![0].label));
  });

  it("a cause sentence that does not deny the dot stays", () => {
    const p = synthetic({ "by_cause.context.artifact_reference": [] });
    const row = rowFor(p, "context", { cause: "artifact_reference", rationaleKey: "by_cause.context.artifact_reference", subElements: { [PLACE]: "present" } });
    expect(row.rationaleWholeUnconfirmed).toBeUndefined();
    expect(checklistRowRationale(row)).toBe(row.rationale);
  });

  it("the dot is not lit: the row's own sentence stays", () => {
    const p = synthetic({ "by_cause.context.artifact_reference": [PLACE] });
    const row = rowFor(p, "context", { cause: "artifact_reference", rationaleKey: "by_cause.context.artifact_reference", subElements: { [PLACE]: "absent" } });
    expect(checklistRowRationale(row)).toBe(row.rationale);
  });

  it("a two-dot row is untouched: one lit, one not, model_uncertain, the sentence denying neither, reaches its own sentence", () => {
    const p = synthetic({ "by_cause.persona.model_uncertain": [] });
    const row = rowFor(p, "persona", {
      cause: "model_uncertain",
      rationaleKey: "by_cause.persona.model_uncertain",
      subElements: { [NAMED]: "present", [ATTR]: "absent" },
    });
    expect(row.subElementsDefined!.map((d) => d.id)).toEqual([NAMED, ATTR]); // the lit dot is the first
    expect("rationaleWholeUnconfirmed" in row).toBe(false);
    expect(checklistRowRationale(row)).toBe(row.rationale);
  });

  it("A1's rows never carry the key: every A1 checkpoint has two dots", () => {
    const a1 = getContentPack("A1")!;
    for (const cause of ["model_uncertain", "artifact_reference"] as const) {
      for (const c of a1.criterion.checkpoints) {
        const row = rowFor(a1, c.id, { cause, rationaleKey: `by_cause.${c.id}.${cause}`, subElements: {} });
        expect("rationaleWholeUnconfirmed" in row, `${c.id} ${cause}`).toBe(false);
      }
    }
  });
});
