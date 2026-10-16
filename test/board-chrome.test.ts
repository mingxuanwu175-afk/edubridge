import { describe, expect, it } from "vitest";
import { getContentPack, type ContentPack } from "@/content/registry";
import { boardMetadata, buildChrome } from "@/lib/chrome";
import { getUiCopy } from "@/content/registry";
import { generateMetadata } from "@/app/page";

/**
 * The page copy that follows the board (A2 code order, items 5, 6 and 7): each
 * board may declare its own lines in `display`; a board that does not (A1)
 * keeps exactly what it had. Fed A1's real pack and a synthetic one.
 */

/** A1's pack, deep-copied, with whichever optional display fields a test needs. */
function synthetic(fields: Record<string, string>): ContentPack {
  const p = structuredClone(getContentPack("A1")!);
  Object.assign(p.criterion.display, fields);
  return p;
}

describe("the tab title and page description (item 5)", () => {
  const search = (q: Record<string, string>) => ({ searchParams: Promise.resolve(q) });

  it("A1 declares none: the page gives nothing, so the layout's two lines stand in both languages", async () => {
    expect(await generateMetadata(search({}))).toEqual({});
    expect(await generateMetadata(search({ lang: "zh" }))).toEqual({});
    expect(boardMetadata(getContentPack("A1")!, "en")).toEqual({});
  });

  it("a board that declares them gets them, in the URL's language", () => {
    const p = synthetic({
      tab_title_en: "EduBridge: Z9",
      tab_title_zh: "EduBridge：Z9",
      page_description_en: "Checks Z9.",
      page_description_zh: "检查 Z9。",
    });
    expect(boardMetadata(p, "en")).toEqual({ title: "EduBridge: Z9", description: "Checks Z9." });
    expect(boardMetadata(p, "zh")).toEqual({ title: "EduBridge：Z9", description: "检查 Z9。" });
  });
});

describe("the three site-wide lines a board may replace (item 6)", () => {
  const three = (c: ReturnType<typeof buildChrome>) => [c.ui.input.genre_note, c.ui.selector.no_pack, c.ui.degraded.banner_body];

  it("a board that declares them gets its own, in both languages", () => {
    const p = synthetic({
      genre_note_en: "Z9 genre.",
      genre_note_zh: "Z9 体裁。",
      no_pack_en: "Z9 no pack.",
      no_pack_zh: "Z9 没有老师包。",
      degraded_note_en: "Z9 degraded.",
      degraded_note_zh: "Z9 降级。",
    });
    expect(three(buildChrome(p, "en"))).toEqual(["Z9 genre.", "Z9 no pack.", "Z9 degraded."]);
    expect(three(buildChrome(p, "zh"))).toEqual(["Z9 体裁。", "Z9 没有老师包。", "Z9 降级。"]);
  });

  it("A1 keeps the site-wide lines word for word, in both languages", () => {
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      expect(three(buildChrome(getContentPack("A1")!, lang))).toEqual([ui.input.genre_note, ui.selector.no_pack, ui.degraded.banner_body]);
    }
  });

  it("a board without them keeps the site-wide lines too", () => {
    const p = synthetic({});
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      expect(three(buildChrome(p, lang))).toEqual([ui.input.genre_note, ui.selector.no_pack, ui.degraded.banner_body]);
    }
  });
});
