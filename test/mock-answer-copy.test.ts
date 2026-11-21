import { beforeAll, describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { selectConfirmation } from "@/lib/copy";
import { POST as answerPOST } from "@/app/api/answer/route";
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AnalysisResult, AnswerResponse } from "@/lib/types";

/**
 * A2 fix round 2, V3 (R21): the `?mock` demo channel completes an answer by
 * its space-separated word count (app/api/answer/route.ts) and never asks the
 * judge, yet it answered with the confirmation and revise lines that assert
 * what the student wrote. On the demo channel those two lines are now the demo
 * lines; the status itself does not move. Both boards. Test text only.
 */

beforeAll(() => {
  delete process.env.MOCK_MODE;
});

async function demoAnswer(board: "A1" | "A2" | "A3" | "A4" | "B1" | "B2" | "B3" | "B4" | "C1" | "C4" | "D1" | "D2" | "D3" | "D4", text: string): Promise<AnswerResponse> {
  const pack = getContentPack(board)!;
  const result: AnalysisResult = structuredClone(runMockScan(pack, "a draft for the demo", {}, "en"));
  for (const a of result.assessments) a.status = "missing";
  const views = { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") };
  let s: QuickCheckState = { ...initialState, draft: "a draft for the demo" };
  s = reducer(s, { type: "SCAN_START", seq: 1 });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response: { result, views } });
  const body = officialAnswerBody({ ...s, answerDraft: text }, board, true);
  expect(body.mock).toBe(true);
  const res = await answerPOST(new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
  expect(res.status).toBe(200);
  return (await res.json()) as AnswerResponse;
}

describe("the demo channel's answer lines (A2 fix round 2, V3)", () => {
  for (const board of ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"] as const) {
    it(`${board}: eight words or more, complete: the demo line, not the confirmation`, async () => {
      const r = await demoAnswer(board, "I will measure ten desks in my classroom with a tape measure");
      expect(r.status).toBe("satisfied");
      for (const lang of ["en", "zh"] as const) {
        expect(r.confirmation![lang]).toBe(getUiCopy(lang).revise.mock_answer_complete);
        expect(r.confirmation![lang]).not.toBe(selectConfirmation(getContentPack(board)!.feedback, lang, r.pointId));
      }
    });
    it(`${board}: a short answer, not confirmed: the demo line`, async () => {
      const r = await demoAnswer(board, "measure desks");
      expect(r.status).toBe("missing");
      for (const lang of ["en", "zh"] as const) expect(r.revisePrompt![lang]).toBe(getUiCopy(lang).revise.mock_answer_not_confirmed);
    });
  }
});
