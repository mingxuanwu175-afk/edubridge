import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getUiCopy } from "@/content/registry";
import { DEFAULT_BOARD, boardHref, homeHref, languageHref, pickBoard } from "@/lib/boards";
import { BoardPicker } from "@/components/BoardPicker";

/**
 * The board picker (A2 code order, item 3): which board a URL opens, each
 * board's own URL, the picker's render (fed synthetic board lists, never the
 * real registry, which will hold two boards once A2 lands), and the pin that
 * keeps the default board's id in one place.
 */

const en = getUiCopy("en");

describe("which board a request opens", () => {
  const known = ["A1", "Z9"];
  it("no parameter: none, which the page answers with the home page", () => {
    expect(pickBoard(undefined, known)).toBeNull();
  });
  it("A1 is named like any other board", () => {
    expect(pickBoard("A1", known)).toBe("A1");
  });
  it("a registered board: that board", () => {
    expect(pickBoard("Z9", known)).toBe("Z9");
  });
  it("an id the registry does not know, or a repeated parameter: the home page, never an error", () => {
    expect(pickBoard("nope", known)).toBeNull();
    expect(pickBoard(["Z9", "A1"], known)).toBeNull();
  });
});

describe("each board's own URL", () => {
  it("each board keeps its shared URL while the product overview lives at /app", () => {
    expect(boardHref(DEFAULT_BOARD, "en")).toBe("/?board=A1");
    expect(boardHref(DEFAULT_BOARD, "zh")).toBe("/?board=A1&lang=zh");
    expect(homeHref("en")).toBe("/app");
    expect(homeHref("zh")).toBe("/app?lang=zh");
    expect(boardHref("Z9", "en")).toBe("/?board=Z9");
    expect(boardHref("Z9", "zh")).toBe("/?board=Z9&lang=zh");
  });
});

describe("the language switch keeps the board in the URL (item 4)", () => {
  it.each([
    ["/?board=A2", "zh", "/?board=A2&lang=zh"],
    ["/?board=A2&lang=zh", "en", "/?board=A2"],
    ["", "zh", "/?lang=zh"],
    ["?lang=zh", "en", "/"],
  ] as const)("%s → %s gives %s", (search, next, want) => {
    expect(languageHref(search.replace(/^\//, ""), next)).toBe(want);
  });
});

describe("the picker renders only when there is more than one board", () => {
  const render = (boards: { id: string; label: string }[]) =>
    renderToStaticMarkup(createElement(BoardPicker, { copy: en.board, boards, current: boards[0].id, lang: "en" }));

  it("one board: nothing at all", () => {
    expect(render([{ id: "A1", label: "A1 · Identify a Need" }])).toBe("");
  });

  it("two boards: which part is being checked, and the button to change it", () => {
    const html = render([
      { id: "A1", label: "A1 · Identify a Need" },
      { id: "Z9", label: "Z9 · Synthetic" },
    ]);
    expect(html).toContain(`aria-label="${en.board.change}: A1 · Identify a Need"`);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('href="/?board=Z9"');
  });
});

describe("the default board's id is quoted in one place only (lib, app, components, hooks; comments excepted)", () => {
  function files(dir: string): string[] {
    return readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
    });
  }
  it("read as bytes, strip comments, find quoted board ids: only the DEFAULT_BOARD line", () => {
    const hits: string[] = [];
    for (const f of [...files("lib"), ...files("app"), ...files("components"), ...files("hooks")]) {
      // latin1 = byte-for-byte, the grep -a of test/x1-board.test.ts
      const src = readFileSync(f, "latin1")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split("\n")
        .map((l) => l.replace(/(^|[^:"'`])\/\/.*$/, "$1"));
      src.forEach((line) => {
        if (/["'`][A-D][1-4]["'`]/.test(line)) hits.push(`${f.replace(/\\/g, "/")}: ${line.trim()}`);
      });
    }
    expect(hits).toEqual(['lib/boards.ts: export const DEFAULT_BOARD = "A1";']);
  });
});
