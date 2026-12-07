import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel, fillTemplate } from "@/lib/viewmodel";
import { buildTeacherCatalog } from "@/lib/chrome";
import { buildSubmitReport } from "@/lib/submit";
import { allDoneCopy } from "@/lib/alldone";
import { isEntryScreen } from "@/lib/screens";
import { ownQuoteMarks } from "@/lib/quotes";
import { answerNeedsEnglishReminder } from "@/lib/langmix";
import {
  initialTeacher,
  selectorRow,
  teacherAllClearInsert,
  teacherAnswersLeft,
  teacherAskable,
  teacherMark,
  teacherProgress,
  type TeacherSlice,
} from "@/lib/teacher-view";
import type { AnalyzeResponse, ChecklistRowVM, TeacherResponse } from "@/lib/types";
import { clearSession, initialState, reducer, type Action, type QuickCheckState } from "@/hooks/useQuickCheck";

/**
 * The fix round's first step (§二): everything that can be decided without a
 * DOM. What only a browser can answer — where a caret lands, what is on
 * screen, where focus went — is walked through and written up in
 * docs/fixround_walkthrough.md instead.
 */

const pack = getContentPack("A1")!;
const en = getUiCopy("en");
const zh = getUiCopy("zh");
const TASK = "xcl-g9-lighting";
const ITEMS = buildTeacherCatalog("A1", "en").items[TASK];
const MACHINE = ITEMS.filter((i) => i.machine).map((i) => i.id);
const DRAFT =
  "Many students struggle to find a suitable desk lamp for studying, drawing and using screens, because most lamps are designed for looks rather than for the way students work at night.";

const run = (s: QuickCheckState, ...actions: Action[]) => actions.reduce(reducer, s);
function response(text: string): AnalyzeResponse {
  const result = runMockScan(pack, text, {}, "en");
  return {
    result,
    views: { en: buildScanViewModel(pack, en, result, "en"), zh: buildScanViewModel(pack, zh, result, "zh") },
  };
}
const scanned = (): QuickCheckState =>
  run({ ...initialState, draft: DRAFT }, { type: "SCAN_START", seq: 1, text: DRAFT }, { type: "SCAN_OK", seq: 1, response: response(DRAFT) });
const judgedTeacher = (met: string[]): TeacherResponse => ({
  state: "judged",
  items: MACHINE.map((id) => ({ itemId: id, status: met.includes(id) ? ("met" as const) : ("not_met" as const), evidence: met.includes(id) ? "x" : null })),
});
const slice = (over: Partial<TeacherSlice> = {}): TeacherSlice => ({ ...initialTeacher, taskId: TASK, status: "judged", ...over });

// ── F2: the Summary's headline ────────────────────────────────────────────

describe("F2 — an answer is not the draft", () => {
  const view = buildScanViewModel(pack, en, runMockScan(pack, DRAFT, {}, "en"), "en");
  const allGreen = Object.fromEntries(view.rows.map((r) => [r.pointId, "satisfied" as const]));
  const fromAnswer = (ids: string[]): typeof view => ({
    ...view,
    rows: view.rows.map((r) => (ids.includes(r.pointId) ? ({ ...r, evidenceSource: "answer" } as ChecklistRowVM) : r)),
  });

  it("a checkpoint green only from an answer withholds the all-clear line and is named", () => {
    const report = buildSubmitReport(fromAnswer(["evidence"]), en, allGreen, null, {}, { allClear: pack.feedback.all_clear!.en });
    expect(report.allClear).toBeNull();
    expect(report.answersPending).toContain("Evidence");
    expect(report.answersPending).not.toContain("hand it in");
    const zhView = buildScanViewModel(pack, zh, runMockScan(pack, DRAFT, {}, "zh"), "zh");
    const zhReport = buildSubmitReport(
      { ...zhView, rows: zhView.rows.map((r) => (r.pointId === "evidence" ? ({ ...r, evidenceSource: "answer" } as ChecklistRowVM) : r)) },
      zh,
      allGreen,
      null,
      {},
      { allClear: pack.feedback.all_clear!.zh }
    );
    expect(zhReport.allClear).toBeNull();
    expect(zhReport.answersPending).toContain("：");
  });

  it("two such checkpoints are both named, joined by the board's own separator", () => {
    const report = buildSubmitReport(fromAnswer(["evidence", "justification"]), en, allGreen, null, {}, {});
    expect(report.answersPending).toContain("Evidence");
    expect(report.answersPending).toContain("Justification");
    expect(report.answersPending).toContain(en.submit.names_join.trim());
  });

  it("the teacher's sentence is its own paragraph, so the pending line cannot swallow it", () => {
    const report = buildSubmitReport(fromAnswer(["evidence"]), en, allGreen, null, {}, {
      allClear: pack.feedback.all_clear!.en,
      teacherInsert: en.teacher.all_clear_insert_confirmed,
    });
    expect(report.teacherNote).toBe(en.teacher.all_clear_insert_confirmed);
    expect(report.answersPending).not.toBeNull();
    expect(report.allClear).toBeNull();
  });

  it("it also shows while other checkpoints are still open, and with a set-aside one", () => {
    const mixed = { ...allGreen, context: "missing" as const };
    expect(buildSubmitReport(fromAnswer(["evidence"]), en, mixed, null, {}, {}).answersPending).toContain("Evidence");
    const skipped = { ...allGreen, context: "skipped" as const };
    expect(buildSubmitReport(fromAnswer(["evidence"]), en, skipped, null, {}, {}).answersPending).toContain("Evidence");
  });

  it("nothing from an answer: the all-clear line reads as before, with no teacher clause spliced in", () => {
    const report = buildSubmitReport(view, en, allGreen, null, {}, { allClear: pack.feedback.all_clear!.en });
    const a = pack.feedback.all_clear!.en;
    expect(report.allClear).toBe(a.lead + a.sep + a.close);
    expect(report.answersPending).toBeNull();
    expect(report.teacherNote).toBeNull();
  });
});

// ── F13: copy all ─────────────────────────────────────────────────────────

describe("F13 — copy all carries the teacher's answers too", () => {
  const view = buildScanViewModel(pack, en, runMockScan(pack, DRAFT, {}, "en"), "en");
  const statuses = Object.fromEntries(view.rows.map((r) => [r.pointId, r.status]));
  const official = { evidence: [{ questionId: "q", text: "I asked five classmates.", span: "I asked five classmates.", at: "" }] };

  it("official first, the teacher's part under its own heading", () => {
    const withTeacher = buildSubmitReport(view, en, statuses, null, official, {}, [
      { name: "A name for your persona", entries: ["Her name is Mia."] },
    ]);
    const plain = withTeacher.answers!.plainText;
    expect(plain.startsWith("Evidence\nI asked five classmates.")).toBe(true);
    expect(plain).toContain(en.teacher.heading);
    expect(plain).toContain("Her name is Mia.");
    expect(plain.indexOf("I asked five classmates.")).toBeLessThan(plain.indexOf("Her name is Mia."));
  });

  it("with no teacher answers the text is what it always was", () => {
    const before = buildSubmitReport(view, en, statuses, null, official, {});
    const after = buildSubmitReport(view, en, statuses, null, official, {}, []);
    expect(after.answers!.plainText).toBe(before.answers!.plainText);
    expect(before.answers!.plainText).toBe("Evidence\nI asked five classmates.");
  });
});

// ── F3: the all-done panel ────────────────────────────────────────────────

describe("F3 — the panel says only what is guaranteed", () => {
  const scan = en.submit.final_scan_button;
  it("three titles, by what is actually open", () => {
    expect(allDoneCopy(en.fixnext, scan, { setAside: false, teacherOpen: false, answersPending: false }).title).toBe(en.fixnext.all_done_title);
    expect(allDoneCopy(en.fixnext, scan, { setAside: true, teacherOpen: false, answersPending: false }).title).toBe(en.fixnext.all_done_set_aside_title);
    expect(allDoneCopy(en.fixnext, scan, { setAside: true, teacherOpen: true, answersPending: false }).title).toBe(en.fixnext.all_done_teacher_title);
  });

  it("the body never names a button it cannot press, and never leaks a placeholder", () => {
    for (const ui of [en, zh]) {
      for (const setAside of [false, true]) {
        for (const answersPending of [false, true]) {
          const { lines } = allDoneCopy(ui.fixnext, ui.submit.final_scan_button, { setAside, teacherOpen: false, answersPending });
          const body = lines.join(" ");
          expect(body).not.toContain("{");
          expect(body.includes(ui.submit.final_scan_button)).toBe(answersPending);
          expect(body.includes(ui.fixnext.all_done_answers_note.split("{")[0].slice(0, 12))).toBe(answersPending);
        }
      }
    }
  });

  it("an item with no tries left is not askable, but still says so", () => {
    const item = ITEMS.find((i) => i.id === MACHINE[0])!;
    const t = slice({ failedThisGen: { [item.id]: 3 } });
    expect(teacherMark(item, t)).toBe("ring");
    expect(teacherAnswersLeft(t, item.id)).toBe(0);
    expect(teacherAskable(item, t)).toBe(false);
    // and with nothing askable the panel does not claim the teacher's questions are open
    expect(allDoneCopy(en.fixnext, scan, { setAside: false, teacherOpen: false, answersPending: false }).title).toBe(en.fixnext.all_done_title);
    // one with tries left is askable again
    expect(teacherAskable(item, slice())).toBe(true);
  });
});

// ── F4: the Summary's teacher sentence ────────────────────────────────────

describe("F4 — the teacher sentence follows the marks", () => {
  it("a ring outranks an answer-lit tick, which outranks all confirmed; nothing until judged", () => {
    const allMet = Object.fromEntries(MACHINE.map((id) => [id, "met" as const]));
    expect(teacherAllClearInsert(ITEMS, slice({ items: allMet }), en.teacher)).toBe(en.teacher.all_clear_insert_confirmed);
    const oneByAnswer = { ...allMet };
    delete (oneByAnswer as Record<string, unknown>)[MACHINE[0]];
    expect(
      teacherAllClearInsert(ITEMS, slice({ items: oneByAnswer, litByAnswer: { [MACHINE[0]]: "Mia" } }), en.teacher)
    ).toBe(en.teacher.all_clear_insert_answers);
    expect(teacherAllClearInsert(ITEMS, slice({ items: {} }), en.teacher)).toBe(en.teacher.all_clear_insert);
    expect(teacherAllClearInsert(ITEMS, slice({ status: "checking" }), en.teacher)).toBeNull();
  });
});

// ── F5: the teacher's own bar ─────────────────────────────────────────────

describe("F5 — counted apart, never merged into the official bar", () => {
  it("only machine-judgeable items count, answers included, and a rescan takes it back", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const seq = s.teacher.seq + 1;
    s = run(s, { type: "TEACHER_START", seq }, { type: "TEACHER_OK", seq, taskId: TASK, response: judgedTeacher([MACHINE[0], MACHINE[1]]) });
    expect(teacherProgress(ITEMS, s.teacher)).toEqual({ met: 2, total: 7 });
    expect(ITEMS).toHaveLength(8); // the dashed box is not in the total
    const aseq = s.teacher.answerSeq + 1;
    s = run(
      s,
      { type: "TEACHER_ANSWER_START", seq: aseq, itemId: MACHINE[2] },
      { type: "TEACHER_ANSWER_OK", seq: aseq, itemId: MACHINE[2], text: "Curious and organised.", response: { state: "judged", items: [{ itemId: MACHINE[2], status: "met", evidence: "Curious" }] } }
    );
    expect(teacherProgress(ITEMS, s.teacher)).toEqual({ met: 3, total: 7 });
    const official = { satisfied: s.views!.en.satisfiedCount, total: s.views!.en.totalCount };
    s = run(s, { type: "SCAN_START", seq: 2, text: DRAFT }, { type: "SCAN_OK", seq: 2, response: response(DRAFT) });
    expect(teacherProgress(ITEMS, s.teacher)).toBeNull();
    expect({ satisfied: s.views!.en.satisfiedCount, total: s.views!.en.totalCount }).toEqual(official);
  });

  it("no bar without a judgment, even when an answer lit something", () => {
    expect(teacherProgress(ITEMS, slice({ status: "unavailable", litByAnswer: { [MACHINE[0]]: "Mia" } }))).toBeNull();
    expect(teacherProgress(ITEMS, slice({ status: "checking" }))).toBeNull();
    expect(teacherProgress(ITEMS, { ...initialTeacher, status: "judged" })).toBeNull();
  });

  it("the label counts the same in both languages, and an exhausted item still counts as open", () => {
    const zhItems = buildTeacherCatalog("A1", "zh").items[TASK];
    const t = slice({ items: { [MACHINE[0]]: "met" }, failedThisGen: { [MACHINE[1]]: 3 } });
    expect(teacherProgress(zhItems, t)).toEqual(teacherProgress(ITEMS, t));
    expect(teacherProgress(ITEMS, t)).toEqual({ met: 1, total: 7 });
    expect(fillTemplate(en.teacher.progress_template, { met: 1, total: 7 })).toBe("1 of 7 teacher requirements confirmed (dashed boxes not counted)");
  });
});

// ── F7: the selector's one line ───────────────────────────────────────────

describe("F7 — the selector invites until a teacher is chosen", () => {
  const catalog = buildTeacherCatalog("A1", "en");
  it("every state of the row", () => {
    const none = selectorRow(null, catalog, en.selector, "input");
    expect(none).toEqual({ line: en.selector.collapsed, chip: null, button: en.selector.expand });
    const schoolOnly = selectorRow({ schoolId: "xcl", taskId: null }, catalog, en.selector, "input");
    expect(schoolOnly.button).toBe(en.selector.expand);
    const chipNoTeacher = selectorRow(null, catalog, en.selector, "chip");
    expect(chipNoTeacher).toEqual({ line: null, chip: en.selector.chip_official, button: en.selector.expand });
    const withTeacher = selectorRow({ schoolId: "xcl", taskId: TASK }, catalog, en.selector, "chip");
    expect(withTeacher.button).toBe(en.selector.change);
    expect(withTeacher.chip).toContain("XCL World Academy");
    expect(selectorRow({ schoolId: "xcl", taskId: TASK }, catalog, en.selector, "input").line).toBeNull();
  });

  it("the source no longer pins aria-expanded, and offers the way out", () => {
    const src = readFileSync("components/TeacherSelector.tsx", "utf8");
    expect(src).not.toContain("aria-expanded={false}");
    expect(src).toContain("aria-expanded={expanded}");
    expect(src).toContain("copy.not_listed");
  });
});

// ── F8 / F11: which screen is the entry screen ────────────────────────────

describe("F8 / F11 — the entry screen, and the integrity notice", () => {
  it("the whole truth table", () => {
    expect(isEntryScreen("input", "input")).toBe(true);
    expect(isEntryScreen("scanning", "input")).toBe(true);
    expect(isEntryScreen("scanning", "summary")).toBe(false);
    for (const phase of ["reviewing", "verifying", "confirmed", "revise", "submitReport"]) {
      expect(isEntryScreen(phase, "input"), phase).toBe(false);
    }
  });

  it("it bites: calling the paste screen compact would fail this table", () => {
    const wrong = (phase: string, origin: string) => (phase === "input" ? false : isEntryScreen(phase, origin));
    expect(wrong("input", "input")).not.toBe(isEntryScreen("input", "input"));
  });

  it("the notice is still rendered outside every condition (red line 4)", () => {
    const src = readFileSync("components/QuickCheckScreen.tsx", "utf8");
    const main = src.indexOf("<main");
    const notice = src.indexOf("<IntegrityNotice");
    expect(notice).toBeGreaterThan(-1);
    expect(notice).toBeLessThan(main); // above <main>, outside the phase branches
    expect(src.slice(notice, main)).toMatch(/compact\s+showPositioning/);
  });
});

// ── F9 / F10: the reducer ─────────────────────────────────────────────────

describe("F9 / F10 — a finished checkpoint is not a target", () => {
  it("picking one changes nothing at all", () => {
    let s = scanned();
    const done = s.views!.en.rows.find((r) => r.status === "satisfied");
    expect(done, "the mock scan should leave at least one satisfied row").toBeTruthy();
    s = { ...s, phase: "confirmed", confirmation: { en: "well done", zh: "好" } };
    const next = reducer(s, { type: "CHOOSE_GAP", pointId: done!.pointId });
    expect(next).toBe(s);
    expect(reducer(s, { type: "CHOOSE_GAP", pointId: "no-such-row" })).toBe(s);
  });

  it("picking an open one takes the confirmation panel down with it", () => {
    let s = scanned();
    const open = s.views!.en.rows.find((r) => r.status !== "satisfied")!;
    s = { ...s, phase: "confirmed", confirmation: { en: "well done", zh: "好" } };
    const next = reducer(s, { type: "CHOOSE_GAP", pointId: open.pointId });
    expect(next.phase).toBe("reviewing");
    expect(next.confirmation).toBeNull();
    expect(next.activePointId).toBe(open.pointId);
  });

  it("a teacher answer does the same — the declared exception, and only to what is displayed", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    s = { ...s, phase: "confirmed", confirmation: { en: "well done", zh: "好" } };
    const next = reducer(s, { type: "TEACHER_ANSWER_START", seq: s.teacher.answerSeq + 1, itemId: MACHINE[0] });
    expect(next.phase).toBe("reviewing");
    expect(next.confirmation).toBeNull();
    // nothing else official moved
    expect({ ...next, phase: s.phase, confirmation: s.confirmation, teacher: s.teacher }).toEqual(s);
  });

  it("start over keeps the language the student chose", () => {
    const s = { ...scanned(), lang: "zh" as const };
    expect(reducer(s, { type: "RESET" }).lang).toBe("zh");
    expect(reducer(s, { type: "RESET" }).draft).toBe("");
  });
});

// ── F12: start over keeps the school and teacher ──────────────────────────

describe("F12 — start over keeps the selection, the crash restart does not", () => {
  // A2 code order, item 2: sessions are per board, so the stub holds a second
  // board (Z9) too — its session, and one entry of its own in each cache — and
  // enumerates like the real sessionStorage (length, key).
  const scanKey = (board: string) => JSON.stringify({ contentVersion: "v", body: { criterionId: board, text: "x" } });
  const teacherKey = (board: string) => JSON.stringify({ criterionId: board, teacherTaskId: "t", text: "x" });
  const stub = () => {
    const map = new Map<string, string>([
      ["edubridge.quickcheck.v4", "{}"],
      ["edubridge.quickcheck.v4:Z9", "{}"],
      ["edubridge.scancache.v1", JSON.stringify([{ key: scanKey("A1"), response: {} }, { key: scanKey("Z9"), response: {} }])],
      ["edubridge.teachercache.v1", JSON.stringify([{ key: teacherKey("A1"), response: {} }, { key: teacherKey("Z9"), response: {} }])],
      ["edubridge.selection.v1", '{"schoolId":"xcl","taskId":"xcl-g9-lighting"}'],
    ]);
    (globalThis as { sessionStorage?: unknown }).sessionStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
      get length() {
        return map.size;
      },
      key: (i: number) => [...map.keys()][i] ?? null,
    };
    return map;
  };

  it("keepSelection on A1 clears A1's session and A1's cache entries, keeps the other board's and the choice", () => {
    const map = stub();
    clearSession({ keepSelection: true, board: "A1" });
    expect(map.has("edubridge.quickcheck.v4")).toBe(false);
    expect(map.has("edubridge.quickcheck.v4:Z9")).toBe(true);
    expect(JSON.parse(map.get("edubridge.scancache.v1")!).map((e: { key: string }) => e.key)).toEqual([scanKey("Z9")]);
    expect(JSON.parse(map.get("edubridge.teachercache.v1")!).map((e: { key: string }) => e.key)).toEqual([teacherKey("Z9")]);
    expect(map.has("edubridge.selection.v1")).toBe(true);
  });

  it("the default clears everything, every board included", () => {
    const map = stub();
    clearSession();
    expect([...map.keys()]).toEqual([]);
  });

  it("after RESET the teacher block is back to its initial state and asks for nothing", () => {
    const s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const after = reducer(s, { type: "RESET" });
    expect(after.teacher).toEqual(initialTeacher);
    expect(after.teacher.scannedText).toBeNull();
  });
});

// ── F10: the small ones ───────────────────────────────────────────────────

describe("F10 — quote marks, and the button that promised minutes", () => {
  it("a span that already carries quotes is not wrapped again", () => {
    expect(ownQuoteMarks('"I want less shadow."')).toBe(true);
    expect(ownQuoteMarks("“I want less shadow.”")).toBe(true);
    expect(ownQuoteMarks("「我希望影子少一点。」")).toBe(true);
    expect(ownQuoteMarks("I want less shadow.")).toBe(false);
    expect(ownQuoteMarks('"')).toBe(false);
    expect(ownQuoteMarks("")).toBe(false);
  });

  it("the answer button no longer names a number of minutes", () => {
    for (const ui of [en, zh]) {
      const filled = fillTemplate(ui.fixnext.fix_button_template, { name: "Evidence", minutes: 2 });
      expect(filled).toBe(ui.teacher.answer_submit);
      expect(filled).not.toMatch(/\d/);
      expect(filled).not.toMatch(/min|分钟/);
    }
  });

  it("a Chinese answer heading into an English draft is flagged, and nothing else is", () => {
    expect(answerNeedsEnglishReminder("她每天晚上在卧室的书桌上写作业。", DRAFT)).toBe(true);
    expect(answerNeedsEnglishReminder("She does her homework at her bedroom desk.", DRAFT)).toBe(false);
    expect(answerNeedsEnglishReminder("她每天晚上写作业。", "她是一个九年级学生，在卧室的书桌上学习。")).toBe(false);
  });
});
