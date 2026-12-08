/** Page navigation only. Private fragments stay in the browser and never enter a payload. */
export function pageLanguageHref(pathname: string, search: string, hash: string, lang: "en" | "zh"): string {
  const params = new URLSearchParams(search);
  params.delete("mock");
  if (lang === "zh") params.set("lang", "zh"); else params.delete("lang");
  const query = params.toString();
  return `${pathname || "/"}${query ? `?${query}` : ""}${hash}`;
}

export const PAGE_LANGUAGE_EVENT = "edubridge:page-language";
export interface PageLanguageDetail { lang: "en" | "zh"; handled: boolean }
