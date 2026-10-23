import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * A2 fix round 1, U1: on A2, a row the board shows as complete draws every dot
 * the pipeline reported as solid. A2's definitions ask for every dot before a
 * checkpoint is satisfied, so "Complete" beside a hollow dot contradicts the
 * legend ("Outline = not yet confirmed"). A dot nobody reported (a degraded
 * scan's carried row) is still not drawn, and A1 — where a checkpoint can be
 * complete on one of its dots — is unchanged.
 */

const queue: unknown[] = [];
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async () => {
          const reply = queue.shift();
          if (!reply) throw new Error("a2-solid-dots: no reply queued");
          return { content: [{ type: "text", text: JSON.stringify(reply) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { POST as answerPOST } from "@/app/api/answer/route";
import type { AnalysisResult, AnswerResponse } from "@/lib/types";
import { A2_ANSWER_FIXTURES } from "./fixtures/a2-answer-samples";
import { a2AnswerRequest } from "./helpers/a2-answer-request";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

const DRAFT = "Research plan for a desk lamp. I will measure the light on my desk and read lamp reviews.";

function scanWith(board: "A1" | "A2", pointId: string, status: "satisfied" | "uncertain", subElements: Record<string, "present" | "absent" | "unclear">) {
  const pack = getContentPack(board)!;
  const result: AnalysisResult = structuredClone(runMockScan(pack, DRAFT, {}, "en"));
  const a = result.assessments.find((x) => x.pointId === pointId)!;
  a.status = status;
  a.subElements = subElements;
  return buildScanViewModel(pack, getUiCopy("en"), result, "en").rows.find((r) => r.pointId === pointId)!;
}

describe("U1 · the scan's view model", () => {
  it("A2: a complete row draws every reported dot solid", () => {
    const row = scanWith("A2", "secondary", "satisfied", { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "absent" });
    expect(row.subElements.map((s) => [s.id, s.present])).toEqual([
      ["sub:secondary.source_type", true],
      ["sub:secondary.what_to_look_up", true],
    ]);
  });

  it("A2: a one-dot row complete with its dot reported absent draws it solid", () => {
    const row = scanWith("A2", "purpose", "satisfied", { "sub:purpose.use_for_solution": "absent" });
    expect(row.subElements.map((s) => s.present)).toEqual([true]);
  });

  it("A2: a dot nobody reported is still not drawn (no data, no dot)", () => {
    expect(scanWith("A2", "secondary", "satisfied", {}).subElements).toEqual([]);
    expect(scanWith("A2", "secondary", "satisfied", { "sub:secondary.source_type": "unclear" }).subElements.map((s) => [s.id, s.present])).toEqual([
      ["sub:secondary.source_type", true],
    ]);
  });

  it("A2: a row that is not complete keeps the model's description", () => {
    const row = scanWith("A2", "secondary", "uncertain", { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "absent" });
    expect(row.subElements.map((s) => s.present)).toEqual([true, false]);
  });

  it("A1 is unchanged: a complete row keeps a hollow dot the model reported absent", () => {
    const row = scanWith("A1", "context", "satisfied", { "sub:context.place": "present", "sub:context.occasion": "absent" });
    expect(row.subElements.map((s) => [s.id, s.present])).toEqual([
      ["sub:context.place", true],
      ["sub:context.occasion", false],
    ]);
  });
});

describe("U1 · the answer path's completed row", () => {
  it("A2: the board had one half, the answer gave the other, judged complete — both dots solid", async () => {
    const f = A2_ANSWER_FIXTURES.find((x) => x.id.startsWith("A2-FA92b"))!;
    // the half already on the board came from the draft: no earlier answer this generation
    const body = { ...a2AnswerRequest(f), priorAnswers: [], generationAttempts: [], questionHistory: { askedIds: [], timesTargeted: {} } };
    expect(body.boardSubElements).toEqual({ secondary: { "sub:secondary.what_to_look_up": "present" } });
    queue.push({
      verdict: "satisfied",
      reason_code: null,
      frame_link: "unclear",
      evidence_role: "unclear",
      // the judge reports this answer's own half; the other half is the draft's
      sub_elements: { "sub:secondary.source_type": "present", "sub:secondary.what_to_look_up": "absent" },
      evidence_span: "electronics shops' websites",
    });
    const res = await answerPOST(new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
    const reply = (await res.json()) as AnswerResponse;
    expect(reply.status).toBe("satisfied");
    for (const lang of ["en", "zh"] as const) {
      expect(reply.updatedRow?.[lang].subElements.map((s) => [s.id, s.present])).toEqual([
        ["sub:secondary.source_type", true],
        ["sub:secondary.what_to_look_up", true],
      ]);
    }
  });
});
