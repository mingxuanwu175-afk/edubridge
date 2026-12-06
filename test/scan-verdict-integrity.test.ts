import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { getContentPack, getStagedContentPack, listCriterionIds, type ContentPack } from "@/content/registry";
import { POST } from "@/app/api/analyze/route";
import { callAnalysis } from "@/lib/ai/analyze";
import { clearVerdictCache, getCachedVerdict, setCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { buildVerdictSchema, buildImageVerdictSchema, buildMultiImageVerdictSchema, type AiVerdict } from "@/lib/ai/schema";
import { runQuickScan } from "@/lib/pipeline";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { initialState, reducer } from "@/hooks/useQuickCheck";
import { AnalyzeResponseSchema, type AnalyzeImage } from "@/lib/types";
import { MIN_SCAN_ATTEMPT_MS } from "@/lib/request-timing";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@/lib/ai/client", async (load) => ({
  ...await load<typeof import("@/lib/ai/client")>(),
  getAnthropicClient: () => ({ messages: { create } }),
}));
const TEXT = "A constructed student project describes tools carried between classrooms and compares two different ways to store them. Each part is named in the written work and the student records how the parts are used in daily lessons. ".repeat(3);
const pack = getContentPack("A3")!;

function complete(p: ContentPack): AiVerdict {
  return {
    criterion_id: p.criterion.criterion_id,
    verdicts: p.criterion.checkpoints.map((cp) => ({
      checkpoint_id: cp.id, verdict: "missing", evidence_span: null,
      reason_code: null, layer1_agreement: true, frame_link: "unclear", sub_elements: {},
      evidence_image_id: null, evidence_image_ids: null,
    })),
    project_frame: { user_span: null, problem_span: null },
    satisfied: [], uncertain: [], missing: [], evidence_role: "unclear",
    priority_checkpoint_id: null, next_question_id: null,
  };
}
const response = (...objects: unknown[]) => ({
  content: objects.map((object) => ({ type: "text", text: typeof object === "string" ? object : JSON.stringify(object) })),
  stop_reason: "end_turn", usage: { output_tokens: 1 },
});
async function scan(board = "A3", text = TEXT, images?: AnalyzeImage[]) {
  const res = await POST(new Request("http://localhost/api/analyze", {
    method: "POST", body: JSON.stringify({ criterionId: board, text, ...(images ? { images } : {}) }),
  }));
  expect(res.status).toBe(200);
  return AnalyzeResponseSchema.parse(await res.json());
}
function expectDegraded(reply: Awaited<ReturnType<typeof scan>>) {
  expect(reply.result.degraded).toBe(true);
  expect(reply.views.en.degraded).toBe(true);
  expect(reply.views.zh.degraded).toBe(true);
  const after = reducer({ ...initialState, seq: 1 }, { type: "SCAN_OK", seq: 1, response: reply });
  expect(after.views).toEqual(reply.views);
}
beforeEach(() => {
  clearVerdictCache();
  create.mockReset();
  vi.stubEnv("MOCK_MODE", "0");
  vi.stubEnv("ANALYSIS_MODEL", "offline-integrity-test");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  clearVerdictCache();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("incomplete scan verdicts through the real SDK parser, pipeline, route and reducer", () => {
  it.each(["empty", "replaced", "duplicate", "unknown", "wrong board"] as const)("rejects %s, retries once and never caches a success", async (damage) => {
    const ai = complete(pack);
    if (damage === "empty") ai.verdicts = [];
    if (damage === "replaced") ai.verdicts[1] = { ...ai.verdicts[0] };
    if (damage === "duplicate") ai.verdicts.push({ ...ai.verdicts[0] });
    if (damage === "unknown") ai.verdicts[0].checkpoint_id = "not-a-checkpoint";
    if (damage === "wrong board") ai.criterion_id = "constructed-sensitive-marker";
    create.mockResolvedValue(response(ai));
    expectDegraded(await scan());
    expect(create).toHaveBeenCalledTimes(2);
    expect(getCachedVerdict(verdictCacheKey(pack.criterion, TEXT))).toBeUndefined();
    expect(JSON.stringify(vi.mocked(console.warn).mock.calls) + JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("constructed-sensitive-marker");
  });

  for (const board of listCriterionIds()) {
    const p = getContentPack(board)!;
    it.each(p.criterion.checkpoints.map((cp) => cp.id))(board + ": a missing %s cannot become the student's omission", async (id) => {
      const ai = complete(p);
      ai.verdicts = ai.verdicts.filter((v) => v.checkpoint_id !== id);
      create.mockResolvedValue(response(ai));
      expectDegraded(await scan(board));
      expect(create).toHaveBeenCalledTimes(2);
    });
  }

  it("uses a later complete block without another call, and ignores the final empty block", async () => {
    create.mockResolvedValue(response({ ...complete(pack), verdicts: [] }, complete(pack), ""));
    expect((await scan()).result.degraded).toBe(false);
    expect(create).toHaveBeenCalledTimes(1);
  });
  it("repairs a first incomplete response and only caches the complete second one", async () => {
    create.mockResolvedValueOnce(response({ ...complete(pack), verdicts: [] })).mockResolvedValueOnce(response(complete(pack)));
    expect((await scan()).result.degraded).toBe(false);
    expect(create).toHaveBeenCalledTimes(2);
    expect(getCachedVerdict(verdictCacheKey(pack.criterion, TEXT))?.verdicts).toHaveLength(pack.criterion.checkpoints.length);
  });
  it("accepts a complete reversed list and leaves summary/advisory tolerance intact", async () => {
    const ai = complete(pack);
    ai.verdicts.reverse();
    ai.satisfied = ["unrelated"];
    ai.priority_checkpoint_id = "unrelated";
    ai.next_question_id = "unrelated";
    create.mockResolvedValue(response(ai));
    const reply = await scan();
    expect(reply.result.degraded).toBe(false);
    expect(reply.result.assessments.map((row) => row.pointId)).toEqual(pack.criterion.checkpoints.map((cp) => cp.id));
    expect(create).toHaveBeenCalledTimes(1);
  });
  it("does not obtain a fresh deadline when the repair call has insufficient time", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const start = Date.now();
    create.mockImplementation(async () => {
      vi.setSystemTime(start + 4_000);
      return response({ ...complete(pack), verdicts: [] });
    });
    const result = await runQuickScan({ pack, text: TEXT, deadline: start + MIN_SCAN_ATTEMPT_MS + 1_000 });
    expect(result.degraded).toBe(true);
    expect(create).toHaveBeenCalledTimes(1);
  });
});

describe("server raw cache and direct merge share the same integrity boundary", () => {
  it.each(["empty", "unknown", "wrong board"] as const)("only invalidates the bad %s key, retaining another valid key", async (damage) => {
    const key = verdictCacheKey(pack.criterion, TEXT);
    const other = verdictCacheKey(pack.criterion, TEXT + " Another constructed document.");
    const ai = complete(pack);
    if (damage === "empty") ai.verdicts = [];
    if (damage === "unknown") ai.verdicts[0].checkpoint_id = "not-a-checkpoint";
    if (damage === "wrong board") ai.criterion_id = "A1";
    setCachedVerdict(key, ai);
    const valid = complete(pack);
    setCachedVerdict(other, valid);
    create.mockResolvedValue(response(complete(pack)));
    expect((await scan()).result.degraded).toBe(false);
    expect(create).toHaveBeenCalledTimes(1);
    expect(getCachedVerdict(other)).toBe(valid);
    expect(getCachedVerdict(key)?.verdicts).toHaveLength(pack.criterion.checkpoints.length);
  });
  it("an invalid hit and failed model can be retried on the next identical request", async () => {
    const key = verdictCacheKey(pack.criterion, TEXT);
    setCachedVerdict(key, { ...complete(pack), verdicts: [] });
    create.mockRejectedValue(new Error("Constructed unavailable service"));
    expectDegraded(await scan());
    expect(getCachedVerdict(key)).toBeUndefined();
    create.mockReset().mockResolvedValue(response(complete(pack)));
    expect((await scan()).result.degraded).toBe(false);
    expect(create).toHaveBeenCalledTimes(1);
  });
  it("complete cached input is used without any SDK call", async () => {
    setCachedVerdict(verdictCacheKey(pack.criterion, TEXT), complete(pack));
    expect((await scan()).result.degraded).toBe(false);
    expect(create).not.toHaveBeenCalled();
  });
  it.each(["empty", "duplicate", "wrong board"] as const)("direct merge rejects %s input instead of inventing missing", (damage) => {
    const ai = complete(pack);
    if (damage === "empty") ai.verdicts = [];
    if (damage === "duplicate") ai.verdicts[1] = { ...ai.verdicts[0] };
    if (damage === "wrong board") ai.criterion_id = "A1";
    expect(() => mergeVerdicts({ pack, ai, rules: runRules(pack.criterion, TEXT), studentText: TEXT, knownStatuses: {} })).toThrow();
  });
});

describe("text, single-image and staged multi-image parsers keep their existing schema obligations", () => {
  const png = new Uint8Array(33);
  png.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);
  new DataView(png.buffer).setUint32(16,800);
  new DataView(png.buffer).setUint32(20,600);
  const image: AnalyzeImage = { id:"img1", media_type:"image/png", data:Buffer.from(png).toString("base64"), sha256:createHash("sha256").update(png).digest("hex"), origin:{kind:"pasted",index:1} };
  it("keeps .shape/.extend and lets the service neutrally handle a blank project frame", () => {
    for (const schema of [buildVerdictSchema(pack.criterion), buildImageVerdictSchema(pack.criterion), buildMultiImageVerdictSchema(pack.criterion)]) {
      expect(schema.shape.verdicts).toBeDefined();
      expect(schema.extend({})).toBeDefined();
    }
    const ai = complete(pack);
    ai.project_frame = { user_span:null, problem_span:" " };
    expect(buildVerdictSchema(pack.criterion).safeParse(ai).success).toBe(true);
  });
  it.each(["B2","B4","D1"])("%s image failures use the honest picture degradation and can recover", async (board) => {
    const p = getContentPack(board)!;
    create.mockResolvedValue(response({ ...complete(p), verdicts: [] }));
    const reply = await scan(board, TEXT, [image]);
    expectDegraded(reply);
    for (const id of p.criterion.input_images!.image_evidence_checkpoints) {
      expect(reply.result.assessments.find((row) => row.pointId === id)?.status).toBe("uncertain");
    }
    create.mockReset().mockResolvedValue(response(complete(p)));
    expect((await scan(board, TEXT, [image])).result.degraded).toBe(false);
    expect(create).toHaveBeenCalledTimes(1);
  });
  it("checks a staged multi-image pack without opening its public route", async () => {
    const p = getStagedContentPack("C2")!;
    create.mockResolvedValueOnce(response({ ...complete(p), verdicts: [] })).mockResolvedValueOnce(response(complete(p)));
    const ai = await callAnalysis(p.criterion, TEXT, [], undefined, [image]);
    expect(create).toHaveBeenCalledTimes(2);
    expect(ai.verdicts[0]).toHaveProperty("evidence_image_ids", null);
    expect(getContentPack("C2")).toBeNull();
  });
});

