import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getUiCopy } from "@/content/registry";
import { getExplainPage, listExplainPages } from "@/content/explain/loader";
import { buildExplainScript, MIN_SCENE_MS, sceneMs, scriptMs, splitPitfall, type Scene } from "@/lib/explain-script";
import { buildExplainView } from "@/lib/explain-view";
import { ExplainScreen } from "@/components/ExplainScreen";

/**
 * F20 (design §7.1, the order v1): the walkthrough's scenes come from each explain page's own
 * text and fixed keys only; every "doesn't count" entry splits back into itself; nothing on
 * screen looks like a checker's verdict.
 */

const LANGS = ["en", "zh"] as const;
const pages = listExplainPages().map((p) => getExplainPage(p.id)!);

/** every string a scene puts on screen */
function strings(s: Scene): string[] {
  if (s.kind === "intro") return [s.heading, s.text];
  if (s.kind === "closing") return [s.text];
  if (s.kind === "term") return [s.heading, s.term, s.def];
  if (s.kind === "item") return [s.heading, s.body, ...s.titles];
  return [s.heading, s.title, s.stamp, ...(s.parts ? [s.parts.lead, s.parts.quote, s.parts.reason] : [s.whole])];
}

describe("buildExplainScript", () => {
  it("17 pages, both languages: every block in the page's order (since the persona fix round of 2026-12-04, item 4)", () => {
    expect(pages).toHaveLength(17);
    for (const page of pages)
      for (const lang of LANGS) {
        const body = page[lang];
        const s = buildExplainScript(page, lang, getUiCopy(lang).explain);
        const kinds = s.map((x) => x.kind);
        const pitfallScenes = body.pitfalls.reduce((n, p) => n + (splitPitfall(p.body, lang) ? 2 : 1), 0);
        expect(kinds, `${page.id} ${lang}`).toEqual([...body.intro.map(() => "intro"), ...body.terms.map(() => "term"), ...body.items.map(() => "item"), ...Array(pitfallScenes).fill("pitfall"), "closing"]);
      }
  });

  it("nothing is written: every string is the page's own text or a fixed key of ui.explain", () => {
    for (const page of pages)
      for (const lang of LANGS) {
        const own = JSON.stringify(page[lang]);
        const keys = Object.values(getUiCopy(lang).explain);
        for (const scene of buildExplainScript(page, lang, getUiCopy(lang).explain))
          for (const str of strings(scene)) expect(own.includes(JSON.stringify(str).slice(1, -1)) || keys.includes(str), `${page.id} ${lang}: ${str.slice(0, 40)}`).toBe(true);
      }
  });

  it("the stamp says what the reason's opening says; an unchecked part carries its tag on every scene", () => {
    for (const page of pages)
      for (const lang of LANGS) {
        const copy = getUiCopy(lang).explain;
        for (const scene of buildExplainScript(page, lang, copy)) {
          expect(scene.notChecked).toBe(!page.checked);
          if (scene.kind !== "pitfall") continue;
          expect(scene.stamp).toBe(page.checked ? copy.doesnt_count : copy.player_falls_short);
          if (scene.parts) expect(scene.parts.reason.startsWith(page.checked ? (lang === "zh" ? "为什么不算" : "Why it doesn't count") : lang === "zh" ? "为什么不够" : "Why it falls short")).toBe(true);
        }
      }
  });

  it("the player adds no tick: headings, stamps and keys carry none; a tick appears only where the page's own text quotes one; every scene at least 3 s", () => {
    let quoted = 0;
    for (const page of pages)
      for (const lang of LANGS)
        for (const scene of buildExplainScript(page, lang, getUiCopy(lang).explain)) {
          const added = scene.kind === "pitfall" ? [scene.heading, scene.stamp] : [scene.heading];
          for (const str of added) expect(/[✓✅⏭]/.test(str)).toBe(false);
          for (const str of strings(scene)) if (/[✓✅⏭]/.test(str)) {
            // A3 and B2 quote a student's ticks as what doesn't count; C1 names a tick a student puts in a table
            expect(JSON.stringify(page[lang]).includes(JSON.stringify(str).slice(1, -1))).toBe(true);
            quoted++;
          }
          expect(scene.ms).toBeGreaterThanOrEqual(MIN_SCENE_MS);
        }
    expect(quoted).toBeGreaterThan(0);
    for (const v of Object.values(getUiCopy("en").explain).concat(Object.values(getUiCopy("zh").explain))) expect(/[✓✅⏭]/.test(v)).toBe(false);
  });
});

describe("splitPitfall", () => {
  it("every pitfall on every page splits, both languages, and its pieces rebuild it exactly", () => {
    let n = 0;
    for (const page of pages)
      for (const lang of LANGS)
        for (const p of page[lang].pitfalls) {
          const parts = splitPitfall(p.body, lang);
          expect(parts, `${page.id} ${lang} ${p.title}`).not.toBeNull();
          const rebuilt = parts!.lead + parts!.quote;
          expect(p.body.startsWith(rebuilt) && p.body.endsWith(parts!.reason)).toBe(true);
          expect(p.body.slice(rebuilt.length, p.body.length - parts!.reason.length).trim()).toBe("");
          n++;
        }
    expect(n).toBeGreaterThan(100);
  });
  it("the guard bites: a changed marker does not split, and the scene shows the entry whole with no strike and no stamp", () => {
    const page = getExplainPage("A1")!;
    const broken = page.en.pitfalls[0].body.replace("It looks like:", "Looks like:");
    expect(splitPitfall(broken, "en")).toBeNull();
    expect(splitPitfall(page.zh.pitfalls[0].body.replace("看起来像这样：", "像这样："), "zh")).toBeNull();
    const s = buildExplainScript({ ...page, en: { ...page.en, pitfalls: [{ ...page.en.pitfalls[0], body: broken }] } }, "en", getUiCopy("en").explain);
    const pit = s.filter((x) => x.kind === "pitfall");
    expect(pit).toHaveLength(1);
    expect(pit[0].kind === "pitfall" && pit[0].parts).toBeNull();
  });
});

describe("sceneMs", () => {
  it("at least 3 s, and longer with more words", () => {
    expect(sceneMs("short", "en")).toBe(MIN_SCENE_MS);
    expect(sceneMs(Array(40).fill("word").join(" "), "en")).toBeGreaterThan(sceneMs(Array(20).fill("word").join(" "), "en"));
    expect(sceneMs("字".repeat(60), "zh")).toBeGreaterThan(sceneMs("字".repeat(30), "zh"));
  });
  it("records each page's total, for the report (the order's target is 2.5 minutes)", () => {
    const totals = pages.flatMap((p) => LANGS.map((lang) => ({ id: p.id, lang, s: Math.round(scriptMs(buildExplainScript(p, lang, getUiCopy(lang).explain)) / 1000) })));
    expect(totals).toHaveLength(34);
    if (process.env.PRINT_WALK_TIMES) console.info(JSON.stringify(totals));
  });
});

describe("the player on the page", () => {
  it("every explain page, both languages, has the open button; closed, nothing of the player's scenes renders", () => {
    for (const page of pages)
      for (const lang of LANGS) {
        const v = buildExplainView(page.id, lang)!;
        const html = renderToStaticMarkup(createElement(ExplainScreen, { v }));
        expect(html).toContain(v.copy.player_open);
        expect(html).not.toContain("row-check");
        expect(html).not.toContain("bg-ok");
      }
  });
  it("the player imports no checker part, no content file and no route; nothing on the judgment path imports it", () => {
    const src = readFileSync(join(process.cwd(), "components", "ExplainPlayer.tsx"), "utf8") + readFileSync(join(process.cwd(), "lib", "explain-player.ts"), "utf8");
    for (const banned of ["ChecklistRow", "ProgressChecklist", "StatusGlyph", "row-check", "viewmodel", "@/content/", "fetch(", "/api/", "✓", "bg-ok", "text-ok"]) expect(src.includes(banned), banned).toBe(false);
    const judged = [join("lib", "ai"), join("app", "api")].flatMap((d) => walk(join(process.cwd(), d))).concat([join(process.cwd(), "lib", "merge.ts")]);
    for (const f of judged) expect(/explain-(script|player)|ExplainPlayer/.test(readFileSync(f, "utf8")), f).toBe(false);
  });
});

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : /\.tsx?$/.test(d.name) ? [join(dir, d.name)] : []));
}
