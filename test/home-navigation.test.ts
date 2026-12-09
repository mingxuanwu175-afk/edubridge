import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const route = vi.hoisted(() => ({ lang: "en", reads: [] as string[] }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => ({ get: (key: string) => { route.reads.push(key); return key === "lang" ? route.lang : null; } }) }));
import { HomeMark, HomeNavigation } from "@/components/HomeNavigation";
import { refreshCopy } from "@/lib/ui-refresh-copy";
import { buildChrome } from "@/lib/chrome";
import { getContentPack } from "@/content/registry";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";

const copy = {
  en: { label: refreshCopy("en")["nav.home"], ariaLabel: refreshCopy("en")["nav.homeAria"] },
  zh: { label: refreshCopy("zh")["nav.home"], ariaLabel: refreshCopy("zh")["nav.homeAria"] },
};
afterEach(() => vi.unstubAllGlobals());

it("a usable server fallback is a named real home link, not a reset handler", () => {
  for (const lang of ["en", "zh"] as const) {
    const html = renderToStaticMarkup(createElement(HomeMark, { lang, copy: copy[lang] }));
    expect(html).toContain(`href="${lang === "zh" ? "/app?lang=zh" : "/app"}"`);
    expect(html).toContain(`aria-label="${copy[lang].ariaLabel}"`);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain(copy[lang].label);
    // Portals cannot mutate the server fallback before its own hydration commits.
    expect(html).not.toContain('data-tour-host-ready="true"');
  }
});

it("the shell reads only public language and board params, never private fragment or board storage", () => {
  vi.stubGlobal("window", new Proxy({}, { get: () => { throw new Error("Private browser state must not be read"); } }));
  route.lang = "zh"; route.reads = [];
  const html = renderToStaticMarkup(createElement(HomeNavigation, { copy }));
  expect(html).toContain('href="/app?lang=zh"');
  expect(route.reads).toEqual(["lang", "board"]);
});

function selectorWiringProblems(source: string): string[] {
  const mounts = [...source.matchAll(/<TeacherSelector\b/g)];
  return mounts.length === 1 && mounts[0].index! < source.indexOf("<main") ? [] : ["selector must have one common top mount"];
}

describe("the common standards control", () => {
  it("normal first paint has one control; official-only practice has none", () => {
    const pack = getContentPack("A1")!;
    const chrome = { en: buildChrome(pack, "en"), zh: buildChrome(pack, "zh") };
    const props = { criterionId: "A1", contentVersion: pack.criterion.content_version, chrome, lang: "en" as const };
    const normal = renderToStaticMarkup(createElement(QuickCheckScreen, props));
    const tutorial = renderToStaticMarkup(createElement(QuickCheckScreen, { ...props, tutorial: { evidencePoint: "evidence", draft: chrome.en.refresh["tutorial.draft"] } }));
    expect(normal.match(/data-teacher-selector/g)).toHaveLength(1);
    expect(tutorial).not.toContain("data-teacher-selector");
  });
  it("rejects a repeated phase mount and a mount placed after main", () => {
    const source = readFileSync("components/QuickCheckScreen.tsx", "utf8");
    expect(selectorWiringProblems(source)).toEqual([]);
    expect(selectorWiringProblems(source + "<TeacherSelector />")).not.toEqual([]);
    expect(selectorWiringProblems("<main/><TeacherSelector />")).not.toEqual([]);
  });
  it("the root layout keeps the home link outside business error boundaries", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout.indexOf("<HomeNavigation")).toBeLessThan(layout.indexOf('{children}</div>'));
    expect(layout).toContain('<HomeMark lang="en"');
    expect(layout).not.toContain("clearSession");
  });
});
