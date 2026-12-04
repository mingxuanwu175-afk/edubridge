import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { tabTitleFor } from "@/lib/tab-title";

/**
 * A2 fix round 1, U7: switching language on the page changes the browser tab's
 * title too, for a board that declares a title in each language (A2). The page
 * sets the title once, on the server, from the URL's language; the in-page
 * switch only changed the reducer and the URL. A1 declares no title, so its
 * tab keeps app/layout.tsx's line in both languages, as before.
 */

const chromeOf = (board: string) => {
  const pack = getContentPack(board)!;
  return { en: buildChrome(pack, "en"), zh: buildChrome(pack, "zh") };
};

describe("U7 · the tab title follows the language switch", () => {
  it("A2: each language's chrome carries the board's own tab title", () => {
    const d = getContentPack("A2")!.criterion.display;
    const chrome = chromeOf("A2");
    expect(chrome.en.tabTitle).toBe(d.tab_title_en);
    expect(chrome.zh.tabTitle).toBe(d.tab_title_zh);
    expect(tabTitleFor(chrome, "zh")).toBe(d.tab_title_zh);
    expect(tabTitleFor(chrome, "en")).toBe(d.tab_title_en);
  });

  // Persona fix round 2026-12-04c, item 12: A1 declared no title and had nothing to switch to
  it("A1: its title follows the switch, like every other board's", () => {
    const chrome = chromeOf("A1");
    expect(tabTitleFor(chrome, "zh")).toBe("EduBridge — A1 快速检查");
    expect(tabTitleFor(chrome, "en")).toBe("EduBridge — A1 Quick Check");
  });
});
