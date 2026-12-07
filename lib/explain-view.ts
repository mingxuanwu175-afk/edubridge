import { getContentPack, getPortfolioStrands, getUiCopy } from "@/content/registry";
import { getExplainPage, getTemplatePart, listMisconceptions, misconceptionsFor, resourcesFor } from "@/content/explain/loader";
import type { ExplainPage, Misconception, Resource, UiCopy } from "./types";
import { buildExplainScript, type Scene } from "./explain-script";

/**
 * SERVER ONLY: what the explain pages render (app/explain). The board's name is the one
 * the board picker shows (its pack's label), or the portfolio strand's for a part with no
 * pack. A board the strands do not know is null: the page then sends the student home.
 */
export interface ExplainView {
  id: string;
  lang: "en" | "zh";
  name: string;
  checked: boolean;
  topEn: string;
  body: ExplainPage["en"];
  copy: UiCopy["explain"];
  misconceptions: { id: string; title: string }[];
  resources: { title: string; url: string; publisher: string; line: string; checkedOn: string }[];
  template: { href: string; label: string } | null;
  /** F20: the walkthrough's scenes, generated from this page's own text */
  script: Scene[];
  /** persona fix round 2026-11-27, item 7: the home page's own "Start" for the button at the foot */
  startLabel: string;
}

export function boardName(id: string, lang: "en" | "zh"): string | null {
  const pack = getContentPack(id);
  if (pack) return lang === "zh" ? pack.criterion.display.label_zh : pack.criterion.display.label_en;
  const strand = getPortfolioStrands().find((s) => s.id === id);
  return strand ? (lang === "zh" ? strand.label_zh : strand.label_en) : null;
}

export const templateHref = (id: string, lang: "en" | "zh") => `/templates/${id}-${lang}.pptx`;

export function buildExplainView(id: string, lang: "en" | "zh"): ExplainView | null {
  const page = getExplainPage(id);
  const name = boardName(id, lang);
  if (!page || !name) return null;
  const tpl = getTemplatePart(id);
  return {
    id,
    lang,
    name,
    checked: page.checked,
    topEn: page.top_en,
    body: page[lang],
    copy: getUiCopy(lang).explain,
    misconceptions: misconceptionsFor(id).map((m: Misconception) => ({ id: m.id, title: m.title[lang] })),
    resources: resourcesFor(id).map((r: Resource) => ({ title: r.title, url: r.url, publisher: r.publisher, line: lang === "zh" ? r.line_zh : r.line_en, checkedOn: r.checked_on })),
    template: tpl ? { href: templateHref(id, lang), label: `${lang === "zh" ? tpl.title_zh : tpl.title_en} (.pptx)` } : null,
    script: buildExplainScript(page, lang, getUiCopy(lang).explain),
    startLabel: getUiCopy(lang).home.action_start,
  };
}

export function buildMisconceptionsView(lang: "en" | "zh") {
  return {
    lang,
    copy: getUiCopy(lang).explain,
    items: listMisconceptions().map((m) => ({
      id: m.id,
      title: m.title[lang],
      whyWrong: m.why_wrong[lang],
      howItWorks: m.how_it_works[lang],
      board: m.contrast.board,
      counts: m.contrast.counts[lang],
      doesNotCount: m.contrast.does_not_count[lang],
      doesNotCountLang: lang === "zh" && m.id === "template_filled_is_done" ? "en" : lang,
      boards: m.boards,
    })),
  };
}
