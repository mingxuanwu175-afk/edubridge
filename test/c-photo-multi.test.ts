import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";

/**
 * C photo addendum 1 (option 甲): several pictures per tick, opened per pack. Every host
 * check is driven through the real merge on a board given `image_evidence: "multi"` here
 * (no board in content has it yet; the C boards stay staged until real photos arrive),
 * and every check has its control case: the same verdict with only that one thing put
 * right comes back satisfied, so each refusal is that check biting and nothing else.
 */

import { getContentPack, type ContentPack } from "@/content/registry";
import { buildImageSystemPrompt } from "@/lib/ai/image-prompt";
import { buildImageVerdictJsonSchema, buildMultiImageVerdictJsonSchema, buildMultiImageVerdictSchema, type AiVerdict } from "@/lib/ai/schema";
import { mergeVerdicts } from "@/lib/merge";
import { relaxForImages } from "@/lib/pipeline";
import { runRules } from "@/lib/rules/engine";
import { carriedEvidenceImages, carriedPointIds } from "@/lib/carry";
import { CriterionSchema, type AnalyzeImage } from "@/lib/types";
import { checkImages } from "@/lib/image-check";

const FRAG = { inputs_line: "<<INPUTS LINE>>", rule_2_images: "<<RULE 2 IMAGES>>", rule_7_images: "<<RULE 7 IMAGES>>" };

function multi(id: string, cp: string, max = 10, min = 2): ContentPack {
  const pack = getContentPack(id)!;
  return {
    ...pack,
    criterion: {
      ...pack.criterion,
      input_images: { enabled: true, max_images: max, image_evidence_checkpoints: [cp], image_evidence: "multi", min_images: { [cp]: min } },
      prompts: { ...pack.criterion.prompts, scan_images: FRAG },
    },
  };
}
const PACK = multi("B2", "ideas");

const png = (seed: number) => {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, 800);
  new DataView(b.buffer).setUint32(20, 600);
  b[32] = seed;
  return b;
};
function image(i: number): AnalyzeImage {
  const bytes = png(i);
  return {
    id: `img${i}` as AnalyzeImage["id"],
    media_type: "image/png",
    data: Buffer.from(bytes).toString("base64"),
    sha256: createHash("sha256").update(bytes).digest("hex"),
    origin: { kind: "pasted", index: i },
  };
}
const THREE = [image(1), image(2), image(3)];
const DRAFT = "Design ideas\nIdea 1 is a folding lamp. Idea 2 is a hanging light. Both can be made in the workshop.";

type Ref = { id: string; seen: string };
function verdict(pack: ContentPack, refs: Ref[] | null): AiVerdict {
  const ordered = pack.criterion.checkpoints.slice().sort((a, b) => a.order - b.order);
  return {
    criterion_id: pack.criterion.criterion_id,
    verdicts: ordered.map((c) => ({
      checkpoint_id: c.id,
      verdict: c.id === "ideas" ? "satisfied" : "missing",
      evidence_span: null,
      evidence_image_ids: c.id === "ideas" ? refs : null,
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
function ideas(refs: Ref[] | null, pack = PACK, images: AnalyzeImage[] = THREE) {
  const rules = relaxForImages(pack.criterion, runRules(pack.criterion, DRAFT));
  const meta = images.map(({ id, sha256, origin }) => ({ id, sha256, origin }));
  const r = mergeVerdicts({ pack, studentText: DRAFT, rules, ai: verdict(pack, refs), knownStatuses: {}, images: meta });
  return r.assessments.find((a) => a.pointId === "ideas")!;
}
const S = (id: string) => ({ id, seen: "A photo of the prototype's hinge." });

describe("C photo addendum 1: the host's checks on a multi-picture tick", () => {
  it("control: two distinct sent pictures, each with its line, meet min_images 2 and stand", () => {
    const a = ideas([S("img1"), S("img3")]);
    expect(a.status).toBe("satisfied");
    expect(a.evidenceImages?.map((i) => i.id)).toEqual(["img1", "img3"]);
    expect(a.evidenceImage).toBeUndefined();
  });
  it("an id this scan did not send: not satisfied, image_ref_invalid", () => {
    const a = ideas([S("img1"), S("img7")]);
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("image_ref_invalid");
  });
  it("the same picture cited twice: not satisfied, image_ref_invalid", () => {
    const a = ideas([S("img2"), S("img2")]);
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("image_ref_invalid");
  });
  it("fewer pictures than min_images: not satisfied, image_count_short (control: min 1 lets the same one stand)", () => {
    const a = ideas([S("img1")]);
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("image_count_short");
    expect(ideas([S("img1")], multi("B2", "ideas", 10, 1)).status).toBe("satisfied");
  });
  it("a picture without its line on what it shows counts as not cited, so two become one: image_count_short", () => {
    const a = ideas([S("img1"), { id: "img2", seen: "  " }]);
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("image_count_short");
  });
  it("a one-picture board never reads evidence_image_ids", () => {
    const pack = getContentPack("B2")!;
    const single = { ...pack, criterion: { ...pack.criterion, input_images: { enabled: true, max_images: 6, image_evidence_checkpoints: ["ideas"] }, prompts: { ...pack.criterion.prompts, scan_images: FRAG } } };
    expect(ideas([S("img1"), S("img2")], single).status).not.toBe("satisfied");
  });
});

describe("C photo addendum 1: ids, schema and prompt are per pack", () => {
  const enumOf = (s: Record<string, unknown>) =>
    (s as { properties: { verdicts: { items: { properties: { evidence_image_ids: { anyOf: [{ items: { properties: { id: { enum: string[] } } } }] } } } } } })
      .properties.verdicts.items.properties.evidence_image_ids.anyOf[0].items.properties.id.enum;
  it("the wire enum is this board's own img1..img<max>", () => {
    expect(enumOf(buildMultiImageVerdictJsonSchema(PACK.criterion))).toEqual(["img1", "img2", "img3", "img4", "img5", "img6", "img7", "img8", "img9", "img10"]);
    expect(enumOf(buildMultiImageVerdictJsonSchema(multi("B2", "ideas", 4, 2).criterion))).toEqual(["img1", "img2", "img3", "img4"]);
  });
  it("evidence_image_ids is required and sits right after evidence_span; the one-picture field is absent", () => {
    const items = (buildMultiImageVerdictJsonSchema(PACK.criterion) as { properties: { verdicts: { items: { required: string[]; properties: Record<string, unknown> } } } }).properties.verdicts.items;
    const keys = Object.keys(items.properties);
    expect(keys[keys.indexOf("evidence_span") + 1]).toBe("evidence_image_ids");
    expect(items.required).toContain("evidence_image_ids");
    expect(keys).not.toContain("evidence_image_id");
  });
  it("the one-picture schema still names exactly img1..img6", () => {
    const single = { ...PACK.criterion, input_images: { enabled: true, max_images: 6, image_evidence_checkpoints: ["ideas"] } };
    const s = buildImageVerdictJsonSchema(single) as { properties: { verdicts: { items: { properties: { evidence_image_id: { anyOf: [{ enum: string[] }] } } } } } };
    expect(s.properties.verdicts.items.properties.evidence_image_id.anyOf[0].enum).toEqual(["img1", "img2", "img3", "img4", "img5", "img6"]);
  });
  it("the multi prompt names the board's ids and the seen rule; it has no one-picture line", () => {
    const p = buildImageSystemPrompt(PACK.criterion);
    expect(p).toContain('"evidence_image_ids": [{ "id": "img1" | "img2" | "img3" | "img4" | "img5" | "img6" | "img7" | "img8" | "img9" | "img10", "seen": string }] | null,');
    expect(p).toContain("at most 25 words");
    expect(p).not.toContain('"evidence_image_id":');
  });
  it("the validator refuses a reply without evidence_image_ids (evidence, never defaulted)", () => {
    const v = verdict(PACK, [S("img1")]) as unknown as { verdicts: Record<string, unknown>[] };
    expect(buildMultiImageVerdictSchema(PACK.criterion).safeParse(v).success).toBe(true);
    delete v.verdicts[0].evidence_image_ids;
    expect(buildMultiImageVerdictSchema(PACK.criterion).safeParse(v).success).toBe(false);
  });
  it("more than 6 pictures, or min_images, without multi is refused by the pack schema", () => {
    const base = getContentPack("B2")!.criterion;
    const bad = (input_images: unknown) => CriterionSchema.safeParse({ ...base, input_images }).success;
    expect(bad({ enabled: true, max_images: 10, image_evidence_checkpoints: ["ideas"] })).toBe(false);
    expect(bad({ enabled: true, max_images: 6, image_evidence_checkpoints: ["ideas"], min_images: { ideas: 2 } })).toBe(false);
    expect(bad({ enabled: true, max_images: 10, image_evidence_checkpoints: ["ideas"], image_evidence: "multi", min_images: { ideas: 11 } })).toBe(false);
    expect(bad({ enabled: true, max_images: 10, image_evidence_checkpoints: ["ideas"], image_evidence: "multi", min_images: { ideas: 2 } })).toBe(true);
  });
  it("the route takes up to the board's own max: 10 on a multi board, 6 on a one-picture board", () => {
    const ten = Array.from({ length: 10 }, (_, i) => image(i + 1));
    expect(checkImages(PACK.criterion, ten).ok).toBe(true);
    const single = { ...PACK.criterion, input_images: { enabled: true, max_images: 6, image_evidence_checkpoints: ["ideas"] } };
    expect(checkImages(single, ten).ok).toBe(false);
  });
});

describe("C photo addendum 1: carry needs every picture back", () => {
  const prev = { pointId: "ideas", status: "satisfied" as const, evidenceQuote: null, evidenceSentence: null, contentVersion: PACK.criterion.content_version, evidenceImageShas: [THREE[0].sha256, THREE[2].sha256] };
  it("all pictures sent again (any ids): carried, with this scan's ids", () => {
    const again = [image(3), image(1)].map((img, i) => ({ ...img, id: `img${i + 1}` as AnalyzeImage["id"] }));
    expect(carriedPointIds(PACK.criterion, [prev], DRAFT, again.map((i) => i.sha256)).has("ideas")).toBe(true);
    expect(carriedEvidenceImages(prev, again)?.map((i) => i.id)).toEqual(["img2", "img1"]);
  });
  it("one picture missing: not carried", () => {
    expect(carriedPointIds(PACK.criterion, [prev], DRAFT, [THREE[0].sha256]).has("ideas")).toBe(false);
    expect(carriedEvidenceImages(prev, [THREE[0]])).toBeUndefined();
  });
});
