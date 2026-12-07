import copy from "@/content/ui-refresh.json";

/** Server-assembled display copy; never read by a judgment builder. */
export type RefreshCopy = { [K in keyof typeof copy]: string };
export function refreshCopy(lang: "en" | "zh"): RefreshCopy {
  return Object.fromEntries(Object.entries(copy).map(([key, value]) => [key, value[lang]])) as RefreshCopy;
}
