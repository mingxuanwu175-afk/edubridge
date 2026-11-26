import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";

/**
 * C photo addendum 1, answer pictures (architect, 2026-11-26: option 甲, pictures with an
 * answer count as evidence; the scan's pictures still on the page join them, numbered on).
 * Only a board with input_images.answer_images opens any of it; every check below has its
 * control case, and the switch-off cases show the answer request and prompt as they were.
 */

import { getContentPack, type ContentPack } from "@/content/registry";
import { applyAnswerGates, reachableAnswerCauses } from "@/lib/answer-merge";
import { buildAnswerImageSystemPrompt, buildAnswerSystemPrompt } from "@/lib/ai/answer";
import { buildAnswerImageJsonSchema, buildAnswerJsonSchema, type AnswerVerdict } from "@/lib/ai/answer-schema";
import { buildOfficialAnswerBody, type OfficialAnswerInputs } from "@/lib/answer-request";
import { checkAnswerImages } from "@/lib/image-check";
import { answerRequestImages, type TrayImage } from "@/lib/image-tray";
import { answerImageLabel } from "@/lib/viewmodel";
import { getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import type { AnswerImage, EvidenceImage } from "@/lib/types";

const CP = "ideas";
function board(answer: boolean): ContentPack {
  const pack = getContentPack("B2")!;
  return {
    ...pack,
    criterion: {
      ...pack.criterion,
      input_images: {
        enabled: true,
        max_images: 10,
        image_evidence_checkpoints: [CP],
        image_evidence: "multi",
        min_images: { [CP]: 4 },
        ...(answer ? { answer_images: true } : {}),
      },
      prompts: { ...pack.criterion.prompts, answer_images: { inputs_line: "<<ANSWER INPUTS>>", rule_2_images: "<<ANSWER RULE 2>>" } },
    },
  };
}
const ON = board(true);
const OFF = board(false);

const png = (seed: number) => {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, 800);
  new DataView(b.buffer).setUint32(20, 600);
  b[32] = seed;
  return b;
};
function pic(i: number, attached: boolean): AnswerImage {
  const bytes = png(i);
  return {
    id: `img${i}` as AnswerImage["id"],
    media_type: "image/png",
    data: Buffer.from(bytes).toString("base64"),
    sha256: createHash("sha256").update(bytes).digest("hex"),
    origin: { kind: "pasted", index: i },
    attached,
  };
}
/** two scan pictures still on the page, then three attached: img1-img2, img3-img5 */
const FIVE = [pic(1, false), pic(2, false), pic(3, true), pic(4, true), pic(5, true)];
const meta = (imgs: AnswerImage[]): EvidenceImage[] => imgs.map(({ id, sha256, origin }) => ({ id, sha256, origin }));

const S = (id: string) => ({ id, seen: "A photo of the model's joint." });
function ai(refs: Array<{ id: string; seen: string }> | null, span: string | null = null): AnswerVerdict {
  return { verdict: "satisfied", reason_code: null, frame_link: "unclear", sub_elements: {}, evidence_span: span, evidence_image_ids: refs } as unknown as AnswerVerdict;
}
function gate(refs: Array<{ id: string; seen: string }> | null, opts: { min?: number; mayConfirm?: boolean; images?: boolean; span?: string | null } = {}) {
  return applyAnswerGates({
    checkpointId: CP,
    ai: ai(refs, opts.span ?? null),
    answers: [{ id: "current", text: "See my photos 1 to 4." }],
    draftText: "",
    frame: null,
    rules: ON.criterion.judgment_rules,
    ...(opts.images === false ? {} : { images: { sent: meta(FIVE), mayConfirm: opts.mayConfirm ?? true, min: opts.min ?? 4 } }),
  });
}

describe("answer pictures: the host's checks (gate 1b)", () => {
  it("control: two scan pictures and two attached reach min_images 4 together and stand", () => {
    const a = gate([S("img1"), S("img2"), S("img3"), S("img5")]);
    expect(a.status).toBe("satisfied");
    expect(a.images?.map((i) => i.id)).toEqual(["img1", "img2", "img3", "img5"]);
    expect(a.span).toBeNull();
  });
  it("an id not sent with this answer: missing, image_ref_invalid", () => {
    const a = gate([S("img1"), S("img2"), S("img3"), S("img9")]);
    expect(a.status).toBe("missing");
    expect(a.cause).toBe("image_ref_invalid");
  });
  it("a picture cited twice: missing, image_ref_invalid", () => {
    const a = gate([S("img1"), S("img2"), S("img3"), S("img3")]);
    expect(a.status).toBe("missing");
    expect(a.cause).toBe("image_ref_invalid");
  });
  it("fewer than min_images: missing, image_count_short (control: min 3 lets the same three stand)", () => {
    expect(gate([S("img1"), S("img3"), S("img4")]).cause).toBe("image_count_short");
    expect(gate([S("img1"), S("img3"), S("img4")], { min: 3 }).status).toBe("satisfied");
  });
  it("a picture without its line counts as not cited", () => {
    const a = gate([S("img1"), S("img2"), S("img3"), { id: "img4", seen: "" }]);
    expect(a.cause).toBe("image_count_short");
  });
  it("a checkpoint pictures may not confirm: missing, image_ref_invalid", () => {
    expect(gate([S("img1"), S("img2"), S("img3"), S("img4")], { mayConfirm: false }).cause).toBe("image_ref_invalid");
  });
  it("without pictures on the request the gate cannot run: a quote-less satisfied fails as before", () => {
    const a = gate([S("img1"), S("img2"), S("img3"), S("img4")], { images: false });
    expect(a.status).toBe("missing");
    expect(a.cause).toBe("span_verification_failed");
  });
  it("a verbatim quote still stands by itself, pictures or not", () => {
    expect(gate(null, { span: "See my photos 1 to 4." }).status).toBe("satisfied");
  });
  it("the picture causes are reachable only on a board with answer_images (so its copy is required there)", () => {
    const ids = ON.criterion.checkpoints.map((c) => c.id);
    const on = reachableAnswerCauses(ids, ON.criterion.judgment_rules, ON.criterion.input_images).map((r) => r.cause);
    const off = reachableAnswerCauses(ids, OFF.criterion.judgment_rules, OFF.criterion.input_images).map((r) => r.cause);
    expect(on).toContain("image_count_short");
    expect(on).toContain("image_ref_invalid");
    expect(off).not.toContain("image_count_short");
    expect(off).not.toContain("image_ref_invalid");
  });
});

describe("answer pictures: the route's check", () => {
  it("a board without answer_images refuses any picture on an answer", () => {
    expect(checkAnswerImages(OFF.criterion, FIVE).ok).toBe(false);
    expect(checkAnswerImages(OFF.criterion, undefined).ok).toBe(true);
  });
  it("scan pictures first, then at most three attached, ids in order", () => {
    expect(checkAnswerImages(ON.criterion, FIVE).ok).toBe(true);
    expect(checkAnswerImages(ON.criterion, [...FIVE, pic(6, true)]).ok).toBe(false);
    expect(checkAnswerImages(ON.criterion, [pic(1, true), pic(2, false)]).ok).toBe(false);
    expect(checkAnswerImages(ON.criterion, [pic(2, false)]).ok).toBe(false);
  });
});

describe("answer pictures: the prompt and schema change only with pictures", () => {
  it("the picture prompt is the text prompt with the pack's lines and one schema line added", () => {
    const text = buildAnswerSystemPrompt(ON.criterion);
    const withImages = buildAnswerImageSystemPrompt(ON.criterion, ["img1", "img2", "img3"]);
    expect(withImages).toContain("<<ANSWER INPUTS>>\n<<ANSWER RULE 2>>");
    expect(withImages).toContain('"evidence_image_ids": [{ "id": "img1" | "img2" | "img3", "seen": string }] | null,');
    const stripped = withImages
      .replace("\n<<ANSWER INPUTS>>\n<<ANSWER RULE 2>>\n", "")
      .replace(/ {2}"evidence_image_ids".*\n {2}\/\/ evidence_image_ids.*\n/, "");
    expect(stripped).toBe(text);
  });
  it("the picture schema adds evidence_image_ids just before evidence_span, which stays last", () => {
    const s = buildAnswerImageJsonSchema([], { evidenceRole: false }, ["img1", "img2"]) as { required: string[]; properties: Record<string, unknown> };
    const keys = Object.keys(s.properties);
    expect(keys.slice(-2)).toEqual(["evidence_image_ids", "evidence_span"]);
    expect(s.required).toContain("evidence_image_ids");
    expect(JSON.stringify(buildAnswerJsonSchema([], { evidenceRole: false }))).not.toContain("evidence_image_ids");
  });
});

describe("answer pictures: the page", () => {
  const inputs = (images?: AnswerImage[]): OfficialAnswerInputs => ({
    criterionId: "B2", pointId: CP, questionId: "q01", answer: "a", draftText: "d", knownStatuses: {}, targetLabels: {}, boardCauses: null,
    projectFrame: null, priorAnswers: [], generationAttempts: [], targetSubId: null, boardSubElements: {},
    questionHistory: { askedIds: [], perPoint: {} } as unknown as OfficialAnswerInputs["questionHistory"], lang: "en", mock: false,
    ...(images ? { images } : {}),
  });
  it("no pictures: the answer body has no images key (the request as it was)", () => {
    expect(Object.keys(buildOfficialAnswerBody(inputs()))).not.toContain("images");
    expect(JSON.stringify(buildOfficialAnswerBody(inputs()))).toBe(JSON.stringify(buildOfficialAnswerBody(inputs(undefined))));
    expect(buildOfficialAnswerBody(inputs(FIVE)).images).toHaveLength(5);
  });
  it("the request numbers scan pictures first, then attached, on from there", () => {
    const tray = (n: number, k: string): TrayImage[] =>
      Array.from({ length: n }, (_, i) => ({ key: `${k}${i}`, origin: { kind: "pasted", index: i + 1 }, ticked: true, data: "AAAA", sha256: `${k}${i}`.padEnd(64, "0"), bytes: 3 }));
    const got = answerRequestImages(tray(2, "s"), tray(3, "a"))!;
    expect(got.map((i) => `${i.id}:${i.attached}`)).toEqual(["img1:false", "img2:false", "img3:true", "img4:true", "img5:true"]);
    expect(answerRequestImages([], [])).toBeUndefined();
  });
  it("the entry is offered only on a board with answer_images", () => {
    const on = buildChrome(ON, "zh") as { images?: { answer?: true } };
    const off = buildChrome(OFF, "zh") as { images?: { answer?: true } };
    expect(on.images?.answer).toBe(true);
    expect(off.images?.answer).toBeUndefined();
    const b2 = buildChrome(getContentPack("B2")!, "zh") as { images?: { answer?: true } };
    expect(b2.images?.answer).toBeUndefined();
  });
  it("the evidence line names attached pictures as attached and scan pictures as before", () => {
    const zh = getUiCopy("zh");
    const imgs = meta(FIVE);
    expect(answerImageLabel(imgs.slice(2, 4), ["img3", "img4", "img5"], zh)).toBe("依据：你附在回答里的第 1、2 张图");
    expect(answerImageLabel(imgs.slice(0, 2), ["img3", "img4", "img5"], zh)).toBe("依据：你添加的第 1、2 张图");
    expect(answerImageLabel([imgs[0], imgs[3]], ["img3", "img4", "img5"], zh)).toBe("依据：你添加的第 1 张图、你附在回答里的第 2 张图");
  });
});
