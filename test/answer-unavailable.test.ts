import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getContentPack, getUiCopy, listCriterionIds } from "@/content/registry";
import { POST } from "@/app/api/answer/route";
import { AnswerResponseSchema } from "@/lib/types";
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@/lib/ai/client", async (load) => ({
  ...await load<typeof import("@/lib/ai/client")>(),
  getAnthropicClient: () => ({ messages: { create } }),
}));

beforeEach(() => {
  vi.stubEnv("MOCK_MODE", "0");
  vi.stubEnv("ANALYSIS_MODEL", "offline-test");
});
afterEach(() => {
  create.mockReset();
  vi.unstubAllEnvs();
});

function scanned(board: string) {
  const pack = getContentPack(board)!;
  const draft = "A constructed classroom project tests the written requirements for a tablet holder. ".repeat(4);
  const result = runMockScan(pack, draft, {}, "en");
  const views = {
    en: buildScanViewModel(pack, getUiCopy("en"), result, "en"),
    zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh"),
  };
  const state = reducer({ ...initialState, draft, seq: 1 }, { type: "SCAN_OK", seq: 1, response: { result, views } });
  return { ...state, activePointId: views.en.rows.find((row) => row.question)!.pointId, answerDraft: "Synthetic answer kept for retry." };
}

const sdkText = (text: string) => ({ content: [{ type: "text", text }], stop_reason: "end_turn", usage: { output_tokens: 1 } });
const miss = sdkText(JSON.stringify({ verdict: "missing", reason_code: null, evidence_span: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {} }));

async function send(before: QuickCheckState, board: string) {
  const body = officialAnswerBody(before, board, false);
  const res = await POST(new Request("http://localhost/api/answer", { method: "POST", body: JSON.stringify(body) }));
  expect(res.status).toBe(200);
  const reply = AnswerResponseSchema.parse(await res.json());
  const seq = before.seq + 1;
  const waiting = reducer(before, { type: "ANSWER_START", seq });
  const action = { type: "ANSWER_OK" as const, seq, response: reply, answerText: before.answerDraft };
  return { body, reply, waiting, action, after: reducer(waiting, action) };
}

it.each(listCriterionIds())("%s: an unavailable judgment leaves the original answer and question open", async (board) => {
  const state = scanned(board);
  const previous = { checkpointId: state.activePointId, targetSubId: null, satisfied: false, litUp: false };
  const before = { ...state, generationAttempts: [previous, previous] };
  create.mockRejectedValueOnce(new Error("fixture timeout")).mockResolvedValueOnce(sdkText("{"));
  const { body, reply, after, action, waiting } = await send(before, board);
  expect(create).toHaveBeenCalledTimes(2);
  expect(reply.degraded).toBe(true);
  expect(after).toEqual({ ...before, seq: waiting.seq, phase: "reviewing", error: "answer_unavailable", answerInFlight: null });
  expect(reply.stopped).toBe(false);
  expect(reply.next.en.question?.id).toBe(body.questionId);
  expect([reply.updatedRow, reply.carryAnchor, reply.confirmation]).toEqual([null, null, null]);
  expect(reply.subElements).toEqual({});
  expect(reply.subElementRows).toEqual({ en: [], zh: [] });
  expect(reducer(waiting, { ...action, response: { ...reply, status: "satisfied", stopped: true } })).toEqual(after);
  const later = { ...before, seq: waiting.seq + 1 };
  expect(reducer(later, action)).toBe(later);
});

it.each(["bad JSON", "timeout"] as const)("the first answer survives two consecutive failures: %s", async (failure) => {
  const before = scanned("A3");
  if (failure === "bad JSON") create.mockResolvedValue(sdkText("{"));
  else create.mockRejectedValue(new Error("fixture timeout"));
  const { reply, waiting, action, after } = await send(before, "A3");
  expect(create).toHaveBeenCalledTimes(2);
  expect(reply.degraded).toBe(true);
  expect(after.answers).toEqual(before.answers);
  expect(after.generationAttempts).toHaveLength(0);
  expect(after.questionHistory).toEqual(before.questionHistory);
  expect(after.answerDraft).toBe(before.answerDraft);
  const switched = { ...waiting, lang: "zh" as const, activePointId: waiting.views!.zh.rows.find((row) => row.pointId !== before.activePointId)!.pointId };
  expect(reducer(switched, action)).toEqual({
    ...switched, phase: "reviewing", error: "answer_unavailable", answerInFlight: null,
  });
});

it("two completed misses, an unavailable third check and a successful retry spend three attempts in all", async () => {
  const board = "A1";
  let state: QuickCheckState = scanned(board);
  for (let i = 0; i < 2; i++) {
    create.mockResolvedValueOnce(miss);
    const result = await send({ ...state, answerDraft: "Constructed attempt " + i }, board);
    expect(result.reply.degraded).toBe(false);
    state = reducer(result.after, { type: "ACK_REVISE" });
  }
  create.mockRejectedValue(new Error("fixture connection closed"));
  const retryText = "The original words remain available for the retry.";
  const fail = await send({ ...state, answerDraft: retryText }, board);
  expect(fail.after.generationAttempts).toEqual(state.generationAttempts);
  expect(fail.after.answers).toEqual(state.answers);
  expect(fail.after.answerDraft).toBe(retryText);
  create.mockReset().mockResolvedValueOnce(sdkText("{")).mockResolvedValueOnce(miss);
  const retry = await send(fail.after, board);
  expect(retry.body.priorAnswers).toEqual(fail.body.priorAnswers);
  expect(retry.reply.degraded).toBe(false);
  expect(retry.after.generationAttempts).toHaveLength(3);
  expect(create).toHaveBeenCalledTimes(2);
});
