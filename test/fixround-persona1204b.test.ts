import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";
import { buildPortfolioStrands } from "@/lib/portfolio-chrome";
import { partTexts, splitSlides, type PageIn } from "@/lib/portfolio-split";
import { contrastUnchecked, leadWords, lowContrast, smallText } from "@/lib/pptx-layout/checks";
import { contrastUncheckedLine, layoutDisplay } from "@/lib/pptx-layout/display";
import { initialLayout, layoutFrom, layoutReducer } from "@/lib/pptx-layout/state";
import { slideList } from "@/lib/slide-list";
import { LayoutResultSchema, type LayoutResult } from "@/lib/types";
import { PORTFOLIO_KEY, PORTFOLIO_LAYOUT_KEY, readLayoutResult } from "@/hooks/usePortfolio";
import { box, model, para, pic, POWERPOINT_BG_FILLS, POWERPOINT_MASTER_BG, run, slide, sp } from "./fixtures/pptx-layout-slides";

/**
 * Persona fix round 2026-12-04, second run (pictures and layout; architect's order v1), items
 * 2 to 7. Item 1 is in test/fixround-persona1204b-artifact.test.ts. Constructed decks only: the
 * theme and master background strings are the ones PowerPoint 16's own blank template writes.
 */

const at = (x: number, y: number): [number, number, number, number] => [x, y, 4000000, 1000000];
const GREY = { sz: 1400, colour: "#C8C8C8" };

describe("item 2: a board that takes pictures does not say it reads only typed words", () => {
  it("B2's line over the box says ticked pictures are checked and unticked ones are not read", () => {
    const d = getContentPack("B2")!.criterion.display;
    expect(d.genre_note_en).toBe("During a scan, selected pictures can support: Different Design Ideas, Key Features. These checkpoints still need text in your draft: Why It Can Be Made. Only pictures selected for this scan are sent. Unselected pictures are not checked.");
    expect(d.genre_note_zh).toBe("扫描时，选中的图片可用于确认：几个不同的构想、关键特征。 这些检查点仍需草稿文字作为依据：为什么做得出来。 只会发送你本次勾选的图片。未选入本次扫描的图片没有检查。");
  });
  it("B2's picture rule is what makes 'words written on them can count' true", () => {
    expect(getContentPack("B2")!.criterion.prompts.scan_images?.rule_2_images).toContain("count as the student's written words");
  });
  it("the legend says 'or a picture you ticked' on every board that takes pictures, and nowhere else", () => {
    for (const lang of ["en", "zh"] as const) {
      const ui = getUiCopy(lang);
      expect(ui.checklist.sub_element_legend_images).not.toBe(ui.checklist.sub_element_legend);
      for (const id of ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"]) {
        const pack = getContentPack(id)!;
        const takesPictures = pack.criterion.input_images?.enabled === true;
        expect(buildChrome(pack, lang).ui.checklist.sub_element_legend, `${id} ${lang}`).toBe(
          takesPictures ? ui.checklist.sub_element_legend_images : ui.checklist.sub_element_legend
        );
      }
    }
    expect(["B2", "B4", "D1"].every((id) => getContentPack(id)!.criterion.input_images?.enabled)).toBe(true);
  });
});

describe("item 3: a finished layout result is kept for the visit", () => {
  const result: LayoutResult = { findings: [{ id: "small_text", slides: [{ slide: 2, size: 10, words: "Fits a desk…" }] }], contrastUnchecked: [4, 6, 8] };
  it("a kept result starts the panel in 'done', with what was measured", () => {
    expect(layoutFrom(result)).toEqual({ kind: "done", seq: 0, ...result });
    expect(layoutFrom(null)).toBe(initialLayout);
  });
  it("another file still drops it", () => {
    expect(layoutReducer(layoutFrom(result), { type: "FILE_CHANGED" }).kind).toBe("stale");
  });
  it("it is read back through its schema, and anything else is nothing", () => {
    expect(readLayoutResult(JSON.stringify(result))).toEqual(result);
    expect(readLayoutResult(null)).toBeNull();
    expect(readLayoutResult("not json")).toBeNull();
    expect(readLayoutResult(JSON.stringify({ findings: [{ id: "small_text", slides: [{ slide: 2, size: 10, html: "<b>x</b>" }] }], contrastUnchecked: [] }))).toBeNull();
    expect(LayoutResultSchema.safeParse({ ...result, extra: 1 }).success).toBe(false);
  });
  it("it has a key of its own, and the portfolio's snapshot and the sort request hold none of it", () => {
    expect(PORTFOLIO_LAYOUT_KEY).not.toBe(PORTFOLIO_KEY);
    const hook = readFileSync("hooks/usePortfolio.ts", "utf8");
    const snap = /const snap: Snapshot = \{([^}]*)\}/.exec(hook)![1];
    expect(snap).not.toMatch(/layout/i);
    for (const f of ["lib/portfolio-split.ts", "lib/portfolio-run.ts", "app/api/portfolio-sort/route.ts"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/layoutResult|LayoutResult/);
  });
  it("the screen draws the panel on the sort table and on the run list", () => {
    const screen = readFileSync("components/PortfolioScreen.tsx", "utf8");
    expect(screen).toMatch(/p\.screen === "results" && layoutPanel/);
    expect(screen).toMatch(/p\.layoutFile \|\| p\.layoutResult/);
  });
});

describe("item 4: a theme background as PowerPoint's own blank template writes it", () => {
  const theme = { masterBg: POWERPOINT_MASTER_BG, bgFills: POWERPOINT_BG_FILLS };
  it("is worked out (bg1 through the colour map), so light grey text on it is reported", async () => {
    const d = await model([slide([box("The lamp is for students who read at night.", at(0, 0), GREY)])], theme);
    expect(d.slides[0].background).toBe("#FFFFFF");
    expect(lowContrast(d)).toEqual({ id: "low_contrast", slides: [{ slide: 1, text: "#C8C8C8", fill: "#FFFFFF" }] });
    expect(contrastUnchecked(d)).toEqual([]);
  });
  it("stays unknown for the tinted entry (idx 1002), a colour with a transform, a theme with no fill list, or idx 1", async () => {
    const one = [slide([box("words", at(0, 0), GREY)])];
    const bgRef = (idx: number, inner = '<a:schemeClr val="bg1"/>') => `<p:bg><p:bgRef idx="${idx}">${inner}</p:bgRef></p:bg>`;
    for (const o of [
      { masterBg: bgRef(1002), bgFills: POWERPOINT_BG_FILLS },
      { masterBg: bgRef(1003), bgFills: POWERPOINT_BG_FILLS },
      { masterBg: bgRef(1001, '<a:schemeClr val="bg1"><a:lumMod val="95000"/></a:schemeClr>'), bgFills: POWERPOINT_BG_FILLS },
      { masterBg: bgRef(1001) },
      { masterBg: bgRef(1), bgFills: POWERPOINT_BG_FILLS },
    ]) {
      const d = await model(one, o);
      expect(d.slides[0].background, JSON.stringify(o).slice(0, 60)).toBeNull();
      expect(lowContrast(d)).toBeNull();
      expect(contrastUnchecked(d)).toEqual([1]);
    }
  });
  it("a slide's own colour map is followed (bg1 mapped to the dark colour)", async () => {
    const over = '<p:clrMapOvr><a:overrideClrMapping bg1="dk1" tx1="lt1" bg2="dk2" tx2="lt2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:clrMapOvr>';
    const d = await model([slide([box("words", at(0, 0), GREY)], { clrMapOvr: over })], theme);
    expect(d.slides[0].background).toBe("#000000");
  });
});

describe("item 4: slides where contrast was not measured are said", () => {
  it("no background stated anywhere: every slide with text on the background is listed; a picture-only, a hidden and a filled-box slide are not", async () => {
    const d = await model([
      slide([box("title page", at(0, 0), GREY)]),
      slide([pic(at(0, 0))], { images: 1 }),
      slide([box("in a box of its own colour", at(0, 0), GREY, { fill: "#FFFFFF" })]),
      slide([box("hidden", at(0, 0), GREY)], { hidden: true }),
      slide([box("last page", at(0, 0), GREY)]),
    ]);
    expect(contrastUnchecked(d)).toEqual([1, 5]);
    // the filled box was measured, so its slide is reported the usual way instead
    expect(lowContrast(d)).toEqual({ id: "low_contrast", slides: [{ slide: 3, text: "#C8C8C8", fill: "#FFFFFF" }] });
  });
  it("the line, in both languages, with the slide numbers put in", () => {
    const en = getUiCopy("en").input.pptx.layout;
    const zh = getUiCopy("zh").input.pptx.layout;
    expect(contrastUncheckedLine([4, 6, 8], en)).toBe("Contrast wasn't checked on slides 4, 6 and 8: the tool couldn't tell the background colour there.");
    expect(contrastUncheckedLine([8, 4, 6], zh)).toBe("第 4、6、8 页没查文字和背景的对比度：本工具读不出那里的背景颜色。");
    expect(contrastUncheckedLine([1, 2, 3, 4, 5, 6, 7, 8], en)).toContain("on slides 1–8:");
    expect(contrastUncheckedLine([4], en)).toBe("Contrast wasn't checked on slide 4: the tool couldn't tell the background colour there.");
    expect(contrastUncheckedLine([], en)).toBeNull();
  });
  it("slide lists: one, two, a run and a mix", () => {
    expect(slideList([3], ", ", " and ")).toBe("3");
    expect(slideList([3, 5], ", ", " and ")).toBe("3 and 5");
    expect(slideList([1, 2, 3, 5], ", ", " and ")).toBe("1–3 and 5");
    expect(slideList([4, 6, 8, 8], "、", "、")).toBe("4、6、8");
  });
});

describe("item 5: small text says which text", () => {
  it("the start of the paragraph the smallest size was read from: six words and an ellipsis", async () => {
    const d = await model([slide([box("Heading", at(0, 0), { sz: 2400 }), sp([para(run("Fits a desk 60 cm wide and leaves room for a book", { sz: 1000 }))], { at: at(0, 2000000) })])]);
    expect(smallText(d)).toEqual({ id: "small_text", slides: [{ slide: 1, size: 10, words: "Fits a desk 60 cm wide…" }] });
  });
  it("leadWords: a short paragraph whole and without an ellipsis; Chinese by characters; nothing for blank", () => {
    expect(leadWords("Clamp, arm, LED")).toBe("Clamp, arm, LED");
    expect(leadWords("  one two   three four five six seven ")).toBe("one two three four five six…");
    expect(leadWords("这盏台灯夹在书架边上不占桌面而且灯臂可以转动照到书页")).toBe("这盏台灯夹在书架边上不占桌面而且灯臂可以…");
    expect(leadWords("x".repeat(200))!.length).toBeLessThanOrEqual(61);
    expect(leadWords("   ")).toBeNull();
  });
  it("the line shown, in both languages; without words the earlier line", () => {
    const f = [{ id: "small_text" as const, slides: [{ slide: 2, size: 10, words: "Fits a desk 60 cm wide…" }, { slide: 5, size: 9 }] }];
    const en = layoutDisplay(f, getUiCopy("en").input.pptx.layout, "en")[0].items.map((i) => i.text);
    expect(en).toEqual(['Slide 2: smallest 10 pt, in "Fits a desk 60 cm wide…"', "Slide 5: smallest 9 pt"]);
    expect(layoutDisplay(f, getUiCopy("zh").input.pptx.layout, "zh")[0].items[0].text).toBe("第 2 页：最小 10 pt，在“Fits a desk 60 cm wide…”这段");
  });
});

describe("item 6: the unread pictures' slides", () => {
  it("the line has its slot in both languages", () => {
    expect(getUiCopy("en").input.pptx.images_where).toBe("Pictures not read: slide {slides}.");
    expect(getUiCopy("zh").input.pptx.images_where).toBe("没读的图：第 {slides} 页。");
  });
  it("the sort table draws it from the units' own picture counts", () => {
    const table = readFileSync("components/PortfolioSortTable.tsx", "utf8");
    expect(table).toMatch(/units\.filter\(\(u\) => u\.images > 0\)\.map\(\(u\) => u\.page\)/);
    expect(table).toContain("chrome.pptx.images_where");
  });
});

describe("item 7: a heading and a picture, with a headed page after it", () => {
  const vocab = buildPortfolioStrands();
  const page = (position: number, text: string, images = 0, hidden = false): PageIn => ({ position, text, title: text.split("\n")[0] || null, images, hidden });
  const BODY = "I chose idea 1 because it uses the shelf edge and keeps the desk clear.";
  const unitOf = (pages: PageIn[], n: number) => splitSlides(pages, vocab).units.find((u) => u.page === n)!;

  it("the tester's pages: slide 3 is B2's own section, and B2's box gets its heading", () => {
    const pages = [page(2, `Design specification\n${BODY}`), page(3, "Design ideas", 1), page(4, `Chosen design\n${BODY}`)];
    const { units } = splitSlides(pages, vocab);
    const u = units.find((x) => x.page === 3)!;
    expect(u).toMatchObject({ kind: "content", selected: ["B2"], decidedBy: "heading", needsAi: false, headingPicture: true });
    expect(partTexts(units, {}).B2).toBe("Design ideas");
    expect(units.find((x) => x.page === 4)!.selected).toEqual(["B3"]);
  });
  it("the same when it is the last page", () => {
    expect(unitOf([page(1, `Design specification\n${BODY}`), page(2, "Design ideas", 1)], 2).headingPicture).toBe(true);
  });
  it("controls that stand: a page after it with no heading goes under it; no picture; a hidden slide", () => {
    const carried = splitSlides([page(3, "Design ideas", 1), page(4, BODY), page(5, `Chosen design\n${BODY}`)], vocab).units;
    expect(carried.find((u) => u.page === 3)).toMatchObject({ kind: "divider", selected: [] });
    expect(carried.find((u) => u.page === 4)).toMatchObject({ selected: ["B2"], decidedBy: "carry" });
    expect(unitOf([page(3, "Design ideas"), page(4, `Chosen design\n${BODY}`)], 3).kind).toBe("divider");
    expect(unitOf([page(3, "Design ideas", 1, true), page(4, `Chosen design\n${BODY}`)], 3).kind).toBe("divider");
  });
  it("a picture-only page in between is looked past", () => {
    expect(unitOf([page(3, "Design ideas", 1), page(4, "", 1), page(5, `Chosen design\n${BODY}`)], 3).headingPicture).toBe(true);
  });
  it("the row's words, and where the table says them", () => {
    expect(getUiCopy("en").portfolio.heading_picture_row).toBe("A heading and a picture only. The picture isn't read, so this part has only its heading so far.");
    expect(getUiCopy("zh").portfolio.heading_picture_row).toBe("只有标题和图。图不会被读，所以这一部分目前只有标题这一行字。");
    expect(readFileSync("components/PortfolioSortTable.tsx", "utf8")).toContain("u.headingPicture && aloneInItsPart(u) ? c.heading_picture_row");
  });
});

describe("item 8: Start over on the portfolio page says what it clears and what it leaves", () => {
  it("clears the portfolio's own keys and no part's session, as the line says", () => {
    const hook = readFileSync("hooks/usePortfolio.ts", "utf8");
    const body = /const startOver = useCallback\(\(\) => \{([\s\S]*?)\}, \[/.exec(hook)![1];
    expect(body).toContain("sessionStorage.removeItem(PORTFOLIO_KEY)");
    expect(body).toContain("setLayoutResult(null)");
    expect(body).not.toMatch(/clearSession|quickcheck/);
  });
  it("the line names the layout result only while one is kept, on both screens that have the button", () => {
    const en = getUiCopy("en").portfolio;
    expect(en.start_over_note).toBe("Start over clears this sorting. Drafts and answers already in each part stay.");
    expect(en.start_over_note_layout).toBe("Start over clears this sorting and the layout result. Drafts and answers already in each part stay.");
    expect(getUiCopy("zh").portfolio.start_over_note_layout).toBe("重新开始只清掉这次的分段和版面结果。各部分里已有的草稿和回答会留着。");
    const screen = readFileSync("components/PortfolioScreen.tsx", "utf8");
    expect(screen).toContain("p.layoutResult ? c.start_over_note_layout : c.start_over_note");
    expect(screen.match(/startOverNote\}/g)!.length).toBeGreaterThanOrEqual(2);
    expect(readFileSync("components/PortfolioRunList.tsx", "utf8")).toContain("{startOverNote}");
  });
});

describe("batch 20b: the other lines that said pictures can't be read", () => {
  it("no live board that takes pictures still says so", () => {
    for (const id of ["B2", "B4", "D1"]) {
      const files = [`content/criteria/${id}.json`, `content/explain/${id}.json`].map((f) => JSON.parse(readFileSync(f, "utf8")));
      const display = JSON.stringify(files[0].display) + JSON.stringify(files[1]);
      for (const stale of ["can't be read", "reads only typed", "only the words you type", "doesn't read", "doesn't look at them", "读不到", "一张都不读", "只读你打出来", "完全没看图", "不读图"]) expect(display.includes(stale), `${id}: ${stale}`).toBe(false);
    }
  });
  it("the check bites: B1, which takes no pictures, has no such rule to meet, and B2's own old line would be caught", () => {
    expect("This part reads only the words you type.".includes("only the words you type")).toBe(true);
  });
});
