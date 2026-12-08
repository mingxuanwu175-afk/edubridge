"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { DEFAULT_BOARD, homeHref, misconceptionsHref, portfolioHref } from "@/lib/boards";
import { PAGE_LANGUAGE_EVENT, pageLanguageHref, type PageLanguageDetail } from "@/lib/ui-navigation";
import styles from "./HomeNavigation.module.css";

type NavCopy = { label: string; ariaLabel: string; overview?: string; portfolio?: string; pitfalls?: string; menu?: string; closeMenu?: string; primary?: string; language?: string; english?: string; chinese?: string; practice?: string };
export type HomeNavigationCopy = Record<"en" | "zh", NavCopy>;
type NavBoard = { id: string; name: Record<"en" | "zh", string> };
const subscribeHydration = () => () => {};
const clientHydrated = () => true;
const serverHydrated = () => false;

export function HomeMark({ lang, copy, pathname = "/", board = null }: { lang: "en" | "zh"; copy: NavCopy; pathname?: string; board?: NavBoard | null }) {
  const root = useRef<HTMLElement>(null), menuButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // A portal must wait for this exact Suspense header to hydrate, including replacements.
  const hydrated = useSyncExternalStore(subscribeHydration, clientHydrated, serverHydrated);
  const close = (focus = false) => { setOpen(false); if (focus) menuButton.current?.focus({ preventScroll: true }); };
  useLayoutEffect(() => {
    const header = root.current; if (!header) return;
    const update = () => document.documentElement.style.setProperty("--home-nav-height", `${Math.ceil(header.getBoundingClientRect().height)}px`);
    const observer = new ResizeObserver(update); observer.observe(header); update();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); close(true); } };
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !root.current?.contains(event.target)) close(); };
    document.addEventListener("keydown", key, true); document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", key, true); document.removeEventListener("pointerdown", outside); };
  }, [open]);
  const changeLanguage = (next: "en" | "zh") => {
    if (next === lang) return;
    const href = pageLanguageHref(window.location.pathname, window.location.search, window.location.hash, next);
    const detail: PageLanguageDetail = { lang: next, handled: false };
    window.dispatchEvent(new CustomEvent(PAGE_LANGUAGE_EVENT, { detail }));
    if (detail.handled) window.history.replaceState(null, "", href); else window.location.assign(href);
  };
  const links = <>
    <a href={homeHref(lang)} aria-current={pathname === "/" && !board ? "page" : undefined}>{copy.overview ?? copy.label}</a>
    {copy.portfolio && <a href={portfolioHref(lang)} aria-current={pathname === "/portfolio" ? "page" : undefined}>{copy.portfolio}</a>}
    {copy.pitfalls && <a href={misconceptionsHref(lang)} aria-current={pathname.includes("misconceptions") ? "page" : undefined}>{copy.pitfalls}</a>}
  </>;
  return <header ref={root} className={styles.bar} data-home-navigation>
    <div className={styles.inner}>
      <div className={styles.identity}>
        <a className={styles.brand} href={homeHref(lang)} aria-label={copy.ariaLabel} lang={lang}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H5V4Z" /><path d="M15 7h4v13h-4M8 8h3M8 11h3" /></svg>
          <span>EduBridge</span>
        </a>
        {board && <span className={styles.context} title={board.name[lang]}>{board.id}</span>}
      </div>
      <nav className={styles.desktopNav} aria-label={copy.primary}>{links}</nav>
      <div className={styles.actions}>
        <div className={styles.help}>
          <div data-tour-launch data-tour-host-ready={hydrated ? "true" : undefined} className={styles.launch} />
          <a className={styles.practiceFallback} data-tour-practice-entry href={`/tutorial${lang === "zh" ? "?lang=zh" : ""}`}>{copy.practice ?? copy.label}</a>
        </div>
        <div data-tour-resume data-tour-host-ready={hydrated ? "true" : undefined} className={styles.resume} />
        <div className={styles.languages} role="group" aria-label={copy.language}>
          <button type="button" aria-pressed={lang === "en"} onClick={() => changeLanguage("en")}>{copy.english}</button>
          <button type="button" aria-pressed={lang === "zh"} onClick={() => changeLanguage("zh")}>{copy.chinese}</button>
        </div>
        <button ref={menuButton} className={styles.menuButton} type="button" aria-label={open ? copy.closeMenu : copy.menu} aria-expanded={open} aria-controls="global-navigation-menu" onClick={() => setOpen(value => !value)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={open ? "m6 6 12 12M6 18 18 6" : "M4 6h16M4 12h16M4 18h16"} /></svg>
        </button>
      </div>
    </div>
    {open && <nav id="global-navigation-menu" className={styles.mobileNav} aria-label={copy.primary}>{links}</nav>}
  </header>;
}

export function HomeNavigation({ copy, boards = [] }: { copy: HomeNavigationCopy; boards?: NavBoard[] }) {
  const search = useSearchParams(), pathname = usePathname() ?? "/";
  const lang = search?.get("lang") === "zh" ? "zh" : "en";
  const id = pathname === "/tutorial" ? DEFAULT_BOARD : search?.get("board");
  const board = boards.find(item => item.id === id) ?? null;
  return <HomeMark lang={lang} copy={copy[lang]} pathname={pathname} board={board} />;
}
