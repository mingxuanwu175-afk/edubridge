"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { tipPlacement, type TipPosition } from "@/lib/tip-placement";
import styles from "./GuidedTip.module.css";

export interface TipTarget { selector: string; slot?: string; last?: boolean }
interface Placement { host: HTMLElement | null; located: boolean; modal: boolean; position: TipPosition }
const initial: Placement = { host: null, located: false, modal: false, position: { side: "inline" } };
function visible(element: HTMLElement): boolean { const r = element.getBoundingClientRect(); return !!element.getClientRects().length && r.width > 0 && r.height > 0; }

/** Both ordinary introductions and practice use this one non-modal anchor implementation. */
export function GuidedTip({ active, target, stepId, title, body, waiting, children, onHide, onShown }: {
  active: boolean; target: TipTarget; stepId: string; title: string; body: string; waiting: string;
  children: (located: boolean) => ReactNode; onHide: () => void; onShown?: () => void;
}) {
  const id = useId();
  const fallback = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Placement>(initial);
  const current = useRef(place), measure = useRef<() => void>(() => {}), resize = useRef<ResizeObserver | null>(null);
  const callbacks = useRef({ onHide, onShown });
  useLayoutEffect(() => { callbacks.current = { onHide, onShown }; }, [onHide, onShown]);
  const shown = useRef(false), lastInput = useRef(0);
  const update = (next: Placement) => {
    const old = current.current;
    if (old.host === next.host && old.located === next.located && old.modal === next.modal && JSON.stringify(old.position) === JSON.stringify(next.position)) return;
    current.current = next; setPlace(next);
  };
  const bindCard = useCallback((node: HTMLDivElement | null) => {
    if (card.current) resize.current?.unobserve(card.current);
    card.current = node;
    if (node) resize.current?.observe(node);
    if (node) requestAnimationFrame(() => measure.current());
  }, []);

  useLayoutEffect(() => {
    if (!active) return;
    shown.current = false;
    let marked: HTMLElement | null = null, searched = true, scrolled = false, disposed = false, previousWidth = 0, previousHeight = 0;
    const isTyping = () => Date.now() - lastInput.current < 1400 || ((window.visualViewport?.height ?? innerHeight) < innerHeight * .75 && document.activeElement?.matches("textarea,input,[contenteditable=true]"));
    const candidates = () => target.selector.split(",").flatMap(selector => Array.from(document.querySelectorAll<HTMLElement>(selector.trim())).filter(visible));
    const find = () => { const found = candidates(); return target.last ? found.at(-1) : found[0]; };
    const clearMark = () => { if (marked?.getAttribute("data-walkthrough-target") === id) { marked.removeAttribute("data-walkthrough-target"); marked.classList.remove(styles.target); } marked = null; };
    const run = () => {
      if (disposed) return;
      if (document.querySelector("dialog:modal")) { clearMark(); update({ ...current.current, modal: true }); return; }
      const anchor = find();
      if (!anchor) { clearMark(); update({ host: fallback.current, located: false, modal: false, position: { side: "inline" } }); return; }
      if (marked !== anchor) { clearMark(); marked = anchor; anchor.setAttribute("data-walkthrough-target", id); anchor.classList.add(styles.target); resize.current?.observe(anchor); }
      const vh = window.visualViewport?.height ?? innerHeight, vw = document.documentElement.clientWidth;
      if (vw !== previousWidth || (vh !== previousHeight && !isTyping())) scrolled = false;
      previousWidth = vw; previousHeight = vh;
      const safeTop = (document.querySelector("[data-home-navigation]")?.getBoundingClientRect().bottom ?? 56) + 12;
      const headerTarget = !!anchor.closest("[data-home-navigation]");
      let rect = anchor.getBoundingClientRect();
      if (!headerTarget && !scrolled && !isTyping() && (rect.top < safeTop || rect.bottom > vh - 220)) {
        scrolled = true; anchor.scrollIntoView({ block: "center", behavior: "instant" }); rect = anchor.getBoundingClientRect();
      }
      const size = { width: Math.min(320, vw - 32), height: card.current?.getBoundingClientRect().height || 240 };
      const position = tipPlacement(rect, { width: vw, height: vh, safeTop, headerTarget }, size);
      const slots = target.slot ? Array.from(document.querySelectorAll<HTMLElement>(target.slot)).filter(node => {
        if (node.closest("[hidden], fieldset[disabled]")) return false;
        const closed = node.closest("details:not([open])");
        return (!closed || !!closed.querySelector("summary")?.contains(node)) && getComputedStyle(node).display !== "none";
      }) : [];
      const slot = target.last ? slots.at(-1) : slots[0];
      const host = slot ?? fallback.current;
      const located = rect.bottom > (headerTarget ? 0 : safeTop) && rect.top < vh && (position.side !== "inline" || !!slot);
      update({ host, located, modal: false, position });
      if (position.side === "inline" && !scrolled && slot && !isTyping()) { scrolled = true; anchor.scrollIntoView({ block: "start", behavior: "instant" }); }
      const shownRect = card.current?.getBoundingClientRect();
      if (located && !shown.current && shownRect && shownRect.top >= safeTop && shownRect.bottom <= vh && shownRect.width > 0) { shown.current = true; callbacks.current.onShown?.(); }
    };
    measure.current = run;
    resize.current = new ResizeObserver(run);
    const ready = new MutationObserver(run);
    ready.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open", "hidden"] });
    // Waiting is bounded. Later real state changes or Show tips create a fresh attempt.
    const deadline = setTimeout(() => { searched = false; ready.disconnect(); run(); }, 3500);
    const input = () => { lastInput.current = Date.now(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !document.querySelector("dialog:modal")) callbacks.current.onHide(); };
    window.addEventListener("resize", run); window.addEventListener("scroll", run, true);
    window.visualViewport?.addEventListener("resize", run);
    document.addEventListener("input", input, true); document.addEventListener("keydown", escape);
    const modal = new MutationObserver(() => { if (!searched) run(); });
    modal.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    run();
    return () => {
      disposed = true; clearTimeout(deadline); ready.disconnect(); modal.disconnect(); resize.current?.disconnect(); resize.current = null;
      window.removeEventListener("resize", run); window.removeEventListener("scroll", run, true); window.visualViewport?.removeEventListener("resize", run);
      document.removeEventListener("input", input, true); document.removeEventListener("keydown", escape); clearMark(); measure.current = () => {};
    };
  // stepId includes only actual UI phase/sequence, never student text.
  }, [active, target.selector, target.slot, target.last, stepId, id]);

  useEffect(() => () => { current.current = initial; }, []);
  const panel = active && !place.modal ? <div ref={bindCard} data-walkthrough-tip data-located={place.located} data-side={place.position.side}
    className={`${styles.tip} ${place.position.side === "inline" ? styles.inline : styles.fixed}`}
    style={place.position.side === "inline" ? undefined : { top: place.position.top, left: place.position.left, "--tour-arrow": `${place.position.arrow}px` } as CSSProperties}
    role="region" aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>{title}</h2><p aria-live="polite">{place.located ? body : waiting}</p>
    <div className={styles.actions}>{children(place.located)}</div>
  </div> : null;
  return <><div ref={fallback} data-walkthrough-fallback style={{ display: "contents" }} />{place.host ? createPortal(panel, place.host) : panel}</>;
}

export function TourResume({ visible: show, label, onShow }: { visible: boolean; label: string; onShow: () => void }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => { const frame = requestAnimationFrame(() => setHost(document.querySelector<HTMLElement>("[data-tour-resume]"))); return () => cancelAnimationFrame(frame); }, []);
  return show && host ? createPortal(<button type="button" className={styles.resume} onClick={onShow}>{label}</button>, host) : null;
}
