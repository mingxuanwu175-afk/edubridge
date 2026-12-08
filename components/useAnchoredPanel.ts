"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject, type CSSProperties } from "react";

/** Non-modal UI layer: geometry follows its real trigger and never pushes the editor. */
export function useAnchoredPanel(open: boolean, root: RefObject<HTMLElement | null>, trigger: RefObject<HTMLButtonElement | null>, close: (restoreFocus: boolean) => void, requestedWidth: number) {
  const latestClose = useRef(close);
  useLayoutEffect(() => { latestClose.current = close; }, [close]);
  const [position, setPosition] = useState<CSSProperties>({ visibility: "hidden" });
  useLayoutEffect(() => {
    if (!open || !trigger.current) return;
    const measure = () => {
      const element = trigger.current; if (!element) return;
      const painted = element.getBoundingClientRect();
      // Pointer press scales paint only; placement uses the unscaled layout box.
      const widthAtRest = element.offsetWidth, heightAtRest = element.offsetHeight;
      const centerX = painted.left + painted.width / 2, centerY = painted.top + painted.height / 2;
      const rect = { left: centerX - widthAtRest / 2, right: centerX + widthAtRest / 2, top: centerY - heightAtRest / 2, bottom: centerY + heightAtRest / 2 };
      const vw = document.documentElement.clientWidth, vh = window.visualViewport?.height ?? innerHeight;
      const safeTop = (document.querySelector("[data-home-navigation]")?.getBoundingClientRect().bottom ?? 64) + 8;
      if (rect.bottom < safeTop || rect.top > vh) { latestClose.current(false); return; }
      const width = Math.max(0, Math.min(requestedWidth, vw - 32));
      const below = vh - rect.bottom - 24, above = rect.top - safeTop - 8;
      const upward = below < 200 && above > below;
      const maxHeight = Math.max(0, Math.min(560, upward ? above : below));
      const left = Math.max(16, Math.min(vw - width - 16, requestedWidth > 400 ? rect.right - width : rect.left));
      const originX = Math.max(0, Math.min(width, (rect.left + rect.right) / 2 - left));
      setPosition({ width, left, top: upward ? Math.max(safeTop, rect.top - maxHeight - 8) : Math.max(safeTop, rect.bottom + 8), maxHeight, visibility: "visible", "--popover-origin": `${originX}px ${upward ? "100%" : "0px"}`, "--popover-shift": upward ? "-4px" : "4px" } as CSSProperties);
    };
    measure(); window.addEventListener("resize", measure); window.addEventListener("scroll", measure, true);
    window.visualViewport?.addEventListener("resize", measure);
    return () => { window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); window.visualViewport?.removeEventListener("resize", measure); };
  }, [open, trigger, requestedWidth]);
  useEffect(() => {
    if (!open) return;
    const pointer = (event: PointerEvent) => { if (event.target instanceof Node && !root.current?.contains(event.target)) latestClose.current(false); };
    const keyboard = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); latestClose.current(true); } };
    document.addEventListener("pointerdown", pointer); document.addEventListener("keydown", keyboard, true);
    return () => { document.removeEventListener("pointerdown", pointer); document.removeEventListener("keydown", keyboard, true); };
  }, [open, root]);
  return position;
}
