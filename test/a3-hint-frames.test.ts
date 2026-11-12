import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * A3 build, section 7: the "still missing" box on a short answer, through the
 * REAL /api/answer route. A3 declares its own frames (they end on the product
 * analysis in the draft); A2 declares none and keeps the shared ones, which end
 * on the research plan. The Anthropic client is the only mock, as in
 * test/answer-hint-route.test.ts.
 */

let judge: unknown = null;
let hint: unknown = null;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  const { isHintCall } = await import("./helpers/pack-guards");
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          const v = isHintCall(params) ? hint : judge;
          return { content: [{ type: "text", text: JSON.stringify(v) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { POST } from "@/app/api/answer/route";
import { boardRevise } from "@/lib/hint-frames";
import type { AnswerResponse, PointStatus, Question } from "@/lib/types";

const MISS = { verdict: "missing", evidence_span: null, reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {} };

let n = 0;
async function ask(board: string, pointId: string, q: Question): Promise<AnswerResponse> {
  n += 1;
  const pack = getContentPack(board)!;
  const known = Object.fromEntries(pack.criterion.checkpoints.map((c) => [c.id, "missing" as PointStatus]));
  const res = await POST(
    new Request("http://localhost/api/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ criterionId: board, pointId, questionId: q.id, answer: `a student's short answer, number ${n}`, draftText: "A draft about two products I looked at for my design.", knownStatuses: known }),
    })
  );
  expect(res.status).toBe(200);
  return (await res.json()) as AnswerResponse;
}

/** A question whose parts are all musts, so the plain frame renders. */
function allMusts(board: string): { pointId: string; q: Question } {
  const pack = getContentPack(board)!;
  for (const c of pack.criterion.checkpoints) {
    const q = pack.questions.sets[c.question_set]!.find((x) => x.in_answer_parts_rules?.length && x.in_answer_parts_rules.every((r) => r.rule === "must"));
    if (q) return { pointId: c.id, q };
  }
  throw new Error(`${board}: no question whose parts are all musts`);
}

beforeEach(() => {
  judge = MISS;
  hint = { missing: ["p1"] };
  delete process.env.MOCK_MODE;
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("A3: the board's own 'still missing' frames", () => {
  it("A3 renders its own frame in both languages, ending on the product analysis", async () => {
    const { pointId, q } = allMusts("A3");
    const d = getContentPack("A3")!.criterion.display;
    const r = await ask("A3", pointId, q);
    for (const lang of ["en", "zh"] as const) {
      const f = getUiCopy(lang).revise;
      const part = f.hint_part.replace("{part}", q[`in_answer_parts_${lang}`]![0]);
      const own = lang === "zh" ? d.hint_template_zh! : d.hint_template_en!;
      expect(r.revisePrompt?.[lang]).toBe(own.replace("{parts}", part));
      expect(r.revisePrompt?.[lang]).not.toBe(f.hint_template.replace("{parts}", part));
    }
    expect(r.revisePrompt?.zh).toContain("现有产品分析");
  });

  it("A2 declares none and keeps the shared frame", async () => {
    const { pointId, q } = allMusts("A2");
    const r = await ask("A2", pointId, q);
    for (const lang of ["en", "zh"] as const) {
      const f = getUiCopy(lang).revise;
      expect(r.revisePrompt?.[lang]).toBe(f.hint_template.replace("{parts}", f.hint_part.replace("{part}", q[`in_answer_parts_${lang}`]![0])));
    }
  });

  it("A1 and A2 get ui.revise unchanged; A3 overrides exactly the three frames", () => {
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang).revise;
      expect(boardRevise(getContentPack("A1")!.criterion.display, lang)).toEqual(ui);
      expect(boardRevise(getContentPack("A2")!.criterion.display, lang)).toEqual(ui);
      const a3 = boardRevise(getContentPack("A3")!.criterion.display, lang);
      const changed = Object.keys(ui).filter((k) => a3[k as keyof typeof ui] !== ui[k as keyof typeof ui]).sort();
      expect(changed).toEqual(["hint_template", "hint_template_any", "hint_template_mixed"]);
    }
  });
});

describe("A4: the board's own 'still missing' frames", () => {
  it("A4 overrides exactly the three frames, and they end on the design brief, not the research plan", () => {
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang).revise;
      const a4 = boardRevise(getContentPack("A4")!.criterion.display, lang);
      const changed = Object.keys(ui).filter((k) => a4[k as keyof typeof ui] !== ui[k as keyof typeof ui]).sort();
      expect(changed).toEqual(["hint_template", "hint_template_any", "hint_template_mixed"]);
      for (const k of changed) expect(a4[k as keyof typeof ui], `${lang} ${k}`).toMatch(/design brief/i);
    }
  });
});
