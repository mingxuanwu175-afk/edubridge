import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";

/**
 * Architect's ruling, 2026-11-26 (C text exams, item 1): a dot that only a picture can supply
 * (C2 process_image; C5 complete, angles, close_up) is lit on the scan and answer paths only
 * by a valid picture citation. Typed text never lights it; with no valid picture it is cleared
 * to absent. Declared per pack in input_images.image_only_dots; C2 and C5 only. Each case has
 * a control that stands.
 */

import { getStagedContentPack, getContentPack, type ContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { relaxForImages } from "@/lib/pipeline";
import { runRules } from "@/lib/rules/engine";
import { applyAnswerGates } from "@/lib/answer-merge";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import type { EvidenceImage } from "@/lib/types";

const pack = (id: string) => (getContentPack(id) ?? getStagedContentPack(id))!;
const C2 = pack("C2");
const C5 = pack("C5");

const png = (seed: number) => {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  b[32] = seed;
  return b;
};
const pic = (i: number): EvidenceImage => ({ id: `img${i}`, sha256: createHash("sha256").update(png(i)).digest("hex"), origin: { kind: "pasted", index: i } });
const PICS = [pic(1), pic(2), pic(3)];
const S = (id: string) => ({ id, seen: "A clear photo of the part." });

const C5_DRAFT = "Final product photos\nThe whole bird feeder is shown from the front and from the side, and the hinge and the roof joint are shown up close.";
const C2_DRAFT = "Technical skills\nI laser cut the two side panels on the laser cutter and drilled the 5 mm holes on the pillar drill. Photos 1 and 2 show the cutting and the drilling.";

type Cell = { verdict?: "satisfied" | "uncertain" | "missing"; span?: string | null; refs?: Array<{ id: string; seen: string }> | null };
function verdict(p: ContentPack, cells: Record<string, Cell>): AiVerdict {
  return {
    criterion_id: p.criterion.criterion_id,
    verdicts: p.criterion.checkpoints.map((c) => ({
      checkpoint_id: c.id,
      verdict: cells[c.id]?.verdict ?? (cells[c.id] ? "satisfied" : "missing"),
      evidence_span: cells[c.id]?.span ?? null,
      evidence_image_ids: cells[c.id]?.refs ?? null,
      reason_code: null,
      layer1_agreement: true,
      frame_link: "unclear" as const,
      // the model reports every dot present, as the C5 and C2 answer records did on typed text
      sub_elements: Object.fromEntries((c.sub_elements ?? []).map((s) => [s.id, "present" as const])),
    })),
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: "unclear",
    project_frame: { user_span: null, problem_span: null },
    priority_checkpoint_id: null,
    next_question_id: null,
  } as unknown as AiVerdict;
}
function dots(p: ContentPack, text: string, cells: Record<string, Cell>, id: string, images?: EvidenceImage[]) {
  const rules = images ? relaxForImages(p.criterion, runRules(p.criterion, text)) : runRules(p.criterion, text);
  const r = mergeVerdicts({ pack: p, rules, ai: verdict(p, cells), studentText: text, knownStatuses: {}, ...(images ? { images } : {}) });
  return r.assessments.find((a) => a.pointId === id)!.subElements;
}

describe("the declaration", () => {
  it("C2 and C5 declare exactly the picture-only dots", () => {
    expect(C2.criterion.input_images?.image_only_dots).toEqual(["sub:making_evidence.process_image"]);
    expect(C5.criterion.input_images?.image_only_dots).toEqual(["sub:whole_solution.complete", "sub:whole_solution.angles", "sub:details.close_up"]);
  });
  it("no other pack declares it", () => {
    for (const id of ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C3", "C4", "D1", "D2", "D3", "D4"]) {
      const p = getContentPack(id) ?? getStagedContentPack(id);
      if (p) expect(p.criterion.input_images?.image_only_dots, id).toBeUndefined();
    }
  });
});

describe("scan: typed text never lights a picture-only dot", () => {
  it("C5 whole_solution, typed quote, no pictures: complete and angles are absent", () => {
    const d = dots(C5, C5_DRAFT, { whole_solution: { span: "The whole bird feeder is shown from the front and from the side" } }, "whole_solution");
    expect(d["sub:whole_solution.complete"]).toBe("absent");
    expect(d["sub:whole_solution.angles"]).toBe("absent");
  });
  it("C5 details, missing with the dot reported present and pictures sent but none cited: close_up is absent", () => {
    const d = dots(C5, C5_DRAFT, { details: { verdict: "missing" } }, "details", PICS);
    expect(d["sub:details.close_up"]).toBe("absent");
  });
  it("C2 making_evidence typed: process_image absent, tied_to_skill as the model said", () => {
    const d = dots(C2, C2_DRAFT, { making_evidence: { span: "Photos 1 and 2 show the cutting and the drilling." } }, "making_evidence");
    expect(d["sub:making_evidence.process_image"]).toBe("absent");
    expect(d["sub:making_evidence.tied_to_skill"]).toBe("present");
  });
  it("C5 with an invalid citation (a picture not sent): the dots are absent", () => {
    const d = dots(C5, C5_DRAFT, { whole_solution: { refs: [S("img7"), S("img8")] } }, "whole_solution", PICS);
    expect(d["sub:whole_solution.complete"]).toBe("absent");
  });
  it("control: two checked pictures on C5 whole_solution keep both dots", () => {
    const d = dots(C5, C5_DRAFT, { whole_solution: { refs: [S("img1"), S("img2")] } }, "whole_solution", PICS);
    expect(d["sub:whole_solution.complete"]).toBe("present");
    expect(d["sub:whole_solution.angles"]).toBe("present");
  });
  it("control: one checked picture of two (too few) still is a valid citation and keeps the dots", () => {
    const d = dots(C5, C5_DRAFT, { whole_solution: { refs: [S("img1")] } }, "whole_solution", PICS);
    expect(d["sub:whole_solution.complete"]).toBe("present");
  });
  it("control: C2 skills_used dots are not touched", () => {
    const d = dots(C2, C2_DRAFT, { skills_used: { span: "I laser cut the two side panels on the laser cutter and drilled the 5 mm holes on the pillar drill." } }, "skills_used");
    expect(d["sub:skills_used.technique"]).toBe("present");
    expect(d["sub:skills_used.on_which_part"]).toBe("present");
  });
});

describe("answer: typed text never lights a picture-only dot", () => {
  const ai = (verdictV: "satisfied" | "missing", span: string | null, refs: Array<{ id: string; seen: string }> | null, cp: string, p: ContentPack) =>
    ({
      verdict: verdictV,
      reason_code: null,
      frame_link: "unclear",
      sub_elements: Object.fromEntries((p.criterion.checkpoints.find((c) => c.id === cp)!.sub_elements ?? []).map((s) => [s.id, "present"])),
      evidence_span: span,
      evidence_image_ids: refs,
    }) as unknown as AnswerVerdict;
  const gate = (p: ContentPack, cp: string, a: AnswerVerdict, text: string, images?: EvidenceImage[]) =>
    applyAnswerGates({
      checkpointId: cp,
      ai: a,
      answers: [{ id: "current", text }],
      draftText: "",
      frame: null,
      rules: p.criterion.judgment_rules,
      ...(images ? { images: { sent: images, mayConfirm: true, min: p.criterion.input_images?.min_images?.[cp] ?? 1 } } : {}),
      imageOnly: p.criterion.input_images?.image_only_checkpoints?.includes(cp) === true,
      ...(p.criterion.input_images?.image_only_dots ? { imageOnlyDots: p.criterion.input_images.image_only_dots } : {}),
    } as Parameters<typeof applyAnswerGates>[0]);
  const DESC = "The first close-up shows the finger joint where the back slots into the base.";
  it("C5 details, typed description: missing and close_up absent", () => {
    const a = gate(C5, "details", ai("satisfied", DESC, null, "details", C5), DESC);
    expect(a.status).toBe("missing");
    expect(a.subElements["sub:details.close_up"]).toBe("absent");
  });
  it("C5 whole_solution, model says missing with dots present: dots absent", () => {
    const a = gate(C5, "whole_solution", ai("missing", null, null, "whole_solution", C5), DESC);
    expect(a.subElements["sub:whole_solution.complete"]).toBe("absent");
    expect(a.subElements["sub:whole_solution.angles"]).toBe("absent");
  });
  it("C2 making_evidence typed: process_image absent, tied_to_skill as the model said", () => {
    const a = gate(C2, "making_evidence", ai("satisfied", "Photo 1 shows me laser cutting the panels.", null, "making_evidence", C2), "Photo 1 shows me laser cutting the panels.");
    expect(a.subElements["sub:making_evidence.process_image"]).toBe("absent");
    expect(a.subElements["sub:making_evidence.tied_to_skill"]).toBe("present");
  });
  it("control: two checked pictures on C5 details keep close_up and stand", () => {
    const a = gate(C5, "details", ai("satisfied", null, [S("img1"), S("img2")], "details", C5), "See the photos.", PICS);
    expect(a.status).toBe("satisfied");
    expect(a.subElements["sub:details.close_up"]).toBe("present");
  });
  it("control: C2 skills_used dots are not touched", () => {
    const a = gate(C2, "skills_used", ai("satisfied", "I laser cut the panels.", null, "skills_used", C2), "I laser cut the panels.");
    expect(a.subElements["sub:skills_used.technique"]).toBe("present");
  });
});
