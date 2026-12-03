import { describe, expect, it } from "vitest";
import { buildPortfolioStrands } from "@/lib/portfolio-chrome";
import { applySort, partTexts, sortPayload, splitPaste } from "@/lib/portfolio-split";
import { SAM_PORTFOLIO } from "./fixtures/portfolio-sam";
import { getExplainPage } from "@/content/explain/loader";
import { getUiCopy } from "@/content/registry";
import { buildExplainScript } from "@/lib/explain-script";
import { initialPlayer, playerReducer } from "@/lib/explain-player";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SegmentBar } from "@/components/SegmentBar";

/**
 * Fix round of the 2026-12-04 persona test (architect's order v1). Each pin was red on the
 * code before its change; each has a control that stands. Constructed text only.
 */

const vocab = buildPortfolioStrands();
const NL = String.fromCharCode(10);

describe("1: a heading the tool doesn't know still starts its own section", () => {
  const { units } = splitPaste(SAM_PORTFOLIO, vocab);
  it("the order's text is cut into 8: the title and seven headed sections, Testing on its own", () => {
    expect(units.map((u) => u.preview)).toEqual([
      "Design Project: Reusable lunch box divider",
      "Impact",
      "Research plan",
      "Existing products",
      "Design Brief",
      "Design specification",
      "Final Product and Modifications",
      "Testing",
    ]);
  });
  it("the Testing section is not inside the section above it, and no part is chosen for it by the tool's own rule", () => {
    const testing = units.find((u) => u.preview === "Testing")!;
    const above = units.find((u) => u.preview === "Final Product and Modifications")!;
    expect(above.text).not.toContain("curry");
    expect(testing.text).toContain("I filled one side with curry");
    expect(testing.selected).toEqual([]);
    expect(testing.needsAi).toBe(true);
    // no criterion hint: the heading above was Criterion C, and this one may be another
    expect(sortPayload(units).find((p) => p.id === testing.id)!.hint).toBeNull();
  });
  it("left unplaced (the sort unavailable), its text goes into no part's box", () => {
    const settled = applySort(units, null);
    const boxes = partTexts(settled, Object.fromEntries(settled.map((u) => [u.id, u.selected])));
    expect(Object.values(boxes).join(NL)).not.toContain("curry");
    expect(boxes.C4).toContain("The first clip snapped");
  });
  it("controls: the known headings sort as before", () => {
    expect(units.slice(1, 7).map((u) => u.selected[0])).toEqual(["D4", "A2", "A3", "A4", "B1", "C4"]);
  });
  it("controls: what is not a heading does not cut a section", () => {
    const body = "I will survey 20 students about what they put in their lunch box, and read two articles about food waste.";
    const cut = (middle: string[]) => splitPaste(["Research plan", body, ...middle, "Impact", body].join(NL), vocab).units.length;
    // a list item, a sentence, a short line with no body under it, a line with no blank line above
    expect(cut(["", "1. Fits boxes 15 to 20 cm long", body])).toBe(2);
    expect(cut(["", "This is what I found out.", body])).toBe(2);
    expect(cut(["", "Thank you", ""])).toBe(2);
    expect(cut(["Next steps", body])).toBe(2);
    // and a real unknown heading does
    expect(cut(["", "Next steps", body])).toBe(3);
  });
  it("control: a paste with no recognised heading at all is cut by paragraphs, as before", () => {
    const body = "x".repeat(60);
    expect(splitPaste(["Testing", body, "", "More", body].join(NL), vocab).units.length).toBe(splitPaste([body, "", body].join(NL), vocab).units.length);
  });
});

describe("3: the segment bar draws nothing before a scan", () => {
  it("no rows yet: nothing at all", () => {
    expect(renderToStaticMarkup(createElement(SegmentBar, { rows: null }))).toBe("");
  });
  it("a scan that confirmed nothing: every segment would be an empty outline, so nothing is drawn", () => {
    const rows = [{ status: "missing" }, { status: "uncertain" }] as never;
    expect(renderToStaticMarkup(createElement(SegmentBar, { rows }))).toBe("");
  });
  it("control: after a scan, one segment per checkpoint", () => {
    const rows = [{ status: "satisfied" }, { status: "missing" }] as never;
    expect(renderToStaticMarkup(createElement(SegmentBar, { rows })).match(/<span/g)).toHaveLength(2);
  });
});

describe("4: the walkthrough plays every block of its page, in the page's order", () => {
  const ids = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4", "C5", "D1", "D2", "D3", "D4"];
  it("17 pages, both languages: intro, command terms, what to write, every pitfall, the closing line", () => {
    for (const id of ids)
      for (const lang of ["en", "zh"] as const) {
        const page = getExplainPage(id)!;
        const body = page[lang];
        const copy = getUiCopy(lang).explain;
        const s = buildExplainScript(page, lang, copy);
        const where = `${id} ${lang}`;
        // the blocks, counted as the page shows them (a pitfall's two beats are one block)
        const blocks = s.filter((x) => !(x.kind === "pitfall" && x.beat === 2));
        expect(blocks.length, where).toBe(body.intro.length + body.terms.length + body.items.length + body.pitfalls.length + 1);
        expect(blocks.map((x) => x.kind), where).toEqual([
          ...body.intro.map(() => "intro"),
          ...body.terms.map(() => "term"),
          ...body.items.map(() => "item"),
          ...body.pitfalls.map(() => "pitfall"),
          "closing",
        ]);
        // and each one carries that block's own words
        const terms = s.filter((x) => x.kind === "term");
        expect(terms.map((x) => (x.kind === "term" ? [x.term, x.def] : [])), where).toEqual(body.terms.map((t) => [t.term, t.def]));
        expect(s.filter((x) => x.kind === "pitfall" && x.beat === 1).map((x) => (x.kind === "pitfall" ? x.title : "")), where).toEqual(body.pitfalls.map((p) => p.title));
        const last = s[s.length - 1];
        expect(last.kind === "closing" && last.text, where).toBe(body.closing);
        for (const t of terms) expect(t.heading).toBe(copy.terms);
      }
  });
  it("D1's walkthrough has its command terms and all its pitfalls (the reported page)", () => {
    const page = getExplainPage("D1")!;
    const s = buildExplainScript(page, "en", getUiCopy("en").explain);
    expect(s.filter((x) => x.kind === "term").length).toBe(page.en.terms.length);
    expect(page.en.terms.length).toBeGreaterThan(0);
    expect(new Set(s.filter((x) => x.kind === "pitfall").map((x) => (x.kind === "pitfall" ? x.title : ""))).size).toBe(page.en.pitfalls.length);
    expect(page.en.pitfalls.length).toBeGreaterThan(3);
  });
  it("after the last scene has been passed, Next can go no further", () => {
    let st = initialPlayer(3, true);
    for (let i = 0; i < 3; i++) st = playerReducer(st, { type: "next" });
    expect(st.step).toBe(2);
    expect(st.ended).toBe(true);
    expect(playerReducer(st, { type: "next" })).toEqual(st);
  });
});
