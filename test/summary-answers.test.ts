import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * A2 fix round 1, U2 (a bug shared by both boards; addendum 1 split it into
 * U2a, the highlight on the answer that holds the quote, and U2b, the answers
 * that only lit a part): the Summary lists every answer of the session that
 * completed a checkpoint OR newly lit a dot on the board, and the highlight
 * goes on the answer that holds the quote.
 *
 * Through the real chain: the scan's view model in the reducer, the client's
 * own answer body, the real /api/answer route with the judge's replies queued,
 * the reducer again, then the Summary's report (lib/submit.ts). The judge
 * judges a checkpoint's answers together (A2's answer rules 6 and 10), so the
 * quote can sit in an earlier answer than the one just sent; the server takes
 * its carry anchor from that earlier answer, and the student who inserts the
 * highlighted answer must keep the tick on the next scan.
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
          if (!reply) throw new Error("summary-answers: no reply queued");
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
import { answerInsertKey, buildSubmitReport } from "@/lib/submit";
import { carriedPointIds } from "@/lib/carry";
import { planInsert } from "@/lib/insert";
import { fillTemplate } from "@/lib/viewmodel";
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
const label = (id: string) => pack.criterion.checkpoints.flatMap((c) => c.sub_elements ?? []).find((s) => s.id === id)!.label_en;
const DRAFT = "Research plan for a desk lamp for my younger brother.\nPrimary research: I will measure the light on his desk with a light meter.";

/** The draft scanned: every checkpoint open; secondary's dots as given (what the draft lit). */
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

const report = (s: QuickCheckState) => buildSubmitReport(s.views!.en, ui, s.statuses, null, s.answers);

describe("U2 · Leo's path: the first answer only lit a dot, the second completed the checkpoint", () => {
  it("both answers are listed; the first says what it confirmed when it was sent, the second carries the highlight", async () => {
    let s = scanned({});
    s = await answer(s, "Google", judged("missing", { [KIND]: "present", [WHAT]: "absent" }));
    s = await answer(s, "how bright desk lamps for children are", judged("satisfied", { [KIND]: "present", [WHAT]: "present" }, "how bright desk lamps for children are"));
    expect(s.statuses.secondary).toBe("satisfied");
    const g = report(s).answers!.groups.find((x) => x.pointId === "secondary")!;
    expect(g.entries).toEqual([
      { text: "Google", span: null, litLine: fillTemplate(ui.submit.answer_lit_parts, { landed: label(KIND) }) },
      { text: "how bright desk lamps for children are", span: "how bright desk lamps for children are" },
    ]);
    expect(report(s).answers!.note).toBe(ui.submit.answers_note);
    expect(report(s).answers!.plainText).toContain("Google");
  });

  it("before the second answer, the lit-only answer is listed with no highlight, under the plain note", async () => {
    let s = scanned({});
    s = await answer(s, "Google", judged("missing", { [KIND]: "present", [WHAT]: "absent" }));
    const a = report(s).answers!;
    expect(a.groups.flatMap((g) => g.entries.map((e) => e.text))).toEqual(["Google"]);
    expect(a.note).toBe(ui.submit.answers_note_plain);
  });
});

describe("A2 fix round 2, V9 (R30): the completing verdict reports only the other dot", () => {
  it("the first answer, which lit a dot the completing verdict does not mention, stays listed", async () => {
    let s = scanned({});
    s = await answer(s, "Google", judged("missing", { [KIND]: "present", [WHAT]: "absent" }));
    // the judge completes the checkpoint but reports only WHAT; KIND, lit by the first answer, goes unmentioned
    s = await answer(s, "how bright desk lamps for children are", judged("satisfied", { [WHAT]: "present" }, "how bright desk lamps for children are"));
    expect(s.statuses.secondary).toBe("satisfied");
    const g = report(s).answers!.groups.find((x) => x.pointId === "secondary")!;
    expect(g.entries).toEqual([
      { text: "Google", span: null, litLine: fillTemplate(ui.submit.answer_lit_parts, { landed: label(KIND) }) },
      { text: "how bright desk lamps for children are", span: "how bright desk lamps for children are" },
    ]);
    // the row keeps the checkpoint's defined halves, which the Summary names from
    const row = s.views!.en.rows.find((r) => r.pointId === "secondary")!;
    expect(row.subElementsDefined.map((d) => d.id)).toEqual([KIND, WHAT]);
    expect(s.views!.zh.rows.find((r) => r.pointId === "secondary")!.subElementsDefined.map((d) => d.label)).toEqual(
      pack.criterion.checkpoints.find((c) => c.id === "secondary")!.sub_elements!.map((x) => x.label_zh)
    );
  });
});

describe("U2 · the quote sits in the earlier answer", () => {
  it("the highlight goes on the answer holding the quote; the later one, which lit nothing new, is not listed", async () => {
    let s = scanned({ [WHAT]: "present" });
    s = await answer(s, "I'll look things up on electronics shops' websites.", judged("missing", { [KIND]: "present", [WHAT]: "absent" }));
    s = await answer(s, "That is everything I need to look up.", judged("satisfied", { [KIND]: "present", [WHAT]: "present" }, "electronics shops' websites"));
    expect(s.statuses.secondary).toBe("satisfied");
    expect(s.answers.secondary.map((a) => [a.text, a.span, a.lit])).toEqual([
      ["I'll look things up on electronics shops' websites.", "electronics shops' websites", [KIND]],
      ["That is everything I need to look up.", null, []],
    ]);
    const g = report(s).answers!.groups.find((x) => x.pointId === "secondary")!;
    expect(g.entries).toEqual([{ text: "I'll look things up on electronics shops' websites.", span: "electronics shops' websites" }]);

    // inserting the highlighted answer keeps the tick on the next scan; the other one would not
    const highlighted = planInsert(s.draft, g.entries[0].text, null);
    expect(highlighted.kind).toBe("insert");
    const next = highlighted.kind === "insert" ? highlighted.next : s.draft;
    expect(carriedPointIds(pack.criterion, previousAssessmentsOf(s), next).has("secondary")).toBe(true);
    const other = planInsert(s.draft, "That is everything I need to look up.", null);
    expect(carriedPointIds(pack.criterion, previousAssessmentsOf(s), other.kind === "insert" ? other.next : s.draft).has("secondary")).toBe(false);
  });
});

describe("U2 · sessions and keys", () => {
  it("a session saved before this change (answers without `lit`) restores and lists only highlighted answers", () => {
    const s = scanned({});
    const answers = {
      secondary: [
        { questionId: "A2.secondary.q01", text: "Google", span: null, at: "t1" },
        { questionId: "A2.secondary.q02", text: "how bright desk lamps are", span: "how bright desk lamps are", at: "t2" },
      ],
    };
    const g = buildSubmitReport(s.views!.en, ui, s.statuses, null, answers).answers!.groups[0];
    expect(g.entries).toEqual([{ text: "how bright desk lamps are", span: "how bright desk lamps are" }]);
  });

  it("an insert key names the answer, not its place in the list, so an old index key never matches", () => {
    expect(answerInsertKey("secondary", "Google")).toBe(answerInsertKey("secondary", "Google"));
    expect(answerInsertKey("secondary", "Google")).not.toBe(answerInsertKey("secondary", "Bing"));
    expect(answerInsertKey("secondary", "Google")).not.toBe("secondary:0");
  });
});
