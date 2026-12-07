import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, getUiCopy } from "@/content/registry";
import { knownStatusesOf, initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import { checklistRowRationale } from "@/lib/rowtext";
import { mergeVerdicts } from "@/lib/merge";
import { isBareQuestion } from "@/lib/question-span";
import { runRules } from "@/lib/rules/engine";
import { mayCacheScan } from "@/lib/scan-cache";
import { buildScanViewModel } from "@/lib/viewmodel";
import type { AiVerdict } from "@/lib/ai/schema";
import { A2_FIXTURES } from "./fixtures/a2-student-samples";

/**
 * A2 fix round 3 (the product owner, 2026-11-05: 开始, the first wording).
 * R49: a purpose quote that is only a question does not complete the row.
 * R51: a degraded scan is never stored in the client's cache.
 * R52: a skipped row stays skipped across a re-scan.
 */

const A2 = getContentPack("A2")!;
const A1 = getContentPack("A1")!;
const gate = A2.criterion.judgment_rules.question_span_gate!;
const ID = "A2-F29m_method_names_what_is_tested";
const fixture = A2_FIXTURES.find((f) => f.id === ID)!;
// the real raw reply: JL's first run, where the model completed the row on the research question
const JL = JSON.parse(readFileSync("test/results/a2/fixround2/jl/a2-scan-2026-10-26T03-31-06-576Z.json", "utf8")) as {
  rawVerdicts: Array<Record<string, AiVerdict>>;
};
const raw = JL.rawVerdicts[0][ID];
const QUESTION = "How heavy does the base need to be so the lamp does not tip over?";

const merge = (text: string, ai: AiVerdict, lang: "en" | "zh" = "en") =>
  mergeVerdicts({ pack: A2, rules: runRules(A2.criterion, text), ai, studentText: text, knownStatuses: {}, lang });
const purpose = (r: ReturnType<typeof merge>) => r.assessments.find((a) => a.pointId === "purpose")!;

describe("R49: isBareQuestion", () => {
  it("catches a question with no use in it, in English and Chinese", () => {
    for (const q of [QUESTION, "Which bulb colour should I choose?", "哪种面料最能挡雨？", `  ${QUESTION}  `]) {
      expect(isBareQuestion(q, gate.use_markers), q).toBe(true);
    }
  });

  it("leaves alone a question that writes its use, and anything that is not a question", () => {
    for (const q of [
      "Which LED strip is brightest, so I can choose the LED?",
      "How bright is each lamp, so that I can pick one?",
      "What height should it be, to decide the arm length?",
      "哪种面料最能挡雨，以便我选面料？",
      "This decides the base weight.",
      "The answer tells me how heavy the base must be",
    ]) {
      expect(isBareQuestion(q, gate.use_markers), q).toBe(false);
    }
  });
});

describe("R49: the merge, on the model's real reply", () => {
  it("the reply really holds the defect: satisfied on the research question", () => {
    const v = raw.verdicts.find((x) => x.checkpoint_id === "purpose")!;
    expect(v.verdict).toBe("satisfied");
    expect(v.evidence_span).toBe(QUESTION);
  });

  it("lowers the row: uncertain, its true cause, no quote, no lit dot", () => {
    const a = purpose(merge(fixture.text, raw));
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("question_without_use");
    expect(a.evidenceQuote ?? null).toBeNull();
    expect(Object.values(a.subElements)).not.toContain("present");
  });

  it("it bites only where it should: the same reply with a use written in the question stands", () => {
    const withUse = "How heavy does the base need to be, so I can choose the base material?";
    const text = fixture.text.replace(QUESTION, withUse);
    const ai = structuredClone(raw);
    ai.verdicts.find((x) => x.checkpoint_id === "purpose")!.evidence_span = withUse;
    const a = purpose(merge(text, ai));
    expect(a.status).toBe("satisfied");
    expect(a.cause).toBeNull();
  });

  it("only the checkpoints the pack names: a question on another row stands, and A1 declares no gate", () => {
    expect(gate.checkpoints).toEqual(["purpose"]);
    expect(A1.criterion.judgment_rules.question_span_gate).toBeUndefined();
    const questions = merge(fixture.text, raw).assessments.find((a) => a.pointId === "questions")!;
    expect(questions.status).toBe("satisfied");
    expect(questions.evidenceQuote).toMatch(/\?$/);
  });

  it("the row says so, in both languages, in the words the product owner chose", () => {
    const shown = (lang: "en" | "zh") => {
      const r = merge(fixture.text, raw, lang);
      return checklistRowRationale(buildScanViewModel(A2, getUiCopy(lang), r, lang, undefined, fixture.text).rows.find((x) => x.pointId === "purpose")!);
    };
    expect(shown("en")).toBe("A research question was detected, but what its answer will be used for in your design wasn't confirmed.");
    expect(shown("zh")).toBe("检测到了要研究的问题，但没能确认这个问题的答案拿来在设计里做什么。");
  });
});

describe("R51: a degraded scan is never stored", () => {
  it("stores a good reply and refuses a degraded one", () => {
    expect(mayCacheScan({ result: { degraded: false } })).toBe(true);
    expect(mayCacheScan({ result: { degraded: true } })).toBe(false);
  });

  it("the hook asks before it stores", () => {
    const hook = readFileSync("hooks/useQuickCheck.ts", "utf8");
    expect(hook).toMatch(/if \(mayCacheScan\(response\)\) storeScan\(cacheKey, response, args\.scope\);/);
    expect(hook).not.toMatch(/^\s*storeScan\(cacheKey, response, args\.scope\);/m);
  });
});

describe("R52: a skipped row reaches the next scan", () => {
  const state: QuickCheckState = {
    ...initialState,
    phase: "reviewing",
    statuses: { persona: "satisfied", problem: "uncertain", context: "missing" },
  };

  it("after a skip, the next request names that row and only that row", () => {
    const skipped = reducer(state, { type: "SKIP_POINT", pointId: "context" } as never);
    expect(skipped.statuses.context).toBe("skipped");
    expect(knownStatusesOf(skipped.statuses)).toEqual({ context: "skipped" });
  });

  it("nothing skipped sends nothing", () => {
    expect(knownStatusesOf(state.statuses)).toEqual({});
  });

  it("the server keeps a row it is told was skipped", () => {
    const text = fixture.text;
    const r = mergeVerdicts({ pack: A2, rules: runRules(A2.criterion, text), ai: raw, studentText: text, knownStatuses: { purpose: "skipped" }, lang: "en" });
    expect(purpose(r).status).toBe("skipped");
  });

  it("the hook reads the statuses for its request", () => {
    expect(readFileSync("hooks/useQuickCheck.ts", "utf8")).toMatch(/const knownStatuses = knownStatusesOf\(state\.statuses\);/);
  });
});
