export type BrowserScope = "tutorial" | undefined;
export const TUTORIAL_PREFIX = "edubridge.tutorial.v1:";
export const TUTORIAL_MARK_KEY = "edubridge.tutorial-status.v1";

export function scopedKey(key: string, scope?: BrowserScope): string {
  return scope === "tutorial" ? `${TUTORIAL_PREFIX}${key}` : key;
}

/** Only this namespace: never fall back to clearing ordinary board data. */
export function clearTutorial(): void {
  try {
    const keys = Array.from({ length: sessionStorage.length }, (_, index) => sessionStorage.key(index));
    for (const key of keys) if (key?.startsWith(TUTORIAL_PREFIX)) sessionStorage.removeItem(key);
    localStorage.removeItem(TUTORIAL_MARK_KEY);
  } catch { /* blocked storage leaves the current page usable */ }
}

export function markTutorial(status: "done" | "skipped"): void {
  try { localStorage.setItem(TUTORIAL_MARK_KEY, status); } catch { /* optional invitation */ }
}
