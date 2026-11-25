import { beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Fix round R55-R61, item 1, the card half (the product owner's consent, 2026-11-26).
 * After a scan that refused this checkpoint's quote (span_verification_failed), an
 * answer that misses on a board with every half lit gets revise.whole_unconfirmed,
 * as a coherence row does (fix round 5, item 2), not "both parts were confirmed".
 * Through the real reducer, body builder and /api/answer route, with the recorded
 * A1 F15 run-2 reply.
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
          if (!verdict) throw new Error("r55 card: no reply queued");
          return { content: [{ type: "text", text: JSON.stringify(verdict) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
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
import { POST as answerPOST } from "@/app/api/answer/route";
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerResponse } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";

const pack = getContentPack("A1")!;
const ui = { en: getUiCopy("en"), zh: getUiCopy("zh") };

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

function scanned(edit?: (ai: AiVerdict) => AiVerdict): QuickCheckState {
  const f = FIXTURES.find((x) => x.id === "F15_long_text")!;
  const raw = JSON.parse(readFileSync("test/results/a2/fixround3/regression-2026-11-12T13-50-34-610Z.json", "utf8")).rawVerdicts[1][f.id] as AiVerdict;
  const ai = edit ? edit(structuredClone(raw)) : raw;
  const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai, studentText: f.text, knownStatuses: {}, lang: "en" });
  const views = { en: buildScanViewModel(pack, ui.en, result, "en"), zh: buildScanViewModel(pack, ui.zh, result, "zh") };
  let s: QuickCheckState = { ...initialState, draft: f.text };
  s = reducer(s, { type: "SCAN_START", seq: 1 });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response: { result, views } });
  return s;
}

async function answer(s: QuickCheckState, text: string): Promise<[QuickCheckState, AnswerResponse]> {
  queue.push({ verdict: "missing", evidence_span: null, reason_code: null, frame_link: "same", evidence_role: "unclear", sub_elements: {} });
  const at = { ...s, activePointId: "evidence", answerDraft: text };
  const res = await answerPOST(
    new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(officialAnswerBody(at, "A1", false)) })
  );
  expect(res.status).toBe(200);
  const reply = (await res.json()) as AnswerResponse;
  let next = reducer(at, { type: "ANSWER_START", seq: at.seq + 1 });
  next = reducer(next, { type: "ANSWER_OK", seq: at.seq + 1, response: reply, answerText: text });
  return [next, reply];
}

describe("R55 · the answer card over a refused quote", () => {
  it("a plain miss with every half lit says the checkpoint as a whole is not confirmed; the row keeps the quote line", async () => {
    const s0 = scanned();
    expect(s0.boardCauses?.evidence).toBe("span_verification_failed");
    expect(Object.values(s0.boardSubElements.evidence).every((v) => v === "present")).toBe(true);
    const [s, r] = await answer(s0, "I asked the twelve classmates in my row.");
    expect(r.status).toBe("missing");
    for (const lang of ["en", "zh"] as const) {
      expect(r.revisePrompt![lang]).toBe(ui[lang].revise.whole_unconfirmed);
      expect(r.revisePrompt![lang]).not.toBe(pack.feedback.rationale[lang].by_cause!["evidence.elements_unlinked"]);
      expect(checklistRowRationale(s.views![lang].rows.find((x) => x.pointId === "evidence")!)).toBe(
        rationaleTextForKey(pack.feedback, lang, "by_cause.*.span_verification_failed")
      );
    }
  });

  it("control: the same board with the quote accepted as uncertain (elements_unlinked) keeps the all-lit line", async () => {
    const s0 = scanned((ai) => {
      const v = ai.verdicts.find((x) => x.checkpoint_id === "evidence")!;
      v.verdict = "uncertain";
      v.evidence_span = null;
      return ai;
    });
    expect(s0.boardCauses?.evidence).toBe("elements_unlinked");
    const [, r] = await answer(s0, "I asked the twelve classmates in my row.");
    expect(r.revisePrompt!.en).toBe(pack.feedback.rationale.en.by_cause!["evidence.elements_unlinked"]);
  });
});
