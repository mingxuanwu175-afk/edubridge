/**
 * A2 fix round 1, U7: the title the browser tab takes when the student switches
 * language on the page. The server sets it once, from the URL's language
 * (app/page.tsx generateMetadata); the in-page switch changes the reducer and
 * the URL, so a board that declares a title in each language (A2) gets its own
 * title for the new language here. A board that declares none (A1) has no
 * `tabTitle` in its chrome, and its tab keeps app/layout.tsx's line.
 * Client-safe: it reads only the chrome the server assembled (lib/chrome.ts).
 */
export function tabTitleFor(chrome: Record<"en" | "zh", { tabTitle?: string }>, lang: "en" | "zh"): string | null {
  return chrome[lang].tabTitle ?? null;
}
