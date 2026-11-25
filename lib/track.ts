import type { UsageEvent, UsageEventName } from "./types";

/**
 * The browser side of the anonymous usage statistics. One random id per browser, the only
 * thing this tool keeps in localStorage, and one per tab session. Sent with sendBeacon: no
 * retry, no error shown, nothing on the page waits for it, and every failure is silent.
 * Only behaviour is sent (lib/types.ts UsageEventSchema); no text the student wrote is
 * ever given to this module.
 */
export const ANON_KEY = "edubridge.anon.v1";
export const USAGE_SESSION_KEY = "edubridge.sessionid.v1";

/** The `n` of a visit: which kind of page was opened. */
export const PAGE = { home: 0, board: 1, portfolio: 2 } as const;

/** A tab whose storage cannot be read keeps one id for as long as the page lives. */
let memoryId: string | null = null;

function stored(store: () => Storage, key: string): string | null {
  try {
    const s = store();
    const have = s.getItem(key);
    if (have) return have;
    const made = crypto.randomUUID();
    s.setItem(key, made);
    return made;
  } catch {
    return null;
  }
}

/** The two ids. Without localStorage (private window, blocked) the session id stands for both. */
export function usageIds(): { anon: string; session: string } {
  const session = stored(() => sessionStorage, USAGE_SESSION_KEY) ?? (memoryId ??= crypto.randomUUID());
  return { anon: stored(() => localStorage, ANON_KEY) ?? session, session };
}

export function track(event: UsageEventName, board: string | null = null, n: number | null = null): void {
  try {
    if (typeof window === "undefined" || typeof navigator.sendBeacon !== "function") return;
    const body: UsageEvent = { ...usageIds(), event, board, n };
    navigator.sendBeacon("/api/event", new Blob([JSON.stringify(body)], { type: "application/json" }));
  } catch {
    // statistics never affect the page
  }
}
