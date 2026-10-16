import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * A2 code order, item 10, through the real chain: the client's own body
 * builder (officialAnswerBody), the real /api/answer route with the model's
 * reply queued per call, and the real reducer. The boards are synthetic: A1's
 * pack with the switch `orchestration.fuse_newly_lit_only` on (Z2), the same
 * with the context checkpoint cut to one dot (Z1), and that one-dot board with
 * the switch left off (Z0). This file imports nothing the item added, so it
 * runs unchanged against the code before it.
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
          if (!verdict) throw new Error("fuse-newly-lit: no reply queued");
          return { content: [{ type: "text", text: JSON.stringify(verdict) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

vi.mock("@/content/registry", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/content/registry")>();
  const make = (oneDot: boolean, on: boolean) => {
    const p = structuredClone(orig.getContentPack("A1")!);
    if (oneDot) {
      const ctx = p.criterion.checkpoints.find((c) => c.id === "context")!;
      ctx.sub_elements = ctx.sub_elements!.filter((s) => s.id === "sub:context.place");
    }
    if (on) Object.assign(p.criterion, { orchestration: { fuse_newly_lit_only: true } });
    return p;
  };
  const extra: Record<string, ReturnType<typeof orig.getContentPack>> = {
    Z0: make(true, false),
    Z1: make(true, true),
    Z2: make(false, true),
  };
  return { ...orig, getContentPack: (id: string) => extra[id] ?? orig.getContentPack(id) };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { POST as answerPOST } from "@/app/api/answer/route";
import { initialState, officialAnswerBody, parkedPointIds, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AnswerResponse, PointStatus } from "@/lib/types";

const DRAFT = "Many students struggle to find a good desk lamp for doing their work at home in the evening.";
const PLACE = "sub:context.place";
const OCCASION = "sub:context.occasion";
const NAMED = "sub:persona.named_user";
const ATTR = "sub:persona.distinguishing_attribute";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

/** A scanned page on `board`, working on `pointId`; the mock scan finds all five missing. */
function scanned(board: string, pointId: string, statuses: Record<string, PointStatus> = {}): QuickCheckState {
  const pack = getContentPack(board)!;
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
  expect(Object.values(s.statuses).every((v) => v === "missing")).toBe(true);
  return { ...s, statuses: { ...s.statuses, ...statuses }, activePointId: pointId };
}

/** The judge says not yet, reporting these dots. */
const miss = (sub_elements: Record<string, string> = {}) => ({
  verdict: "missing",
  evidence_span: null,
  reason_code: null,
  frame_link: "unclear",
  evidence_role: "unclear",
  sub_elements,
});

async function answer(s: QuickCheckState, board: string, verdict: unknown): Promise<[QuickCheckState, AnswerResponse]> {
  const pointId = s.activePointId!;
  const text = `answer ${s.seq}`;
  queue.push(verdict);
  const body = officialAnswerBody({ ...s, answerDraft: text }, board, false);
  expect(body.questionId, "the card has a question to answer").not.toBe("");
  const res = await answerPOST(
    new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  );
  expect(res.status).toBe(200);
  const reply = (await res.json()) as AnswerResponse;
  const seq = s.seq + 1;
  let next = reducer({ ...s, answerDraft: text }, { type: "ANSWER_START", seq });
  next = reducer(next, { type: "ANSWER_OK", seq, response: reply, answerText: text });
  return [{ ...next, activePointId: pointId }, reply];
}

/** Answers in order; returns each reply's `stopped`. */
async function run(s: QuickCheckState, board: string, verdicts: unknown[]): Promise<[QuickCheckState, boolean[], AnswerResponse]> {
  const stopped: boolean[] = [];
  let r: AnswerResponse | null = null;
  for (const v of verdicts) {
    [s, r] = await answer(s, board, v);
    stopped.push(r.stopped);
  }
  return [s, stopped, r!];
}

describe("switch on: only a newly lit dot counts as progress", () => {
  it("one dot: lit once, then three answers that only re-report it → stopped after the third", async () => {
    const lit = miss({ [PLACE]: "present" });
    const [s, stopped] = await run(scanned("Z1", "context"), "Z1", [lit, lit, lit, lit]);
    expect(stopped).toEqual([false, false, false, true]);
    expect(parkedPointIds(s).has("context")).toBe(true);
  });

  it("a newly lit dot in between restarts the count: three more re-reports after it, then stopped", async () => {
    const one = miss({ [NAMED]: "present" });
    const both = miss({ [NAMED]: "present", [ATTR]: "present" });
    // lights NAMED, re-reports it, lights ATTR (new), then re-reports both three times
    const [, stopped] = await run(scanned("Z2", "persona"), "Z2", [one, one, both, both, both, both]);
    expect(stopped).toEqual([false, false, false, false, false, true]);
  });

  it("two dots both lit, the checkpoint still not confirmed: three re-reports of both → stopped", async () => {
    const both = miss({ [PLACE]: "present", [OCCASION]: "present" });
    const [s, stopped] = await run(scanned("Z2", "context"), "Z2", [both, both, both, both]);
    expect(stopped).toEqual([false, false, false, true]);
    expect(parkedPointIds(s).has("context")).toBe(true);
  });
});

describe("switch on: a stopped checkpoint steps aside from 'start here'", () => {
  // A1's weights: problem 4, context 1; justification and evidence wait behind
  // problem. With the root stopped, the weighted phase picks problem.
  it("the root stops: the next 'start here' is the weighted phase's top checkpoint, and this reply says stopped", async () => {
    const [s, stopped, r] = await run(scanned("Z2", "persona", { context: "uncertain" }), "Z2", [miss(), miss(), miss()]);
    expect(stopped).toEqual([false, false, true]);
    expect(r.next.en.priority?.pointId).toBe("problem");
    expect(parkedPointIds(s).has("persona")).toBe(true);
  });

  it("the same from the cold start (all five missing)", async () => {
    const [, stopped, r] = await run(scanned("Z2", "persona"), "Z2", [miss(), miss(), miss()]);
    expect(stopped).toEqual([false, false, true]);
    expect(r.next.en.priority?.pointId).toBe("problem");
  });

  it("a checkpoint that stops while 'start here' is elsewhere is still recorded as stopped", async () => {
    // context is never 'start here' on a cold start (the root is); its own reply still says stopped
    const [s, stopped, r] = await run(scanned("Z2", "context"), "Z2", [miss(), miss(), miss()]);
    expect(r.next.en.priority?.pointId).toBe("persona");
    expect(stopped).toEqual([false, false, true]);
    expect(parkedPointIds(s).has("context")).toBe(true);
  });

  it("the reply carries litUp: whether this answer lit a dot the board did not already show", async () => {
    const lit = miss({ [PLACE]: "present" });
    const s0 = scanned("Z1", "context");
    const [s1, r1] = await answer(s0, "Z1", lit);
    const [, r2] = await answer(s1, "Z1", lit);
    expect([r1.litUp, r2.litUp]).toEqual([true, false]);
  });
});

describe("switch off: as before", () => {
  it("A1's reply has no litUp key", async () => {
    const s = scanned("A1", "persona");
    queue.push(miss({ [NAMED]: "present" }));
    const body = officialAnswerBody({ ...s, answerDraft: "my grandmother" }, "A1", false);
    const res = await answerPOST(
      new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
    );
    const json = (await res.json()) as Record<string, unknown>;
    expect("litUp" in json).toBe(false);
  });

  it("a board without the switch: re-reporting a lit dot keeps resetting the count, no litUp key", async () => {
    const lit = miss({ [PLACE]: "present" });
    const [, stopped, r] = await run(scanned("Z0", "context"), "Z0", [lit, lit, lit, lit, lit]);
    expect(stopped).toEqual([false, false, false, false, false]);
    expect("litUp" in r).toBe(false);
  });
});
