import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ExplainPage, { generateMetadata } from "@/app/explain/page";
import MisconceptionsPage from "@/app/explain/misconceptions/page";
import { ExplainScreen } from "@/components/ExplainScreen";
import { HomeScreen } from "@/components/HomeScreen";
import { HomeMark } from "@/components/HomeNavigation";
import { BoardPicker } from "@/components/BoardPicker";
import { buildExplainView } from "@/lib/explain-view";
import { buildHomeChrome } from "@/lib/home-chrome";
import { explainHref, misconceptionsHref } from "@/lib/boards";
import { getUiCopy } from "@/content/registry";
import { listExplainPages, listMisconceptions } from "@/content/explain/loader";

/** The explain-pages order (2026-11-26): the route, the page, and every way in. */

const params = (q: Record<string, string>) => ({ searchParams: Promise.resolve(q) });
const html = (id: string, lang: "en" | "zh" = "en") => renderToStaticMarkup(createElement(ExplainScreen, { v: buildExplainView(id, lang)! }));
const decode = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("/explain", () => {
  it("a known board renders its page, titled EduBridge — <id>", async () => {
    expect(await generateMetadata(params({ board: "B4" }))).toMatchObject({ title: "EduBridge — B4 · Planning and Requirements", description: "Understand what this part checks, then open your own draft." });
    const out = renderToStaticMarkup((await ExplainPage(params({ board: "B4" }))) as React.ReactElement);
    expect(out).toContain("B4 · ");
  });

  it("an unknown board, or none, goes to the home page in its language", async () => {
    await expect(ExplainPage(params({ board: "XX" }))).rejects.toThrow(/NEXT_REDIRECT/);
    await expect(ExplainPage(params({}))).rejects.toThrow(/NEXT_REDIRECT/);
    try {
      await ExplainPage(params({ board: "XX", lang: "zh" }));
    } catch (e) {
      expect(String((e as { digest?: string }).digest)).toContain("/?lang=zh");
    }
  });

  it("every part has a page; the three unchecked ones say so, say 'what to show', and link only home", () => {
    const en = getUiCopy("en").explain;
    for (const p of listExplainPages()) {
      const out = decode(html(p.id));
      expect(out, p.id).toContain(en.what_asks);
      expect(out.includes(en.not_checked_tag), p.id).toBe(!p.checked);
      expect(out.includes(en.items_unchecked), p.id).toBe(!p.checked);
      expect(out.includes(en.check_link), p.id).toBe(p.checked);
      expect(out, p.id).toContain(`/templates/${p.id}-en.pptx`);
      expect(existsSync(`public/templates/${p.id}-en.pptx`) && existsSync(`public/templates/${p.id}-zh.pptx`), p.id).toBe(true);
    }
  });

  it("Chinese renders the Chinese text and the Chinese template", () => {
    const out = html("A1", "zh");
    expect(out).toContain(getUiCopy("zh").explain.what_asks);
    expect(out).toContain("/templates/A1-zh.pptx");
  });

  it("each page lists the misconceptions naming its board, linked to their cards", () => {
    for (const m of listMisconceptions()) for (const b of m.boards) expect(decode(html(b)), `${m.id} on ${b}`).toContain(misconceptionsHref("en", m.id));
  });

  it("resources open in a new tab", () => {
    expect(html("A1")).toMatch(/target="_blank" rel="noopener noreferrer"/);
  });
});

describe("/explain/misconceptions", () => {
  it("one card per misconception, each with its anchor, and the intro line", async () => {
    const out = renderToStaticMarkup((await MisconceptionsPage(params({}))) as React.ReactElement);
    for (const m of listMisconceptions()) expect(out).toContain(`id="m-${m.id}"`);
    expect(decode(out)).toContain(getUiCopy("en").explain.misconceptions_intro);
  });
});

describe("the ways in", () => {
  it("every home row links its explain page; the common header links the misconceptions", () => {
    const home = createElement(HomeScreen, { chrome: buildHomeChrome(), initialLang: "en" });
    const header = createElement(HomeMark, { lang: "en", copy: { label: getUiCopy("en").home.back_link, ariaLabel: "Home", pitfalls: getUiCopy("en").explain.misconceptions_link } });
    const out = renderToStaticMarkup(createElement("div", null, header, home));
    for (const p of listExplainPages()) expect(out, p.id).toContain(`href="${explainHref(p.id, "en").replace("&", "&amp;")}"`);
    expect(out).toContain(`href="${misconceptionsHref("en")}"`);
    // links never nest: no anchor opens inside another
    expect(out).not.toMatch(/<a [^>]*>(?:(?!<\/a>)[\s\S])*<a /);
  });

  it("a board page's picker links its explain page", () => {
    const en = getUiCopy("en");
    const out = renderToStaticMarkup(
      createElement(BoardPicker, { copy: en.board, boards: [{ id: "A1", label: "A1" }, { id: "B4", label: "B4" }], current: "B4", lang: "en", explainLabel: en.explain.picker_link })
    );
    expect(out).toContain(`href="/explain?board=B4"`);
    expect(out).toContain(en.explain.picker_link);
  });
});
