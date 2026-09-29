import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * Fix round 3, item 3 — two races a request in flight could lose, found by the
 * 2026-09-29 review of the browser's longer wait (lib/request-timing.ts), which
 * made both windows longer. Each test fails on the old reducer.
 *
 *  1. An answer still being checked when the student moves to another
 *     checkpoint landed under the question on screen at landing, not the one it
 *     answered: the wrong question was marked asked, the attempt was logged under
 *     it, and the next answer to that checkpoint was sent to the model with an
 *     empty question. It is now recorded against the question it was sent for.
 *  2. Back during a scan started from the Summary left the teacher block
 *     "checking" for good (only a scan's own reply ever settled it), and the
 *     abandoned scan's late reply pulled the student back into the Summary.
 *     Back now abandons the scan: its reply is stale (invariant 4) and the
 *     teacher block is settled as a failed scan settles it.
 *
 * Driven through the real chain where a reply is needed: the client's own body
 * builder, the real /api/answer route with the model's reply queued, the real
 * reducer.
 */

const queue: unknown[] = [];
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async () => {
          const verdict = queue.shift();
          if (!verdict) throw new Error("races: no reply queued");
          return { content: [{ type: "text", text: JSON.stringify(verdict) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { POST as answerPOST } from "@/app/api/answer/route";
import { activeFrom, initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AnalyzeResponse, AnswerResponse } from "@/lib/types";

const pack = getContentPack("A1")!;
const DRAFT = "Many students struggle to find a good desk lamp for doing their work at home in the evening.";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

function scanResponse(text: string): AnalyzeResponse {
  const result = runMockScan(pack, text, {}, "en");
  return {
    result,
    views: { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") },
  } as AnalyzeResponse;
}

function scanned(): QuickCheckState {
  let s: QuickCheckState = { ...initialState, draft: DRAFT };
  s = reducer(s, { type: "SCAN_START", seq: 1 });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response: scanResponse(DRAFT) });
  return { ...s, activePointId: "persona" };
}

const openPointOtherThan = (s: QuickCheckState, id: string) =>
  s.views!.en.rows.find((r) => r.pointId !== id && r.status !== "satisfied" && r.status !== "skipped")!.pointId;

describe("race 1 · an answer lands under the question it was sent for", () => {
  it("the student moves to another checkpoint while the answer is being checked", async () => {
    let s = scanned();
    const sentFor = activeFrom(s.views!.en, s.activePointId).question!.id;
    const text = "some students";
    // what the hook does at submit: the body is built, then ANSWER_START
    const body = officialAnswerBody({ ...s, answerDraft: text }, "A1", false);
    s = reducer({ ...s, answerDraft: text }, { type: "ANSWER_START", seq: 2 });

    // while it is checked, the student picks another open checkpoint
    const other = openPointOtherThan(s, "persona");
    s = reducer(s, { type: "CHOOSE_GAP", pointId: other });
    const onScreenAtLanding = activeFrom(s.views!.en, s.activePointId).question!.id;
    expect(onScreenAtLanding).not.toBe(sentFor);

    queue.push({ verdict: "missing", evidence_span: null, reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {} });
    const res = await answerPOST(new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
    const reply = (await res.json()) as AnswerResponse;
    s = reducer(s, { type: "ANSWER_OK", seq: 2, response: reply, answerText: text });

    expect(s.answers.persona.at(-1)!.questionId).toBe(sentFor);
    expect(s.answersThisGen.persona.at(-1)!.questionId).toBe(sentFor);
    expect(s.questionHistory.askedIds).toContain(sentFor);
    expect(s.questionHistory.askedIds).not.toContain(onScreenAtLanding);
  });

  it("a stale reply is still dropped (invariant 4)", () => {
    let s = scanned();
    s = reducer({ ...s, answerDraft: "x" }, { type: "ANSWER_START", seq: 2 });
    s = reducer(s, { type: "ANSWER_START", seq: 3 });
    const before = s;
    const stale = reducer(s, { type: "ANSWER_OK", seq: 2, response: { pointId: "persona" } as AnswerResponse, answerText: "x" });
    expect(stale).toBe(before);
  });
});

describe("race 2 · Back during a Summary scan abandons it", () => {
  function inSummaryScanning(): QuickCheckState {
    let s = scanned();
    s = reducer(s, { type: "TEACHER_SET_TASK", taskId: "xcl-g9-lighting" });
    s = reducer(s, { type: "OPEN_SUBMIT" });
    s = reducer(s, { type: "SCAN_START", seq: 5, text: DRAFT + " more" });
    expect(s.phase).toBe("scanning");
    expect(s.teacher.status).toBe("pending");
    return s;
  }

  it("the teacher block is settled, not left checking for good", () => {
    const s = reducer(inSummaryScanning(), { type: "CLOSE_SUBMIT" });
    expect(s.phase).toBe("reviewing");
    expect(s.teacher.status).toBe("idle");
    expect(s.teacher.pendingText).toBeNull();
  });

  it("the abandoned scan's late reply is stale: it neither moves the board nor pulls the student back", () => {
    const back = reducer(inSummaryScanning(), { type: "CLOSE_SUBMIT" });
    const late = reducer(back, { type: "SCAN_OK", seq: 5, response: scanResponse(DRAFT + " more") });
    expect(late).toBe(back);
    expect(reducer(back, { type: "SCAN_FAIL", seq: 5 })).toBe(back);
  });

  it("Back with no scan running is only Back", () => {
    let s = scanned();
    s = reducer(s, { type: "OPEN_SUBMIT" });
    const back = reducer(s, { type: "CLOSE_SUBMIT" });
    expect(back).toEqual({ ...s, phase: "reviewing" });
  });
});
