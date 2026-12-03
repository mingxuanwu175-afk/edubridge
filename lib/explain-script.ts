import type { ExplainPage, UiCopy } from "./types";

/**
 * F20 the explain walkthrough (design §4, the order v1): the scenes of one explain page,
 * generated from that page's own JSON. Every block of the page, in the page's order: what
 * this part asks you to do, the command terms, each thing to write (one at a time), every
 * "doesn't count" entry, and the closing line. (Persona fix round 2026-12-04, item 4: the
 * first version left out the command terms and every pitfall after the third, while the
 * player's first line says it plays the text on the page one section at a time.) Every
 * string in a scene is the page's own text (or a piece of a pitfall cut as §4.2 allows) or a
 * fixed key of ui.explain: nothing is written here. Pure; server only.
 */

export type Scene =
  | { kind: "intro"; heading: string; text: string; ms: number; notChecked: boolean }
  | { kind: "term"; heading: string; term: string; def: string; ms: number; notChecked: boolean }
  /** the page's last line, which sits under no heading on the page either */
  | { kind: "closing"; heading: ""; text: string; ms: number; notChecked: boolean }
  | { kind: "item"; heading: string; titles: string[]; current: number; body: string; ms: number; notChecked: boolean }
  | {
      kind: "pitfall";
      heading: string;
      title: string;
      /** null when the entry does not split (§4.2): shown whole, with no strike and no stamp */
      parts: { lead: string; quote: string; reason: string } | null;
      whole: string;
      /** first beat: the quote; second beat: struck through, stamped, the reason shown */
      beat: 1 | 2;
      stamp: string;
      ms: number;
      notChecked: boolean;
    };

export const MIN_SCENE_MS = 3000;

const SPLIT = {
  en: /^(It looks like:\s*)([\s\S]*?)\s*(Why it (?:doesn't count|falls short):[\s\S]*)$/,
  zh: /^(看起来像这样：)([\s\S]*?)(为什么(?:不算|不够)：[\s\S]*)$/,
};

/**
 * Cuts "It looks like: … Why it doesn't count: …" into its three pieces. Null when the text
 * does not have that shape, or when the pieces would not put the original back together
 * (only the whitespace the original already had may fall between them).
 */
export function splitPitfall(body: string, lang: "en" | "zh"): { lead: string; quote: string; reason: string } | null {
  const m = SPLIT[lang].exec(body);
  if (!m) return null;
  const [, lead, quote, reason] = m;
  const rebuilt = body.startsWith(lead + quote) && body.endsWith(reason) && body.slice((lead + quote).length, body.length - reason.length).trim() === "";
  return rebuilt && quote.trim() ? { lead, quote, reason } : null;
}

/** How long a scene stays up: 2 s plus reading time (150 words a minute; 5 Chinese characters a second), at least 3 s. */
export function sceneMs(text: string, lang: "en" | "zh"): number {
  const units = lang === "zh" ? (text.match(/[一-鿿]/g) ?? []).length + text.replace(/[一-鿿\s]/g, "").split(/\b/).filter((w) => /\w/.test(w)).length : text.split(/\s+/).filter(Boolean).length;
  const ms = 2000 + (lang === "zh" ? units / 5 : units / 2.5) * 1000;
  return Math.max(MIN_SCENE_MS, Math.round(ms));
}

export function buildExplainScript(page: Pick<ExplainPage, "checked"> & { en: ExplainPage["en"]; zh: ExplainPage["zh"] }, lang: "en" | "zh", copy: UiCopy["explain"]): Scene[] {
  const body = page[lang];
  const notChecked = !page.checked;
  const scenes: Scene[] = [];
  for (const p of body.intro) scenes.push({ kind: "intro", heading: copy.what_asks, text: p, ms: sceneMs(p, lang), notChecked });
  for (const t of body.terms) scenes.push({ kind: "term", heading: copy.terms, term: t.term, def: t.def, ms: sceneMs(`${t.term} ${t.def}`, lang), notChecked });
  const titles = body.items.map((it) => it.title);
  const itemsHeading = page.checked ? copy.items : copy.items_unchecked;
  body.items.forEach((it, i) => scenes.push({ kind: "item", heading: itemsHeading, titles, current: i, body: it.body, ms: sceneMs(`${it.title} ${it.body}`, lang), notChecked }));
  const stamp = page.checked ? copy.doesnt_count : copy.player_falls_short;
  for (const p of body.pitfalls) {
    const parts = splitPitfall(p.body, lang);
    if (!parts) {
      scenes.push({ kind: "pitfall", heading: copy.pitfalls, title: p.title, parts: null, whole: p.body, beat: 1, stamp, ms: sceneMs(`${p.title} ${p.body}`, lang), notChecked });
      continue;
    }
    scenes.push({ kind: "pitfall", heading: copy.pitfalls, title: p.title, parts, whole: p.body, beat: 1, stamp, ms: sceneMs(`${p.title} ${parts.quote}`, lang), notChecked });
    scenes.push({ kind: "pitfall", heading: copy.pitfalls, title: p.title, parts, whole: p.body, beat: 2, stamp, ms: sceneMs(parts.reason, lang), notChecked });
  }
  scenes.push({ kind: "closing", heading: "", text: body.closing, ms: sceneMs(body.closing, lang), notChecked });
  return scenes;
}

export const scriptMs = (scenes: readonly Scene[]) => scenes.reduce((s, x) => s + x.ms, 0);
