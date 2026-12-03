import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * A2 fix round 2, V4 (R22): the "quote not found" sentence on A2. The cause is
 * set when the judge says satisfied and the quote is null, blank, or not found
 * in the text it was checked against (lib/merge.ts on the scan, lib/answer-merge.ts
 * on the answer). The old sentences began "The sentence quoted…" /
 * 「引用的那句话…」, which presumed a quote; with a null quote there is none.
 * Through the real chain: the judge's raw reply, the host's rules and merge (or
 * the real /api/answer route), and the sentence the student sees. Cause and
 * merge do not move.
 */

const queue: unknown[] = [];
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  const { isHintCall } = await import("./helpers/pack-guards");
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          const reply = isHintCall(params) ? { missing: [] } : queue.shift();
          if (!reply) throw new Error("span-failed-copy: no reply queued");
          return { content: [{ type: "text", text: JSON.stringify(reply) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { rationaleTextForKey } from "@/lib/copy";
import { runMockScan } from "@/lib/mock";
import { POST as answerPOST } from "@/app/api/answer/route";
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnalysisResult, AnswerResponse } from "@/lib/types";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

const A2 = getContentPack("A2")!;
const DRAFT = [
  "Research plan for a desk organiser.",
  "What I need to find out: how much space pupils have on their desks, and which items they keep there most.",
  "Primary research: I will measure ten desks in my classroom with a tape measure.",
].join("\n");
const OLD = { en: "The sentence quoted", zh: "引用的那句话" };
const OLD_ANSWER = { en: "The sentence this judgment quoted", zh: "这次判断引用的那句话" };

function scanRow(span: string | null) {
  const verdicts = A2.criterion.checkpoints.map((cp) => ({
    checkpoint_id: cp.id,
    verdict: cp.id === "questions" ? "satisfied" : "missing",
    evidence_span: cp.id === "questions" ? span : null,
    reason_code: null,
    layer1_agreement: true,
    frame_link: "unclear",
    sub_elements: Object.fromEntries((cp.sub_elements ?? []).map((se) => [se.id, cp.id === "questions" ? "present" : "absent"])),
  }));
  const ai = {
    criterion_id: "A2",
    project_frame: { user_span: null, problem_span: null },
    verdicts,
    satisfied: [], uncertain: [], missing: [],
    evidence_role: "unclear",
    priority_checkpoint_id: null,
    next_question_id: null,
  } as unknown as AiVerdict;
  const result = mergeVerdicts({ pack: A2, rules: runRules(A2.criterion, DRAFT), ai, studentText: DRAFT, knownStatuses: {}, lang: "en" });
  const a = result.assessments.find((x) => x.pointId === "questions")!;
  const row = (lang: "en" | "zh") => buildScanViewModel(A2, getUiCopy(lang), result, lang).rows.find((r) => r.pointId === "questions")!;
  return { a, en: row("en"), zh: row("zh") };
}

describe("V4 · the scan: a satisfied verdict whose quote is missing", () => {
  for (const [what, span] of [["no quote", null], ["a quote not in the draft", "pupils keep their pens in a pile"]] as const) {
    it(what, () => {
      const s = scanRow(span);
      // section 7 close-out, item 15 (R22): no quote at all now has its own cause and sentence
      const cause = span === null ? "quote_missing" : "span_verification_failed";
      expect(s.a.cause).toBe(cause);
      expect(s.a.status).toBe("uncertain");
      for (const lang of ["en", "zh"] as const) {
        const shown = checklistRowRationale(s[lang]);
        expect(shown).toBe(rationaleTextForKey(A2.feedback, lang, `by_cause.*.${cause}`));
        expect(shown).not.toContain(OLD[lang]);
      }
    });
  }
});

describe("V4 · the answer: a satisfied verdict whose quote is missing", () => {
  it("the sentence on the miss card does not presume a quote", async () => {
    const result: AnalysisResult = structuredClone(runMockScan(A2, DRAFT, {}, "en"));
    for (const a of result.assessments) a.status = "missing";
    const views = { en: buildScanViewModel(A2, getUiCopy("en"), result, "en"), zh: buildScanViewModel(A2, getUiCopy("zh"), result, "zh") };
    let s: QuickCheckState = { ...initialState, draft: DRAFT };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: { result, views } });
    s = { ...s, activePointId: "secondary" };
    queue.push({ verdict: "satisfied", evidence_span: null, reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {} });
    const body = officialAnswerBody({ ...s, answerDraft: "I will read reviews online." }, "A2", false);
    const res = await answerPOST(new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
    const r = (await res.json()) as AnswerResponse;
    expect(r.status).toBe("missing");
    expect(r.cause).toBe("span_verification_failed");
    for (const lang of ["en", "zh"] as const) {
      expect(r.revisePrompt![lang]).toContain(rationaleTextForKey(A2.feedback, lang, "by_cause.answer.shared.span_verification_failed")!);
      expect(r.revisePrompt![lang]).not.toContain(OLD_ANSWER[lang]);
    }
  });
});
