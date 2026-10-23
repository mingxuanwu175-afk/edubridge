import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import { rationaleTextForKey } from "@/lib/copy";
import type { AiVerdict } from "@/lib/ai/schema";
import type { ContentPack } from "@/content/registry";

/**
 * A2 fix round 1, J1: Amara and Omar saw only "Wording from the template, the
 * task sheet or the official criteria was detected; …" and read it as "the
 * site says I copied the template"; what was really missing was never said. On
 * a board that declares it, a row that is not satisfied, not a cold start, not
 * a short draft and has no cause, lowered by template_echo, now shows first
 * the sentence the same row shows without the code (the status sentence when
 * missing, the could-not-tell sentence when uncertain), then the template line.
 * The verdict, the cause and what the model reads do not move; A1 does not
 * declare it.
 *
 * Through the real chain: the judge's raw reply, the host's rules and merge,
 * the view model, and the row's own sentence choice (lib/rowtext.ts).
 */

type Dots = Record<string, "present" | "absent" | "unclear">;
const DRAFT = [
  "Research plan for a desk organiser.",
  "What I need to find out: how much space pupils have on their desks, and which items they keep there most.",
  "Primary research: I will measure ten desks in my classroom with a tape measure.",
].join("\n");
const QUOTE = { questions: DRAFT.split("\n")[1], primary: DRAFT.split("\n")[2] } as Record<string, string>;

function scan(pack: ContentPack, target: string, cell: { verdict: string; code: string | null; dots?: Dots; span?: string | null }, coldStart = false) {
  const other = target === "questions" ? "primary" : "questions";
  const verdicts = pack.criterion.checkpoints.map((cp) => {
    const absent = Object.fromEntries((cp.sub_elements ?? []).map((se) => [se.id, "absent"]));
    if (cp.id === target) {
      return { checkpoint_id: cp.id, verdict: cell.verdict, evidence_span: cell.span ?? null, reason_code: cell.code, layer1_agreement: true, frame_link: "unclear", sub_elements: { ...absent, ...(cell.dots ?? {}) } };
    }
    const sat = !coldStart && cp.id === other;
    return {
      checkpoint_id: cp.id,
      verdict: sat ? "satisfied" : "missing",
      evidence_span: sat ? QUOTE[other] : null,
      reason_code: null,
      layer1_agreement: true,
      frame_link: "unclear",
      sub_elements: sat ? Object.fromEntries((cp.sub_elements ?? []).map((se) => [se.id, "present"])) : absent,
    };
  });
  const ai = {
    criterion_id: pack.criterion.criterion_id,
    project_frame: { user_span: null, problem_span: null },
    verdicts,
    satisfied: [], uncertain: [], missing: [],
    evidence_role: "unclear",
    priority_checkpoint_id: null,
    next_question_id: null,
  } as unknown as AiVerdict;
  const result = mergeVerdicts({ pack, rules: runRules(pack.criterion, DRAFT), ai, studentText: DRAFT, knownStatuses: {}, lang: "en" });
  const views = { en: buildScanViewModel(pack, getUiCopy("en"), result, "en"), zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh") };
  const a = result.assessments.find((x) => x.pointId === target)!;
  return { a, en: views.en.rows.find((r) => r.pointId === target)!, zh: views.zh.rows.find((r) => r.pointId === target)! };
}

const A2 = getContentPack("A2")!;
const echo = (lang: "en" | "zh", pointId: string) => rationaleTextForKey(A2.feedback, lang, `${pointId}.reason_codes.template_echo`);

describe("J1 · missing + template_echo: the status sentence first, the template line after", () => {
  for (const cp of A2.criterion.checkpoints) {
    it(cp.id, () => {
      const withCode = scan(A2, cp.id, { verdict: "missing", code: "template_echo" });
      const without = scan(A2, cp.id, { verdict: "missing", code: null });
      expect(withCode.a.status).toBe("missing");
      expect(withCode.a.cause).toBeNull();
      expect(withCode.a.reasonCode).toBe("template_echo");
      expect(withCode.a.rationaleKey).toBe(without.a.rationaleKey);
      for (const lang of ["en", "zh"] as const) {
        expect(checklistRowRationale(withCode[lang])).toBe(checklistRowRationale(without[lang]));
        expect(withCode[lang].rationaleAfter).toEqual({ key: `${cp.id}.reason_codes.template_echo`, text: echo(lang, cp.id) });
      }
    });
  }
});

describe("J1 · uncertain + template_echo: the could-not-tell sentence first", () => {
  it("a two-dot checkpoint with one dot lit: the base, denied by the lit dot, turns partial; the template line stays", () => {
    const withCode = scan(A2, "secondary", { verdict: "uncertain", code: "template_echo", dots: { "sub:secondary.what_to_look_up": "present" } });
    const without = scan(A2, "secondary", { verdict: "uncertain", code: null, dots: { "sub:secondary.what_to_look_up": "present" } });
    expect(withCode.a.cause).toBeNull();
    expect(withCode.a.rationaleKey).toBe("by_cause.secondary.model_uncertain");
    for (const lang of ["en", "zh"] as const) {
      expect(checklistRowRationale(withCode[lang])).toBe(checklistRowRationale(without[lang]));
      expect(checklistRowRationale(withCode[lang])).not.toBe(withCode[lang].rationale);
      expect(withCode[lang].rationaleAfter?.text).toBe(echo(lang, "secondary"));
    }
  });
  it("a one-dot checkpoint, missing, its dot lit: 'confirmed …, the checkpoint as a whole isn't', then the template line", () => {
    const r = scan(A2, "priority", { verdict: "missing", code: "template_echo", dots: { "sub:priority.order": "present" } });
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      const label = r[lang].subElementsDefined[0].label;
      expect(checklistRowRationale(r[lang])).toBe(ui.checklist.sub_element_whole_unconfirmed.replace("{landed}", label));
      expect(r[lang].rationaleAfter?.text).toBe(echo(lang, "priority"));
    }
  });
  it("a one-dot checkpoint, uncertain, its dot lit: the same", () => {
    const r = scan(A2, "purpose", { verdict: "uncertain", code: "template_echo", dots: { "sub:purpose.use_for_solution": "present" } });
    expect(r.a.cause).toBeNull();
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      expect(checklistRowRationale(r[lang])).toBe(ui.checklist.sub_element_whole_unconfirmed.replace("{landed}", r[lang].subElementsDefined[0].label));
      expect(r[lang].rationaleAfter?.text).toBe(echo(lang, "purpose"));
    }
  });
});

describe("J1 · rows it leaves as they were", () => {
  it("a cold start: the cold-start sentence, and no template line", () => {
    const r = scan(A2, "primary", { verdict: "missing", code: "template_echo" }, true);
    expect(r.a.rationaleKey).toMatch(/^cold_start\./);
    expect("rationaleAfter" in r.en).toBe(false);
  });
  it("a row with a cause: the cause's sentence, and no template line", () => {
    const r = scan(A2, "primary", { verdict: "satisfied", code: "template_echo", span: "words that are not in the draft" });
    expect(r.a.cause).toBe("span_verification_failed");
    expect(r.a.rationaleKey).toMatch(/span_verification_failed$/);
    expect("rationaleAfter" in r.en).toBe(false);
  });
  // The closing review (A2 fix round 1) found the A1 case below never reaches the rule (A1 has no
  // template_echo and that scan is a cold start), so nothing showed that the declaration gates J1: this is
  // A2's own pack with only the declaration taken out.
  it("A2 without the declaration: the reason-code sentence alone, no template line after it", () => {
    const undeclared = structuredClone(A2);
    delete (undeclared.criterion.judgment_rules as Record<string, unknown>).template_echo_after_base;
    const r = scan(undeclared, "questions", { verdict: "missing", code: "template_echo" });
    expect(r.a.reasonCode).toBe("template_echo");
    expect(r.a.rationaleKey).toBe("questions.reason_codes.template_echo");
    expect("rationaleAfter" in r.en).toBe(false);
    expect("rationaleAfter" in r.zh).toBe(false);
    expect(checklistRowRationale(r.en)).toBe(echo("en", "questions"));
  });
  it("A1, which does not declare it: the reason-code sentence alone, no new key", () => {
    const A1 = getContentPack("A1")!;
    const cp = A1.criterion.checkpoints.find((c) => Object.keys(A1.feedback.rationale.en[c.id] ?? {}).length > 0)!;
    const r = scan(A1, cp.id, { verdict: "missing", code: "template_echo" });
    expect("rationaleAfter" in r.en).toBe(false);
    expect("rationaleAfter" in r.zh).toBe(false);
  });
});
