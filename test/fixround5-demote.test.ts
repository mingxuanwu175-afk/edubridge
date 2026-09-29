import { beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Fix round 5 (docs/fixround5_order.md; product owner, 2026-09-29: the new
 * boardCauses field and the coherence demotion approved).
 *
 * Item 3: an answer whose own cause is coherence_mismatch cannot light the
 * half that says the material is linked to THIS problem.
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
import { applyAnswerGates, demoteOnCoherence } from "@/lib/answer-merge";
import { mergeStates } from "@/lib/subdisplay";
import { POST as answerPOST } from "@/app/api/answer/route";
import { initialState, officialAnswerBody, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerResponse } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";
import { FA_DRAFT, FA_FRAME } from "./fixtures/answer-samples";

const pack = getContentPack("A1")!;
const ui = { en: getUiCopy("en"), zh: getUiCopy("zh") };
const SOURCE = "sub:evidence.checkable_source";
const SHOWS = "sub:evidence.supports_problem";
const COST = "sub:justification.consequence";
const LINKED = "sub:justification.linked_to_problem";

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

describe("fix round 5 · item 3 · an off-frame answer cannot light 'linked to this problem'", () => {
  const rules = pack.criterion.judgment_rules;

  it("the pure function: present becomes unclear for the listed halves, only under the answer's own coherence cause", () => {
    const all = { [SOURCE]: "present", [SHOWS]: "present", [COST]: "present", [LINKED]: "present", "sub:context.place": "present", "sub:context.occasion": "present" } as const;
    const out = demoteOnCoherence({ ...all }, "coherence_mismatch", rules.answer_coherence_demotes);
    expect(out[SHOWS]).toBe("unclear");
    expect(out[LINKED]).toBe("unclear");
    // the other halves, and context's two, are untouched
    expect([out[SOURCE], out[COST], out["sub:context.place"], out["sub:context.occasion"]]).toEqual(["present", "present", "present", "present"]);
    // any other cause, or none: untouched
    for (const cause of [null, "span_verification_failed", "artifact_reference", "benefit_source_only"] as const) {
      expect(demoteOnCoherence({ ...all }, cause, rules.answer_coherence_demotes)).toEqual(all);
    }
    // absent and unclear stay as they are
    expect(demoteOnCoherence({ [SHOWS]: "absent", [LINKED]: "unclear" }, "coherence_mismatch", rules.answer_coherence_demotes)).toEqual({ [SHOWS]: "absent", [LINKED]: "unclear" });
  });

  for (const [pointId, linked, other] of [["evidence", SHOWS, SOURCE], ["justification", LINKED, COST]] as const) {
    it(`${pointId}: through the gates, a coherence answer reports '${linked.split(".")[1]}' unclear, the other half as reported`, () => {
      const assessed = applyAnswerGates({
        checkpointId: pointId,
        ai: { ...miss({ frame_link: "different", sub_elements: { [linked]: "present", [other]: "present" } }) } as never,
        answers: [{ id: "current", text: "my cousin's bike light in another city" }],
        draftText: FA_DRAFT,
        frame: FA_FRAME,
        rules,
      });
      expect(assessed.cause).toBe("coherence_mismatch");
      expect(assessed.subElements[linked]).toBe("unclear");
      expect(assessed.subElements[other]).toBe("present");
    });
  }

  it("the M2 shape end to end: an off-frame answer cannot complete the row by lighting 'shows the problem happening' itself", async () => {
    // F7's evidence scanned with the source lit and no coherence cause on the row
    let s = scannedWith("F7_sourced_but_faceless", "regression-2026-09-29T09-01-44-799Z.json", 0, (ai) => ({
      ...ai,
      verdicts: ai.verdicts.map((v) => (v.checkpoint_id === "evidence" ? { ...v, frame_link: "same" as const } : v)),
      project_frame: { user_span: null, problem_span: FA_FRAME.problemSpan },
    }));
    s = { ...s, draft: FA_DRAFT, projectFrame: FA_FRAME };
    const [next, r] = await answer(s, "evidence", "my cousin's bike light in another city", miss({ frame_link: "different", sub_elements: { [SHOWS]: "present", [SOURCE]: "absent" } }))
    s = next;
    expect(r.cause).toBe("coherence_mismatch");
    expect(r.revisePrompt!.en).toBe(coherenceLine("en", "evidence"));
    expect(r.subElements[SHOWS]).toBe("unclear");
    const after = row(s, "en", "evidence");
    expect(after.subElements.find((x) => x.id === SHOWS)?.present ?? false).toBe(false);
    expect(checklistRowRationale(after)).not.toBe(pack.feedback.rationale.en.by_cause!["evidence.elements_unlinked"]);
  });

  it("a half the draft already lit stays lit: the board merge never lowers a state", () => {
    const board = { [SOURCE]: "present", [SHOWS]: "present" } as const;
    const answered = demoteOnCoherence({ [SHOWS]: "present" }, "coherence_mismatch", rules.answer_coherence_demotes);
    expect(mergeStates(board, answered)[SHOWS]).toBe("present");
  });
});
