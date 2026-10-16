import { describe, expect, it } from "vitest";
import { getContentPack, type ContentPack } from "@/content/registry";
import { boardMetadata } from "@/lib/chrome";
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
