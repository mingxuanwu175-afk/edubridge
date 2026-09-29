import { beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Fix round 5 (docs/fixround5_order.md; product owner, 2026-09-29: the new
 * boardCauses field and the coherence demotion approved).
 *
 * Item 2: the answer card over a checkpoint the SCAN found to be a different
 * matter (coherence_mismatch). The row above says so; the card may not then
 * say "both parts were confirmed", nor deny a half it just lit. It says
 * ui.revise.whole_unconfirmed.
 *
 * Driven through the real chain where it matters: the client's reducer and
 * body builder, the real /api/answer route with the model's reply queued, the
 * real row choice. Each case here was red on the code before this round.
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
          if (!verdict) throw new Error("fixround5: no reply queued");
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
import { POST as answerPOST } from "@/app/api/answer/route";
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerResponse } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";

const pack = getContentPack("A1")!;
const ui = { en: getUiCopy("en"), zh: getUiCopy("zh") };
const SOURCE = "sub:evidence.checkable_source";
const SHOWS = "sub:evidence.supports_problem";

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

/** A scan through the real merge and view model, landed by the real reducer. */
function scannedWith(fixtureId: string, battle: string, run: number, edit?: (ai: AiVerdict) => AiVerdict): QuickCheckState {
  const f = FIXTURES.find((x) => x.id === fixtureId)!;
  const raw = JSON.parse(readFileSync(`test/results/${battle}`, "utf8")).rawVerdicts[run][fixtureId] as AiVerdict;
  const ai = edit ? edit(raw) : raw;
  const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai, studentText: f.text, knownStatuses: {}, lang: "en" });
  const response = {
    result,
    views: {
      en: buildScanViewModel(pack, ui.en, result, "en"),
      zh: buildScanViewModel(pack, ui.zh, result, "zh"),
    },
  };
  let s: QuickCheckState = { ...initialState, draft: f.text };
  s = reducer(s, { type: "SCAN_START", seq: 1 });
  s = reducer(s, { type: "SCAN_OK", seq: 1, response });
  return s;
}

async function answer(s: QuickCheckState, pointId: string, text: string, verdict: unknown): Promise<[QuickCheckState, AnswerResponse]> {
  queue.push(verdict);
  const at = { ...s, activePointId: pointId, answerDraft: text };
  const body = officialAnswerBody(at, "A1", false);
  const res = await answerPOST(
    new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  );
  expect(res.status).toBe(200);
  const reply = (await res.json()) as AnswerResponse;
  let next = reducer(at, { type: "ANSWER_START", seq: at.seq + 1 });
  next = reducer(next, { type: "ANSWER_OK", seq: at.seq + 1, response: reply, answerText: text });
  return [next, reply];
}

const miss = (p: Record<string, unknown> = {}) => ({
  verdict: "missing",
  evidence_span: null,
  reason_code: null,
  frame_link: "same",
  evidence_role: "unclear",
  sub_elements: {},
  ...p,
});
const row = (s: QuickCheckState, lang: "en" | "zh", pointId: string) => s.views![lang].rows.find((r) => r.pointId === pointId)!;
const coherenceLine = (lang: "en" | "zh", pointId: string) => pack.feedback.rationale[lang].by_cause![`${pointId}.coherence_mismatch`];

describe("fix round 5 · item 2 · the card over a scan-level coherence row", () => {
  it("T-S4, the common path: F7's evidence (coherence, the source lit) and an answer that lights the other half", async () => {
    let s = scannedWith("F7_sourced_but_faceless", "regression-2026-09-29T09-01-44-799Z.json", 0);
    // the recorded precondition
    const a = s.views!.en.rows.find((r) => r.pointId === "evidence")!;
    expect(s.boardCauses?.evidence).toBe("coherence_mismatch");
    expect(s.boardSubElements.evidence[SOURCE]).toBe("present");
    expect(s.boardSubElements.evidence[SHOWS]).not.toBe("present");
    expect(checklistRowRationale(a)).toBe(coherenceLine("en", "evidence"));

    const [next, r] = await answer(s, "evidence", "three of my classmates told me their pages look grey at night", miss({ sub_elements: { [SHOWS]: "present", [SOURCE]: "absent" } }))
    s = next;
    expect(r.status).toBe("missing");
    for (const lang of ["en", "zh"] as const) {
      expect(r.revisePrompt![lang]).toBe(ui[lang].revise.whole_unconfirmed);
      expect(r.revisePrompt![lang]).not.toBe(ui[lang].revise.generic_body);
      expect(r.revisePrompt![lang]).not.toBe(pack.feedback.revise[lang].evidence);
      expect(r.revisePrompt![lang]).not.toBe(pack.feedback.rationale[lang].by_cause!["evidence.elements_unlinked"]);
      // the row above still says the scan's finding, with both dots lit
      const after = row(s, lang, "evidence");
      expect(after.subElements.every((x) => x.present)).toBe(true);
      expect(checklistRowRationale(after)).toBe(coherenceLine(lang, "evidence"));
    }
  });

  it("a plain miss over a coherence row whose halves are all lit: the new sentence, not the all-lit line", async () => {
    let s = scannedWith("F13_three_topic_platter", "regression-2026-09-22T19-56-17-735Z.json", 1);
    expect(s.boardCauses?.context).toBe("coherence_mismatch");
    const [next, r] = await answer(s, "context", "at her desk after dinner", miss({ sub_elements: { "sub:context.place": "present", "sub:context.occasion": "present" } }))
    s = next;
    expect(r.revisePrompt!.en).toBe(ui.en.revise.whole_unconfirmed);
    expect(r.revisePrompt!.zh).toBe(ui.zh.revise.whole_unconfirmed);
    expect(checklistRowRationale(row(s, "en", "context"))).toBe(coherenceLine("en", "context"));
  });

  it("the same board without a coherence cause keeps the all-lit line (the rule bites only where it should)", async () => {
    let s = scannedWith("F13_three_topic_platter", "regression-2026-09-22T19-56-17-735Z.json", 1, (ai) => ({
      ...ai,
      verdicts: ai.verdicts.map((v) => (v.checkpoint_id === "context" ? { ...v, frame_link: "same" as const } : v)),
    }));
    expect(s.boardCauses?.context).not.toBe("coherence_mismatch");
    const [next, r] = await answer(s, "context", "at her desk after dinner", miss({ sub_elements: { "sub:context.place": "present", "sub:context.occasion": "present" } }))
    s = next;
    expect(r.revisePrompt!.en).toBe(pack.feedback.rationale.en.by_cause!["context.elements_unlinked"]);
  });

  it("a request without boardCauses (an older client, a session saved before the deploy) is treated as coherence where the scan can record it", async () => {
    let s = scannedWith("F13_three_topic_platter", "regression-2026-09-22T19-56-17-735Z.json", 1, (ai) => ({
      ...ai,
      verdicts: ai.verdicts.map((v) => (v.checkpoint_id === "context" ? { ...v, frame_link: "same" as const } : v)),
    }));
    s = { ...s, boardCauses: null };
    const [next, r] = await answer(s, "context", "at her desk after dinner", miss({ sub_elements: { "sub:context.place": "present", "sub:context.occasion": "present" } }))
    s = next;
    expect(r.revisePrompt!.en).toBe(ui.en.revise.whole_unconfirmed);
  });
});

describe("fix round 5 · item 2 · boardCauses in the client", () => {
  it("SCAN_OK records each assessment's own cause — not the reason code — and nothing else changes it", () => {
    const s = scannedWith("F2_causal_trap", "regression-2026-09-29T09-01-44-799Z.json", 0);
    const result = s.views!.en.rows;
    expect(result.length).toBe(5);
    // F2: justification carries a reason code and no cause; context carries model_uncertain
    expect(s.targetLabels.justification).toBe("restates_cause");
    expect(s.boardCauses?.justification).toBeUndefined();
    expect(s.boardCauses?.context).toBe("model_uncertain");
    // other actions keep it
    for (const action of [
      { type: "CHOOSE_GAP", pointId: "context" },
      { type: "SKIP_POINT", pointId: "evidence" },
      { type: "SCAN_FAIL", seq: s.seq, error: "x" },
    ] as const) {
      expect(reducer(s, action as never).boardCauses).toEqual(s.boardCauses);
    }
    expect(reducer(s, { type: "RESET" }).boardCauses).toBeNull();
    expect(officialAnswerBody({ ...s, activePointId: "context" }, "A1", false).boardCauses).toEqual(s.boardCauses);
  });

  it("T7: a second scan replaces the record (evidence becomes model_uncertain)", () => {
    const first = scannedWith("F7_sourced_but_faceless", "regression-2026-09-29T09-01-44-799Z.json", 0);
    expect(first.boardCauses?.evidence).toBe("coherence_mismatch");
    const f = FIXTURES.find((x) => x.id === "F7_sourced_but_faceless")!;
    const raw = JSON.parse(readFileSync("test/results/regression-2026-09-29T09-01-44-799Z.json", "utf8")).rawVerdicts[0][f.id] as AiVerdict;
    const ai = { ...raw, verdicts: raw.verdicts.map((v) => (v.checkpoint_id === "evidence" ? { ...v, verdict: "uncertain" as const, frame_link: "same" as const, evidence_span: null } : v)) };
    const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f.text), ai, studentText: f.text, knownStatuses: {}, lang: "en" });
    const response = { result, views: { en: buildScanViewModel(pack, ui.en, result, "en"), zh: buildScanViewModel(pack, ui.zh, result, "zh") } };
    let s = reducer(first, { type: "SCAN_START", seq: first.seq + 1 });
    s = reducer(s, { type: "SCAN_OK", seq: first.seq + 1, response });
    expect(s.boardCauses?.evidence).toBe("model_uncertain");
  });

  it("before any scan it is null, and the body says so", () => {
    expect(initialState.boardCauses).toBeNull();
    expect(officialAnswerBody(initialState, "A1", false).boardCauses).toBeNull();
  });
});
