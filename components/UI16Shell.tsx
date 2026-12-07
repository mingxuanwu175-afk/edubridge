"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HomeChrome } from "@/lib/home";
import { boardHref, explainHref, homeHref, misconceptionsHref, portfolioHref } from "@/lib/boards";
import styles from "./UI16Shell.module.css";

interface Props {
  home: HomeChrome;
  lang: "en" | "zh";
  current?: string;
  actions?: ReactNode;
  children: ReactNode;
}

/** Presentation only. The server supplies navigation labels, and each page owns its work. */
export function UI16Shell({ home, lang, current, actions, children }: Props) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLElement>(null);
  const copy = home[lang];
  useEffect(() => {
    if (!open) return;
    const focusable = () => Array.from(drawer.current?.querySelectorAll<HTMLElement>("a[href],button,summary") ?? [])
      .filter(element => element.getClientRects().length > 0);
    focusable()[0]?.focus();
    const close = () => {
      setOpen(false);
      trigger.current?.focus();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  const navigation = (
    <>
      <a href={homeHref(lang)} className={styles.homeLink} aria-current={!current ? "page" : undefined}>
        {copy.copy.back_link}
      </a>
      <nav aria-label={copy.copy.title}>
        {(["A", "B", "C", "D"] as const).map(letter => (
          <details key={letter} className={styles.group} open={current?.startsWith(letter) || (!current && letter === "A")}>
            <summary>{letter}<span>{copy.copy[`group_${letter.toLowerCase() as "a" | "b" | "c" | "d"}`]}</span></summary>
            {home.boards.filter(board => board.letter === letter).map(board => (
              <a key={board.id}
                href={board.checked ? boardHref(board.id, lang) : explainHref(board.id, lang)}
                className={`${styles.board} ${board.id === current ? styles.selected : ""}`}
                aria-current={board.id === current ? "page" : undefined}>
                <span className={styles.code}>{board.id}</span>
                <span>{board.name[lang]}{!board.checked && <small>{copy.explain.row_link} · {copy.copy.off_tag}</small>}</span>
              </a>
            ))}
          </details>
        ))}
      </nav>
      <div className={styles.tools}>
        <a href={portfolioHref(lang)}>{copy.portfolio.title}</a>
        {current && <a href={explainHref(current, lang)}>{copy.explain.row_link}</a>}
        <a href={misconceptionsHref(lang)}>{copy.explain.misconceptions_link}</a>
      </div>
    </>
  );

  return (
    <div lang={lang} className={styles.shell} data-ui16-shell>
      <header className={styles.topbar}>
        <a href={homeHref(lang)} className={styles.brand}>
          <span>EduBridge<small>IB MYP Design</small></span>
        </a>
        <div className={styles.actions}>
          {actions}
          <button ref={trigger} type="button" className={styles.menu}
            aria-expanded={open} aria-controls="ui16-navigation" onClick={() => setOpen(value => !value)}>
            {copy.copy.back_link}
          </button>
        </div>
      </header>
      <div className={styles.workspace}>
        {open && <button className={styles.backdrop} type="button" tabIndex={-1} aria-label={copy.copy.back_link} onClick={() => {
          setOpen(false); trigger.current?.focus();
        }} />}
        <aside ref={drawer} id="ui16-navigation" role={open ? "dialog" : undefined}
          aria-modal={open ? true : undefined} aria-label={copy.copy.title}
          className={`${styles.sidebar} ${open ? styles.open : ""}`}>
          {navigation}
        </aside>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
