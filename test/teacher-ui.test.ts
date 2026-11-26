import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel, fillTemplate } from "@/lib/viewmodel";
import { buildChrome, buildTeacherCatalog } from "@/lib/chrome";
import { buildSubmitReport } from "@/lib/submit";
import {
  activeTeacher,
  chipText,
  confirmedTeacherAnswers,
  groupTeacherItems,
  initialTeacher,
  teacherAnswersLeft,
  selectSchool,
  teacherBlockView,
  teacherCopyOn,
  teacherJudged,
  teacherMark,
  teacherSummaryData,
  validateSelection,
  type TeacherCatalogVM,
  type TeacherSlice,
} from "@/lib/teacher-view";
import type { AnalyzeResponse, TeacherResponse } from "@/lib/types";
import { initialState, reducer, type Action, type QuickCheckState } from "@/hooks/useQuickCheck";

/**
 * The teacher layer's front end (round 4, step 6: D3, D4 front, D5 front, D6).
 * The reducer and the pure functions, never pixels (CLAUDE.md).
 */

const pack = getContentPack("A1")!;
const teacherPack = getTeacherPack("xcl-g9-lighting", "A1")!;
const en = getUiCopy("en");
const zh = getUiCopy("zh");
const TASK = "xcl-g9-lighting";
const MACHINE = teacherPack.display.items.filter((i) => i.machine).map((i) => i.id);
const DRAFT =
  "Many students struggle to find a suitable desk lamp for studying, drawing and using screens, because most lamps are designed for looks rather than for the way students work at night.";

function response(text: string): AnalyzeResponse {
  const result = runMockScan(pack, text, {}, "en");
  return {
    result,
    views: {
      en: buildScanViewModel(pack, en, result, "en"),
      zh: buildScanViewModel(pack, zh, result, "zh"),
    },
  };
}
const run = (s: QuickCheckState, ...actions: Action[]) => actions.reduce(reducer, s);
const scanned = (): QuickCheckState =>
  run({ ...initialState, draft: DRAFT }, { type: "SCAN_START", seq: 1, text: DRAFT }, { type: "SCAN_OK", seq: 1, response: response(DRAFT) });
const judged = (met: string[] = []): TeacherResponse => ({
  state: "judged",
  items: MACHINE.map((id) => ({ itemId: id, status: met.includes(id) ? ("met" as const) : ("not_met" as const), evidence: met.includes(id) ? "x" : null })),
});
/** Everything but the teacher block — what a teacher action must never move. */
const official = (s: QuickCheckState) => ({ ...s, teacher: undefined });

describe("the reducer's teacher block", () => {
  it("a scan records the text it sends; the teacher judges that text once the scan lands", () => {
    let s = run({ ...initialState, draft: DRAFT }, { type: "TEACHER_SET_TASK", taskId: TASK });
    s = reducer(s, { type: "SCAN_START", seq: 1, text: DRAFT });
    expect(s.teacher.status).toBe("pending");
    expect(s.teacher.pendingText).toBe(DRAFT);
    // the student edits the box while the scan runs: the teacher still judges what was scanned
    s = reducer(s, { type: "SET_DRAFT", draft: DRAFT + " edited", truncated: false });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: response(DRAFT) });
    expect(s.teacher.scannedText).toBe(DRAFT);
    expect(s.teacher.status).toBe("idle"); // the hook's cue to send the teacher request
  });

  it("a new scan voids the old teacher result and drops a reply still in flight", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const seq = s.teacher.seq + 1;
    s = run(s, { type: "TEACHER_START", seq }, { type: "TEACHER_OK", seq, taskId: TASK, response: judged([MACHINE[0]]) });
    expect(s.teacher.items[MACHINE[0]]).toBe("met");
    s = reducer(s, { type: "SCAN_START", seq: 2, text: DRAFT });
    expect(s.teacher.items).toEqual({});
    const late = reducer(s, { type: "TEACHER_OK", seq, taskId: TASK, response: judged(MACHINE) });
    expect(late).toBe(s); // stale: dropped
  });

  it("a failed scan re-asks the teacher for the board still on screen", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    s = run(s, { type: "SCAN_START", seq: 2, text: DRAFT + " more" }, { type: "SCAN_FAIL", seq: 2 });
    expect(s.teacher.status).toBe("idle");
    expect(s.teacher.scannedText).toBe(DRAFT);
  });

  it("changing teacher touches nothing official, keeps the scanned text, and clears the teacher answers", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const aseq = s.teacher.answerSeq + 1;
    s = run(
      s,
      { type: "TEACHER_ANSWER_START", seq: aseq, itemId: MACHINE[0] },
      { type: "TEACHER_ANSWER_OK", seq: aseq, itemId: MACHINE[0], text: "Mia", response: judged([MACHINE[0]]) }
    );
    expect(s.teacher.answers[MACHINE[0]]).toHaveLength(1);
    const before = official(s);
    const switched = reducer(s, { type: "TEACHER_SET_TASK", taskId: null });
    expect(official(switched)).toEqual(before);
    expect(switched.teacher.answers).toEqual({});
    expect(switched.teacher.scannedText).toBe(DRAFT);
    const back = reducer(switched, { type: "TEACHER_SET_TASK", taskId: TASK });
    expect(back.teacher.status).toBe("idle"); // only the teacher request goes again
    expect(official(back)).toEqual(before);
  });

  it("no teacher action moves an official field: statuses, views, priority, delta, answers, seq", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const before = official(s);
    const seq = s.teacher.seq + 1;
    const aseq = s.teacher.answerSeq + 1;
    for (const a of [
      { type: "TEACHER_START", seq },
      { type: "TEACHER_OK", seq, taskId: TASK, response: judged(MACHINE) },
      { type: "TEACHER_ANSWER_START", seq: aseq, itemId: MACHINE[1] },
      { type: "TEACHER_ANSWER_OK", seq: aseq, itemId: MACHINE[1], text: "an answer", response: judged([MACHINE[1]]) },
      { type: "TEACHER_ANSWER_START", seq: aseq + 1, itemId: MACHINE[2] },
      { type: "TEACHER_ANSWER_FAIL", seq: aseq + 1, itemId: MACHINE[2] },
      { type: "TEACHER_FAIL", seq },
    ] as Action[]) {
      s = reducer(s, a);
      expect(official(s)).toEqual(before);
    }
  });

  it("a stale or mismatched teacher reply is dropped; a failure is unavailable, with no boxes", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const seq = s.teacher.seq + 1;
    s = reducer(s, { type: "TEACHER_START", seq });
    expect(reducer(s, { type: "TEACHER_OK", seq: seq - 1, taskId: TASK, response: judged() })).toBe(s);
    expect(reducer(s, { type: "TEACHER_OK", seq, taskId: "other-task", response: judged() })).toBe(s);
    const failed = reducer(s, { type: "TEACHER_FAIL", seq });
    expect(failed.teacher.status).toBe("unavailable");
    expect(teacherBlockView(failed.teacher, { ...en.teacher, no_pack: en.selector.no_pack })).toEqual({ kind: "line", text: en.teacher.failed });
  });

  it("D5 budget: three unconfirmed answers per item per scan generation; a confirmed one and a failed request cost nothing", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const item = MACHINE[3];
    let seq = s.teacher.answerSeq;
    const answer = (resp: TeacherResponse | "fail", text = "an answer") => {
      seq += 1;
      s = reducer(s, { type: "TEACHER_ANSWER_START", seq, itemId: item });
      s =
        resp === "fail"
          ? reducer(s, { type: "TEACHER_ANSWER_FAIL", seq, itemId: item })
          : reducer(s, { type: "TEACHER_ANSWER_OK", seq, itemId: item, text, response: resp });
    };
    answer("fail");
    expect(s.teacher.answerFailed).toBe(item);
    answer({ state: "unavailable", items: [] }); // a reply that is not a judgment is a failure too
    expect(teacherAnswersLeft(s.teacher, item)).toBe(3);
    answer(judged());
    answer(judged());
    expect(s.teacher.answerNotConfirmed).toBe(item);
    expect(teacherAnswersLeft(s.teacher, item)).toBe(1);
    answer(judged());
    expect(teacherAnswersLeft(s.teacher, item)).toBe(0);
    // a new scan generation: the budget and the answer-lit ticks start over; the log stays
    s = run(s, { type: "SCAN_START", seq: 2, text: DRAFT }, { type: "SCAN_OK", seq: 2, response: response(DRAFT) });
    expect(teacherAnswersLeft(s.teacher, item)).toBe(3);
    expect(s.teacher.answers[item]).toHaveLength(3);
  });

  it("a confirming answer lights a blue tick until the next scan, which judges the draft again", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const seq = s.teacher.seq + 1;
    s = run(s, { type: "TEACHER_START", seq }, { type: "TEACHER_OK", seq, taskId: TASK, response: judged() });
    const name = teacherPack.display.items.find((i) => i.id === "task:xcl-g9-lighting.name")!;
    const vm = buildTeacherCatalog("A1", "en").items[TASK].find((i) => i.id === name.id)!;
    expect(teacherMark(vm, s.teacher)).toBe("ring");
    const aseq = s.teacher.answerSeq + 1;
    s = run(
      s,
      { type: "TEACHER_ANSWER_START", seq: aseq, itemId: name.id },
      { type: "TEACHER_ANSWER_OK", seq: aseq, itemId: name.id, text: "Her name is Mia.", response: { state: "judged", items: [{ itemId: name.id, status: "met", evidence: "Mia" }] } }
    );
    expect(teacherMark(vm, s.teacher)).toBe("tick_answer");
    expect(s.teacher.litByAnswer[name.id]).toBe("Mia");
    expect(teacherAnswersLeft(s.teacher, name.id)).toBe(3);
    expect(confirmedTeacherAnswers(s.teacher, name.id).map(({ text, span }) => ({ text, span }))).toEqual([{ text: "Her name is Mia.", span: "Mia" }]);
    s = run(s, { type: "SCAN_START", seq: 2, text: DRAFT }, { type: "SCAN_OK", seq: 2, response: response(DRAFT) });
    expect(teacherMark(vm, s.teacher)).toBe("ring");
  });

  // ── fixes from the step-6 review (each is the scenario a reviewer found) ──

  it("one teacher answer at a time: a second start while one is in flight is refused, and the first reply lands", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const [a, b] = MACHINE;
    const seqA = s.teacher.answerSeq + 1;
    s = reducer(s, { type: "TEACHER_ANSWER_START", seq: seqA, itemId: a });
    const refused = reducer(s, { type: "TEACHER_ANSWER_START", seq: seqA + 1, itemId: b });
    expect(refused).toBe(s);
    s = reducer(refused, { type: "TEACHER_ANSWER_OK", seq: seqA, itemId: a, text: "Mia", response: { state: "judged", items: [{ itemId: a, status: "met", evidence: "Mia" }] } });
    expect(s.teacher.litByAnswer[a]).toBe("Mia");
    expect(s.teacher.answerPending).toBeNull();
  });

  it("switching teacher away and back keeps this generation's three-try budget (C32 cannot be reset by a switch)", () => {
    let s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    const item = MACHINE[4];
    for (let i = 0; i < 3; i++) {
      const seq = s.teacher.answerSeq + 1;
      s = run(s, { type: "TEACHER_ANSWER_START", seq, itemId: item }, { type: "TEACHER_ANSWER_OK", seq, itemId: item, text: "no", response: judged() });
    }
    expect(teacherAnswersLeft(s.teacher, item)).toBe(0);
    s = run(s, { type: "TEACHER_SET_TASK", taskId: null }, { type: "TEACHER_SET_TASK", taskId: TASK });
    expect(s.teacher.answers).toEqual({}); // the answers still go (addendum 三.6)
    expect(teacherAnswersLeft(s.teacher, item)).toBe(0);
  });

  it("a Summary answer's insert key is the attempt's own, so a new answer never inherits an old 'Inserted.'", () => {
    const at = (text: string, stamp: string) => ({ text, status: "met" as const, evidence: text, at: stamp });
    const before = { ...initialTeacher, taskId: TASK, answers: { [MACHINE[0]]: [at("Mia", "2026-09-22T10:00:00.000Z")] } };
    const after = { ...initialTeacher, taskId: TASK, answers: { [MACHINE[0]]: [at("Leo", "2026-09-22T10:05:00.000Z")] } };
    expect(confirmedTeacherAnswers(before, MACHINE[0])[0].key).not.toBe(confirmedTeacherAnswers(after, MACHINE[0])[0].key);
  });

  it("start over clears the teacher block with everything else", () => {
    const s = run(scanned(), { type: "TEACHER_SET_TASK", taskId: TASK });
    expect(reducer(s, { type: "RESET" }).teacher).toEqual(initialTeacher);
  });
});

describe("the teacher block's states: boxes only for a finished judgment", () => {
  const copy = { ...en.teacher, no_pack: en.selector.no_pack };
  const at = (over: Partial<TeacherSlice>): TeacherSlice => ({ ...initialTeacher, taskId: TASK, scannedText: DRAFT, ...over });
  it("each state shows its one sentence and no box", () => {
    expect(teacherBlockView(at({ status: "pending" }), copy)).toEqual({ kind: "line", text: en.teacher.checking });
    expect(teacherBlockView(at({ status: "checking" }), copy)).toEqual({ kind: "line", text: en.teacher.checking });
    expect(teacherBlockView(at({ status: "unavailable" }), copy)).toEqual({ kind: "line", text: en.teacher.failed });
    expect(teacherBlockView(at({ status: "low_information" }), copy)).toEqual({ kind: "line", text: en.teacher.too_short });
    expect(teacherBlockView(at({ status: "no_pack" }), copy)).toEqual({ kind: "line", text: en.selector.no_pack });
    expect(teacherBlockView(at({ status: "judged" }), copy)).toEqual({ kind: "boxes" });
    expect(teacherBlockView(at({ status: "mock" }), copy)).toEqual({ kind: "boxes" });
    expect(teacherBlockView(at({ taskId: null, status: "judged" }), copy)).toEqual({ kind: "none" });
    expect(teacherBlockView(at({ status: "idle", scannedText: null }), copy)).toEqual({ kind: "none" });
  });

  it("the dashed box is static; the legend and C24 need a finished judgment", () => {
    const items = buildTeacherCatalog("A1", "en").items[TASK];
    const image = items.find((i) => !i.machine)!;
    for (const status of ["judged", "checking", "unavailable"] as const) expect(teacherMark(image, at({ status }))).toBe("dashed");
    expect(teacherJudged(at({ status: "judged" }))).toBe(true);
    expect(teacherJudged(at({ status: "checking" }))).toBe(false);
    expect(teacherJudged(at({ taskId: null, status: "judged" }))).toBe(false);
  });

  it("the Summary block: every item with its mark, and only confirming answers carry insert", () => {
    const items = buildTeacherCatalog("A1", "en").items[TASK];
    const t = at({
      status: "judged",
      items: { [MACHINE[0]]: "met" },
      answers: { [MACHINE[1]]: [{ text: "no", status: "not_met", evidence: null, at: "" }, { text: "yes", status: "met", evidence: "yes", at: "" }] },
      litByAnswer: { [MACHINE[1]]: "yes" },
    });
    const data = teacherSummaryData(items, t, { ...en.teacher, no_pack: en.selector.no_pack })!;
    expect(data.line).toBeNull();
    expect(data.items).toHaveLength(items.length);
    expect(data.items.find((i) => i.id === MACHINE[0])!.mark).toBe("tick");
    expect(data.items.find((i) => i.id === MACHINE[1])!.answers.map(({ text, span }) => ({ text, span }))).toEqual([{ text: "yes", span: "yes" }]);
    expect(data.items.find((i) => !items.find((x) => x.id === i.id)!.machine)!.mark).toBe("dashed");
    expect(teacherSummaryData(items, at({ status: "checking" }), { ...en.teacher, no_pack: en.selector.no_pack })!.line).toBe(en.teacher.checking);
  });
});

describe("the C12 backstop and the school button (step-6 review fixes)", () => {
  it("a server no_pack reply is the C12 fallback: no teacher-mode footer or provenance beside it", () => {
    const t = (status: TeacherSlice["status"]) => ({ ...initialTeacher, taskId: TASK, status });
    expect(teacherCopyOn(t("no_pack"))).toBe(false);
    for (const status of ["judged", "mock", "checking", "pending", "unavailable", "low_information", "idle"] as const) {
      expect(teacherCopyOn(t(status)), status).toBe(true);
    }
    expect(teacherCopyOn({ ...initialTeacher, status: "judged" })).toBe(false);
  });

  it("clicking the school already chosen changes nothing; another school starts with no teacher", () => {
    const chosen = { schoolId: "xcl", taskId: TASK };
    expect(selectSchool(chosen, "xcl")).toBe(chosen);
    expect(selectSchool(chosen, "other")).toEqual({ schoolId: "other", taskId: null });
    expect(selectSchool(null, "xcl")).toEqual({ schoolId: "xcl", taskId: null });
  });
});

describe("selection, catalog and the C12 fallback (decided from the catalog)", () => {
  const catalog = buildTeacherCatalog("A1", "en");
  const synthetic: TeacherCatalogVM = {
    schools: [{ id: "s", name: "School S", tasks: [{ id: "covered", name: "Covered task" }, { id: "elsewhere", name: "Other board only" }] }],
    items: { covered: [] },
    answersOnly: [],
  };

  it("a stored selection is checked against the catalog; anything unknown falls back to official", () => {
    expect(validateSelection({ schoolId: "xcl", taskId: TASK }, catalog)).toEqual({ schoolId: "xcl", taskId: TASK });
    expect(validateSelection({ schoolId: "xcl", taskId: null }, catalog)).toEqual({ schoolId: "xcl", taskId: null });
    expect(validateSelection({ schoolId: "gone", taskId: TASK }, catalog)).toBeNull();
    expect(validateSelection({ schoolId: "xcl", taskId: "withdrawn" }, catalog)).toBeNull();
    expect(validateSelection("garbage", catalog)).toBeNull();
    expect(validateSelection(null, catalog)).toBeNull();
  });

  it("a task with no pack for this board is official only, with C12", () => {
    expect(activeTeacher({ schoolId: "s", taskId: "covered" }, synthetic)).toEqual({ taskId: "covered", noPack: false });
    expect(activeTeacher({ schoolId: "s", taskId: "elsewhere" }, synthetic)).toEqual({ taskId: null, noPack: true });
    expect(activeTeacher({ schoolId: "s", taskId: null }, synthetic)).toEqual({ taskId: null, noPack: false });
    expect(activeTeacher(null, synthetic)).toEqual({ taskId: null, noPack: false });
  });

  it("the chip: C10 with no teacher, C11 with one (full-width bars in Chinese); Change is never in it", () => {
    expect(chipText(null, catalog, en.selector)).toBe(en.selector.chip_official);
    expect(chipText({ schoolId: "xcl", taskId: null }, catalog, en.selector)).toBe(en.selector.chip_official);
    const task = catalog.schools[0].tasks[0];
    expect(chipText({ schoolId: "xcl", taskId: TASK }, catalog, en.selector)).toBe(`Official criteria | XCL World Academy | ${task.name}`);
    const catZh = buildTeacherCatalog("A1", "zh");
    expect(chipText({ schoolId: "xcl", taskId: TASK }, catZh, zh.selector)).toBe(`官方标准｜XCL World Academy｜${catZh.schools[0].tasks[0].name}`);
    expect(chipText({ schoolId: "xcl", taskId: TASK }, catalog, en.selector)).not.toContain(en.selector.change);
  });

  it("items group by the row they hang on; an item on no row goes to the whole piece (C18), never into view.rows", () => {
    const rows = pack.criterion.checkpoints.map((c) => c.id);
    const { byRow, wholePiece } = groupTeacherItems(catalog.items[TASK], rows);
    expect(Object.keys(byRow)).toEqual(["persona"]);
    expect(wholePiece).toEqual([]);
    const loose = { id: "task:s.loose", checkpoint: null, machine: true, label: "x", question: null };
    expect(groupTeacherItems([...catalog.items[TASK], loose], rows).wholePiece).toEqual([loose]);
  });
});

describe("the chrome: only the display block of a teacher pack crosses to the browser", () => {
  const judgeStrings = [
    teacherPack.judge.brief_en,
    ...Object.values(teacherPack.judge.criteria),
    ...teacherPack.judge.survey,
    ...teacherPack.judge.written_responses,
    ...Object.values(teacherPack.notes ?? {}),
  ];

  it("no judge or notes string appears in either language's chrome", () => {
    for (const lang of ["en", "zh"] as const) {
      const chrome = JSON.stringify(buildChrome(pack, lang));
      for (const s of judgeStrings) expect(chrome.includes(JSON.stringify(s).slice(1, -1)), s.slice(0, 40)).toBe(false);
      // and the guard reaches: the display labels and questions ARE there
      expect(chrome).toContain(JSON.stringify(teacherPack.display.items[0][lang === "zh" ? "label_zh" : "label_en"]).slice(1, -1));
    }
  });

  it("no judge string reaches a scan view model either", () => {
    const vm = JSON.stringify(response(DRAFT).views);
    for (const s of judgeStrings) expect(vm.includes(JSON.stringify(s).slice(1, -1))).toBe(false);
  });

  it("the catalog carries the pack's items for this board: seven with a question, the image with none", () => {
    const items = buildTeacherCatalog("A1", "zh").items[TASK];
    expect(items).toHaveLength(8);
    expect(items.filter((i) => i.question).map((i) => i.id)).toEqual(MACHINE);
    expect(items.find((i) => !i.machine)!.question).toBeNull();
    expect(items[0].question!.text).toBe(teacherPack.display.items[0].question!.zh);
  });

  it("stage_checking renders identically: the teacher layer adds nothing to the scan's count", () => {
    for (const [lang, ui] of [["en", en], ["zh", zh]] as const) {
      expect(buildChrome(pack, lang).ui.scanning.stage_checking).toBe(fillTemplate(ui.scanning.stage_checking, { total: "5" }));
    }
  });

  it("the board's provenance and footer say only what copyright needs (ruling 1, 2026-09-23)", () => {
    // The old lines told an outside student the tool was checking them against
    // one school's brief, and explained at length that Evidence is read more
    // strictly than the official wording. Both are gone: the provenance now
    // states only where the wording comes from.
    for (const lang of ["en", "zh"] as const) {
      const d = pack.criterion.display;
      const c = buildChrome(pack, lang);
      expect([c.provenance, c.provenanceTeacher, c.basedOn, c.basedOnTeacher]).toEqual([
        lang === "zh" ? d.provenance_zh : d.provenance_en,
        lang === "zh" ? d.provenance_teacher_zh : d.provenance_teacher_en,
        lang === "zh" ? d.based_on_zh : d.based_on_en,
        lang === "zh" ? d.based_on_teacher_zh : d.based_on_teacher_en,
      ]);
      // the long evidence note is gone entirely, so the footer renders nothing for it
      expect(c.evidenceNote).toBeNull();
      for (const line of [c.provenance, c.basedOn, c.basedOnTeacher]) {
        expect(line).not.toContain("one school");
        expect(line).not.toContain("一所学校");
      }
    }
    // English provenance: copy batch 6 of fix round 2 (docs/copy_batches_en.md) — only the
    // criterion sentence is quoted; the five checkpoints are the tool's own breakdown
    expect(buildChrome(pack, "en").provenance.startsWith("The criterion sentence is quoted from the official MYP Design")).toBe(true);
  });
});

describe("C24: the Summary's teacher sentence, beside the all-clear line", () => {
  // Fix round F2 moved it OUT of the all-clear line: it is now its own
  // paragraph. Spliced in, the new "confirmed from your answers" line would
  // have swallowed it whole whenever both applied.
  it("its own paragraph once every official row is green; teacher items never decide whether the line shows", () => {
    const allClear = pack.feedback.all_clear!;
    const view = buildScanViewModel(pack, en, runMockScan(pack, DRAFT, {}, "en"), "en");
    const allGreen = Object.fromEntries(view.rows.map((r) => [r.pointId, "satisfied" as const]));
    const plain = buildSubmitReport(view, en, allGreen, null, {}, { allClear: allClear.en });
    expect(plain.allClear).toBe(allClear.en.lead + allClear.en.sep + allClear.en.close);
    expect(plain.teacherNote).toBeNull();
    const withTeacher = buildSubmitReport(view, en, allGreen, null, {}, { allClear: allClear.en, teacherInsert: en.teacher.all_clear_insert });
    expect(withTeacher.allClear).toBe(allClear.en.lead + allClear.en.sep + allClear.en.close);
    expect(withTeacher.teacherNote).toBe(en.teacher.all_clear_insert);
    const zhView = buildScanViewModel(pack, zh, runMockScan(pack, DRAFT, {}, "zh"), "zh");
    const zhReport = buildSubmitReport(zhView, zh, allGreen, null, {}, { allClear: allClear.zh, teacherInsert: zh.teacher.all_clear_insert });
    expect(zhReport.allClear).toBe(allClear.zh.lead + allClear.zh.sep + allClear.zh.close);
    expect(zhReport.teacherNote).toBe(zh.teacher.all_clear_insert);
    // an open official row: neither line, whatever the teacher says
    const open = { ...allGreen, persona: "missing" as const };
    const openReport = buildSubmitReport(view, en, open, null, {}, { allClear: allClear.en, teacherInsert: en.teacher.all_clear_insert });
    expect(openReport.allClear).toBeNull();
    expect(openReport.teacherNote).toBeNull();
  });
});
