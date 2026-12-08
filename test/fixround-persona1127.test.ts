import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import { buildTeacherCatalog } from "@/lib/chrome";
import { initialTeacher, teacherAllClearInsert, teacherAnswerNotice, teacherCopyFor, teacherMark, teacherSummaryData } from "@/lib/teacher-view";
import type { AnalyzeResponse } from "@/lib/types";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ExplainScreen } from "@/components/ExplainScreen";
import { buildExplainView } from "@/lib/explain-view";
import { buildPortfolioStrands } from "@/lib/portfolio-chrome";
import { HomePath } from "@/components/HomePath";
import { buildHomeChrome } from "@/lib/home-chrome";
import { boardState } from "@/lib/home";
import { allGreenLine } from "@/lib/all-green";
import { splitPaste, strandOfLine } from "@/lib/portfolio-split";
import { expressionFlags } from "@/lib/expression/gates";
import { buildChrome } from "@/lib/chrome";
import { listCriterionIds } from "@/content/registry";
import { existsSync, readFileSync } from "node:fs";
import { initialState, reducer, type Action, type QuickCheckState } from "@/hooks/useQuickCheck";

/**
 * Fix round of the 2026-11-27 persona test (architect's order v1). Each pin was red on the
 * code before its change; each has a control that stands. Exam text only.
 */

const en = getUiCopy("en");
const zh = getUiCopy("zh");
const run = (s: QuickCheckState, ...actions: Action[]) => actions.reduce(reducer, s);
const G10 = "xcl-g10-reverse-engineering";
const G9 = "xcl-g9-lighting";

function scanResp(board: string, text: string): AnalyzeResponse {
  const pack = getContentPack(board)!;
  const result = runMockScan(pack, text, {}, "en");
  return { result, views: { en: buildScanViewModel(pack, en, result, "en"), zh: buildScanViewModel(pack, zh, result, "zh") } };
}

/** scan once, choose the task, land the draft check, confirm `lit` items by answer, then scan again */
function answeredThenRescanned(board: string, task: string, lit: string[], draft: string) {
  const catalog = buildTeacherCatalog(board, "en");
  const items = catalog.items[task].filter((i) => i.machine);
  let s = run(
    { ...initialState, draft },
    { type: "TEACHER_SET_TASK", taskId: task, answersOnly: catalog.answersOnly.includes(task) } as Action,
    { type: "SCAN_START", seq: 1, text: draft },
    { type: "SCAN_OK", seq: 1, response: scanResp(board, draft) },
  );
  s = run(s, { type: "TEACHER_START", seq: s.teacher.seq }, {
    type: "TEACHER_OK",
    seq: s.teacher.seq,
    taskId: task,
    response: { state: "judged", items: items.map((i) => ({ itemId: i.id, status: "not_met" as const, evidence: null })) },
  } as Action);
  for (const [n, id] of lit.map((x, i) => [i, x] as const)) {
    const seq = s.teacher.answerSeq + 1;
    s = run(s, { type: "TEACHER_ANSWER_START", seq, itemId: id } as Action, {
      type: "TEACHER_ANSWER_OK",
      seq,
      itemId: id,
      text: `Exam answer ${n} for this requirement, written for the test.`,
      response: { state: "judged", items: [{ itemId: id, status: "met" as const, evidence: "Exam answer" }] },
    } as Action);
  }
  const before = s;
  s = run(s, { type: "SCAN_START", seq: 2, text: draft }, { type: "SCAN_OK", seq: 2, response: scanResp(board, draft) });
  s = run(s, { type: "TEACHER_START", seq: s.teacher.seq }, {
    type: "TEACHER_OK",
    seq: s.teacher.seq,
    taskId: task,
    response: { state: "judged", items: items.map((i) => ({ itemId: i.id, status: "not_met" as const, evidence: null })) },
  } as Action);
  return { before, after: s, items, catalog };
}

const DRAFT_C1 =
  "Exam draft for C1. I took the desk fan apart and listed its parts, the motor, the blades, the guard and the base, and wrote what each one does and what it is made of.";

describe("1: a teacher layer judged from answers only keeps its answered ticks across a scan", () => {
  it("C1 with the G10 teacher: two answered → scan again → still two blue", () => {
    const { after, items } = answeredThenRescanned("C1", G10, [], DRAFT_C1);
    void after;
    const lit = items.slice(0, 2).map((i) => i.id);
    const r = answeredThenRescanned("C1", G10, lit, DRAFT_C1);
    expect(lit.map((id) => teacherMark(r.items.find((i) => i.id === id)!, r.before.teacher))).toEqual(["tick_answer", "tick_answer"]);
    expect(lit.map((id) => teacherMark(r.items.find((i) => i.id === id)!, r.after.teacher))).toEqual(["tick_answer", "tick_answer"]);
  });
  it("D1 too", () => {
    const items = buildTeacherCatalog("D1", "en").items[G10].filter((i) => i.machine);
    const r = answeredThenRescanned("D1", G10, [items[0].id], "Exam draft for D1. I tested the lamp three times and wrote down how bright it was each time and what went wrong.");
    expect(teacherMark(items[0], r.after.teacher)).toBe("tick_answer");
  });
  it("changing the teacher task still clears them", () => {
    const lit = buildTeacherCatalog("C1", "en").items[G10].filter((i) => i.machine).slice(0, 2).map((i) => i.id);
    const r = answeredThenRescanned("C1", G10, lit, DRAFT_C1);
    const s = run(r.after, { type: "TEACHER_SET_TASK", taskId: null, answersOnly: false } as Action);
    expect(s.teacher.litByAnswer).toEqual({});
  });
  it("control: A1 (G9, its draft is checked) still starts a new generation on a scan", () => {
    const A1_DRAFT = "Many students struggle to find a suitable desk lamp for studying, drawing and using screens, because most lamps are designed for looks rather than for the way students work at night.";
    const id = buildTeacherCatalog("A1", "en").items[G9].filter((i) => i.machine)[0].id;
    const r = answeredThenRescanned("A1", G9, [id], A1_DRAFT);
    expect(r.after.teacher.litByAnswer).toEqual({});
  });
  it("the catalog says which tasks are answers-only: G10 on C1 and D1, not on A3; G9 on A1 not", () => {
    expect(buildTeacherCatalog("C1", "en").answersOnly).toEqual([G10]);
    expect(buildTeacherCatalog("D1", "en").answersOnly).toEqual([G10]);
    expect(buildTeacherCatalog("A3", "en").answersOnly).toEqual([]);
    expect(buildTeacherCatalog("A1", "en").answersOnly).toEqual([]);
  });
  it("all answered: the Summary line does not tell the student to insert and scan again", () => {
    const items = buildTeacherCatalog("C1", "en").items[G10];
    const r = answeredThenRescanned("C1", G10, items.filter((i) => i.machine).map((i) => i.id), DRAFT_C1);
    expect(teacherAllClearInsert(items, r.after.teacher, en.teacher)).toBe(en.teacher.all_clear_insert_confirmed);
  });
});

describe("1: the answers-only line renders only for an answers-only pack (truth check)", () => {
  const copy = { ...en.teacher, no_pack: en.selector.no_pack };
  it("C1 + G10: the line is there", () => {
    const items = buildTeacherCatalog("C1", "en").items[G10];
    const t = { ...initialTeacher, taskId: G10, status: "judged" as const, answersOnly: true };
    expect(teacherSummaryData(items, t, copy)!.answersOnlyNote).toBe(en.teacher.answers_only_note);
  });
  it("control: A3 + G10 and A1 + G9 (drafts are checked): no line", () => {
    for (const [board, task] of [["A3", G10], ["A1", G9]] as const) {
      const catalog = buildTeacherCatalog(board, "en");
      const t = { ...initialTeacher, taskId: task, status: "judged" as const, answersOnly: catalog.answersOnly.includes(task) };
      expect(teacherSummaryData(catalog.items[task], t, copy)!.answersOnlyNote).toBeNull();
    }
  });
});

describe("1: on an answers-only pack no line sends the student to the draft", () => {
  const DRAFTY = /draft|草稿/;
  for (const [lang, ui] of [["en", en], ["zh", zh]] as const) {
    it(`${lang}: not confirmed, exhausted and the hint frame`, () => {
      const copy = teacherCopyFor(ui.teacher, { answersOnly: true });
      const notice = teacherAnswerNotice({ answerFailed: null, answerNotConfirmed: "x", answerHint: null }, "x", lang, copy);
      expect(notice).toBe(ui.teacher.answer_not_confirmed_answers_only);
      expect(notice).not.toMatch(DRAFTY);
      expect(copy.answer_exhausted).not.toMatch(DRAFTY);
      expect(ui.teacher.hint_template_answers_only).not.toMatch(DRAFTY);
      expect(ui.teacher.hint_template_answers_only).toContain("{parts}");
    });
    it(`${lang} control: every other pack reads the lines as before`, () => {
      expect(teacherCopyFor(ui.teacher, { answersOnly: false })).toBe(ui.teacher);
      expect(teacherCopyFor(ui.teacher, {})).toBe(ui.teacher);
    });
  }
});

describe("7: the explain page ends with a Start button to its own board", () => {
  for (const lang of ["en", "zh"] as const) {
    it(`${lang}: A3 has the button, with the home page's word, to /?board=A3`, () => {
      const html = renderToStaticMarkup(createElement(ExplainScreen, { v: buildExplainView("A3", lang)! }));
      const m = /<a href="([^"]*)"[^>]*data-explain-start[^>]*>([^<]*)<\/a>/.exec(html);
      expect(m).not.toBeNull();
      expect(m![1]).toContain("board=A3");
      expect(m![2]).toBe((lang === "zh" ? zh : en).home.action_start);
    });
  }
  it("control: a part this tool doesn't check (C2) has no Start button", () => {
    const html = renderToStaticMarkup(createElement(ExplainScreen, { v: buildExplainView("C2", "en")! }));
    expect(html).not.toContain("data-explain-start");
  });
});

describe("5: the whole-portfolio dropdown names parts as the home page does", () => {
  it("C2, C3, C5 read 'C2 · …', never 'C ii · …'", () => {
    for (const s of buildPortfolioStrands()) {
      expect(s.label.en.startsWith(`${s.id} · `), s.label.en).toBe(true);
      expect(s.label.zh.startsWith(`${s.id} · `), s.label.zh).toBe(true);
    }
  });
});

describe("6: every home node shows its part's short name, the board's own", () => {
  for (const lang of ["en", "zh"] as const) {
    it(`${lang}: one name per node, equal to the board's name`, () => {
      const chrome = buildHomeChrome();
      const states = Object.fromEntries(chrome.boards.map((b) => [b.id, boardState(b, null)]));
      const html = renderToStaticMarkup(
        createElement(HomePath, { boards: chrome.boards, states, lang, copy: chrome[lang].copy, progressTemplate: chrome[lang].progressTemplate, explainLabel: "x", infoLabel: "Info", hereId: null })
      );
      for (const b of chrome.boards) {
        const m = new RegExp(`data-node-name="${b.id}"[^>]*aria-label="([^"]*)"`).exec(html);
        expect(m, b.id).not.toBeNull();
        expect(m![1].replace(/&#x27;/g, "'").replace(/&amp;/g, "&")).toBe(b.name[lang]);
      }
    });
  }
});

describe("11: all green is one quiet line, no dialog", () => {
  it("the line is the board's own lead and then the shared note, on every live board, both languages", () => {
    for (const id of listCriterionIds()) {
      for (const [lang, ui] of [["en", en], ["zh", zh]] as const) {
        const ac = buildChrome(getContentPack(id)!, lang).allClear!;
        const line = allGreenLine("the Summary's line shows", ac, ui.all_green.note)!;
        expect(line, `${id} ${lang}`).toBe(ac.lead + ac.sep + ui.all_green.note);
        // the board's second sentence already says "read it once more": it is not joined on
        expect(line).not.toContain(ac.close);
        expect(line.match(lang === "zh" ? /再.{0,3}读一遍/g : /once more/g)?.length, `${id} ${lang}`).toBe(1);
      }
    }
  });
  it("truth check: no line unless the Summary's all-clear line would show", () => {
    const ac = buildChrome(getContentPack("A1")!, "en").allClear!;
    expect(allGreenLine(null, ac, en.all_green.note)).toBeNull();
    expect(allGreenLine("shows", null, en.all_green.note)).toBeNull();
  });
  it("the dialog, its title and its state are gone", () => {
    expect(existsSync("components/CelebrationDialog.tsx")).toBe(false);
    expect(existsSync("lib/celebrate.ts")).toBe(false);
    expect("celebrate" in en).toBe(false);
    expect(JSON.stringify(en)).not.toContain("All confirmed!");
    expect("celebrating" in initialState).toBe(false);
    expect(readFileSync("components/QuickCheckScreen.tsx", "utf8")).not.toMatch(/[Cc]elebration/);
  });
});

describe("9: a heading naming two parts goes to the one this tool checks", () => {
  const vocab = buildPortfolioStrands();
  const of = (line: string) => {
    const h = strandOfLine(line, vocab);
    return h?.kind === "strand" ? h.id : null;
  };
  it("'Final Product and Modifications' → C4 (C5 is not checked), in the forms a student writes it", () => {
    expect(of("Final Product and Modifications")).toBe("C4");
    expect(of("Final Product & Modifications")).toBe("C4");
    expect(of("## Final Product and Modifications:")).toBe("C4");
    expect(of("成品展示和修改说明")).toBe("C4");
  });
  it("the whole section under it lands in C4", () => {
    const body = "Exam text. " + "I made the arm shorter because the first one tipped over. ".repeat(3);
    const { units } = splitPaste(["Research Plan", body, "Final Product and Modifications", body].join(String.fromCharCode(10, 10)), vocab);
    expect(units.map((u) => u.selected)).toEqual([["A2"], ["C4"]]);
  });
  it("controls: one name as before; the checked part first as before; two checked parts keep the first", () => {
    expect(of("Final Product")).toBe("C5");
    expect(of("Modifications and Final Product")).toBe("C4");
    expect(of("Design Specification and Brief")).toBe("B1");
    expect(of("Design Brief and Specification")).toBe("A4");
    expect(of("Design Brief")).toBe("A4");
    expect(of("Impact")).toBe("D4");
  });
  it("control: a vocabulary that does not say what is checked sorts as before", () => {
    const bare = vocab.map((s) => ({ id: s.id, names: s.names }));
    const h = strandOfLine("Final Product and Modifications", bare);
    expect(h?.kind === "strand" ? h.id : null).toBe("C5");
  });
});

describe("10: the student's own view is not a fact with no source", () => {
  const flagged = (text: string, span: string) => expressionFlags(text, [{ category: "unsourced_claim", span }], []).flags.filter((f) => f.category === "unsourced_claim").length;
  const LEAD = "My user is my cousin, who keeps her bike in the hallway of her flat. ";
  it("a view with no number is dropped, in the forms a student writes it", () => {
    expect(flagged(LEAD + "I thought a wall hook was a good idea because not much people use it. She agreed.", "I thought a wall hook was a good idea because")).toBe(0);
    expect(flagged(LEAD + "I think most people would like a hook that folds away. She agreed.", "I think most people would like a hook")).toBe(0);
    expect(flagged(LEAD + "In my opinion many students do not care how the hook looks. She agreed.", "In my opinion many students do not care")).toBe(0);
    expect(flagged(LEAD + "Most people, I believe, would rather hang the bike up. She agreed.", "Most people, I believe, would rather hang")).toBe(0);
    expect(flagged("我的使用者是我表姐，她把自行车放在走廊里。我觉得大多数人都不喜欢把车放在门口。她也这么说。", "我觉得大多数人都不喜欢把车放在门口")).toBe(0);
  });
  it("control: the same claim stated as a fact is still flagged", () => {
    expect(flagged(LEAD + "Not many people use a wall hook for their bike. She agreed.", "Not many people use a wall hook")).toBe(1);
    expect(flagged(LEAD + "Most people would like a hook that folds away. She agreed.", "Most people would like a hook that folds")).toBe(1);
  });
  it("control: a view that carries a number is still flagged", () => {
    expect(flagged(LEAD + "I think 8 of 10 people keep their bike in the hallway. She agreed.", "I think 8 of 10 people keep their bike")).toBe(1);
    expect(flagged("我的使用者是我表姐，她把自行车放在走廊里。我觉得 80% 的人都把车放在门口。她也这么说。", "我觉得 80% 的人都把车放在门口")).toBe(1);
  });
});
