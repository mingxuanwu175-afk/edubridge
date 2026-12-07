"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/track";

export const ACTIVE_EVERY_MS = 60_000;
const INTERACTIONS = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;

/**
 * One visit when a page opens, then "active" once a minute while the tab is in front and
 * the student did something in the last minute: how long a visit lasted, nothing else.
 */
export function useUsage(page: number, board: string | null = null, enabled = true) {
  const visited = useRef(false);
  useEffect(() => {
    if (!enabled) return;
    if (!visited.current) {
      visited.current = true;
      track("visit", board, page);
    }
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    for (const name of INTERACTIONS) window.addEventListener(name, touch, { passive: true });
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - last <= ACTIVE_EVERY_MS) track("active", board);
    }, ACTIVE_EVERY_MS);
    return () => {
      clearInterval(timer);
      for (const name of INTERACTIONS) window.removeEventListener(name, touch);
    };
  }, [page, board, enabled]);
}
