"use client";

import { useEffect, useState } from "react";

const controls = 'button, summary, a[href], [role="button"], [role="tab"], label:has(input:is([type="checkbox"], [type="radio"]))';
export const UI_EXIT_MS = 120;

/** Presentation only: never intercept input, submission, composition or focus. */
export function UIInteraction() {
  useEffect(() => {
    const root = document.documentElement;
    let pressed: HTMLElement | null = null;
    const release = () => { pressed?.removeAttribute("data-ui-pressed"); pressed = null; };
    const pointer = (event: PointerEvent) => {
      root.dataset.uiInput = "pointer";
      release();
      if (!event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>(controls);
      if (!target || target.matches(':disabled, [aria-disabled="true"]') || target.closest('[inert], [hidden], fieldset:disabled')) return;
      // Running-text links keep their inline reading/selection behavior.
      if (target instanceof HTMLAnchorElement && getComputedStyle(target).display === "inline") return;
      target.dataset.uiControl = "true";
      target.dataset.uiPressed = "true";
      pressed = target;
    };
    const keyboard = () => { release(); root.dataset.uiInput = "keyboard"; };
    root.dataset.uiInput = "keyboard";
    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("pointerup", release, true);
    document.addEventListener("pointercancel", release, true);
    document.addEventListener("keydown", keyboard, true);
    window.addEventListener("blur", release);
    return () => {
      release();
      document.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("pointerup", release, true);
      document.removeEventListener("pointercancel", release, true);
      document.removeEventListener("keydown", keyboard, true);
      window.removeEventListener("blur", release);
      delete root.dataset.uiInput;
    };
  }, []);
  return null;
}

export function pointerMotionEnabled(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.uiInput === "pointer" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Retain only the closing paint. Consumers make it inert immediately. */
export function useUIPresence(open: boolean): boolean {
  const [state, setState] = useState({ open, retained: open });
  if (state.open !== open) {
    setState({ open, retained: open || (state.retained && pointerMotionEnabled()) });
  }
  useEffect(() => {
    if (state.open || !state.retained) return;
    const timer = setTimeout(() => setState(previous => previous.open ? previous : { open: false, retained: false }), UI_EXIT_MS);
    return () => clearTimeout(timer);
  }, [state.open, state.retained]);
  return open || state.retained;
}
