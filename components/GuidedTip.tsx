"use client";

import { useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { tipPlacement, type TipPosition } from "@/lib/tip-placement";
import styles from "./GuidedTip.module.css";
import { StudioPaneContext, type StudioPane } from "./StudioPaneContext";
import { TOUR_HELP_EVENT, closeTourHelp } from "./TourLaunch";
import { useUIPresence } from "./UIInteraction";

export interface TipTarget { selector: string; slot?: string; last?: boolean; pane?: StudioPane }
interface Placement { stepId: string; host: HTMLElement | null; located: boolean; modal: boolean; position: TipPosition }
const initial: Placement = { stepId: "", host: null, located: false, modal: false, position: { side: "inline" } };
function visible(element: HTMLElement): boolean { const r = element.getBoundingClientRect(); return !element.closest("[hidden], [inert]") && !!element.getClientRects().length && r.width > 0 && r.height > 0; }

/** Both ordinary introductions and practice use this one non-modal anchor implementation. */
export function GuidedTip({ active, target, stepId, title, body, waiting, children, onHide, onShown }: {
  active: boolean; target: TipTarget; stepId: string; title: string; body: string; waiting: string;
  children: (located: boolean) => ReactNode; onHide: () => void; onShown?: () => void;
}) {
  const id = useId();
  const revealPane = useContext(StudioPaneContext);
  const fallback = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Placement>(initial);
  const shown = active && !place.modal;
  const present = useUIPresence(shown);
  const current = useRef(place), measure = useRef<() => void>(() => {}), resize = useRef<ResizeObserver | null>(null);
  const committed = useRef(place), confirmShown = useRef<() => void>(() => {});
  const callbacks = useRef({ onHide, onShown });
  useLayoutEffect(() => { callbacks.current = { onHide, onShown }; confirmShown.current(); }, [onHide, onShown]);
  const lastInput = useRef(0), composing = useRef(false);
  const update = (next: Placement) => {
    const old = current.current;
    if (old.stepId === next.stepId && old.host === next.host && old.located === next.located && old.modal === next.modal && JSON.stringify(old.position) === JSON.stringify(next.position)) return;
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
    let marked: HTMLElement | null = null, searched = true, scrolled = false, settledCorrection = false, paneRequested = false, helpRequested = false, disposed = false, previousWidth = 0, previousHeight = 0, shownFrame = 0;
    const isTyping = () => composing.current || Date.now() - lastInput.current < 1400 || ((window.visualViewport?.height ?? innerHeight) < innerHeight * .75 && document.activeElement?.matches("textarea,input,[contenteditable=true]"));
    const candidates = () => target.selector.split(",").flatMap(selector => Array.from(document.querySelectorAll<HTMLElement>(selector.trim())).filter(visible));
    const find = () => { const found = candidates(); return target.last ? found.at(-1) : found[0]; };
    const clearMark = () => { if (marked?.getAttribute("data-walkthrough-target") === id) { marked.removeAttribute("data-walkthrough-target"); marked.classList.remove(styles.target); } marked = null; };
    const confirm = () => {
      const placed = committed.current;
      // A new step/position must be committed before its actual DOM rect counts.
      if (disposed || placed !== current.current || placed.stepId !== stepId || !placed.located || placed.modal || document.querySelector("dialog:modal") || !find()) return;
      const rect = card.current?.getBoundingClientRect();
      const safeTop = (document.querySelector("[data-home-navigation]")?.getBoundingClientRect().bottom ?? 56) + 12;
      const vh = window.visualViewport?.height ?? innerHeight;
      // CSS layout may round a fractional top downward by less than one pixel.
      // Re-entry is intentional; consumers acknowledge the latest store idempotently.
      if (rect && rect.width > 0 && rect.height > 0 && rect.top + 1 >= safeTop && rect.bottom <= vh + 1) callbacks.current.onShown?.();
    };
    confirmShown.current = confirm;
    const run = () => {
      if (disposed) return;
      if (document.querySelector("dialog:modal")) { clearMark(); update({ ...current.current, modal: true }); return; }
      if (target.pane && revealPane && !paneRequested && !isTyping() && innerWidth < 1024) { paneRequested = true; revealPane(target.pane); }
      if (!find() && !helpRequested && !isTyping() && /data-tour-(practice-entry|entry|resume)/.test(target.selector)) {
        helpRequested = true;
        window.dispatchEvent(new CustomEvent(TOUR_HELP_EVENT, { detail: { open: true } }));
      }
      const anchor = find();
      if (!anchor) { clearMark(); update({ stepId, host: fallback.current, located: false, modal: false, position: { side: "inline" } }); return; }
      if (marked !== anchor) { clearMark(); marked = anchor; anchor.setAttribute("data-walkthrough-target", id); anchor.classList.add(styles.target); resize.current?.observe(anchor); }
      const vh = window.visualViewport?.height ?? innerHeight, vw = document.documentElement.clientWidth;
      if (vw !== previousWidth || (vh !== previousHeight && !isTyping())) { scrolled = false; settledCorrection = false; }
      previousWidth = vw; previousHeight = vh;
      const safeTop = (document.querySelector("[data-home-navigation]")?.getBoundingClientRect().bottom ?? 56) + 12;
      const headerTarget = !!anchor.closest("[data-home-navigation]");
      let rect = anchor.getBoundingClientRect();
      // A pane reveal can settle after the first scroll. Correct once after placement commits.
      const canAlign = !scrolled || (!settledCorrection && committed.current === current.current && committed.current.stepId === stepId);
      if (!headerTarget && canAlign && !isTyping() && (rect.top < safeTop || rect.bottom > vh - 220)) {
        if (scrolled) settledCorrection = true;
        scrolled = true; anchor.scrollIntoView({ block: "center", behavior: "instant" }); rect = anchor.getBoundingClientRect();
      }
      const size = { width: Math.min(320, vw - 32), height: card.current?.offsetHeight || 240 };
      const position = tipPlacement(rect, { width: vw, height: vh, safeTop, headerTarget }, size);
      const slots = target.slot ? Array.from(document.querySelectorAll<HTMLElement>(target.slot)).filter(node => {
        if (node.closest("[hidden], [inert], fieldset[disabled]")) return false;
        const closed = node.closest("details:not([open])");
        return (!closed || !!closed.querySelector("summary")?.contains(node)) && getComputedStyle(node).display !== "none";
      }) : [];
      const slot = target.last ? slots.at(-1) : slots[0];
      // Fixed geometry is in viewport coordinates; a transformed slot ancestor is not.
      const host = position.side === "inline" ? slot ?? fallback.current : document.body;
      const located = rect.bottom > (headerTarget ? 0 : safeTop) && rect.top < vh && (position.side !== "inline" || !!slot);
      update({ stepId, host, located, modal: false, position });
      if (position.side === "inline" && !scrolled && slot && !isTyping()) { scrolled = true; anchor.scrollIntoView({ block: "start", behavior: "instant" }); }
      cancelAnimationFrame(shownFrame); shownFrame = requestAnimationFrame(confirm);
    };
    measure.current = run;
    resize.current = new ResizeObserver(run);
    const ready = new MutationObserver(run);
    ready.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open", "hidden", "inert", "data-mobile-tab"] });
    // Waiting is bounded. Later real state changes or Show tips create a fresh attempt.
    const deadline = setTimeout(() => { searched = false; ready.disconnect(); run(); }, 3500);
    const input = () => { lastInput.current = Date.now(); };
    const startComposition = () => { composing.current = true; input(); };
    const endComposition = () => { composing.current = false; input(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !document.querySelector("dialog:modal")) callbacks.current.onHide(); };
    window.addEventListener("resize", run); window.addEventListener("scroll", run, true);
    window.visualViewport?.addEventListener("resize", run);
    document.addEventListener("input", input, true); document.addEventListener("keydown", escape);
    document.addEventListener("compositionstart", startComposition, true); document.addEventListener("compositionend", endComposition, true);
    const modal = new MutationObserver(() => { if (!searched) run(); });
    modal.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    run();
    return () => {
      disposed = true; cancelAnimationFrame(shownFrame); clearTimeout(deadline); ready.disconnect(); modal.disconnect(); resize.current?.disconnect(); resize.current = null;
      if (helpRequested) window.dispatchEvent(new CustomEvent(TOUR_HELP_EVENT, { detail: { open: false } }));
      window.removeEventListener("resize", run); window.removeEventListener("scroll", run, true); window.visualViewport?.removeEventListener("resize", run);
      document.removeEventListener("input", input, true); document.removeEventListener("keydown", escape); clearMark(); measure.current = () => {}; confirmShown.current = () => {};
      document.removeEventListener("compositionstart", startComposition, true); document.removeEventListener("compositionend", endComposition, true);
    };
  // stepId includes only actual UI phase/sequence, never student text.
  }, [active, target.selector, target.slot, target.last, target.pane, revealPane, stepId, id]);

  useLayoutEffect(() => {
    committed.current = place;
    if (!active) return;
    confirmShown.current();
    const frame = requestAnimationFrame(() => measure.current());
    return () => cancelAnimationFrame(frame);
  }, [place, active, stepId]);

  useEffect(() => () => { current.current = initial; }, []);
  const panel = present ? <div ref={bindCard} data-walkthrough-tip data-ui-open={shown} inert={!shown} aria-hidden={!shown} data-located={place.located} data-side={place.position.side}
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
  useEffect(() => {
    if (!show) return;
    let frame = 0;
    // Suspense may replace HomeMark after this guide mounts. A portal must
    // follow the live host, including a replacement while tips stay collapsed.
    const bind = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const live = document.querySelector<HTMLElement>('[data-tour-resume][data-tour-host-ready="true"]');
        setHost(previous => previous === live ? previous : live);
      });
    };
    const observer = new MutationObserver(bind);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-tour-host-ready"] });
    bind();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [show]);
  return show && host ? createPortal(<button type="button" className={styles.resume} onClick={() => { closeTourHelp(); onShow(); }}>{label}</button>, host) : null;
}
