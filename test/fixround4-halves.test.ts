import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { mergeSubElementRows } from "@/lib/subdisplay";
import { selectAnswerRevise } from "@/lib/answer-copy";
import type { AiVerdict } from "@/lib/ai/schema";
import type { Lang } from "@/lib/copy";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * Fix round 4, items 4 and 5 (architect's order, 2026-09-29): the sentence under
 * a row, and the answer card's sentence, may not say a half is missing while
 * its mark is lit.
 *
 * Item 4: "each part was detected" only when every half the checkpoint DEFINES
 * is lit — not every half a verdict happened to report.
 * Item 5: a sentence that denies a lit half gives way to the partial sentence,
 * which names only the halves not lit. Which sentence denies which half is
 * `feedback.rationale_denies` (the table in docs/fixround4_battles.md).
 *
 * Every case runs through the real merge, view model, row choice and answer
 * selection, and each was red on the code before this change.
 */

const pack = getContentPack("A1")!;
const f2 = FIXTURES.find((f) => f.id === "F2_causal_trap")!;
// the fix-round-3 acceptance battle's run 1, F2: persona and problem satisfied
const raw = JSON.parse(readFileSync("test/results/regression-2026-09-29T09-01-44-799Z.json", "utf8")).rawVerdicts[0][
  "F2_causal_trap"
] as AiVerdict;

type Subs = Record<string, "present" | "absent" | "unclear">;
function scanRow(lang: Lang, pointId: string, verdict: "uncertain" | "missing", subs: Subs, text = f2.text) {
  const ai: AiVerdict = {
    ...raw,
    verdicts: raw.verdicts.map((v) =>
      v.checkpoint_id === pointId ? { ...v, verdict, evidence_span: null, reason_code: null, sub_elements: subs } : v
    ),
  };
  const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, text), ai, studentText: text, knownStatuses: {}, lang });
  const row = buildScanViewModel(pack, getUiCopy(lang), result, lang).rows.find((r) => r.pointId === pointId)!;
  return { row, assessment: result.assessments.find((a) => a.pointId === pointId)! };
}
const labelsOf = (pointId: string, lang: Lang) =>
  pack.criterion.checkpoints.find((c) => c.id === pointId)!.sub_elements!.map((s) => (lang === "zh" ? s.label_zh : s.label_en));
const partial = (lang: Lang, landed: string, open: string) =>
  getUiCopy(lang).checklist.sub_element_partial.replace("{landed}", landed).replace("{open}", open);
const unlinked = (lang: Lang, pointId: string) => pack.feedback.rationale[lang].by_cause![`${pointId}.elements_unlinked`];

const NAMED = "sub:persona.named_user";
const ATTR = "sub:persona.distinguishing_attribute";

describe("item 4 · 'each part was detected' needs every DEFINED half lit", () => {
  for (const lang of ["en", "zh"] as const) {
    it(`two halves, one reported and lit, the other never reported: not the all-lit sentence (${lang})`, () => {
      const { row, assessment } = scanRow(lang, "persona", "uncertain", { [NAMED]: "present" });
      // the state: one mark on the row, lit; the checkpoint defines two
      expect(row.subElements).toEqual([expect.objectContaining({ id: NAMED, present: true })]);
      expect(row.subElementsDefined.map((d) => d.id)).toEqual([NAMED, ATTR]);
      expect(assessment.cause).toBe("model_uncertain");
      expect(checklistRowRationale(row)).not.toBe(unlinked(lang, "persona"));
    });
  }

  it("both halves lit (the second by an answer): the all-lit sentence still takes over", () => {
    const { row } = scanRow("en", "persona", "uncertain", { [NAMED]: "present" });
    const [, attrLabel] = labelsOf("persona", "en");
    const after = { ...row, subElements: mergeSubElementRows(row.subElements, [{ id: ATTR, label: attrLabel, present: true }]) };
    expect(checklistRowRationale(after)).toBe(unlinked("en", "persona"));
  });

  it("a row restored from a pre-deploy session snapshot (no new fields) shows its own sentence", () => {
    const { row } = scanRow("en", "persona", "uncertain", { [NAMED]: "present" });
    const { subElementsDefined: _d, rationaleDenies: _r, ...stale } = row;
    void _d;
    void _r;
    expect(checklistRowRationale(stale as typeof row)).toBe(row.rationale);
  });

  it("the answer path already measured every defined half, and still does", () => {
    const route = readFileSync("app/api/answer/route.ts", "utf8");
    expect(route).toMatch(/\(cp\.sub_elements \?\? \[\]\)\.every\(\(se\) => boardPresent\.has\(se\.id\)\)/);
  });
});

describe("item 5 · the scan row: a sentence may not deny a lit half", () => {
  for (const lang of ["en", "zh"] as const) {
    it(`a cause sentence (persona.model_uncertain) beside a lit 'who the user is' (${lang})`, () => {
      expect(pack.feedback.rationale_denies?.["by_cause.persona.model_uncertain"]).toContain(NAMED);
      const { row } = scanRow(lang, "persona", "uncertain", { [NAMED]: "present", [ATTR]: "absent" });
      const [named, attr] = labelsOf("persona", lang);
      expect(checklistRowRationale(row)).toBe(partial(lang, named, attr));
    });
  }

  it("a reason-code sentence (evidence unsourced_claim) once an answer lit 'a source others can check'", () => {
    // F2 as the battle scanned it: evidence locked missing by layer 1, no marks
    const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f2.text), ai: raw, studentText: f2.text, knownStatuses: {}, lang: "en" });
    const row = buildScanViewModel(pack, getUiCopy("en"), result, "en").rows.find((r) => r.pointId === "evidence")!;
    const key = result.assessments.find((a) => a.pointId === "evidence")!.rationaleKey!;
    expect(key).toMatch(/^evidence\.reason_codes\.unsourced_claim\./);
    expect(row.subElements).toEqual([]);
    expect(checklistRowRationale(row)).toBe(row.rationale);
    expect(pack.feedback.rationale_denies?.[key]).toContain("sub:evidence.checkable_source");
    const [source, supports] = labelsOf("evidence", "en");
    const after = {
      ...row,
      subElements: mergeSubElementRows(row.subElements, [{ id: "sub:evidence.checkable_source", label: source, present: true }]),
    };
    expect(checklistRowRationale(after)).toBe(partial("en", source, supports));
  });

  it("a cold-start row whose half an answer then lit", () => {
    const text = f2.text;
    const ai: AiVerdict = {
      ...raw,
      verdicts: raw.verdicts.map((v) => ({ ...v, verdict: "missing" as const, evidence_span: null, reason_code: null, sub_elements: {} })),
    };
    const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, text), ai, studentText: text, knownStatuses: {}, lang: "zh" });
    const row = buildScanViewModel(pack, getUiCopy("zh"), result, "zh").rows.find((r) => r.pointId === "persona")!;
    expect(result.assessments.find((a) => a.pointId === "persona")!.rationaleKey).toMatch(/^cold_start\.persona/);
    const [named, attr] = labelsOf("persona", "zh");
    const after = { ...row, subElements: mergeSubElementRows(row.subElements, [{ id: NAMED, label: named, present: true }]) };
    expect(checklistRowRationale(after)).toBe(partial("zh", named, attr));
  });

  it("a coherence_mismatch row keeps its sentence over a half it denies (fix round 2, item 1)", () => {
    const f13 = FIXTURES.find((f) => f.id === "F13_three_topic_platter")!;
    const b = JSON.parse(readFileSync("test/results/regression-2026-09-22T19-56-17-735Z.json", "utf8")).rawVerdicts[1][
      "F13_three_topic_platter"
    ] as AiVerdict;
    const ai: AiVerdict = {
      ...b,
      verdicts: b.verdicts.map((v) =>
        v.checkpoint_id === "context" ? { ...v, sub_elements: { "sub:context.place": "present", "sub:context.occasion": "absent" } } : v
      ),
    };
    const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, f13.text), ai, studentText: f13.text, knownStatuses: {}, lang: "en" });
    const row = buildScanViewModel(pack, getUiCopy("en"), result, "en").rows.find((r) => r.pointId === "context")!;
    expect(result.assessments.find((a) => a.pointId === "context")!.cause).toBe("coherence_mismatch");
    expect(pack.feedback.rationale_denies?.["by_cause.context.coherence_mismatch"]).toContain("sub:context.place");
    expect(row.subElements.find((s) => s.id === "sub:context.place")?.present).toBe(true);
    expect(checklistRowRationale(row)).toBe(pack.feedback.rationale.en.by_cause!["context.coherence_mismatch"]);
  });

  it("a sentence that denies nothing lit stays: nothing lit, or only a half it does not deny", () => {
    const none = scanRow("en", "persona", "uncertain", { [NAMED]: "absent", [ATTR]: "absent" }).row;
    expect(checklistRowRationale(none)).toBe(none.rationale);
    // persona.model_uncertain denies who the user is, not what they are like
    expect(pack.feedback.rationale_denies?.["by_cause.persona.model_uncertain"]).not.toContain(ATTR);
    const other = scanRow("en", "persona", "uncertain", { [NAMED]: "absent", [ATTR]: "present" }).row;
    expect(checklistRowRationale(other)).toBe(other.rationale);
  });
});

describe("item 5 · the answer card: the same rule", () => {
  const select = (
    pointId: string,
    cause: Parameters<typeof selectAnswerRevise>[0]["cause"],
    states: Subs,
    boardPresent: string[],
    lang: Lang = "en"
  ) => {
    const subs = pack.criterion.checkpoints.find((c) => c.id === pointId)!.sub_elements!;
    return selectAnswerRevise({
      feedback: pack.feedback,
      revise: getUiCopy(lang).revise,
      lang,
      pointId,
      cause,
      degraded: false,
      allLitOnBoard: subs.every((s) => boardPresent.includes(s.id)),
      boardCoherence: false,
      subElements: subs.map((s) => ({ id: s.id, label: lang === "zh" ? s.label_zh : s.label_en })),
      states,
      boardPresent: new Set(boardPresent),
    });
  };
  const SOURCE = "sub:evidence.checkable_source";
  const SUPPORTS = "sub:evidence.supports_problem";

  it("a cause sentence (artifact_reference) with 'a source others can check' lit on the board", () => {
    expect(pack.feedback.rationale_denies?.["by_cause.answer.evidence.artifact_reference"]).toContain(SOURCE);
    const r = select("evidence", "artifact_reference", { [SOURCE]: "absent", [SUPPORTS]: "absent" }, [SOURCE]);
    expect(r.from).toBe("sub-element partial");
    expect(r.contradicts).toBe(false);
    const [, supports] = labelsOf("evidence", "en");
    expect(r.text).toBe(getUiCopy("en").revise.sub_element_open_only.replace("{open}", supports));
  });

  it("the per-checkpoint sentence, when the answer reported nothing and the board has a half lit", () => {
    expect(pack.feedback.rationale_denies?.["revise.persona"]).toContain(NAMED);
    const r = select("persona", null, {}, [NAMED], "zh");
    const [, attr] = labelsOf("persona", "zh");
    expect(r.text).toBe(getUiCopy("zh").revise.sub_element_open_only.replace("{open}", attr));
  });

  it("a cause sentence that denies nothing lit still leads", () => {
    const r = select("evidence", "artifact_reference", { [SOURCE]: "absent", [SUPPORTS]: "present" }, [SUPPORTS]);
    expect(r.from).toBe("cause");
    expect(r.key).toBe("by_cause.answer.evidence.artifact_reference");
  });
});

describe("the denial table is complete and well-formed", () => {
  const sentenceKeys = (): string[] => {
    const out = new Set<string>();
    for (const lang of ["en", "zh"] as const) {
      const walk = (node: unknown, path: string[]) => {
        if (typeof node === "string") {
          if (!path.some((p) => p.startsWith("_"))) out.add(path.join("."));
          return;
        }
        if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walk(v, [...path, k]);
      };
      const { by_cause, ...rest } = pack.feedback.rationale[lang];
      for (const k of Object.keys(by_cause ?? {})) if (!k.startsWith("_")) out.add(`by_cause.${k}`);
      walk(rest, []);
      for (const k of Object.keys(pack.feedback.revise[lang])) out.add(`revise.${k}`);
    }
    // fix round 5, item 2: the card's whole-checkpoint line, classified like the rest
    out.add("ui.revise.whole_unconfirmed");
    return [...out].sort();
  };

  it("every sentence that can sit beside marks has an entry, even an empty one", () => {
    const table = pack.feedback.rationale_denies ?? {};
    expect(sentenceKeys().filter((k) => !(k in table))).toEqual([]);
    expect(Object.keys(table).filter((k) => !sentenceKeys().includes(k))).toEqual([]);
  });

  it("each entry names only halves of its own checkpoint", () => {
    const ids = new Set(pack.criterion.checkpoints.flatMap((c) => (c.sub_elements ?? []).map((s) => s.id)));
    for (const [key, denied] of Object.entries(pack.feedback.rationale_denies ?? {})) {
      for (const id of denied) {
        expect(ids.has(id), `${key}: ${id}`).toBe(true);
        const cp = id.slice("sub:".length).split(".")[0];
        expect(key.includes(`${cp}.`) || key.endsWith(`.${cp}`) || key.startsWith("by_cause.*."), `${key}: ${id}`).toBe(true);
      }
    }
  });
});
