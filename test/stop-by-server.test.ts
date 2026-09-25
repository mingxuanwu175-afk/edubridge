import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * Fix round 2, item 9 (product owner, 2026-09-25): questioning stops when the
 * SERVER says so — three failures per half, or three dead answers in a row —
 * and not when the client has counted three failed answers on a checkpoint.
 *
 * Driven through the real chain: the client's own body builder
 * (officialAnswerBody), the real /api/answer route with the model's reply
 * queued per call, and the real reducer. Nothing here re-implements the rule.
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
          if (!verdict) throw new Error("stop-by-server: no reply queued");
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
import {
  activeFrom,
  initialState,
  officialAnswerBody,
  parkedPointIds,
  reducer,
  type QuickCheckState,
} from "@/hooks/useQuickCheck";
import type { AnswerResponse } from "@/lib/types";

const pack = getContentPack("A1")!;
const DRAFT = "Many students struggle to find a good desk lamp for doing their work at home in the evening.";
const ATTR = "sub:persona.distinguishing_attribute";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

function scanned(): QuickCheckState {
  const result = runMockScan(pack, DRAFT, {}, "en");
  const response = {
    result,
    views: {
      en: buildScanViewModel(pack, getUiCopy("en"), result, "en"),
      zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh"),
    },
  };
  let s: QuickCheckState = { ...initialState, draft: DRAFT };
  s = reducer(s, { type: "SCAN_START", seq: 1 });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response });
  expect(s.statuses.persona).not.toBe("satisfied");
  return { ...s, activePointId: "persona" };
}

const miss = (sub_elements: Record<string, string> = {}) => ({
  verdict: "missing",
  evidence_span: null,
  reason_code: null,
  frame_link: "unclear",
  evidence_role: "unclear",
  sub_elements,
});

async function answer(s: QuickCheckState, text: string, verdict: unknown): Promise<[QuickCheckState, AnswerResponse]> {
  queue.push(verdict);
  const body = officialAnswerBody({ ...s, answerDraft: text }, "A1", false);
  const res = await answerPOST(
    new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  );
  expect(res.status).toBe(200);
  const reply = (await res.json()) as AnswerResponse;
  const seq = s.seq + 1;
  let next = reducer({ ...s, answerDraft: text }, { type: "ANSWER_START", seq });
  next = reducer(next, { type: "ANSWER_OK", seq, response: reply, answerText: text });
  return [{ ...next, activePointId: "persona" }, reply];
}

const questionOnCard = (s: QuickCheckState) => activeFrom(s.views?.en ?? null, s.activePointId).question;

describe("the server decides when questioning stops", () => {
  it("after a half lights up, a fourth question is still asked", async () => {
    let s = scanned();
    let r: AnswerResponse;
    [s, r] = await answer(s, "some students", miss());
    [s, r] = await answer(s, "they are fourteen and study late", miss({ [ATTR]: "present" }));
    [s, r] = await answer(s, "people who use lamps", miss());

    // three failed answers on this checkpoint — the old client rule parked here
    expect(s.answers.persona.map((a) => a.span)).toEqual([null, null, null]);
    expect(r.stopped).toBe(false);
    expect(parkedPointIds(s).has("persona")).toBe(false);
    expect(questionOnCard(s)).not.toBeNull();

    // the fourth is asked and answered
    [s, r] = await answer(s, "my classmates", miss());
    expect(s.answers.persona).toHaveLength(4);
  });

  it("when the server stops, the card keeps this attempt's reason, not the stop sentence in its place", async () => {
    let s = scanned();
    let r: AnswerResponse;
    // the fuse: three dead answers in a row, nothing lighting up
    [s, r] = await answer(s, "some students", miss());
    [s, r] = await answer(s, "people", miss());
    expect(parkedPointIds(s).has("persona")).toBe(false);
    [s, r] = await answer(s, "everyone", miss());
    expect(r.stopped).toBe(true);
    expect(parkedPointIds(s).has("persona")).toBe(true);

    // the reason the stopping attempt found, kept for the card, in both languages
    expect(s.stopRevise.persona).toEqual(r.revisePrompt);
    for (const lang of ["en", "zh"] as const) {
      expect(s.stopRevise.persona[lang]).not.toBe(getUiCopy(lang).revise.stopped);
      expect(s.stopRevise.persona[lang]).not.toBe(getUiCopy(lang).parked.body);
      expect(s.stopRevise.persona[lang].length).toBeGreaterThan(0);
    }
  });

  it("a fresh scan opens a new generation: nothing parked", async () => {
    let s = scanned();
    [s] = await answer(s, "some students", miss());
    [s] = await answer(s, "people", miss());
    [s] = await answer(s, "everyone", miss());
    expect(parkedPointIds(s).has("persona")).toBe(true);
    const result = runMockScan(pack, DRAFT, {}, "en");
    s = reducer(s, { type: "SCAN_START", seq: s.seq + 1 });
    s = reducer(s, {
      type: "SCAN_OK",
      seq: s.seq,
      response: { result, views: { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") } },
    });
    expect(parkedPointIds(s).size).toBe(0);
    expect(s.stopRevise).toEqual({});
  });
});
