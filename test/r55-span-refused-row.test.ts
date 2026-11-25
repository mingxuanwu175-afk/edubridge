import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { rationaleTextForKey } from "@/lib/copy";
import { initialState, reducer, type QuickCheckState } from "@/hooks/useQuickCheck";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerResponse } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";
import { A2_FIXTURES } from "./fixtures/a2-student-samples";

/**
 * Fix round R55-R61, item 1 (R55, display only; the product owner's consent in the
 * builder's chat, 2026-11-26). When the host refuses the quote of a checkpoint whose
 * dots the judge lit (span_verification_failed), the row shows that true reason,
 * not "both parts were confirmed", as it already does for coherence_mismatch.
 * Replayed through the real chain (mergeVerdicts → buildScanViewModel →
 * checklistRowRationale) with the recorded replies. A1 F13 (2026-08-08) has no raw
 * replies in its record and cannot be replayed.
 */

type Rec = { rawVerdicts: Array<Record<string, AiVerdict | null>> };
const read = (p: string) => JSON.parse(readFileSync(p, "utf8")) as Rec;
const A1 = getContentPack("A1")!;
const A2 = getContentPack("A2")!;

function rowOf(pack: typeof A1, text: string, ai: AiVerdict, pointId: string) {
  const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, text), ai, studentText: text, knownStatuses: {}, lang: "en" });
  const a = result.assessments.find((x) => x.pointId === pointId)!;
  const row = (lang: "en" | "zh") => buildScanViewModel(pack, getUiCopy(lang), result, lang).rows.find((r) => r.pointId === pointId)!;
  return { a, result, en: row("en"), zh: row("zh") };
}
const spanLine = (pack: typeof A1, lang: "en" | "zh") => rationaleTextForKey(pack.feedback, lang, "by_cause.*.span_verification_failed");
const allLitLine = (pack: typeof A1, pointId: string, lang: "en" | "zh") => pack.feedback.rationale[lang].by_cause?.[`${pointId}.elements_unlinked`];

const cases = [
  {
    name: "A1 F15_long_text run 2, evidence",
    pack: A1,
    text: FIXTURES.find((f) => f.id === "F15_long_text")!.text,
    ai: read("test/results/a2/fixround3/regression-2026-11-12T13-50-34-610Z.json").rawVerdicts[1]["F15_long_text"]!,
    pointId: "evidence",
  },
  {
    name: "A2-F31 run 2, primary",
    pack: A2,
    text: A2_FIXTURES.find((f) => f.id === "A2-F31_secondary_label_and_topic")!.text,
    ai: read("test/results/a2/fixround3/a2-scan-2026-11-12T13-14-07-740Z.json").rawVerdicts[1]["A2-F31_secondary_label_and_topic"]!,
    pointId: "primary",
  },
];

describe("R55 · a refused quote with every dot lit shows the true reason", () => {
  for (const c of cases) {
    it(c.name, () => {
      const r = rowOf(c.pack, c.text, c.ai, c.pointId);
      expect(r.a.cause).toBe("span_verification_failed");
      expect(r.a.status).toBe("uncertain");
      // the judge lit every dot of this checkpoint
      expect(Object.values(r.a.subElements ?? {}).every((v) => v === "present")).toBe(true);
      for (const lang of ["en", "zh"] as const) {
        expect(r[lang].rationaleAllLit).toBeNull();
        expect(checklistRowRationale(r[lang])).toBe(spanLine(c.pack, lang));
        expect(checklistRowRationale(r[lang])).not.toBe(allLitLine(c.pack, c.pointId, lang));
      }
    });
  }

  it("bites: with the old condition (coherence only) the A1 row would show the all-lit line", () => {
    const c = cases[0];
    const r = rowOf(c.pack, c.text, c.ai, c.pointId);
    const old = { ...r.en, rationaleAllLit: allLitLine(c.pack, c.pointId, "en") ?? null };
    expect(checklistRowRationale(old)).toBe(allLitLine(c.pack, c.pointId, "en"));
  });
});

describe("R55 · controls that must not move", () => {
  it("an all-lit row whose cause is elements_unlinked still shows the all-lit line", () => {
    const c = cases[0];
    const ai = structuredClone(c.ai);
    const v = ai.verdicts.find((x) => x.checkpoint_id === "evidence")!;
    v.verdict = "uncertain";
    v.evidence_span = null;
    const r = rowOf(c.pack, c.text, ai, "evidence");
    expect(r.a.cause).toBe("elements_unlinked");
    expect(checklistRowRationale(r.en)).toBe(allLitLine(A1, "evidence", "en"));
  });

  it("A2's one-dot priority row with a refused quote keeps the quote line (it never had an all-lit line)", () => {
    const text = A2_FIXTURES.find((f) => f.id === "A2-F31_secondary_label_and_topic")!.text;
    const ai = structuredClone(cases[1].ai);
    const v = ai.verdicts.find((x) => x.checkpoint_id === "priority")!;
    v.verdict = "satisfied";
    v.evidence_span = "a sentence that is not in the draft at all";
    const r = rowOf(A2, text, ai, "priority");
    expect(r.a.cause).toBe("span_verification_failed");
    expect(r.en.rationaleAllLit).toBeNull();
    expect(checklistRowRationale(r.en)).toBe(spanLine(A2, "en"));
  });
});

describe("R55 · scan lit one half, an answer lit the other: the row keeps the true reason", () => {
  it("A1 evidence after a refused quote and an answer that lights the second dot without confirming", () => {
    const c = cases[0];
    const ai = structuredClone(c.ai);
    const v = ai.verdicts.find((x) => x.checkpoint_id === "evidence")!;
    const [first, second] = Object.keys(v.sub_elements ?? {});
    v.sub_elements = { ...(v.sub_elements ?? {}), [second]: "absent" };
    const r = rowOf(A1, c.text, ai, "evidence");
    expect(r.a.cause).toBe("span_verification_failed");
    const views = { en: buildScanViewModel(A1, getUiCopy("en"), r.result, "en"), zh: buildScanViewModel(A1, getUiCopy("zh"), r.result, "zh") };
    let s: QuickCheckState = { ...initialState, draft: c.text };
    s = reducer(s, { type: "SCAN_START", seq: 1, text: c.text });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: { result: r.result, views } });
    s = { ...s, activePointId: "evidence", answerDraft: "I asked my classmates." };
    const row = (st: QuickCheckState) => st.views!.en.rows.find((x) => x.pointId === "evidence")!;
    const lit = (st: QuickCheckState) => Object.fromEntries(row(st).subElements.map((x) => [x.id, x.present]));
    expect(lit(s)).toEqual({ [first]: true, [second]: false });
    // a scan with one half lit has no all-lit line to fall back on: the row already shows the quote line
    expect(checklistRowRationale(row(s))).toBe(spanLine(A1, "en"));
    s = reducer(s, { type: "ANSWER_START", seq: 2 });
    const next = { priority: null, question: null };
    s = reducer(s, {
      type: "ANSWER_OK",
      seq: 2,
      answerText: "I asked my classmates.",
      response: {
        pointId: "evidence",
        status: "missing",
        cause: null,
        subElements: { [second]: "present" },
        subElementRows: {
          en: row(s).subElements.map((x) => ({ ...x, present: true })),
          zh: s.views!.zh.rows.find((x) => x.pointId === "evidence")!.subElements.map((x) => ({ ...x, present: true })),
        },
        nextTargetSubId: null,
        stopped: false,
        confirmation: null,
        revisePrompt: { en: "x", zh: "x" },
        degraded: false,
        next: { en: next, zh: next },
      } as unknown as AnswerResponse,
    });
    expect(lit(s)).toEqual({ [first]: true, [second]: true });
    for (const lang of ["en", "zh"] as const) {
      const shown = checklistRowRationale(s.views![lang].rows.find((x) => x.pointId === "evidence")!);
      expect(shown).toBe(spanLine(A1, lang));
      expect(shown).not.toBe(allLitLine(A1, "evidence", lang));
    }
  });
});
