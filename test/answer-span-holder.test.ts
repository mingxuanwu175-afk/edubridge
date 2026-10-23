import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * A2 fix round 1, U2a (a bug shared by both boards): when a checkpoint is
 * judged complete, the highlight goes on the answer that holds the quote.
 *
 * The judge reads a checkpoint's answers together (A2's answer rules 6 and
 * 10), so the quote can sit in an earlier answer than the one just sent, and
 * the server takes its carry anchor from that earlier answer. The client used
 * to put the highlight on the answer just sent: the Summary highlighted the
 * wrong answer, and a student who inserted it lost the tick on the next scan.
 *
 * Through the real chain: the scan's view model in the reducer, the client's
 * own answer body, the real /api/answer route with the judge's replies queued,
 * the reducer again, the Summary's report, and the carry check on the request
 * the page sends next.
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
          // a "still missing" pick, when the route asks for one: nothing listed
          const reply = isHintCall(params) ? { missing: [] } : queue.shift();
          if (!reply) throw new Error("answer-span-holder: no reply queued");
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
import { initialState, officialAnswerBody, previousAssessmentsOf, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { buildSubmitReport } from "@/lib/submit";
import { carriedPointIds } from "@/lib/carry";
import { planInsert } from "@/lib/insert";
import type { AnalysisResult, AnswerResponse } from "@/lib/types";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

const BOARD = "A2";
const pack = getContentPack(BOARD)!;
const ui = getUiCopy("en");
const KIND = "sub:secondary.source_type";
const WHAT = "sub:secondary.what_to_look_up";
// test text only; no student's words
const DRAFT = "Research plan for a desk lamp for my younger brother.\nPrimary research: I will measure the light on his desk with a light meter.";

/** The draft scanned: every checkpoint open; secondary's dots as given. */
function scanned(secondaryDots: Record<string, "present" | "absent">): QuickCheckState {
  const result: AnalysisResult = structuredClone(runMockScan(pack, DRAFT, {}, "en"));
  for (const a of result.assessments) a.status = "missing";
  result.assessments.find((a) => a.pointId === "secondary")!.subElements = secondaryDots;
  const response = {
    result,
    views: { en: buildScanViewModel(pack, ui, result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") },
  };
  let s: QuickCheckState = { ...initialState, draft: DRAFT };
  s = reducer(s, { type: "SCAN_START", seq: 1 });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response });
  return { ...s, activePointId: "secondary" };
}

const judged = (verdict: "missing" | "satisfied", sub_elements: Record<string, string>, evidence_span: string | null = null) => ({
  verdict,
  evidence_span,
  reason_code: null,
  frame_link: "unclear",
  evidence_role: "unclear",
  sub_elements,
});

async function answer(s: QuickCheckState, text: string, reply: unknown): Promise<QuickCheckState> {
  queue.push(reply);
  const body = officialAnswerBody({ ...s, answerDraft: text }, BOARD, false);
  expect(body.questionId, "the card has a question to answer").not.toBe("");
  const res = await answerPOST(new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
  expect(res.status).toBe(200);
  const r = (await res.json()) as AnswerResponse;
  const seq = s.seq + 1;
  let next = reducer({ ...s, answerDraft: text }, { type: "ANSWER_START", seq });
  next = reducer(next, { type: "ANSWER_OK", seq, response: r, answerText: text });
  return { ...next, activePointId: "secondary" };
}

const listed = (s: QuickCheckState) =>
  buildSubmitReport(s.views!.en, ui, s.statuses, null, s.answers).answers?.groups.find((g) => g.pointId === "secondary")?.entries ?? [];

const FIRST = "I'll look things up on electronics shops' websites.";
const SECOND = "That is everything I need to look up.";
const QUOTE = "electronics shops' websites";

async function quoteInFirst(): Promise<QuickCheckState> {
  let s = scanned({ [WHAT]: "present" });
  s = await answer(s, FIRST, judged("missing", { [KIND]: "present", [WHAT]: "absent" }));
  return answer(s, SECOND, judged("satisfied", { [KIND]: "present", [WHAT]: "present" }, QUOTE));
}

describe("U2a · the quote sits in the earlier answer", () => {
  it("the highlight goes on the answer holding the quote, and that answer is the one listed", async () => {
    const s = await quoteInFirst();
    expect(s.statuses.secondary).toBe("satisfied");
    expect(s.answers.secondary.map((a) => [a.text, a.span])).toEqual([
      [FIRST, QUOTE],
      [SECOND, null],
    ]);
    expect(listed(s)).toEqual([{ text: FIRST, span: QUOTE }]);
  });

  it("inserting the highlighted answer keeps the tick on the next scan; the other answer would not", async () => {
    const s = await quoteInFirst();
    // the entry that carries the highlight, not merely the first one listed: since U2b an answer that only
    // lit a part is listed too, so "first" no longer means "highlighted" (closing review, A2 fix round 1)
    const entry = listed(s).find((e) => e.span !== null)!;
    expect(entry.text).toBe(FIRST);
    const highlighted = planInsert(s.draft, entry.text, null);
    expect(highlighted.kind).toBe("insert");
    const withHighlighted = highlighted.kind === "insert" ? highlighted.next : s.draft;
    expect(carriedPointIds(pack.criterion, previousAssessmentsOf(s), withHighlighted).has("secondary")).toBe(true);
    const other = planInsert(s.draft, SECOND, null);
    const withOther = other.kind === "insert" ? other.next : s.draft;
    expect(carriedPointIds(pack.criterion, previousAssessmentsOf(s), withOther).has("secondary")).toBe(false);
  });
});

describe("U2a · the quote in the answer just sent", () => {
  it("the highlight stays on it, as before", async () => {
    let s = scanned({ [KIND]: "present" });
    s = await answer(s, "Google", judged("missing", { [KIND]: "present", [WHAT]: "absent" }));
    s = await answer(s, "how bright desk lamps for children are", judged("satisfied", { [KIND]: "present", [WHAT]: "present" }, "how bright desk lamps for children are"));
    expect(s.answers.secondary.map((a) => [a.text, a.span])).toEqual([
      ["Google", null],
      ["how bright desk lamps for children are", "how bright desk lamps for children are"],
    ]);
    expect(listed(s)).toEqual([{ text: "how bright desk lamps for children are", span: "how bright desk lamps for children are" }]);
  });
});
