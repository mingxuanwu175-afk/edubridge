import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildHomeBoards, buildHomeChrome } from "@/lib/home-chrome";
import { boardState, pathStop, resumeTarget, rowAction, stripBoardPrefix, type HomeBoardVM } from "@/lib/home";
import { getPortfolioStrands, getUiCopy } from "@/content/registry";
import { HomeScreen } from "@/components/HomeScreen";
import { BoardPicker } from "@/components/BoardPicker";

/** The home page's arithmetic (lib/home.ts) and what the server hands it (lib/home-chrome.ts). */

const vm = (id: string, cps: string[], checked = true): HomeBoardVM => ({
  id,
  letter: id[0],
  name: { en: id, zh: id },
  checkpoints: cps,
  checkpointNames: cps.map((c) => ({ en: c, zh: c })),
  checked,
});
const board = vm("X1", ["a", "b", "c"]);
const views = { en: {}, zh: {} };

describe("boardState: what each square shows", () => {
  it("no session: every square is grey", () => {
    const s = boardState(board, null);
    expect(s).toMatchObject({ scanned: false, satisfied: 0, total: 3 });
    expect(s.cells).toEqual(["none", "none", "none"]);
  });
  it("a draft with no scan result is still grey", () => {
    expect(boardState(board, { views: null, statuses: {} }).scanned).toBe(false);
  });
  it("scanned: satisfied is green, uncertain is yellow, missing and skipped are empty boxes", () => {
    const s = boardState(board, { views, statuses: { a: "satisfied", b: "uncertain", c: "skipped" } });
    expect(s.cells).toEqual(["satisfied", "uncertain", "missing"]);
    expect(s.satisfied).toBe(1);
  });
  it("scanned, a checkpoint with no recorded status is an empty box", () => {
    expect(boardState(board, { views, statuses: { a: "satisfied" } }).cells).toEqual(["satisfied", "missing", "missing"]);
  });
  it("everything confirmed", () => {
    const s = boardState(board, { views, statuses: { a: "satisfied", b: "satisfied", c: "satisfied" } });
    expect(s.satisfied).toBe(3);
    expect(rowAction(s)).toBe("results");
  });
  it("a statuses field of the wrong shape (an old session) reads as nothing confirmed, never throws", () => {
    expect(boardState(board, { views, statuses: null }).cells).toEqual(["missing", "missing", "missing"]);
    expect(boardState(board, { views: "x", statuses: [] as unknown as Record<string, string> }).satisfied).toBe(0);
  });
  it("a part the tool never checks has no squares", () => {
    expect(boardState(vm("C2", [], false), null)).toMatchObject({ cells: [], total: 0 });
  });
  it("the action word", () => {
    expect(rowAction(boardState(board, null))).toBe("start");
    expect(rowAction(boardState(board, { views, statuses: { a: "satisfied" } }))).toBe("continue");
  });
});

describe("a part whose last scan was a short draft's (architect, 2026-11-26)", () => {
  const short = boardState(board, { views: { en: { mode: "low_information" }, zh: { mode: "low_information" } }, statuses: { a: "missing", b: "missing", c: "missing" } });
  it("grey squares, no count, the action is continue, and no pick-up card", () => {
    expect(short.cells).toEqual(["none", "none", "none"]);
    expect(short.short).toBe(true);
    expect(short.satisfied).toBe(0);
    expect(rowAction(short)).toBe("continue");
    expect(resumeTarget("X1", [board], { X1: short })).toBeNull();
  });
  it("bites: the same statuses from a full scan are empty boxes", () => {
    const full = boardState(board, { views: { en: { mode: "full" }, zh: { mode: "full" } }, statuses: { a: "missing", b: "missing", c: "missing" } });
    expect(full.cells).toEqual(["missing", "missing", "missing"]);
    expect(full.short).toBeUndefined();
  });
});

describe("the pick-up-where-you-left-off card", () => {
  const boards = [board, vm("C2", [], false)];
  const part = boardState(board, { views, statuses: { a: "satisfied" } });
  const all = boardState(board, { views, statuses: { a: "satisfied", b: "satisfied", c: "satisfied" } });
  it("shows the last board with what is left", () => {
    expect(resumeTarget("X1", boards, { X1: part })?.left).toBe(2);
  });
  it("shows nothing when nothing was saved, the board is unknown, or it was never scanned", () => {
    expect(resumeTarget(null, boards, { X1: part })).toBeNull();
    expect(resumeTarget("Z9", boards, { X1: part })).toBeNull();
    expect(resumeTarget("X1", boards, { X1: boardState(board, null) })).toBeNull();
  });
  it("shows nothing when every checkpoint is confirmed, or the id is a part the tool never checks", () => {
    expect(resumeTarget("X1", boards, { X1: all })).toBeNull();
    expect(resumeTarget("C2", boards, { C2: boardState(boards[1], null) })).toBeNull();
  });
});

describe("the server's rows", () => {
  const boards = buildHomeBoards();
  it("one row per part, in the portfolio's order, the three unchecked ones with no checkpoints", () => {
    expect(boards.map((b) => b.id)).toEqual(getPortfolioStrands().map((s) => s.id));
    expect(boards.filter((b) => !b.checked).map((b) => b.id)).toEqual(["C2", "C3", "C5"]);
    for (const b of boards) expect(b.checked ? b.checkpoints.length > 0 : b.checkpoints.length === 0).toBe(true);
  });
  it("a name has no id prefix", () => {
    expect(stripBoardPrefix("A1 · Identify a Need")).toBe("Identify a Need");
    expect(stripBoardPrefix("C ii · Technical Skills")).toBe("Technical Skills");
    for (const b of boards) {
      expect(b.name.en.startsWith(b.id)).toBe(false);
      expect(b.name.zh.startsWith(b.id)).toBe(false);
    }
  });
});

describe("what renders", () => {
  const chrome = buildHomeChrome();
  it("a fresh browser: no card, no numbers, grey squares, the three unchecked rows unlinked", () => {
    const html = renderToStaticMarkup(createElement(HomeScreen, { chrome, initialLang: "en" }));
    expect(html).toContain(chrome.en.copy.title);
    expect(html).not.toContain(chrome.en.copy.resume_heading);
    expect(html).toContain('href="/?board=A1"');
    expect(html).toContain('href="/portfolio"');
    expect(html.replace(/&#x27;/g, "'")).toContain(chrome.en.copy.off_note);
    expect(html).not.toMatch(/ of \d+ checkpoints/);
  });
  it("Chinese opens in Chinese", () => {
    const html = renderToStaticMarkup(createElement(HomeScreen, { chrome, initialLang: "zh" }));
    expect(html).toContain(chrome.zh.copy.title);
    expect(html).toContain('href="/?board=A1&amp;lang=zh"');
  });
  it("the board picker carries the link back to the home page", () => {
    const en = getUiCopy("en");
    const html = renderToStaticMarkup(
      createElement(BoardPicker, {
        copy: en.board,
        boards: [
          { id: "A1", label: "A1" },
          { id: "Z9", label: "Z9" },
        ],
        current: "A1",
        lang: "zh",
        homeLabel: en.home.back_link,
      })
    );
    expect(html).toContain('href="/?lang=zh"');
    expect(html).toContain(en.home.back_link);
  });
});

describe("pathStop (restyle addendum 2): the home path's pick-up stop", () => {
  const vm = (id: string, checked = true) => ({ id, letter: id[0], name: { en: id, zh: id }, checkpoints: ["x"], checkpointNames: [], checked });
  const boards = [vm("A1"), vm("A2"), vm("C ii", false), vm("C1")];
  const st = (satisfied: number, total: number, scanned = true) => ({ scanned, cells: [], satisfied, total });
  it("the board to resume when there is one", () => {
    expect(pathStop({ board: boards[1] }, boards, { A1: st(1, 5) })).toBe("A2");
  });
  it("otherwise the first checked board not all confirmed; an unchecked board is skipped", () => {
    expect(pathStop(null, boards, { A1: st(5, 5), A2: st(4, 4) })).toBe("C1");
    expect(pathStop(null, boards, {})).toBe("A1");
  });
  it("none when every checked board is all confirmed", () => {
    expect(pathStop(null, boards, { A1: st(5, 5), A2: st(4, 4), C1: st(3, 3) })).toBeNull();
  });
});
