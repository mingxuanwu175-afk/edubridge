"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const TOUR_HELP_EVENT = "edubridge:tour-help-menu";
export function closeTourHelp() {
  window.dispatchEvent(new CustomEvent(TOUR_HELP_EVENT, { detail: { open: false } }));
  document.querySelector<HTMLElement>("[data-tour-help-toggle]")?.focus({ preventScroll: true });
}
export function focusTourLauncher(entry: HTMLElement | null) {
  // A guide cleanup may close its auto-opened help menu in this same commit.
  const target = entry?.getClientRects().length && !entry.closest("[hidden], [inert], [data-help-panel]") ? entry : document.querySelector<HTMLElement>("[data-tour-help-toggle]");
  target?.focus({ preventScroll: true });
}

/** Start and resume have separate live hosts, including during header hydration. */
export function TourLaunch({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    let frame = 0;
    const bind = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = document.querySelector<HTMLElement>('[data-tour-launch][data-tour-host-ready="true"]');
        setHost(old => old === next ? old : next);
      });
    };
    const observer = new MutationObserver(bind);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-tour-host-ready"] }); bind();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return host ? createPortal(children, host) : null;
}

export function TourEntryIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 16h.01" /></svg>;
}
