import { describe, expect, it } from "vitest";
import { labelOnlyCell } from "@/lib/label-only";

/**
 * A2 fix round 2, V1 (R13): a table cell that holds only a research type's
 * label. Shape only, never meaning (lib/label-only.ts).
 */

const SHAPES = ["Primary", "一手"];
const row = (...cells: string[]) => cells.join("\t");

describe("label-only cells (A2 fix round 2, V1)", () => {
  it("matches a cell that is only the label, as Omar's and A2-F41's tables have it", () => {
    expect(labelOnlyCell(row("How heavy does the base need to be?", "Primary", "High"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("Which bulb colour do students prefer?", "primary source", "Low"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("Q", "Primary Sources"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("Q", "Primary Research."), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("Primary", "find out the desk height"), SHAPES)).toBe(true);
  });
  it("matches the label with a bare colon, and the label in brackets", () => {
    expect(labelOnlyCell(row("Q", "Primary:"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("Q", "(Primary)"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("Q", "（一手）"), SHAPES)).toBe(true);
  });
  it("matches a Chinese table", () => {
    expect(labelOnlyCell(row("书桌要多高？", "一手", "高"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("书桌要多高？", "一手研究", "高"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("书桌要多高？", "一手资料。", "高"), SHAPES)).toBe(true);
    expect(labelOnlyCell(row("书桌要多高？", "一手：", "高"), SHAPES)).toBe(true);
  });

  it("does not match a heading on its own line, above the activities", () => {
    expect(labelOnlyCell("Primary Research\nI will interview five classmates about their desks.", SHAPES)).toBe(false);
    expect(labelOnlyCell("Primary\nI will measure ten desks.", SHAPES)).toBe(false);
  });
  it("does not match a cell that goes on after the colon", () => {
    expect(labelOnlyCell(row("Q", "Primary: I will interview five classmates", "High"), SHAPES)).toBe(false);
  });
  it("does not match the label in brackets inside a title (A2-F43's heading)", () => {
    expect(labelOnlyCell("Bedroom Lamp Questionnaire (Primary Research)\n1. Where do you read at night?", SHAPES)).toBe(false);
    expect(labelOnlyCell(row("Bedroom Lamp Questionnaire (Primary Research)", "Tick one"), SHAPES)).toBe(false);
  });
  it("does not match other uses of the word", () => {
    expect(labelOnlyCell(row("Q", "Primary school pupils use the desks", "High"), SHAPES)).toBe(false);
    expect(labelOnlyCell(row("Q", "Primary and secondary research", "High"), SHAPES)).toBe(false);
    expect(labelOnlyCell(row("Q", "Primary research method: survey"), SHAPES)).toBe(false);
    expect(labelOnlyCell(row("问题", "一手拿伞"), SHAPES)).toBe(false);
    expect(labelOnlyCell(row("Q", "Secondary"), SHAPES)).toBe(false);
  });
  it("needs a tab: the same words in a sentence do not match", () => {
    expect(labelOnlyCell("Type: Primary", SHAPES)).toBe(false);
    expect(labelOnlyCell("Primary", SHAPES)).toBe(false);
  });
  it("no shapes, no match", () => {
    expect(labelOnlyCell(row("Q", "Primary"), [])).toBe(false);
  });
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { labelOnlyLines } from "@/lib/rowtext";
import type { AnalysisResult } from "@/lib/types";

/**
 * The row view's `labelOnlyNote` (A2 fix round 2, V1): only on A2's Primary
 * Research row, only while the model reported "what you will do yourself"
 * absent, a table cell holds only the label, and the scan judged the draft.
 * The pack's own sentences, so the test holds whatever they say.
 */
describe("labelOnlyNote on the scan's row (A2 fix round 2, V1)", () => {
  const pack = getContentPack("A2")!;
  const primary = pack.criterion.checkpoints.find((c) => c.id === "primary")!;
  const method = primary.sub_elements!.find((s) => s.id === "sub:primary.method")!;
  const TABLE = "Research Plan – desk lamp\nResearch Questions\tSource(s)/Methods of research\tPriority and Relevance\nHow heavy does the base need to be?\tPrimary\tHigh";

  function rowFor(opts: { text?: string; status?: "missing" | "uncertain" | "satisfied" | "skipped"; method?: "absent" | "unclear" | "present" | null; degraded?: boolean; lowInfo?: boolean; lang?: "en" | "zh"; pass?: boolean }) {
    const lang = opts.lang ?? "en";
    const result: AnalysisResult = structuredClone(runMockScan(pack, "a research plan for a desk lamp", {}, lang));
    result.degraded = opts.degraded ?? false;
    result.mode = opts.lowInfo ? "low_information" : "full";
    const a = result.assessments.find((x) => x.pointId === "primary")!;
    a.status = opts.status ?? "missing";
    a.subElements = opts.method === null ? {} : { "sub:primary.method": opts.method ?? "absent", "sub:primary.what_or_who": "absent" };
    const vm = buildScanViewModel(pack, getUiCopy(lang), result, lang, undefined, opts.pass === false ? undefined : opts.text ?? TABLE);
    return vm.rows.find((r) => r.pointId === "primary")!;
  }

  it("a label-only cell, the half reported absent: the note in this language", () => {
    // not vacuous: the pack must carry the shapes and both sentences
    expect(method.label_shapes).toEqual(["Primary", "一手"]);
    expect(method.label_only_note_en && method.label_only_note_zh).toBeTruthy();
    expect(rowFor({}).labelOnlyNote).toBe(method.label_only_note_en);
    expect(rowFor({ lang: "zh" }).labelOnlyNote).toBe(method.label_only_note_zh);
    expect(rowFor({ status: "uncertain" }).labelOnlyNote).toBe(method.label_only_note_en);
  });
  it("absent: complete, skipped, short draft, degraded scan, no text passed", () => {
    for (const r of [rowFor({ status: "satisfied" }), rowFor({ status: "skipped" }), rowFor({ lowInfo: true }), rowFor({ degraded: true }), rowFor({ pass: false })]) {
      expect("labelOnlyNote" in r).toBe(false);
    }
  });
  it("absent: the half reported unclear, present or not at all", () => {
    for (const m of ["unclear", "present", null] as const) expect("labelOnlyNote" in rowFor({ method: m })).toBe(false);
  });
  it("absent: no label-only cell in the text", () => {
    expect("labelOnlyNote" in rowFor({ text: "Primary Research\nI will interview five classmates." })).toBe(false);
  });
  it("no other row and no A1 row carries it", () => {
    const result = structuredClone(runMockScan(pack, "x", {}, "en"));
    result.mode = "full";
    result.degraded = false;
    for (const a of result.assessments) { a.status = "missing"; a.subElements = Object.fromEntries((pack.criterion.checkpoints.find((c) => c.id === a.pointId)!.sub_elements ?? []).map((s) => [s.id, "absent"])); }
    const vm = buildScanViewModel(pack, getUiCopy("en"), result, "en", undefined, TABLE);
    expect(vm.rows.filter((r) => "labelOnlyNote" in r).map((r) => r.pointId)).toEqual(["primary"]);
    const a1 = getContentPack("A1")!;
    const r1 = structuredClone(runMockScan(a1, "x", {}, "en"));
    r1.mode = "full";
    r1.degraded = false;
    for (const a of r1.assessments) { a.status = "missing"; a.subElements = Object.fromEntries((a1.criterion.checkpoints.find((c) => c.id === a.pointId)!.sub_elements ?? []).map((s) => [s.id, "absent"])); }
    expect(buildScanViewModel(a1, getUiCopy("en"), r1, "en", undefined, TABLE).rows.some((r) => "labelOnlyNote" in r)).toBe(false);
  });

  it("the row shows the note, then the half's definition, until an answer lights the half", () => {
    const row = rowFor({});
    expect(labelOnlyLines(row)).toEqual([method.label_only_note_en, method.student_open_note_en]);
    const lit = { ...row, subElements: [{ id: "sub:primary.method", label: method.label_en, present: true }] };
    expect(labelOnlyLines(lit)).toEqual([]);
    expect(labelOnlyLines({ ...row, status: "satisfied" })).toEqual([]);
    const { labelOnlyNote: _gone, ...without } = row;
    void _gone;
    expect(labelOnlyLines(without)).toEqual([]);
  });
});
