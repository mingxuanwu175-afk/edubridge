import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";

/**
 * F11 reading pictures, phase 0: the judgment side, on code where no board takes pictures.
 * Each picture rule is driven through the real builders and the real merge, with a board
 * whose pack is given `input_images` here (the switch in content stays off), and each has
 * a case it must catch.
 */

const captured: Record<string, unknown>[] = [];
let reply: () => unknown = () => {
  throw new Error("no reply queued");
};
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          captured.push(structuredClone(params));
          return { content: [{ type: "text", text: JSON.stringify(reply()) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy, type ContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildImageSystemPrompt, buildImageUserContent } from "@/lib/ai/image-prompt";
import { buildImageVerdictJsonSchema, buildImageVerdictSchema, buildVerdictJsonSchema, type AiVerdict } from "@/lib/ai/schema";
import { clearVerdictCache, verdictCacheKey } from "@/lib/ai/cache";
import { callAnalysis } from "@/lib/ai/analyze";
import { mergeVerdicts } from "@/lib/merge";
import { relaxForImages, runQuickScan } from "@/lib/pipeline";
import { runRules } from "@/lib/rules/engine";
import { carriedPointIds } from "@/lib/carry";
import { resolveRationale } from "@/lib/copy";
import { buildScanViewModel } from "@/lib/viewmodel";
import { POST as analyzePOST } from "@/app/api/analyze/route";
import type { AnalyzeImage, EvidenceImage, FeedbackPack } from "@/lib/types";

const BOARDS = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"];
/** the boards switched on for pictures: B2 (phase 1), B4 and D1 (supplement 1) */
const ON = ["B2", "B4", "D1"];
const FRAG = { inputs_line: "<<INPUTS LINE>>", rule_2_images: "<<RULE 2 IMAGES>>", rule_7_images: "<<RULE 7 IMAGES>>" };

/** a board with pictures switched on here, never in content */
function withPictures(id: string, checkpoints: string[]): ContentPack {
  const pack = getContentPack(id)!;
  return {
    ...pack,
    criterion: {
      ...pack.criterion,
      input_images: { enabled: true, max_images: 6, image_evidence_checkpoints: checkpoints },
      prompts: { ...pack.criterion.prompts, scan_images: FRAG },
    },
  };
}
const B2 = withPictures("B2", ["ideas", "features"]);
const png = (seed: number) => {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, 800);
  new DataView(b.buffer).setUint32(20, 600);
  b[32] = seed;
  return b;
};
function image(i: number, origin: AnalyzeImage["origin"] = { kind: "pasted", index: i }): AnalyzeImage {
  const bytes = png(i);
  return { id: `img${i}` as AnalyzeImage["id"], media_type: "image/png", data: Buffer.from(bytes).toString("base64"), sha256: createHash("sha256").update(bytes).digest("hex"), origin };
}
const meta = (imgs: AnalyzeImage[]): EvidenceImage[] => imgs.map(({ id, sha256, origin }) => ({ id, sha256, origin }));

const DRAFT = [
  "Design ideas",
  "Idea 1 is a folding desk lamp with a clamp, made of bent aluminium sheet, so it fits on a narrow bunk bed rail.",
  "Idea 2 is a rechargeable reading light that hangs from a hook, with a soft silicone shade.",
  "Both ideas can be made in the school workshop because the parts are cut on the laser cutter.",
].join("\n");

type Cell = { v: "satisfied" | "uncertain" | "missing"; span?: string | null; img?: string | null; rc?: string | null };
function verdict(pack: ContentPack, cells: Record<string, Cell>, withImageField = true): AiVerdict {
  const ordered = pack.criterion.checkpoints.slice().sort((a, b) => a.order - b.order);
  return {
    criterion_id: pack.criterion.criterion_id,
    verdicts: ordered.map((c) => {
      const cell = cells[c.id] ?? { v: "missing" };
      return {
        checkpoint_id: c.id,
        verdict: cell.v,
        evidence_span: cell.span ?? null,
        ...(withImageField ? { evidence_image_id: cell.img ?? null } : {}),
        reason_code: cell.rc ?? null,
        layer1_agreement: true,
        frame_link: "unclear" as const,
        // every half present, so the dots rule (satisfied_needs_present_dots) lets a satisfied stand
        sub_elements: Object.fromEntries((c.sub_elements ?? []).map((s) => [s.id, "present" as const])),
      };
    }),
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: "unclear",
    project_frame: { user_span: null, problem_span: null },
    priority_checkpoint_id: null,
    next_question_id: null,
  } as AiVerdict;
}
const merge = (pack: ContentPack, ai: AiVerdict, imgs?: AnalyzeImage[], text = DRAFT) =>
  mergeVerdicts({ pack, rules: imgs ? relaxForImages(pack.criterion, runRules(pack.criterion, text)) : runRules(pack.criterion, text), ai, studentText: text, knownStatuses: {}, ...(imgs ? { images: meta(imgs) } : {}) });
const row = (r: ReturnType<typeof merge>, id: string) => r.assessments.find((a) => a.pointId === id)!;

beforeEach(() => {
  clearVerdictCache();
  captured.length = 0;
  vi.stubEnv("ANALYSIS_MODEL", "claude-sonnet-5");
  vi.stubEnv("MOCK_MODE", "0");
});

describe("the picture prompt: the text prompt with exactly three places changed", () => {
  for (const id of BOARDS) {
    it(`${id}: every anchor found once; take the changes out and the text prompt is back, byte for byte`, () => {
      const pack = withPictures(id, []);
      const text = buildSystemPrompt(pack.criterion);
      const img = buildImageSystemPrompt(pack.criterion);
      expect(img.split(FRAG.inputs_line)).toHaveLength(2);
      expect(img.split(FRAG.rule_2_images)).toHaveLength(2);
      expect(img.split(FRAG.rule_7_images)).toHaveLength(2);
      expect(img).not.toContain(pack.criterion.prompts.scan.rule_7);
      const back = img
        .replace(`\n${FRAG.inputs_line}`, "")
        .replace(`\n${FRAG.rule_2_images}\n`, "")
        .replace(FRAG.rule_7_images, pack.criterion.prompts.scan.rule_7)
        .replace('      "evidence_image_id": "img1" | "img2" | "img3" | "img4" | "img5" | "img6" | null,\n', "");
      expect(back).toBe(text);
    });
  }
  it("bites: a board without the picture fragments cannot build one", () => {
    expect(() => buildImageSystemPrompt(getContentPack("B3")!.criterion)).toThrow(/scan_images/);
  });
  it("bites: an anchor that is not there throws instead of sending an unreviewed prompt", () => {
    const pack = withPictures("B2", []);
    // a rule 7 whose words the skeleton also holds: found twice, so it cannot be replaced safely
    const broken = { ...pack.criterion, prompts: { ...pack.criterion.prompts, scan: { ...pack.criterion.prompts.scan, rule_7: "## INTEGRITY CONSTRAINTS" } } };
    expect(() => buildImageSystemPrompt(broken)).toThrow(/rule 7/);
  });
});

describe("the picture schema", () => {
  it("is the text schema plus evidence_image_id, right after evidence_span, required, six ids or null", () => {
    const text = buildVerdictJsonSchema(B2.criterion) as { properties: { verdicts: { items: { required: string[]; properties: Record<string, unknown> } } } };
    const img = buildImageVerdictJsonSchema(B2.criterion) as typeof text;
    const ti = text.properties.verdicts.items;
    const ii = img.properties.verdicts.items;
    expect(Object.keys(ii.properties)).toEqual(Object.keys(ti.properties).flatMap((k) => (k === "evidence_span" ? [k, "evidence_image_id"] : [k])));
    expect(ii.required).toEqual(ti.required.flatMap((k) => (k === "evidence_span" ? [k, "evidence_image_id"] : [k])));
    expect(ii.properties.evidence_image_id).toEqual({ anyOf: [{ type: "string", enum: ["img1", "img2", "img3", "img4", "img5", "img6"] }, { type: "null" }] });
    const { verdicts: _a, ...restText } = text.properties;
    const { verdicts: _b, ...restImg } = img.properties;
    void _a;
    void _b;
    expect(restImg).toEqual(restText);
    // the text schema itself is untouched by building the picture one
    expect(buildVerdictJsonSchema(B2.criterion)).toEqual(text);
  });
  it("the picture number is evidence: a corrupt one fails the response, it is never defaulted", () => {
    const schema = buildImageVerdictSchema(B2.criterion);
    const good = verdict(B2, { ideas: { v: "satisfied", img: "img1" } });
    expect(schema.safeParse(good).success).toBe(true);
    const bad = structuredClone(good) as unknown as { verdicts: Array<Record<string, unknown>> };
    bad.verdicts[0].evidence_image_id = 7;
    expect(schema.safeParse(bad).success).toBe(false);
    delete bad.verdicts[0].evidence_image_id;
    expect(schema.safeParse(bad).success).toBe(false);
  });
});

describe("the server cache key", () => {
  it("no pictures, or none in the list: the key it always was", () => {
    const k = verdictCacheKey(B2.criterion, DRAFT);
    expect(verdictCacheKey(B2.criterion, DRAFT, [])).toBe(k);
    expect(verdictCacheKey(B2.criterion, DRAFT, undefined)).toBe(k);
  });
  it("with pictures: a different key, and another for another picture or order", () => {
    const k = verdictCacheKey(B2.criterion, DRAFT);
    const a = verdictCacheKey(B2.criterion, DRAFT, ["a".repeat(64)]);
    expect(a).not.toBe(k);
    expect(verdictCacheKey(B2.criterion, DRAFT, ["b".repeat(64)])).not.toBe(a);
    expect(verdictCacheKey(B2.criterion, DRAFT, ["a".repeat(64), "b".repeat(64)])).not.toBe(verdictCacheKey(B2.criterion, DRAFT, ["b".repeat(64), "a".repeat(64)]));
  });
});

describe("the model request with pictures", () => {
  it("pictures first, each after its label, the cache point on the last; then today's text turn", () => {
    const imgs = [image(1), image(2)];
    const priors = [{ pointId: "ideas", prior: "unknown" as const }];
    const content = buildImageUserContent(imgs, DRAFT, priors);
    expect(content.map((b) => b.type)).toEqual(["text", "text", "image", "text", "image", "text"]);
    expect(content[1]).toEqual({ type: "text", text: "[img1]" });
    expect((content[2] as { cache_control?: unknown }).cache_control).toBeUndefined();
    expect((content[4] as { cache_control?: unknown }).cache_control).toEqual({ type: "ephemeral" });
    expect(content[5]).toEqual({ type: "text", text: buildUserPrompt(DRAFT, priors) });
  });
  it("callAnalysis sends the picture prompt, the picture schema and the blocks; without pictures, the text request", async () => {
    reply = () => verdict(B2, { ideas: { v: "satisfied", img: "img1" } });
    await callAnalysis(B2.criterion, DRAFT, [], undefined, [image(1)]);
    const sent = captured[0] as { system: Array<{ text: string }>; messages: Array<{ content: unknown }>; output_config: { format: { schema: unknown } } };
    expect(sent.system[0].text).toBe(buildImageSystemPrompt(B2.criterion));
    expect(Array.isArray(sent.messages[0].content)).toBe(true);
    expect(sent.output_config.format.schema).toEqual(buildImageVerdictJsonSchema(B2.criterion));
    reply = () => verdict(B2, {}, false);
    await callAnalysis(B2.criterion, DRAFT, [], undefined, []);
    const plain = captured[1] as typeof sent;
    expect(plain.system[0].text).toBe(buildSystemPrompt(B2.criterion));
    expect(typeof plain.messages[0].content).toBe("string");
    expect(plain.output_config.format.schema).toEqual(buildVerdictJsonSchema(B2.criterion));
  });
});

describe("merge: a picture as the evidence (design §2.4)", () => {
  const two = [image(1), image(2)];
  it("a sent picture, on a checkpoint a picture may confirm: satisfied, no quote, the host's picture record", () => {
    const r = merge(B2, verdict(B2, { ideas: { v: "satisfied", img: "img2" } }), two);
    const a = row(r, "ideas");
    expect(a.status).toBe("satisfied");
    expect(a.evidenceQuote).toBeNull();
    expect(a.evidenceSentence).toBeNull();
    expect(a.evidenceImage).toEqual(meta(two)[1]);
  });
  it("bites: a number beyond the pictures sent is image_ref_invalid, never satisfied", () => {
    const a = row(merge(B2, verdict(B2, { ideas: { v: "satisfied", img: "img3" } }), two), "ideas");
    expect([a.status, a.cause, a.evidenceImage]).toEqual(["uncertain", "image_ref_invalid", undefined]);
  });
  it("bites: a checkpoint a picture may not confirm (feasibility) is image_ref_invalid", () => {
    const a = row(merge(B2, verdict(B2, { feasibility: { v: "satisfied", img: "img1" } }), two), "feasibility");
    expect([a.status, a.cause]).toEqual(["uncertain", "image_ref_invalid"]);
  });
  it("bites: a picture on a slide whose title names another part is outside the section", () => {
    const imgs = [image(1, { kind: "slide", slide: 4, heading: "B3 Chosen design", index: 1 })];
    const a = row(merge(B2, verdict(B2, { ideas: { v: "satisfied", img: "img1" } }), imgs), "ideas");
    expect([a.status, a.cause]).toEqual(["uncertain", "outside_own_section"]);
    // a slide titled for this part, or with no title, is fine
    for (const heading of ["B2 Design ideas", null]) {
      const ok = row(merge(B2, verdict(B2, { ideas: { v: "satisfied", img: "img1" } }), [image(1, { kind: "slide", slide: 4, heading, index: 1 })]), "ideas");
      expect(ok.status).toBe("satisfied");
    }
  });
  it("bites: a made-up quote is a failed quote; a picture given beside it does not rescue it", () => {
    const a = row(merge(B2, verdict(B2, { ideas: { v: "satisfied", span: "words that are nowhere in the draft", img: "img1" } }), two), "ideas");
    expect([a.status, a.cause, a.evidenceImage]).toEqual(["uncertain", "span_verification_failed", undefined]);
  });
  it("a real quote with a picture beside it is judged by the quote, as today", () => {
    const a = row(merge(B2, verdict(B2, { ideas: { v: "satisfied", span: "Idea 1 is a folding desk lamp with a clamp", img: "img1" } }), two), "ideas");
    expect(a.status).toBe("satisfied");
    expect(a.evidenceQuote).toBe("Idea 1 is a folding desk lamp with a clamp");
    expect(a.evidenceImage).toBeUndefined();
  });
  it("bites: on a scan with no pictures a picture number is never read", () => {
    const a = row(merge(B2, verdict(B2, { ideas: { v: "satisfied", img: "img1" } })), "ideas");
    // no quote at all, and no picture was sent to cite: since the section 7 close-out (item 15)
    // that is quote_missing, not "the quoted sentence wasn't found"
    expect([a.status, a.cause]).toEqual(["uncertain", "quote_missing"]);
    expect("evidenceImage" in a).toBe(false);
  });
  it("a picture-held row lowered by a later gate shows no picture", () => {
    const strict: ContentPack = { ...B2, criterion: { ...B2.criterion, judgment_rules: { ...B2.criterion.judgment_rules, satisfied_needs_present_dots: ["ideas"] } } };
    const ai = verdict(strict, { ideas: { v: "satisfied", img: "img1" } });
    (ai.verdicts[0].sub_elements as Record<string, string>)["sub:ideas.two_distinct"] = "unclear";
    const a = row(merge(strict, ai, two), "ideas");
    expect(a.status).toBe("uncertain");
    expect(a.evidenceImage).toBeUndefined();
  });
});

describe("the pipeline with pictures", () => {
  it("the rules may not prove absent a checkpoint a picture may confirm; the rest keep their proof", () => {
    // B2's own rules lock nothing; a report with every checkpoint proven absent stands in
    const base = runRules(B2.criterion, "Design ideas");
    const rules = { ...base, points: base.points.map((p) => ({ ...p, absent: true })) };
    const relaxed = relaxForImages(B2.criterion, rules);
    for (const p of relaxed.points) {
      const before = rules.points.find((x) => x.pointId === p.pointId)!;
      if (["ideas", "features"].includes(p.pointId)) {
        expect(p.absent).toBe(false);
        if (before.absent) expect(p.prior).toBe("likely_absent");
      } else expect(p).toEqual(before);
    }
    // bites: something to relax in this text
    expect(rules.points.some((p) => p.absent && ["ideas", "features"].includes(p.pointId))).toBe(true);
  });
  it("a short draft with pictures is judged, not sent down the short-draft path", async () => {
    reply = () => verdict(B2, { ideas: { v: "satisfied", img: "img1" } });
    const r = await runQuickScan({ pack: B2, text: "Design ideas. Sketches below.", images: [image(1)] });
    expect(r.mode).toBe("full");
    expect(captured).toHaveLength(1);
    expect(row(r, "ideas").status).toBe("satisfied");
    // the same short draft with no pictures takes the short-draft path, no call
    const plain = await runQuickScan({ pack: B2, text: "Design ideas. Sketches below." });
    expect(plain.mode).toBe("low_information");
    expect(captured).toHaveLength(1);
  });
  it("degraded with pictures: a checkpoint a picture may confirm is uncertain, never missing", async () => {
    reply = () => {
      throw new Error("model down");
    };
    const r = await runQuickScan({ pack: B2, text: "Design ideas", images: [image(1)] });
    expect(r.degraded).toBe(true);
    expect(row(r, "ideas").status).toBe("uncertain");
    expect(row(r, "features").status).toBe("uncertain");
  });
});

describe("carry of a tick a picture earned", () => {
  const prev = [{ pointId: "ideas", status: "satisfied" as const, evidenceQuote: null, evidenceSentence: null, contentVersion: B2.criterion.content_version, evidenceImageSha: "f".repeat(64) }];
  it("carries when the same picture is sent again, and only then", () => {
    expect(carriedPointIds(B2.criterion, prev, DRAFT, ["f".repeat(64)]).has("ideas")).toBe(true);
    expect(carriedPointIds(B2.criterion, prev, DRAFT, ["e".repeat(64)]).has("ideas")).toBe(false);
    expect(carriedPointIds(B2.criterion, prev, DRAFT).has("ideas")).toBe(false);
  });
  it("through merge: the carried row points at the picture's id in THIS scan", () => {
    // the picture that earned the tick (made as image 1) is sent second this time, as img2
    const imgs = [image(2), { ...image(1), id: "img2" as const }].map((im, i) => ({ ...im, id: (["img1", "img2"] as const)[i] }));
    const sha1 = imgs[1].sha256;
    const r = mergeVerdicts({
      pack: B2,
      rules: relaxForImages(B2.criterion, runRules(B2.criterion, DRAFT)),
      ai: verdict(B2, {}),
      studentText: DRAFT,
      knownStatuses: {},
      previousAssessments: [{ ...prev[0], evidenceImageSha: sha1 }],
      images: meta(imgs),
    });
    expect(row(r, "ideas").status).toBe("satisfied");
    expect(row(r, "ideas").evidenceImage?.id).toBe("img2");
  });
});

describe("words that would be false on a scan with pictures", () => {
  const fb = structuredClone(getContentPack("B2")!.feedback) as FeedbackPack;
  fb.rationale.en.by_cause = { ...fb.rationale.en.by_cause, "*.artifact_reference_images_sent": "PICTURES SENT LINE" };
  fb.rationale.en.cold_start_images_sent = { ideas: "COLD START WITH PICTURES" };
  const ctx = { pointId: "ideas", status: "uncertain" as const, anchorStatus: null, reasonCode: "artifact_reference", cause: "artifact_reference" as const, coldStart: false, coldStartReasonCode: null, textHasQuantifiedClaim: false };
  it("artifact_reference: the picture line when pictures were sent, the old line otherwise", () => {
    expect(resolveRationale(fb, "en", { ...ctx, imagesSent: true }).text).toBe("PICTURES SENT LINE");
    expect(resolveRationale(fb, "en", ctx).key).toBe("by_cause.*.artifact_reference");
  });
  it("cold start: the picture line when pictures were sent, the old line otherwise", () => {
    const cold = { ...ctx, status: "missing" as const, cause: null, reasonCode: null, coldStart: true };
    expect(resolveRationale(fb, "en", { ...cold, imagesSent: true }).key).toBe("cold_start_images_sent.ideas");
    expect(resolveRationale(fb, "en", cold).key).toBe("cold_start.ideas");
  });
  it("a pack with no picture lines falls back to its own lines (nothing invented)", () => {
    const plain = getContentPack("B3")!.feedback;
    expect(resolveRationale(plain, "en", { ...ctx, pointId: "materials", imagesSent: true }).key).not.toMatch(/images_sent/);
  });
});

describe("what the student sees", () => {
  it("the evidence line is the host's: which slide, which picture", () => {
    const imgs = [image(1, { kind: "slide", slide: 3, heading: null, index: 2 })];
    const r = merge(B2, verdict(B2, { ideas: { v: "satisfied", img: "img1" } }), imgs);
    for (const lang of ["en", "zh"] as const) {
      const view = buildScanViewModel(B2, getUiCopy(lang), r, lang);
      const vrow = view.rows.find((x) => x.pointId === "ideas")!;
      expect(vrow.evidenceQuote).toBeNull();
      expect(vrow.evidenceImage?.label).toBe(lang === "en" ? "Evidence: picture 2 on slide 3" : "依据：第 3 页上的第 2 张图");
      expect(vrow.evidenceImage?.sha256).toBe(imgs[0].sha256);
    }
  });
  it("a row with no picture carries no evidenceImage key", () => {
    const r = merge(B2, verdict(B2, { ideas: { v: "satisfied", span: "Idea 1 is a folding desk lamp with a clamp" } }), [image(1)]);
    const vrow = buildScanViewModel(B2, getUiCopy("en"), r, "en").rows.find((x) => x.pointId === "ideas")!;
    expect("evidenceImage" in vrow).toBe(false);
  });
});

describe("the route", () => {
  const post = (body: unknown) => analyzePOST(new Request("http://x/api/analyze", { method: "POST", body: JSON.stringify(body) }));
  it("pictures to a board that takes none: 400, and no model call", async () => {
    for (const id of BOARDS.filter((b) => !ON.includes(b))) {
      const res = await post({ criterionId: id, text: DRAFT, images: [image(1)] });
      expect(res.status, id).toBe(400);
    }
    expect(captured).toHaveLength(0);
  });
  it("an empty list of pictures is a malformed request, not a scan with none", async () => {
    expect((await post({ criterionId: "B2", text: DRAFT, images: [] })).status).toBe(400);
  });
});

describe("phase 1: B2 takes pictures (the architect's order, item 1)", () => {
  const pack = getContentPack("B2")!;
  it("B2 is switched on, for ideas and features, at most six (B4 and D1 since supplement 1, below)", () => {
    for (const id of BOARDS) expect(Boolean(getContentPack(id)!.criterion.input_images?.enabled), id).toBe(ON.includes(id));
    expect(pack.criterion.input_images).toEqual({ enabled: true, max_images: 6, image_evidence_checkpoints: ["ideas", "features"] });
  });
  it("its picture prompt builds, names both checkpoints a picture may confirm, and keeps feasibility out", () => {
    const p = buildImageSystemPrompt(pack.criterion);
    const r2 = pack.criterion.prompts.scan_images!.rule_2_images;
    expect(r2).toMatch(/ideas and features checkpoints only/);
    expect(r2).toMatch(/On feasibility a picture is\s+background only/);
    // the definitions' text-only sentence is still in the prompt, and rule 2b says where it stops applying
    expect(p).toContain("Annotations drawn on a sketch cannot be read here");
    expect(r2).toMatch(/applies only\s+to sketches that were not sent/);
    expect(p).not.toContain("this is a TEXT-ONLY scan");
    expect(buildSystemPrompt(pack.criterion)).toContain("this is a TEXT-ONLY scan");
  });
  it("its picture lines exist in both languages, so no false line renders on a scan with pictures", () => {
    for (const lang of ["en", "zh"] as const) {
      const r = pack.feedback.rationale[lang];
      expect(r.by_cause?.["*.image_ref_invalid"]?.length, lang).toBeGreaterThan(0);
      expect(r.by_cause?.["*.artifact_reference_images_sent"]?.length, lang).toBeGreaterThan(0);
      expect(r.cold_start_images_sent?.ideas?.length, lang).toBeGreaterThan(0);
    }
  });
  it("the route takes B2's pictures and judges them with the picture prompt", async () => {
    reply = () => verdict(pack, { ideas: { v: "satisfied", img: "img1" } });
    const res = await analyzePOST(new Request("http://x/api/analyze", { method: "POST", body: JSON.stringify({ criterionId: "B2", text: DRAFT, images: [image(1)] }) }));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { result: { assessments: Array<{ pointId: string; status: string; evidenceImage?: unknown }> } };
    expect(body.result.assessments.find((a) => a.pointId === "ideas")!.evidenceImage).toBeTruthy();
    expect((captured.at(-1) as { system: Array<{ text: string }> }).system[0].text).toBe(buildImageSystemPrompt(pack.criterion));
  });
});

describe("what reaches the model on a B2 scan with pictures (dumped from the real builders)", () => {
  it("writes the picture prompt, the picture schema and a user turn with the pictures as placeholders", async () => {
    const { mkdirSync, writeFileSync } = await import("node:fs");
    const pack = getContentPack("B2")!;
    const content = buildImageUserContent([image(1), image(2)], "<student_text>", [{ pointId: "ideas", prior: "unknown" }]).map((b) =>
      b.type === "image" ? { ...b, source: { ...b.source, data: `<${b.source.media_type} bytes=${Buffer.from(b.source.data, "base64").length}>` } } : b
    );
    mkdirSync("test/results", { recursive: true });
    writeFileSync(
      "test/results/b2-image-model-inputs.txt",
      ["===== B2 PICTURE SCAN SYSTEM PROMPT =====", buildImageSystemPrompt(pack.criterion), "", "===== B2 PICTURE SCAN JSON SCHEMA =====", JSON.stringify(buildImageVerdictJsonSchema(pack.criterion), null, 2), "", "===== USER TURN (pictures as placeholders) =====", JSON.stringify(content, null, 2), ""].join("\n"),
      "utf8"
    );
    expect(content).toHaveLength(6);
  });
});

describe("phase 2: B4 and D1 take pictures (vision order, supplement 1)", () => {
  const b4 = getContentPack("B4")!;
  const d1 = getContentPack("D1")!;
  it("B4 for requirements only, D1 for method and data only, at most six", () => {
    expect(b4.criterion.input_images).toEqual({ enabled: true, max_images: 6, image_evidence_checkpoints: ["requirements"] });
    expect(d1.criterion.input_images).toEqual({ enabled: true, max_images: 6, image_evidence_checkpoints: ["method", "data"] });
  });
  it("their picture prompts build; the text prompts still say TEXT-ONLY and are untouched", () => {
    for (const pack of [b4, d1]) {
      const p = buildImageSystemPrompt(pack.criterion);
      expect(p).not.toContain("this is a TEXT-ONLY scan");
      expect(p).toContain("reached you neither in the text nor in the pictures");
      expect(buildSystemPrompt(pack.criterion)).toContain("this is a TEXT-ONLY scan");
    }
    // B4: the drawing itself is still not judged; a pointer to a drawing is the pattern only when the drawing was not sent
    const r2 = b4.criterion.prompts.scan_images!.rule_2_images;
    expect(r2).toMatch(/drawing itself[\s\S]*is still not judged/);
    const r7 = b4.criterion.prompts.scan_images!.rule_7_images;
    expect(r7).toMatch(/drawing_reference_only: on this scan, only a pointer to a drawing that is\s+NOT among the pictures sent/);
    expect(r7.match(/drawing_reference_only:/g)).toHaveLength(1);
    // D1: target is background only
    expect(d1.criterion.prompts.scan_images!.rule_2_images).toMatch(/On target a picture is\s+background only/);
  });
  it("every line that would be false on a picture scan has its picture version, in both languages", () => {
    for (const [pack, cold] of [[b4, "requirements"], [d1, "target"]] as const) {
      for (const lang of ["en", "zh"] as const) {
        const r = pack.feedback.rationale[lang];
        for (const k of ["*.image_ref_invalid", "*.image_ref_not_allowed", "*.artifact_reference_images_sent", "*.outside_own_section_image"]) {
          expect(r.by_cause?.[k]?.length, `${pack.criterion.criterion_id} ${lang} ${k}`).toBeGreaterThan(0);
        }
        expect(r.cold_start_images_sent?.[cold]?.length, `${lang} cold`).toBeGreaterThan(0);
      }
    }
    for (const lang of ["en", "zh"] as const) {
      const blk = b4.feedback.rationale[lang].requirements as { reason_codes_images_sent?: Record<string, string> };
      expect(blk.reason_codes_images_sent?.drawing_reference_only?.length).toBeGreaterThan(0);
    }
  });
});

describe("the sentence a refused picture shows (supplement 1)", () => {
  const D1 = getContentPack("D1")!;
  const B4 = getContentPack("B4")!;
  it("a picture on another part's slide: the picture line, not the 'written outside' line", () => {
    const imgs = [image(1, { kind: "slide", slide: 12, heading: "D2 Evaluation", index: 1 })];
    const a = row(merge(D1, verdict(D1, { method: { v: "satisfied", img: "img1" } }), imgs), "method");
    expect([a.status, a.cause, a.rationaleKey]).toEqual(["uncertain", "outside_own_section", "by_cause.*.outside_own_section_image"]);
    expect(a.rationale).toBe(D1.feedback.rationale.en.by_cause!["*.outside_own_section_image"]);
  });
  it("a real picture on a checkpoint pictures may not confirm: the not-allowed line, not 'doesn't match any picture'", () => {
    const a = row(merge(D1, verdict(D1, { target: { v: "satisfied", img: "img1" } }), [image(1)]), "target");
    expect([a.status, a.cause, a.rationaleKey]).toEqual(["uncertain", "image_ref_invalid", "by_cause.*.image_ref_not_allowed"]);
    // a number beyond the pictures sent keeps the doesn't-match line
    const b = row(merge(D1, verdict(D1, { method: { v: "satisfied", img: "img4" } }), [image(1)]), "method");
    expect([b.cause, b.rationaleKey]).toEqual(["image_ref_invalid", "by_cause.*.image_ref_invalid"]);
  });
  it("a quote outside the section keeps the text line", () => {
    const fb = D1.feedback;
    const ctx = { pointId: "method", status: "uncertain" as const, anchorStatus: null, reasonCode: null, cause: "outside_own_section" as const, coldStart: false, coldStartReasonCode: null, textHasQuantifiedClaim: false, imagesSent: true };
    expect(resolveRationale(fb, "en", ctx).key).toBe("by_cause.*.outside_own_section");
    expect(resolveRationale(fb, "en", { ...ctx, imageRefused: "outside" }).key).toBe("by_cause.*.outside_own_section_image");
  });
  it("B4's drawing-pointer line: the picture version only on a scan that sent pictures", () => {
    const ctx = { pointId: "requirements", status: "uncertain" as const, anchorStatus: null, reasonCode: "drawing_reference_only", cause: null, coldStart: false, coldStartReasonCode: null, textHasQuantifiedClaim: false };
    expect(resolveRationale(B4.feedback, "en", ctx).key).toBe("requirements.reason_codes.drawing_reference_only");
    expect(resolveRationale(B4.feedback, "en", { ...ctx, imagesSent: true }).key).toBe("requirements.reason_codes_images_sent.drawing_reference_only");
  });
  it("B2's off-slide picture shows its picture line too", () => {
    const imgs = [image(1, { kind: "slide", slide: 4, heading: "B3 Chosen design", index: 1 })];
    const a = row(merge(B2, verdict(B2, { ideas: { v: "satisfied", img: "img1" } }), imgs), "ideas");
    expect(a.rationaleKey).toBe("by_cause.*.outside_own_section_image");
  });
});

describe("what reaches the model on a B4 or D1 scan with pictures (dumped from the real builders)", () => {
  it("writes each board's picture prompt, picture schema and a user turn with the pictures as placeholders", async () => {
    const { writeFileSync } = await import("node:fs");
    for (const [id, pt] of [["B4", "requirements"], ["D1", "method"]] as const) {
      const pack = getContentPack(id)!;
      const content = buildImageUserContent([image(1), image(2)], "<student_text>", [{ pointId: pt, prior: "unknown" }]).map((b) =>
        b.type === "image" ? { ...b, source: { ...b.source, data: `<${b.source.media_type} bytes=${Buffer.from(b.source.data, "base64").length}>` } } : b
      );
      writeFileSync(
        `test/results/${id.toLowerCase()}-image-model-inputs.txt`,
        [`===== ${id} PICTURE SCAN SYSTEM PROMPT =====`, buildImageSystemPrompt(pack.criterion), "", `===== ${id} PICTURE SCAN JSON SCHEMA =====`, JSON.stringify(buildImageVerdictJsonSchema(pack.criterion), null, 2), "", "===== USER TURN (pictures as placeholders) =====", JSON.stringify(content, null, 2), ""].join("\n"),
        "utf8"
      );
      expect(content).toHaveLength(6);
    }
  });
});

describe("a quote the text doesn't hold, on a checkpoint only typed text can confirm (architect, 2026-11-26)", () => {
  const D1 = getContentPack("D1")!;
  const PHOTO_ONLY = "D1 Testing methods\nMy testing table for the book stand is in the photo.";
  it("D1 photo only, target quotes the photo's words: the text-only line, not 'no sentence could be found'", () => {
    const a = row(merge(D1, verdict(D1, { target: { v: "satisfied", span: "Holds 4 books (spec 3)" } }), [image(1)], PHOTO_ONLY), "target");
    expect([a.status, a.cause, a.rationaleKey]).toEqual(["uncertain", "span_verification_failed", "by_cause.*.span_not_in_text_images_sent"]);
    expect(a.rationale).toBe(D1.feedback.rationale.en.by_cause!["*.span_not_in_text_images_sent"]);
  });
  it("any one of the three missing keeps the old line: no pictures; a checkpoint a picture may confirm; a quote that is found", () => {
    const noPics = row(merge(D1, verdict(D1, { target: { v: "satisfied", span: "Holds 4 books (spec 3)" } }), undefined, PHOTO_ONLY), "target");
    expect(noPics.rationaleKey).toBe("by_cause.*.span_verification_failed");
    const allowed = row(merge(D1, verdict(D1, { method: { v: "satisfied", span: "load 4 books, wait 10 min" } }), [image(1)], PHOTO_ONLY), "method");
    expect([allowed.cause, allowed.rationaleKey]).toEqual(["span_verification_failed", "by_cause.*.span_verification_failed"]);
    const found = row(merge(D1, verdict(D1, { target: { v: "uncertain" } }), [image(1)], PHOTO_ONLY), "target");
    expect(found.rationaleKey).not.toBe("by_cause.*.span_not_in_text_images_sent");
  });
});
