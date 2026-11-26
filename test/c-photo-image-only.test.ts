import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";

/**
 * Architect's ruling, 2026-11-26 (C packs only): on a checkpoint that only a picture can
 * confirm (C5 whole_solution and details, C2 making_evidence), satisfied needs at least one
 * picture that passed the host's checks. A typed quote alone, however verbatim, is lowered
 * to not confirmed with the existing cause image_count_short ("fewer than N could be
 * counted", true of zero). Declared per pack in input_images.image_only_checkpoints; a
 * board without it (B2, B4, D1) is untouched. Each case has a control that stands.
 */

import { getStagedContentPack, getContentPack, type ContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { relaxForImages } from "@/lib/pipeline";
import { runRules } from "@/lib/rules/engine";
import { applyAnswerGates, reachableAnswerCauses } from "@/lib/answer-merge";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import type { EvidenceImage } from "@/lib/types";

const C5 = getStagedContentPack("C5")!;
const C2 = getStagedContentPack("C2")!;
const C3 = getStagedContentPack("C3")!;

const png = (seed: number) => {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  b[32] = seed;
  return b;
};
const pic = (i: number): EvidenceImage => ({ id: `img${i}`, sha256: createHash("sha256").update(png(i)).digest("hex"), origin: { kind: "pasted", index: i } });
const PICS = [pic(1), pic(2), pic(3)];

const C5_DRAFT = "Final product photos\nThe whole bird feeder is shown from the front and from the side, and the hinge and the roof joint are shown up close.";
const C2_DRAFT = "Technical skills\nI laser cut the two side panels on the laser cutter and drilled the 5 mm holes on the pillar drill. Photos 1 and 2 show the cutting and the drilling.";

type Cell = { span?: string | null; refs?: Array<{ id: string; seen: string }> | null };
function verdict(pack: ContentPack, cells: Record<string, Cell>): AiVerdict {
  return {
    criterion_id: pack.criterion.criterion_id,
    verdicts: pack.criterion.checkpoints.map((c) => ({
      checkpoint_id: c.id,
      verdict: cells[c.id] ? "satisfied" : "missing",
      evidence_span: cells[c.id]?.span ?? null,
      evidence_image_ids: cells[c.id]?.refs ?? null,
      reason_code: null,
      layer1_agreement: true,
      frame_link: "unclear" as const,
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
function scan(pack: ContentPack, text: string, cells: Record<string, Cell>, images?: EvidenceImage[]) {
  const rules = images ? relaxForImages(pack.criterion, runRules(pack.criterion, text)) : runRules(pack.criterion, text);
  const r = mergeVerdicts({ pack, rules, ai: verdict(pack, cells), studentText: text, knownStatuses: {}, ...(images ? { images } : {}) });
  return (id: string) => r.assessments.find((a) => a.pointId === id)!;
}
const S = (id: string) => ({ id, seen: "A clear photo of the part." });

describe("scan: an image-only checkpoint needs a checked picture", () => {
  const quote = "The whole bird feeder is shown from the front and from the side";
  it("C5 whole_solution: a verbatim typed quote and no picture is missing (image_count_short)", () => {
    const row = scan(C5, C5_DRAFT, { whole_solution: { span: quote } })("whole_solution");
    expect(row.status).toBe("missing");
    expect(row.cause).toBe("image_count_short");
  });
  it("C5 details: the same with pictures sent but none cited", () => {
    const row = scan(C5, C5_DRAFT, { details: { span: "the hinge and the roof joint are shown up close" } }, PICS)("details");
    expect(row.status).toBe("missing");
    expect(row.cause).toBe("image_count_short");
  });
  it("C2 making_evidence: a typed quote alone is not confirmed", () => {
    const row = scan(C2, C2_DRAFT, { making_evidence: { span: "Photos 1 and 2 show the cutting and the drilling." } })("making_evidence");
    expect(row.status).toBe("missing");
    expect(row.cause).toBe("image_count_short");
  });
  it("pictures cited but too few stays uncertain (image_count_short), not missing", () => {
    const row = scan(C5, C5_DRAFT, { whole_solution: { refs: [S("img1")] } }, PICS)("whole_solution");
    expect(row.status).toBe("uncertain");
    expect(row.cause).toBe("image_count_short");
  });
  it("control: the same C5 checkpoint with two checked pictures stands", () => {
    expect(scan(C5, C5_DRAFT, { whole_solution: { refs: [S("img1"), S("img2")] } }, PICS)("whole_solution").status).toBe("satisfied");
  });
  it("control: C2 skills_used (text or pictures) stands on a typed quote", () => {
    const row = scan(C2, C2_DRAFT, { skills_used: { span: "I laser cut the two side panels on the laser cutter and drilled the 5 mm holes on the pillar drill." } })("skills_used");
    expect(row.status).toBe("satisfied");
  });
  it("control: B2 (no image-only checkpoints) still stands on a typed quote", () => {
    const b2 = getContentPack("B2")!;
    const text = "Design ideas\nIdea 1 is a folding lamp with a clamp. Idea 2 is a hanging light with a hook.";
    const row = scan(b2, text, { ideas: { span: "Idea 1 is a folding lamp with a clamp. Idea 2 is a hanging light with a hook." } })("ideas");
    expect(row.status).toBe("satisfied");
  });
});

describe("answer: an image-only checkpoint needs a checked picture", () => {
  const ai = (span: string | null, refs: Array<{ id: string; seen: string }> | null = null) =>
    ({ verdict: "satisfied", reason_code: null, frame_link: "unclear", sub_elements: {}, evidence_span: span, evidence_image_ids: refs }) as unknown as AnswerVerdict;
  const gate = (pack: ContentPack, cp: string, a: AnswerVerdict, images?: EvidenceImage[]) =>
    applyAnswerGates({
      checkpointId: cp,
      ai: a,
      answers: [{ id: "current", text: "Photos 1 and 2 show the whole feeder from two sides." }],
      draftText: "",
      frame: null,
      rules: pack.criterion.judgment_rules,
      ...(images ? { images: { sent: images, mayConfirm: true, min: pack.criterion.input_images?.min_images?.[cp] ?? 1 } } : {}),
      imageOnly: pack.criterion.input_images?.image_only_checkpoints?.includes(cp) === true,
    } as Parameters<typeof applyAnswerGates>[0]);
  it("C5 whole_solution: a verbatim quote from the answer alone is missing (image_count_short)", () => {
    const a = gate(C5, "whole_solution", ai("Photos 1 and 2 show the whole feeder from two sides."));
    expect(a.status).toBe("missing");
    expect(a.cause).toBe("image_count_short");
  });
  it("control: the same with two checked pictures stands", () => {
    expect(gate(C5, "whole_solution", ai(null, [S("img1"), S("img2")]), PICS).status).toBe("satisfied");
  });
  it("control: C2 skills_used stands on its quote", () => {
    expect(gate(C2, "skills_used", ai("Photos 1 and 2 show the whole feeder from two sides.")).status).toBe("satisfied");
  });
});

describe("reachable answer causes skip image_count_short where pictures may not confirm", () => {
  it("C3 followed_plan has image_ref_invalid but not image_count_short; works_as_intended has both", () => {
    const got = reachableAnswerCauses(C3.criterion.checkpoints.map((c) => c.id), C3.criterion.judgment_rules, C3.criterion.input_images).map((r) => `${r.pointId}.${r.cause}`);
    expect(got).toContain("followed_plan.image_ref_invalid");
    expect(got).not.toContain("followed_plan.image_count_short");
    expect(got).toContain("works_as_intended.image_count_short");
  });
});
