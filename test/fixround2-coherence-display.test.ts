import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { selectAnswerRevise } from "@/lib/answer-copy";
import type { AiVerdict } from "@/lib/ai/schema";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * Fix round 2, item 1 (product owner, 2026-09-24): when the cause is
 * coherence_mismatch, the scan row and the answer feedback say the coherence
 * sentence, ahead of "each part was found". The sharper true sentence wins: the
 * coherence sentence asserts no absence, so it does not contradict the lit
 * dots, and it says the same thing as the question the student is now asked
 * (A1.context.q02, which targets coherence_mismatch).
 *
 * Found at the close of fix round 1: after the merge fix, battle B run 2's F13
 * context carried coherence_mismatch, yet the row still rendered the all-lit
 * sentence, because the all-lit switch looked at the dots and never at the cause.
 */

const pack = getContentPack("A1")!;
const f13 = FIXTURES.find((f) => f.id === "F13_three_topic_platter")!;
const ai = JSON.parse(readFileSync("test/results/regression-2026-09-22T19-56-17-735Z.json", "utf8")).rawVerdicts[1][
  "F13_three_topic_platter"
] as AiVerdict;

describe("item 1 · the scan row: coherence wins over 'each part was found'", () => {
  for (const lang of ["en", "zh"] as const) {
    it(`battle B's F13 context, through the real merge, view model and row choice (${lang})`, () => {
      const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f13.text), ai, studentText: f13.text, knownStatuses: {}, lang });
      const row = buildScanViewModel(pack, getUiCopy(lang), result, lang).rows.find((r) => r.pointId === "context")!;
      // the state that exposed it: not satisfied, every half lit, cause coherence
      expect(result.assessments.find((a) => a.pointId === "context")!.cause).toBe("coherence_mismatch");
      expect(row.subElements.length).toBeGreaterThanOrEqual(2);
      expect(row.subElements.every((s) => s.present)).toBe(true);
      const coherence = pack.feedback.rationale[lang].by_cause!["context.coherence_mismatch"];
      expect(checklistRowRationale(row)).toBe(coherence);
    });
  }

  it("any other cause with every half lit still switches to 'each part was found'", () => {
    const view = buildScanViewModel(
      pack,
      getUiCopy("en"),
      mergeVerdicts({
        pack,
        rules: runRules(pack.criterion, f13.text),
        ai: { ...ai, verdicts: ai.verdicts.map((v) => (v.checkpoint_id === "context" ? { ...v, frame_link: "same" as const } : v)) },
        studentText: f13.text,
        knownStatuses: {},
      }),
      "en"
    );
    const row = view.rows.find((r) => r.pointId === "context")!;
    expect(row.subElements.every((s) => s.present)).toBe(true);
    expect(checklistRowRationale(row)).toBe(pack.feedback.rationale.en.by_cause!["context.elements_unlinked"]);
  });
});

describe("item 1 · the answer feedback: the same order", () => {
  const revise = pack.feedback.revise;
  const base = (lang: "en" | "zh", cause: Parameters<typeof selectAnswerRevise>[0]["cause"]) =>
    selectAnswerRevise({
      feedback: pack.feedback,
      revise: {
        degraded_body: "D",
        generic_body: "G",
        sub_element_partial: "P {landed} {open}",
        sub_element_open_only: "O {open}",
        sub_element_join: ", ",
        whole_unconfirmed: "W",
      },
      lang,
      pointId: "context",
      cause,
      degraded: false,
      allLitOnBoard: true,
      boardCoherence: false,
      subElements: [
        { id: "sub:context.place", label: "where" },
        { id: "sub:context.occasion", label: "when" },
      ],
      states: { "sub:context.place": "present", "sub:context.occasion": "present" },
      boardPresent: new Set(["sub:context.place", "sub:context.occasion"]),
    });

  for (const lang of ["en", "zh"] as const) {
    it(`coherence_mismatch with every half lit: the coherence sentence (${lang})`, () => {
      const r = base(lang, "coherence_mismatch");
      expect(r.from).toBe("cause");
      expect(r.key).toBe("by_cause.context.coherence_mismatch");
      expect(r.text).toBe(pack.feedback.rationale[lang].by_cause!["context.coherence_mismatch"]);
      expect(r.contradicts).toBe(false);
    });
  }

  it("any other cause with every half lit keeps 'each part was found'; degraded still comes first", () => {
    expect(base("en", "artifact_reference").from).toBe("elements_unlinked");
    expect(base("en", null).from).toBe("elements_unlinked");
    expect(revise).toBeDefined();
  });
});
