import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * A2 fix round 1, U17, through the real chain: the scan's view model in the
 * reducer, the client's own answer body, the real /api/answer route with the
 * judge's reply (and, when asked, the "still missing" pick) queued, the
 * reducer again, then the miss card's line (lib/open-note.ts).
 *
 * The line belongs to the checkpoint just answered, which after a miss need
 * not be the active one: the server picks the next "start here" by weight, so
 * a student who chose Primary Research while Research Questions was still
 * open is pointed back at Research Questions while the miss card still speaks
 * of the primary answer.
 */

const queue: unknown[] = [];
const hintQueue: unknown[] = [];
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  const { isHintCall } = await import("./helpers/pack-guards");
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          const reply = isHintCall(params) ? (hintQueue.shift() ?? { missing: [] }) : queue.shift();
          if (!reply) throw new Error("open-note-chain: no reply queued");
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
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { reviseOpenNote } from "@/lib/open-note";
import type { AnalysisResult, AnswerResponse } from "@/lib/types";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

const BOARD = "A2";
const pack = getContentPack(BOARD)!;
const ui = getUiCopy("en");
const METHOD = "sub:primary.method";
const WHAT = "sub:primary.what_or_who";
// test text only; no student's words
const DRAFT = "Research plan for a desk organiser.\nI want to find out how much space pupils have on their desks.";

function scanned(satisfied: string[]): QuickCheckState {
  const result: AnalysisResult = structuredClone(runMockScan(pack, DRAFT, {}, "en"));
  for (const a of result.assessments) a.status = satisfied.includes(a.pointId) ? "satisfied" : "missing";
  const response = {
    result,
    views: { en: buildScanViewModel(pack, ui, result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") },
  };
  let s: QuickCheckState = { ...initialState, draft: DRAFT };
  s = reducer(s, { type: "SCAN_START", seq: 1 });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response });
  return s;
}

async function answerMiss(s: QuickCheckState, text: string): Promise<QuickCheckState> {
  queue.push({ verdict: "missing", evidence_span: null, reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: { [METHOD]: "absent", [WHAT]: "absent" } });
  const body = officialAnswerBody({ ...s, answerDraft: text }, BOARD, false);
  const res = await answerPOST(new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
  expect(res.status).toBe(200);
  const r = (await res.json()) as AnswerResponse;
  const seq = s.seq + 1;
  let next = reducer({ ...s, answerDraft: text }, { type: "ANSWER_START", seq });
  next = reducer(next, { type: "ANSWER_OK", seq, response: r, answerText: text });
  return next;
}

const note = () => pack.criterion.checkpoints.find((c) => c.id === "primary")!.sub_elements!.find((s) => s.id === METHOD)!.student_open_note_en!;
const line = (s: QuickCheckState) => reviseOpenNote(s.answers, s.boardSubElements, s.views!.en.rows);

describe("U17 · the miss card's line, through the real chain", () => {
  it("chosen out of turn: the active checkpoint moves back, the line still follows the answer just sent", async () => {
    let s = scanned([]);
    s = reducer(s, { type: "CHOOSE_GAP", pointId: "primary" });
    s = await answerMiss(s, "Look it up online.");
    expect(s.phase).toBe("revise");
    expect(s.activePointId).not.toBe("primary");
    expect(line(s)).toBe(note());
  });

  it("with a 'still missing' hint above it: the line shows as well", async () => {
    // only Primary Research still open, so it stays the next card and the hint may run
    let s = reducer(scanned(["questions", "secondary", "purpose", "priority"]), { type: "CHOOSE_GAP", pointId: "primary" });
    hintQueue.push({ missing: ["p1"] });
    s = await answerMiss(s, "Search on the internet.");
    expect(s.phase).toBe("revise");
    expect(s.revisePrompt?.en).toContain("Still missing");
    expect(line(s)).toBe(note());
  });
});
