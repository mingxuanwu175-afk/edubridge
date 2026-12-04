import { describe, expect, it } from "vitest";
import { box, bullets, CX, CY, defRPr, grp, lvl1, model, para, pic, run, slide, sp, WHITE, type DeckOpts, type SlideDef } from "./fixtures/pptx-layout-slides";
import {
  crowdedSlide,
  longList,
  lowContrast,
  manyBoxes,
  manyColours,
  manyFonts,
  offSlide,
  overlap,
  pictureNoTitle,
  runLayoutChecks,
  smallText,
} from "@/lib/pptx-layout/checks";
import { LAYOUT_CATEGORIES, LayoutFindingSchema } from "@/lib/types";

/**
 * F15 design §7 L2, L3: each category's positive, boundary and negative cells (§7.1), then
 * "unknown never triggers": every positive with its key value made un-inheritable is empty.
 */

const BODY = { ph: { type: "body", idx: "1" } };
const at = (x: number, y: number, w = 2000000, h = 1000000): [number, number, number, number] => [x, y, w, h];
const ids = async (slides: SlideDef[], o: DeckOpts = {}) => runLayoutChecks(await model(slides, o)).map((f) => f.id);

describe("small_text (< 12 pt)", () => {
  it("positive: a 10 pt body run, reported with the slide's smallest size", async () => {
    const f = smallText(await model([slide([sp([para(run("a", { sz: 1000 })), para(run("b", { sz: 1100 }))])])]));
    expect(f).toEqual({ id: "small_text", slides: [{ slide: 1, size: 10, words: "a" }] });
  });
  it("boundary: 12 pt does not trigger; 13 pt at fontScale 90% (11.7 pt) does, floored to 11.5", async () => {
    expect(smallText(await model([slide([sp([para(run("a", { sz: 1200 }))])])]))).toBeNull();
    const f = smallText(await model([slide([sp([para(run("a", { sz: 1300 }))], { bodyPr: '<a:normAutofit fontScale="90000"/>' })])]));
    expect(f).toEqual({ id: "small_text", slides: [{ slide: 1, size: 11.5, words: "a" }] });
  });
  it("negative: a slide number at 8 pt; a run whose size isn't inherited; a hidden slide at 8 pt", async () => {
    expect(smallText(await model([slide([sp([para(run("3", { sz: 800 }))], { ph: { type: "sldNum", idx: "12" } })])]))).toBeNull();
    expect(smallText(await model([slide([sp([para(run("a"))])])]))).toBeNull();
    expect(smallText(await model([slide([sp([para(run("a", { sz: 800 }))])], { hidden: true })]))).toBeNull();
  });
  it("hidden slides keep their number", async () => {
    const f = smallText(await model([slide([sp([para(run("a", { sz: 800 }))])], { hidden: true }), slide([sp([para(run("b", { sz: 900 }))])])]));
    expect(f).toEqual({ id: "small_text", slides: [{ slide: 2, size: 9, words: "b" }] });
  });
});

describe("low_contrast", () => {
  const onWhite = (colour: string, sz: number, b?: boolean) => slide([sp([para(run("words", { sz, colour, b }))], { at: at(0, 0), fill: WHITE })]);
  it("positive: #AAAAAA on a white shape at 14 pt", async () => {
    expect(lowContrast(await model([onWhite("#AAAAAA", 1400)]))).toEqual({ id: "low_contrast", slides: [{ slide: 1, text: "#AAAAAA", fill: "#FFFFFF" }] });
  });
  it("boundary: #767676 at 14 pt passes; at 24 pt #949494 passes 3:1 and #959595 does not; 14 pt bold uses 3:1", async () => {
    expect(lowContrast(await model([onWhite("#767676", 1400)]))).toBeNull();
    expect(lowContrast(await model([onWhite("#949494", 2400)]))).toBeNull();
    expect(lowContrast(await model([onWhite("#959595", 2400)]))).not.toBeNull();
    expect(lowContrast(await model([onWhite("#949494", 1400, true)]))).toBeNull();
    expect(lowContrast(await model([onWhite("#949494", 1400, false)]))).not.toBeNull();
  });
  it("the slide background counts when the box has no fill and nothing sits under it", async () => {
    const d = await model([slide([sp([para(run("w", { sz: 1400, colour: "#AAAAAA" }))], { at: at(0, 0) })], { bg: WHITE })]);
    expect(lowContrast(d)).toEqual({ id: "low_contrast", slides: [{ slide: 1, text: "#AAAAAA", fill: "#FFFFFF" }] });
  });
  it("negative: a theme colour with lumMod; no fill on a theme background; a picture underneath", async () => {
    const lum = '<a:solidFill><a:schemeClr val="bg1"><a:lumMod val="85000"/></a:schemeClr></a:solidFill>';
    expect(lowContrast(await model([slide([sp([para(run("w", { sz: 1400, colour: lum }))], { at: at(0, 0), fill: WHITE })])]))).toBeNull();
    expect(
      lowContrast(await model([slide([sp([para(run("w", { sz: 1400, colour: "#AAAAAA" }))], { at: at(0, 0) })], { bg: '<p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>' })]))
    ).toBeNull();
    expect(lowContrast(await model([slide([pic(at(0, 0)), sp([para(run("w", { sz: 1400, colour: "#AAAAAA" }))], { at: at(0, 0) })], { bg: WHITE })]))).toBeNull();
  });
  it("a filled shape below blocks; a picture somewhere else on the slide does not", async () => {
    expect(lowContrast(await model([slide([sp([], { at: at(0, 0), fill: "#000000" }), sp([para(run("w", { sz: 1400, colour: "#AAAAAA" }))], { at: at(0, 0) })], { bg: WHITE })]))).toBeNull();
    expect(lowContrast(await model([slide([pic(at(5000000, 4000000)), sp([para(run("w", { sz: 1400, colour: "#AAAAAA" }))], { at: at(0, 0) })], { bg: WHITE })]))).not.toBeNull();
  });
  it("a master picture behind the text blocks it", async () => {
    expect(lowContrast(await model([slide([sp([para(run("w", { sz: 1400, colour: "#AAAAAA" }))], { at: at(0, 0) })], { bg: WHITE })], { masterShapes: [pic(at(0, 0, CX, CY))] }))).toBeNull();
  });
});

describe("off_slide (> 1%)", () => {
  const w = 2000000;
  it("positive: the right edge 5% past the slide", async () => {
    expect(offSlide(await model([slide([box("x", [CX - w + CX * 0.05, 0, w, 1000000])])]))).toEqual({ id: "off_slide", slides: [{ slide: 1 }] });
  });
  it("boundary: 1% does not trigger, 1.1% does", async () => {
    expect(offSlide(await model([slide([box("x", [CX - w + CX * 0.01, 0, w, 1000000])])]))).toBeNull();
    expect(offSlide(await model([slide([box("x", [CX - w + Math.round(CX * 0.011), 0, w, 1000000])])]))).not.toBeNull();
  });
  it("negative: a box with no words; a rotated box; a placeholder with no position anywhere; no slide size", async () => {
    expect(offSlide(await model([slide([sp([para(run(" "))], { at: [-CX, 0, w, 100] })])]))).toBeNull();
    expect(offSlide(await model([slide([sp([para("x")], { at: [-CX, 0, w, 100], rot: 5400000 })])]))).toBeNull();
    expect(offSlide(await model([slide([sp([para("x")], BODY)])]))).toBeNull();
    expect(offSlide(await model([slide([box("x", [-CX, 0, w, 100])])], { size: null }))).toBeNull();
  });
});

describe("overlap (≥ 20% of the smaller box)", () => {
  const A: [number, number, number, number] = [0, 0, 1000000, 1000000];
  it("positive: two text boxes half over each other", async () => {
    expect(overlap(await model([slide([box("a", A), box("b", [500000, 0, 1000000, 1000000])])]))).toEqual({ id: "overlap", slides: [{ slide: 1 }] });
  });
  it("boundary: 19% does not trigger, 20% does", async () => {
    expect(overlap(await model([slide([box("a", A), box("b", [810000, 0, 1000000, 1000000])])]))).toBeNull();
    expect(overlap(await model([slide([box("a", A), box("b", [800000, 0, 1000000, 1000000])])]))).not.toBeNull();
  });
  it("negative: one box has no words; one is in a rotated group; a text box on a rectangle with no words", async () => {
    expect(overlap(await model([slide([box("a", A), sp([para(run(""))], { at: A })])]))).toBeNull();
    const g = { off: [0, 0] as [number, number], ext: [CX, CY] as [number, number], chOff: [0, 0] as [number, number], chExt: [CX, CY] as [number, number], rot: 600000 };
    expect(overlap(await model([slide([box("a", A), grp([box("b", A)], g)])]))).toBeNull();
    expect(overlap(await model([slide([sp([], { at: A, fill: "#EEEEEE" }), box("b", A)])]))).toBeNull();
  });
});

describe("picture_no_title", () => {
  it("positive: a slide with only a picture", async () => {
    expect(pictureNoTitle(await model([slide([pic(at(0, 0))], { images: 1 })]))).toEqual({ id: "picture_no_title", slides: [{ slide: 1 }] });
  });
  it("boundary: a picture plus one character in the title does not trigger", async () => {
    expect(pictureNoTitle(await model([slide([pic(at(0, 0)), sp([para("T")], { ph: { type: "title" } })], { images: 1 })]))).toBeNull();
  });
  it("negative: a blank slide; a hidden picture-only slide; a picture with a chart frame", async () => {
    expect(pictureNoTitle(await model([slide([])]))).toBeNull();
    expect(pictureNoTitle(await model([slide([pic(at(0, 0))], { hidden: true, images: 1 })]))).toBeNull();
    const chart = '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="90" name="c"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="0" y="0"/><a:ext cx="10" cy="10"/></p:xfrm><a:graphic><a:graphicData uri="chart"/></a:graphic></p:graphicFrame>';
    expect(pictureNoTitle(await model([slide([pic(at(0, 0)), chart], { images: 1 })]))).toBeNull();
  });
});

describe("many_fonts (Latin ≥ 4, Chinese ≥ 3)", () => {
  const f = (latin: string, page = "x") => sp([para(run(page, { sz: 2000, latin }))]);
  const z = (ea: string) => sp([para(run("中文", { sz: 2000, ea }))]);
  it("positive: Arial, Calibri, Georgia, Verdana across three slides, fewest-used first", async () => {
    const r = manyFonts(await model([slide([f("Arial"), f("Calibri")]), slide([f("Georgia"), f("Arial")]), slide([f("Verdana"), f("Arial")])]));
    expect(r).toMatchObject({ id: "many_fonts", latin: 4, ea: 0 });
    expect(r && r.id === "many_fonts" && r.fonts.map((x) => x.font)).toEqual(["Calibri", "Georgia", "Verdana", "Arial"]);
  });
  it("boundary: three Latin fonts do not trigger; three Chinese fonts do", async () => {
    expect(manyFonts(await model([slide([f("Arial"), f("Calibri"), f("Georgia")])]))).toBeNull();
    expect(manyFonts(await model([slide([z("微软雅黑"), z("宋体"), z("楷体")])]))).toMatchObject({ latin: 0, ea: 3 });
  });
  it("negative: the fourth font only on a hidden slide; a symbol font; an empty typeface; case and spaces", async () => {
    expect(manyFonts(await model([slide([f("Arial"), f("Calibri"), f("Georgia")]), slide([f("Verdana")], { hidden: true })]))).toBeNull();
    expect(manyFonts(await model([slide([f("Arial"), f("Calibri"), f("Georgia"), sp([para(run("x", { sz: 2000, latin: "Arial", raw: '<a:sym typeface="Wingdings"/>' }))])])]))).toBeNull();
    expect(manyFonts(await model([slide([f("Arial"), f("Calibri"), f("Georgia"), f("")])]))).toBeNull();
    expect(manyFonts(await model([slide([f("Arial"), f("Calibri"), f("Georgia"), f(" arial ")])]))).toBeNull();
  });
});

describe("many_colours (≥ 6)", () => {
  const c = (colour: string) => sp([para(run("x", { sz: 2000, colour }))]);
  it("positive: six clearly different colours", async () => {
    expect(manyColours(await model([slide(["#000000", "#FF0000", "#00AA00", "#0000FF", "#FF9900", "#9900CC"].map(c))]))).toMatchObject({ id: "many_colours", count: 6 });
  });
  it("boundary: five do not trigger; #333333 and #343434 count as one", async () => {
    expect(manyColours(await model([slide(["#000000", "#FF0000", "#00AA00", "#0000FF", "#FF9900"].map(c))]))).toBeNull();
    expect(manyColours(await model([slide(["#000000", "#FF0000", "#00AA00", "#0000FF", "#333333", "#343434"].map(c))]))).toBeNull();
  });
  it("negative: a lumMod theme colour is not counted", async () => {
    const lum = '<a:solidFill><a:schemeClr val="accent1"><a:lumMod val="75000"/></a:schemeClr></a:solidFill>';
    expect(manyColours(await model([slide(["#000000", "#FF0000", "#00AA00", "#0000FF", "#FF9900", lum].map(c))]))).toBeNull();
  });
});

describe("crowded_slide (> 250 words, > 700 characters on a mainly-Chinese slide)", () => {
  const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");
  const chars = (n: number) => "字".repeat(n);
  it("positive: 260 English words", async () => {
    expect(crowdedSlide(await model([slide([sp([para(words(260))])])]))).toEqual({ id: "crowded_slide", slides: [{ slide: 1, unit: "words", count: 260 }] });
  });
  it("boundary: 250 / 251 words; 700 / 701 Chinese characters; a mixed slide goes by its share of Chinese", async () => {
    expect(crowdedSlide(await model([slide([sp([para(words(250))])])]))).toBeNull();
    expect(crowdedSlide(await model([slide([sp([para(words(251))])])]))).not.toBeNull();
    expect(crowdedSlide(await model([slide([sp([para(chars(700))])])]))).toBeNull();
    expect(crowdedSlide(await model([slide([sp([para(chars(701))])])]))).toEqual({ id: "crowded_slide", slides: [{ slide: 1, unit: "chars", count: 701 }] });
    // 300 characters of Chinese against 60 English words (240 letters): Chinese is the larger share, so the 700 limit applies
    expect(crowdedSlide(await model([slide([sp([para(`${chars(300)} ${words(60)}`)])])]))).toBeNull();
    // the same 260 tokens, mostly English: the 250 limit applies
    expect(crowdedSlide(await model([slide([sp([para(`${chars(10)} ${words(250)}`)])])]))).toMatchObject({ slides: [{ unit: "words", count: 260 }] });
  });
  it("negative: 200 words on each of two slides", async () => {
    expect(crowdedSlide(await model([slide([sp([para(words(200))])]), slide([sp([para(words(200))])])]))).toBeNull();
  });
});

describe("long_list (≥ 9 at one indent)", () => {
  const bodyStyle = `<p:bodyStyle>${lvl1('<a:buChar char="•"/>' + defRPr({ sz: 2000 }))}<a:lvl2pPr><a:buChar char="–"/></a:lvl2pPr></p:bodyStyle>`;
  it("positive: nine paragraphs in a body placeholder, bullets inherited", async () => {
    expect(longList(await model([slide([sp(bullets(9), BODY)])], { txStyles: bodyStyle }))).toEqual({ id: "long_list", slides: [{ slide: 1, items: 9 }] });
  });
  it("boundary: eight do not trigger; nine with one at lvl 1 in the middle are broken in two", async () => {
    expect(longList(await model([slide([sp(bullets(8), BODY)])], { txStyles: bodyStyle }))).toBeNull();
    const broken = [...bullets(4), para(run("sub", { sz: 2000 }), { lvl: 1 }), ...bullets(4)];
    expect(longList(await model([slide([sp(broken, BODY)])], { txStyles: bodyStyle }))).toBeNull();
  });
  it("negative: nine with buNone; nine split over two boxes; nine in a text box with no bullets stated", async () => {
    expect(longList(await model([slide([sp(bullets(9, { pPr: "<a:buNone/>" }), BODY)])], { txStyles: bodyStyle }))).toBeNull();
    expect(longList(await model([slide([sp(bullets(5), BODY), sp(bullets(4), BODY)])], { txStyles: bodyStyle }))).toBeNull();
    expect(longList(await model([slide([sp(bullets(9))])], { txStyles: bodyStyle }))).toBeNull();
  });
  it("explicit bullets count in a plain text box", async () => {
    expect(longList(await model([slide([sp(bullets(9, { pPr: '<a:buChar char="•"/>' }))])]))).not.toBeNull();
  });
});

describe("many_boxes (≥ 8)", () => {
  const boxes = (n: number) => Array.from({ length: n }, (_, i) => box(`w${i}`, at(i * 100000, 0, 50000, 50000)));
  it("positive: eight text boxes with a word each", async () => {
    expect(manyBoxes(await model([slide(boxes(8))]))).toEqual({ id: "many_boxes", slides: [{ slide: 1, boxes: 8 }] });
  });
  it("boundary: seven do not trigger", async () => {
    expect(manyBoxes(await model([slide(boxes(7))]))).toBeNull();
  });
  it("negative: two of the eight are empty; footer, date and slide number are not counted", async () => {
    expect(manyBoxes(await model([slide([...boxes(6), sp([para(run(""))]), sp([])])]))).toBeNull();
    const furniture = ["ftr", "dt", "sldNum"].map((t, i) => sp([para("f")], { ph: { type: t, idx: String(10 + i) } }));
    expect(manyBoxes(await model([slide([...boxes(5), ...furniture])]))).toBeNull();
  });
});

describe("whole decks", () => {
  it("clean_deck: no category triggers", async () => {
    const d = await model(
      [slide([sp([para(run("A clear title", { sz: 3600, colour: "#000000", latin: "Arial" }))], { ph: { type: "title" }, at: at(500000, 300000, 10000000, 1000000) }), box("Body text.", at(500000, 1500000, 10000000, 4000000), { sz: 2000, colour: "#222222", latin: "Arial" })], { bg: WHITE })]
    );
    expect(runLayoutChecks(d)).toEqual([]);
  });
  it("mixed_deck: each category exactly once, in the fixed order, every finding valid", async () => {
    const words = Array.from({ length: 260 }, () => "w").join(" ");
    const colourRuns = ["#000000", "#FF0000", "#00AA00", "#0000FF", "#FF9900", "#9900CC"].map((c) => para(run("x", { sz: 2000, colour: c })));
    const fonts = ["Arial", "Calibri", "Georgia", "Verdana"].map((latin) => para(run("x", { sz: 2000, latin })));
    const slides = [
      slide([box("tiny", at(0, 0), { sz: 900 })]),
      slide([sp([para(run("faint", { sz: 1400, colour: "#CCCCCC" }))], { at: at(0, 0), fill: WHITE })]),
      slide([box("far", [CX, 0, 1000000, 1000000])]),
      slide([box("a", at(0, 0, 1000000, 1000000)), box("b", at(500000, 0, 1000000, 1000000))]),
      slide([pic(at(0, 0))], { images: 1 }),
      slide([sp(fonts)]),
      slide([sp(colourRuns)]),
      slide([sp([para(words)])]),
      slide([sp(bullets(9, { pPr: '<a:buChar char="•"/>' }))]),
      slide(Array.from({ length: 8 }, (_, i) => box(`b${i}`, at(i * 1400000, 3000000, 100000, 100000)))),
    ];
    const findings = runLayoutChecks(await model(slides));
    expect(findings.map((f) => f.id)).toEqual([...LAYOUT_CATEGORIES]);
    for (const f of findings) expect(LayoutFindingSchema.safeParse(f).success, f.id).toBe(true);
    const where = Object.fromEntries(findings.map((f) => [f.id, "slides" in f ? f.slides.map((s) => s.slide) : []]));
    expect(where).toMatchObject({ small_text: [1], low_contrast: [2], off_slide: [3], overlap: [4], picture_no_title: [5], crowded_slide: [8], long_list: [9], many_boxes: [10] });
  });
});

describe("L3: an unknown value never triggers", () => {
  // each positive with its key value left for the chain to find, and the chain empty
  const cases: Array<[string, () => Promise<string[]>]> = [
    ["small_text: no size anywhere", () => ids([slide([sp([para(run("a"))])])])],
    ["low_contrast: colour with a transform", () => ids([slide([sp([para(run("w", { sz: 1400, colour: '<a:solidFill><a:srgbClr val="AAAAAA"><a:alpha val="50000"/></a:srgbClr></a:solidFill>' }))], { at: at(0, 0), fill: WHITE })])])],
    ["low_contrast: background unknown", () => ids([slide([sp([para(run("w", { sz: 1400, colour: "#AAAAAA" }))], { at: at(0, 0) })])])],
    ["low_contrast: size unknown", () => ids([slide([sp([para(run("w", { colour: "#AAAAAA" }))], { at: at(0, 0), fill: WHITE })])])],
    ["off_slide: position unknown", () => ids([slide([sp([para(run("x", { sz: 2000 }))], BODY)])])],
    ["overlap: positions unknown", () => ids([slide([sp([para(run("a", { sz: 2000 }))], BODY), sp([para(run("b", { sz: 2000 }))], { ph: { type: "body", idx: "2" } })])])],
    ["many_fonts: fonts unknown", () => ids([slide(["", "", "", ""].map((latin) => sp([para(run("x", { sz: 2000, latin }))])))])],
    ["many_colours: colours unknown", () => ids([slide(Array.from({ length: 6 }, (_, i) => sp([para(run("x", { sz: 2000, colour: `<a:solidFill><a:schemeClr val="accent${i + 1}"><a:tint val="50000"/></a:schemeClr></a:solidFill>` }))])))])],
    ["long_list: bullets not stated", () => ids([slide([sp(bullets(9), BODY)])])],
  ];
  for (const [name, run_] of cases) it(name, async () => expect(await run_()).toEqual([]));
});
