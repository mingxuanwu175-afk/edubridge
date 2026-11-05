import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { headingPart, quoteOutsideOwnSection, type SectionGate } from "@/lib/section-gate";
import { runRules } from "@/lib/rules/engine";
import { buildScanViewModel } from "@/lib/viewmodel";
import { checklistRowRationale } from "@/lib/rowtext";
import type { AiVerdict } from "@/lib/ai/schema";
import { A2_FIXTURES } from "./fixtures/a2-student-samples";

/**
 * A2 fix round 2, JM (the product owner's 「修」, 2026-11-05; R34): a quote the
 * draft's own headings put outside the part a board judges does not complete a
 * checkpoint. The model's verdicts are the battle's business; this pins the
 * host's check, on the exams' own shapes.
 */

const A2 = getContentPack("A2")!;
const A1 = getContentPack("A1")!;
const gate = A2.criterion.judgment_rules.section_gate as SectionGate;
const text = (id: string) => A2_FIXTURES.find((f) => f.id.startsWith(id))!.text;

const A3_SENTENCE = "I will put a grid stand from a local shop at our classroom door for a week and count how many classmates use it.";
const PLAN_ITEM = "How many umbrellas one class needs to store at the same time on a rainy morning.";
const F45 = text("A2-F45_");
const F45B = text("A2-F45b_");

describe("headingPart: a short line of its own that names a part", () => {
  it("reads the labels and names drafts use", () => {
    for (const l of ["Research plan", "A2 — Research plan", "A2: Research Plan", "Aii - Research plan", "A ii. Research Plan", "A2", "A ii", "Task 2 Research Plan", "2. Research plan", "Research Plan – desk lamp", "Research plan for my desk lamp", "## Research plan", "**Research plan**", "A2 研究计划", "研究计划——带防雨罩的书包", "Primary research", "一手研究"]) {
      expect(headingPart(l, gate), l).toBe("own");
    }
    for (const l of ["A1 — Identifying the need", "A3 — Analysis of existing products", "A4 — Design brief", "Design brief", "Design brief:", "Aiii. Analyse existing products", "A3: Analyze a range of existing products", "Aiv - Develop a design brief", "A iii", "A1", "Criterion A iii:", "A3 现有产品", "A3 分析现有产品", "A4 设计简报", "A1 识别需求"]) {
      expect(headingPart(l, gate), l).toBe("other");
    }
  });

  it("leaves everything else alone: sentences, table rows, plain words, a paper size", () => {
    for (const l of [
      "Existing products",
      "Materials",
      "A4 paper",
      "Design briefly described",
      "I will write the design brief after the research plan.",
      "Research plan\tSource\tPriority",
      "Aiv - develop a design brief, which presents the",
      "A research plan is a list",
      "The design brief comes last",
      "",
    ]) {
      expect(headingPart(l, gate), l).toBeNull();
    }
  });
});

describe("quoteOutsideOwnSection", () => {
  it("catches a sentence under A3 in a draft that names its plan, and passes one under the plan", () => {
    expect(quoteOutsideOwnSection(F45, A3_SENTENCE, gate)).toBe(true);
    expect(quoteOutsideOwnSection(F45, PLAN_ITEM, gate)).toBe(false);
  });

  it("the same sentence moved into the plan is inside it", () => {
    expect(quoteOutsideOwnSection(F45B, A3_SENTENCE, gate)).toBe(false);
  });

  it("a plan placed last still counts as the plan", () => {
    const f46 = text("A2-F46_");
    const row = f46.split("\n").find((l) => l.includes("measuring jugs"))!.split("\t")[1];
    expect(quoteOutsideOwnSection(f46, row, gate)).toBe(false);
    const a1Sentence = f46.split("\n").find((l) => l.length > 200)!.slice(0, 80);
    expect(quoteOutsideOwnSection(f46, a1Sentence, gate)).toBe(true);
  });

  it("a quote on two lines, one of them in the plan, is not outside it", () => {
    const draft = "A2 Research plan\nI will test the handle.\nA3 Analysis of existing products\nI will test the handle.";
    expect(quoteOutsideOwnSection(draft, "I will test the handle.", gate)).toBe(false);
  });

  it("never lowers on a guess: no heading for the plan, a quote it cannot find on one line", () => {
    // R54: a whole draft with no plan heading is not covered; the model's own reading stands
    expect(quoteOutsideOwnSection(text("A2-F49_"), "questionnaire", gate)).toBe(false);
    // parts labelled only A i, A iii and A iv, the plan table between them untitled
    const f50 = text("A2-F50_");
    const row = f50.split("\n").find((l) => l.includes("measuring jugs"))!.split("\t")[1];
    expect(quoteOutsideOwnSection(f50, row, gate)).toBe(false);
    expect(quoteOutsideOwnSection("Research plan\nA line.\nDesign brief\nOne line\nacross two.", "One line across two.", gate)).toBe(false);
    expect(quoteOutsideOwnSection(F45, "", gate)).toBe(false);
  });

  it("reads Chinese headings too", () => {
    const zh = "A2 研究计划\n哪种面料最能挡雨？\nA3 分析现有产品\n我要自己试一个对手产品。";
    expect(quoteOutsideOwnSection(zh, "我要自己试一个对手产品。", gate)).toBe(true);
    expect(quoteOutsideOwnSection(zh, "哪种面料最能挡雨？", gate)).toBe(false);
  });

  it("the gate is the pack's data, so another board's headings work with no code", () => {
    const b: SectionGate = { own_parts: ["a3"], other_parts: ["a2"], own_names: ["analysis of existing products"], other_names: ["research plan"] };
    const draft = "A2 Research plan\nI will read two reviews.\nA3 Analysis of existing products\nThe clamp is strong.";
    expect(quoteOutsideOwnSection(draft, "I will read two reviews.", b)).toBe(true);
    expect(quoteOutsideOwnSection(draft, "The clamp is strong.", b)).toBe(false);
  });
});

function verdictFor(cells: Record<string, { verdict: "satisfied" | "uncertain" | "missing"; span?: string; dots?: Record<string, "present" | "absent" | "unclear"> }>): AiVerdict {
  return {
    criterion_id: "A2",
    verdicts: A2.criterion.checkpoints.map((c) => ({
      checkpoint_id: c.id,
      verdict: cells[c.id]?.verdict ?? "missing",
      evidence_span: cells[c.id]?.span ?? null,
      reason_code: null,
      layer1_agreement: true,
      frame_link: "unclear",
      sub_elements: cells[c.id]?.dots ?? {},
    })),
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: "unclear",
    project_frame: { user_span: null, problem_span: null },
    priority_checkpoint_id: null,
    next_question_id: null,
  } as unknown as AiVerdict;
}

const merge = (draft: string, ai: AiVerdict, extra: Record<string, unknown> = {}) =>
  mergeVerdicts({ pack: A2, rules: runRules(A2.criterion, draft), ai, studentText: draft, knownStatuses: {}, lang: "en", ...extra });
const cell = (r: ReturnType<typeof merge>, id: string) => r.assessments.find((a) => a.pointId === id)!;

describe("the merge lowers a satisfied row whose quote is outside the section", () => {
  const dots = { "sub:primary.method": "present", "sub:primary.what_or_who": "present" } as const;
  const ai = verdictFor({ primary: { verdict: "satisfied", span: A3_SENTENCE, dots } });

  it("uncertain, its true cause, no quote, no lit dot", () => {
    const a = cell(merge(F45, ai), "primary");
    expect(a.status).toBe("uncertain");
    expect(a.cause).toBe("outside_own_section");
    expect(a.evidenceQuote ?? null).toBeNull();
    expect(Object.values(a.subElements)).not.toContain("present");
  });

  it("it bites only where it should: the same verdict on the twin with the sentence in the plan stands", () => {
    const a = cell(merge(F45B, ai), "primary");
    expect(a.status).toBe("satisfied");
    expect(a.cause).toBeNull();
    expect(a.evidenceQuote).toBe(A3_SENTENCE);
  });

  it("a confirmed answer inserted at the end keeps its tick, by carry", () => {
    const ANSWER = "I will look things up on two shopping websites, reading the product pages of five umbrella stands to find out what materials they use and how wide they are.";
    const draft = `${F45}\n\n${ANSWER}`;
    const scan = verdictFor({ secondary: { verdict: "satisfied", span: ANSWER } });
    expect(cell(merge(draft, scan), "secondary").status).toBe("uncertain");
    const previousAssessments = [{ pointId: "secondary", status: "satisfied", contentVersion: A2.criterion.content_version, evidenceSentence: ANSWER }];
    expect(cell(merge(draft, scan, { previousAssessments }), "secondary").status).toBe("satisfied");
  });

  it("A1 declares no such rule, so its rows never meet it", () => {
    expect(A1.criterion.judgment_rules.section_gate).toBeUndefined();
  });

  it("the row says so, in both languages, in the words the product owner chose", () => {
    const shown = (lang: "en" | "zh") => {
      const r = mergeVerdicts({ pack: A2, rules: runRules(A2.criterion, F45), ai, studentText: F45, knownStatuses: {}, lang });
      return checklistRowRationale(buildScanViewModel(A2, getUiCopy(lang), r, lang, undefined, F45).rows.find((x) => x.pointId === "primary")!);
    };
    expect(shown("en")).toBe("Something that might count for this checkpoint was detected, but it's outside the research plan section of the draft you scanned, so this checkpoint isn't confirmed yet.");
    expect(shown("zh")).toBe("扫描的那份草稿里检测到了可能算这一格的内容，但它写在研究计划那一段外面，所以这一格还没确认。");
  });
});
