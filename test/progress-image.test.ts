import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel, fillTemplate } from "@/lib/viewmodel";
import { boardImageModel, homeImageModel, layoutProgressImage, type DrawOp } from "@/lib/progress-image";
import { boardState, type HomeBoardVM } from "@/lib/home";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * F10 (PRD 4.4; the architect's order, 2026-11-26): the checklist as a picture. The picture
 * may hold checkpoint names, marks, each board's own count sentence and the footer, and
 * nothing a student wrote. The home picture never adds boards together.
 */

const measure = (t: string) => t.length * 14;
const texts = (ops: DrawOp[]) => ops.filter((o): o is Extract<DrawOp, { kind: "text" }> => o.kind === "text").map((o) => o.text);
const ui = getUiCopy("en");
const copy = { progressTemplate: ui.checklist.progress_template, footer: ui.progress_image.footer };

/** a layout's text is only the allowed strings (wrapped pieces of them count) */
function stranger(ops: DrawOp[], allowed: string[]): string[] {
  const joined = allowed.join("\n");
  return texts(ops).filter((t) => !joined.includes(t));
}

describe("the board picture", () => {
  const pack = getContentPack("A1")!;
  const draft = FIXTURES.find((f) => f.id === "F4_full_pass")!.text;
  const result = runMockScan(pack, draft, {}, "en");
  const view = buildScanViewModel(pack, ui, result, "en");

  it("given the whole view model (quotes, rationale, dots), it draws no word the student wrote", () => {
    expect(view.rows.some((r) => r.evidenceQuote)).toBe(true);
    const model = boardImageModel(view, copy)!;
    const { ops } = layoutProgressImage(model, measure);
    const count = fillTemplate(ui.checklist.progress_template, { satisfied: String(view.satisfiedCount), total: String(view.totalCount) });
    const allowed = ["EduBridge", view.title, count, ...view.rows.flatMap((r) => [r.name, r.statusLabel]), ui.progress_image.footer];
    expect(stranger(ops, allowed)).toEqual([]);
    const all = texts(ops).join("\n");
    for (let i = 0; i + 8 <= draft.length; i += 4) {
      const piece = draft.slice(i, i + 8);
      // a piece that is also in a checkpoint name or label (a heading the draft repeats) is not the student's own
      if (/\w{3}/.test(piece) && !allowed.join("\n").includes(piece)) expect(all.includes(piece), piece).toBe(false);
    }
  });

  it("bites: a quote slipped into the instructions is caught", () => {
    const model = boardImageModel(view, copy)!;
    const { ops } = layoutProgressImage(model, measure);
    const quote = view.rows.find((r) => r.evidenceQuote)!.evidenceQuote!;
    const tampered: DrawOp[] = [...ops, { kind: "text", text: quote, x: 0, y: 0, font: "", color: "" }];
    const allowed = ["EduBridge", view.title, ...view.rows.flatMap((r) => [r.name, r.statusLabel]), ui.progress_image.footer, model.count!.text];
    expect(stranger(tampered, allowed)).toEqual([quote]);
  });

  it("only this board's own count sentence, never the teacher's", () => {
    const { ops } = layoutProgressImage(boardImageModel(view, copy)!, measure);
    const withNumbers = texts(ops).filter((t) => /\d/.test(t));
    expect(withNumbers.every((t) => t === fillTemplate(ui.checklist.progress_template, { satisfied: String(view.satisfiedCount), total: String(view.totalCount) }) || t === view.title)).toBe(true);
    const teacherWords = ui.teacher.progress_template.split(/\{\w+\}/).map((x) => x.trim()).sort((x, y) => y.length - x.length)[0];
    expect(teacherWords.length).toBeGreaterThan(5);
    expect(texts(ops).join("\n")).not.toContain(teacherWords);
  });

  it("marks follow the checklist: satisfied done, skipped skipped, the rest open", () => {
    const v = { ...view, rows: view.rows.map((r, i) => ({ ...r, status: (["satisfied", "skipped", "uncertain", "missing", "satisfied"] as const)[i % 5] })) };
    const model = boardImageModel(v, copy)!;
    expect(model.rows.map((r) => r.marks[0])).toEqual(v.rows.map((r) => (r.status === "satisfied" ? "done" : r.status === "skipped" ? "skipped" : "open")));
  });

  it("no picture for a short or a degraded result", () => {
    expect(boardImageModel({ ...view, mode: "low_information" }, copy)).toBeNull();
    expect(boardImageModel({ ...view, degraded: true }, copy)).toBeNull();
  });
});

describe("the home picture", () => {
  const vm = (id: string, n: number): HomeBoardVM => ({
    id,
    letter: id[0],
    name: { en: `${id} name`, zh: id },
    checkpoints: Array.from({ length: n }, (_, i) => `c${i}`),
    checkpointNames: Array.from({ length: n }, () => ({ en: "", zh: "" })),
    checked: true,
  });
  const views = { en: {}, zh: {} };
  const homeCopy = {
    title: ui.home.title,
    progressTemplate: ui.checklist.progress_template,
    footer: ui.progress_image.footer,
    legend: { satisfied: ui.home.legend_satisfied, uncertain: ui.home.legend_uncertain, missing: ui.home.legend_missing },
  };

  it("lists only scanned parts, each with its own count, and never a total", () => {
    const boards = [vm("A1", 5), vm("B1", 4), vm("C1", 3)];
    const states = {
      A1: boardState(boards[0], { views, statuses: { c0: "satisfied" } }),
      B1: boardState(boards[1], { views, statuses: { c0: "satisfied", c1: "satisfied", c2: "uncertain" } }),
      C1: boardState(boards[2], null),
    };
    const model = homeImageModel(boards, states, "en", homeCopy)!;
    const all = texts(layoutProgressImage(model, measure).ops).join("\n");
    expect(all).toContain(fillTemplate(ui.checklist.progress_template, { satisfied: "1", total: "5" }));
    expect(all).toContain(fillTemplate(ui.checklist.progress_template, { satisfied: "2", total: "4" }));
    expect(all).not.toContain("C1");
    expect(all).not.toMatch(/\b3\b|\b9\b/);
    expect(model.rows[1].marks).toEqual(states.B1.cells);
  });

  it("a part whose last scan was a short draft's is left out (nothing in it was checked)", () => {
    const boards = [vm("A1", 5), vm("C1", 3)];
    const states = {
      A1: boardState(boards[0], { views: { en: { mode: "low_information" }, zh: { mode: "low_information" } }, statuses: {} }),
      C1: boardState(boards[1], { views: { en: { mode: "full" }, zh: { mode: "full" } }, statuses: { c0: "satisfied" } }),
    };
    expect(states.A1.short).toBe(true);
    const model = homeImageModel(boards, states, "en", homeCopy)!;
    expect(model.rows.map((r) => r.lead)).toEqual(["C1"]);
  });

  it("no picture when nothing has been scanned", () => {
    expect(homeImageModel([vm("A1", 5)], { A1: boardState(vm("A1", 5), null) }, "en", homeCopy)).toBeNull();
  });
});

it("the five words are there in both languages", () => {
  for (const lang of ["en", "zh"] as const) {
    for (const k of ["button", "home_button", "note", "footer", "failed"] as const) expect(getUiCopy(lang).progress_image[k].length, `${lang} ${k}`).toBeGreaterThan(0);
  }
});
