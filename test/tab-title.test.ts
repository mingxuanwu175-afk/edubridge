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

  it("A1: no title declared, no key, nothing to switch to", () => {
    const chrome = chromeOf("A1");
    expect("tabTitle" in chrome.en).toBe(false);
    expect("tabTitle" in chrome.zh).toBe(false);
    expect(tabTitleFor(chrome, "zh")).toBeNull();
  });
});
