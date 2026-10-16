import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildTeacherCatalog } from "@/lib/chrome";
import { buildSubmitReport } from "@/lib/submit";
import { celebrationBody, celebrationStep, pageAllGreen, pageAllGreenFor } from "@/lib/celebrate";
import { initialTeacher, teacherAllClearInsert, teacherAllClearState, type TeacherSlice } from "@/lib/teacher-view";
import type { AnalyzeResponse, ScanViewModel, TeacherResponse } from "@/lib/types";
import { celebrationFocusTarget, initialState, reducer, type Action, type QuickCheckState } from "@/hooks/useQuickCheck";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * The all-green celebration (architect's order, 2026-10-09). Display only:
 * when it pops, that it pops once, and that a blue ring stops it. The reducer
 * and the pure functions, never pixels (CLAUDE.md); focus, keys and motion are
 * walked through in a browser.
 */

const pack = getContentPack("A1")!;
const en = getUiCopy("en");
const zh = getUiCopy("zh");
const TASK = "xcl-g9-lighting";
const ITEMS = buildTeacherCatalog("A1", "en").items[TASK];
const MACHINE = ITEMS.filter((i) => i.machine).map((i) => i.id);
const ALL_CLEAR = { en: pack.feedback.all_clear!.en, zh: pack.feedback.all_clear!.zh };
// an exam draft from the scan battle: the one every cell of which is expected satisfied
const F4 = FIXTURES.find((f) => f.id === "F4_full_pass")!;

const slice = (over: Partial<TeacherSlice> = {}): TeacherSlice => ({ ...initialTeacher, taskId: TASK, status: "judged", ...over });
const judged = (met: string[]): TeacherResponse => ({
  state: "judged",
  items: MACHINE.map((id) => ({ itemId: id, status: met.includes(id) ? ("met" as const) : ("not_met" as const), evidence: met.includes(id) ? "x" : null })),
});

/**
 * F4 scanned. The offline mock reads it as 4 of 5 (evidence uncertain); the
 * battle expects all five satisfied, which is what `green` stands for. The
 * statuses reach the reducer through the view rows, as a real scan's do.
 */
function f4Response(green: boolean): AnalyzeResponse {
  const result = runMockScan(pack, F4.text, {}, "en");
  const lit = (v: ScanViewModel): ScanViewModel =>
    green ? { ...v, rows: v.rows.map((r) => ({ ...r, status: "satisfied" as const })), satisfiedCount: v.rows.length } : v;
  return {
    result,
    views: { en: lit(buildScanViewModel(pack, en, result, "en")), zh: lit(buildScanViewModel(pack, zh, result, "zh")) },
  };
}

/** What the screen computes on each render (QuickCheckScreen), off the state alone. */
function greenOf(s: QuickCheckState): boolean | null {
  const view = s.views?.[s.lang] ?? null;
  if (!view) return null;
  const items = s.teacher.taskId !== null ? ITEMS : [];
  const ui = s.lang === "zh" ? zh : en;
  const report = buildSubmitReport(view, ui, s.statuses, null, s.answers, {
    allClear: ALL_CLEAR[s.lang],
    teacherInsert: teacherAllClearInsert(items, s.teacher, ui.teacher),
  });
  return pageAllGreenFor(report.allClear, items, s.teacher);
}
/** The screen's effect after a render: report the page's state when it is known. */
const settle = (s: QuickCheckState): QuickCheckState => {
  const g = greenOf(s);
  return g === null ? s : reducer(s, { type: "ALL_GREEN_SEEN", green: g });
};
/** Each action is followed by the render and effect it causes. */
const run = (s: QuickCheckState, ...actions: Action[]) => actions.reduce((acc, a) => settle(reducer(acc, a)), s);
let seq = 0;
const scan = (s: QuickCheckState, green: boolean) => {
  seq += 1;
  return run(s, { type: "SCAN_START", seq, text: F4.text }, { type: "SCAN_OK", seq, response: f4Response(green) });
};
const teacherReply = (s: QuickCheckState, response: TeacherResponse) => {
  const tseq = s.teacher.seq + 1;
  return run(s, { type: "TEACHER_START", seq: tseq }, { type: "TEACHER_OK", seq: tseq, taskId: TASK, response });
};
const close = (s: QuickCheckState) => run(s, { type: "CELEBRATION_CLOSED" });
const fresh = (): QuickCheckState => ({ ...initialState, draft: F4.text });

describe("pageAllGreen: the all-clear line, and no blue ring under a teacher pack", () => {
  it("no all-clear line is never green, whatever the teacher says", () => {
    for (const teacher of ["unjudged", "ring", "answers", "confirmed"] as const) {
      expect(pageAllGreen({ officialAllClear: null, teacherInForce: true, teacher })).toBe(false);
      expect(pageAllGreen({ officialAllClear: null, teacherInForce: false, teacher })).toBe(false);
    }
  });

  it("with no teacher pack the all-clear line alone decides", () => {
    for (const teacher of ["unjudged", "ring", "answers", "confirmed"] as const) {
      expect(pageAllGreen({ officialAllClear: "line", teacherInForce: false, teacher })).toBe(true);
    }
  });

  it("under a pack: unknown until judged, not green over a ring, green once confirmed, answers included", () => {
    const g = (teacher: "unjudged" | "ring" | "answers" | "confirmed") =>
      pageAllGreen({ officialAllClear: "line", teacherInForce: true, teacher });
    expect(g("unjudged")).toBeNull();
    expect(g("ring")).toBe(false);
    expect(g("answers")).toBe(true);
    expect(g("confirmed")).toBe(true);
  });
});

describe("teacherAllClearState: the marks the Summary's teacher sentence is chosen from", () => {
  it("each state picks the sentence it picked before the refactor", () => {
    const allMet = Object.fromEntries(MACHINE.map((id) => [id, "met" as const]));
    const byAnswer = { ...allMet };
    delete (byAnswer as Record<string, unknown>)[MACHINE[0]];
    const cases: [TeacherSlice, string, string | null][] = [
      [slice({ items: allMet }), "confirmed", en.teacher.all_clear_insert_confirmed],
      [slice({ items: byAnswer, litByAnswer: { [MACHINE[0]]: "x" } }), "answers", en.teacher.all_clear_insert_answers],
      [slice({ items: {} }), "ring", en.teacher.all_clear_insert],
      [slice({ status: "checking" }), "unjudged", null],
      [slice({ status: "unavailable" }), "unjudged", null],
      [slice({ status: "low_information" }), "unjudged", null],
    ];
    for (const [t, state, sentence] of cases) {
      expect(teacherAllClearState(ITEMS, t)).toBe(state);
      expect(teacherAllClearInsert(ITEMS, t, en.teacher)).toBe(sentence);
    }
  });

  it("the server's no_pack reply is official only: the teacher block does not count", () => {
    expect(pageAllGreenFor("line", ITEMS, slice({ status: "no_pack" }))).toBe(true);
    expect(pageAllGreenFor("line", [], { ...initialTeacher })).toBe(true);
  });
});

describe("celebrationStep: once per step into green", () => {
  it("pops on false to true only; unknown changes nothing", () => {
    expect(celebrationStep(false, true)).toEqual({ pop: true, lastAllGreen: true });
    expect(celebrationStep(true, true)).toEqual({ pop: false, lastAllGreen: true });
    expect(celebrationStep(true, false)).toEqual({ pop: false, lastAllGreen: false });
    expect(celebrationStep(false, false)).toEqual({ pop: false, lastAllGreen: false });
    expect(celebrationStep(true, null)).toEqual({ pop: false, lastAllGreen: true });
    expect(celebrationStep(false, null)).toEqual({ pop: false, lastAllGreen: false });
  });
});

describe("walking an exam draft (F4) through the reducer", () => {
  it("no teacher: it pops when the page turns green, once, and again after dropping out", () => {
    let s = scan(fresh(), false); // 4 of 5: no all-clear line
    expect(greenOf(s)).toBe(false);
    expect(s.celebrating).toBe(false);

    s = scan(s, true); // all five: the all-clear line shows
    expect(greenOf(s)).toBe(true);
    expect(s.celebrating).toBe(true);
    s = close(s);
    expect(s.celebrating).toBe(false);

    s = scan(s, true); // still green after another scan: no second pop
    expect(s.celebrating).toBe(false);
    expect(s.lastAllGreen).toBe(true);

    s = scan(s, false); // out of green, then back: it may pop again
    expect(s.lastAllGreen).toBe(false);
    s = scan(s, true);
    expect(s.celebrating).toBe(true);
  });

  it("a teacher with a blue ring left: no pop, not while checking and not after", () => {
    let s = run(fresh(), { type: "TEACHER_SET_TASK", taskId: TASK });
    s = scan(s, true);
    // the official side is green, the teacher check has not run yet: unknown
    expect(s.teacher.status).toBe("idle");
    expect(greenOf(s)).toBeNull();
    expect(s.celebrating).toBe(false);

    s = teacherReply(s, judged(MACHINE.slice(1))); // one requirement not confirmed: a ring
    expect(teacherAllClearState(ITEMS, s.teacher)).toBe("ring");
    expect(greenOf(s)).toBe(false);
    expect(s.celebrating).toBe(false);
  });

  it("a teacher whose requirements are all confirmed, one by an answer: it pops", () => {
    let s = run(fresh(), { type: "TEACHER_SET_TASK", taskId: TASK });
    s = scan(s, true);
    s = teacherReply(s, judged(MACHINE.slice(1)));
    expect(s.celebrating).toBe(false);
    const aseq = s.teacher.answerSeq + 1;
    s = run(
      s,
      { type: "TEACHER_ANSWER_START", seq: aseq, itemId: MACHINE[0] },
      { type: "TEACHER_ANSWER_OK", seq: aseq, itemId: MACHINE[0], text: "an answer", response: judged([MACHINE[0]]) }
    );
    expect(teacherAllClearState(ITEMS, s.teacher)).toBe("answers");
    expect(s.celebrating).toBe(true);
  });

  it("a re-scan under a teacher: the check going back to unknown does not count as dropping out", () => {
    let s = run(fresh(), { type: "TEACHER_SET_TASK", taskId: TASK });
    s = scan(s, true);
    s = teacherReply(s, judged(MACHINE));
    expect(s.celebrating).toBe(true);
    s = close(s);
    s = scan(s, true); // pending, then idle: unknown, lastAllGreen kept
    expect(s.lastAllGreen).toBe(true);
    s = teacherReply(s, judged(MACHINE));
    expect(s.celebrating).toBe(false);
  });

  it("a page that stops being green closes an open celebration; Start over clears it all", () => {
    const s = scan(fresh(), true);
    expect(s.celebrating).toBe(true);
    // the reducer alone: the screen reporting not-green while it is open
    const dropped = reducer(s, { type: "ALL_GREEN_SEEN", green: false });
    expect(dropped.celebrating).toBe(false);
    expect(dropped.lastAllGreen).toBe(false);
    const reset = reducer(scan(fresh(), true), { type: "RESET" });
    expect(reset.celebrating).toBe(false);
    expect(reset.lastAllGreen).toBe(false);
  });

  it("the language toggle is not a step: no second pop", () => {
    let s = scan(fresh(), true);
    s = close(s);
    s = run(s, { type: "SET_LANG", lang: "zh" });
    expect(greenOf(s)).toBe(true);
    expect(s.celebrating).toBe(false);
  });
});

// ── The follow-up order (2026-10-10, 「1①」): one sentence, focus on close ──

describe("the dialog's body: the all-clear line's first sentence only", () => {
  it("is the lead in both languages, never the closing sentence; the Summary keeps both", () => {
    for (const lang of ["en", "zh"] as const) {
      const line = ALL_CLEAR[lang];
      expect(celebrationBody(line)).toBe(line.lead);
      expect(celebrationBody(line)).not.toContain(line.close);
      // the Summary's line is untouched: lead + sep + close, as before
      const ui = lang === "zh" ? zh : en;
      const view = buildScanViewModel(pack, ui, runMockScan(pack, F4.text, {}, lang), lang);
      const allGreen = Object.fromEntries(view.rows.map((r) => [r.pointId, "satisfied" as const]));
      expect(buildSubmitReport(view, ui, allGreen, null, {}, { allClear: line }).allClear).toBe(line.lead + line.sep + line.close);
    }
    expect(celebrationBody(null)).toBeNull();
  });
});

describe("where focus goes when the dialog closes (celebrationFocusTarget)", () => {
  const page = (over: Partial<{ itemOnPage: (id: string) => boolean; progressOnPage: boolean; openerConnected: boolean }> = {}) => ({
    itemOnPage: () => true,
    progressOnPage: true,
    openerConnected: true,
    ...over,
  });
  /** a teacher slice after answers were confirmed (or not) at the given times */
  const answered = (entries: [string, "met" | "not_met", string][], lit: string[]): TeacherSlice => {
    const answers: TeacherSlice["answers"] = {};
    for (const [id, status, at] of entries) (answers[id] ??= []).push({ text: "an answer", status, evidence: status === "met" ? "x" : null, at });
    return slice({ answers, litByAnswer: Object.fromEntries(lit.map((id) => [id, "x"])) });
  };

  it("the scan path keeps the element that had focus when it opened", () => {
    expect(celebrationFocusTarget(slice(), page())).toEqual({ kind: "opener" });
    expect(celebrationFocusTarget(initialTeacher, page())).toEqual({ kind: "opener" });
  });

  it("the teacher-answer path goes to the requirement just confirmed: the latest met answer still lit", () => {
    const t = answered(
      [
        [MACHINE[0], "met", "2026-10-10T01:00:00.000Z"],
        [MACHINE[1], "not_met", "2026-10-10T01:05:00.000Z"],
        [MACHINE[1], "met", "2026-10-10T01:06:00.000Z"],
      ],
      [MACHINE[0], MACHINE[1]]
    );
    expect(celebrationFocusTarget(t, page())).toEqual({ kind: "teacherItem", itemId: MACHINE[1] });
  });

  it("an answer from before the last scan is not this celebration's: its item is no longer lit", () => {
    const t = answered([[MACHINE[0], "met", "2026-10-10T01:00:00.000Z"]], []);
    expect(celebrationFocusTarget(t, page())).toEqual({ kind: "opener" });
  });

  it("fallback: the item is not on the page, or the opener has left it, so the progress line takes focus", () => {
    const t = answered([[MACHINE[0], "met", "2026-10-10T01:00:00.000Z"]], [MACHINE[0]]);
    expect(celebrationFocusTarget(t, page({ itemOnPage: () => false }))).toEqual({ kind: "progress" });
    // an answer button that left the page with its checkpoint (the official answer path)
    expect(celebrationFocusTarget(slice(), page({ openerConnected: false }))).toEqual({ kind: "progress" });
    // nothing to land on at all
    expect(celebrationFocusTarget(slice(), page({ openerConnected: false, progressOnPage: false }))).toEqual({ kind: "none" });
  });

  it("walking the reducer: a teacher answer that turns the page green points at its item; a re-scan clears it", () => {
    let s = run(fresh(), { type: "TEACHER_SET_TASK", taskId: TASK });
    s = scan(s, true);
    s = teacherReply(s, judged(MACHINE.slice(1)));
    const aseq = s.teacher.answerSeq + 1;
    s = run(
      s,
      { type: "TEACHER_ANSWER_START", seq: aseq, itemId: MACHINE[0] },
      { type: "TEACHER_ANSWER_OK", seq: aseq, itemId: MACHINE[0], text: "an answer", response: judged([MACHINE[0]]) }
    );
    expect(s.celebrating).toBe(true);
    expect(celebrationFocusTarget(s.teacher, page())).toEqual({ kind: "teacherItem", itemId: MACHINE[0] });
    s = scan(close(s), true);
    expect(celebrationFocusTarget(s.teacher, page())).toEqual({ kind: "opener" });
  });
});
