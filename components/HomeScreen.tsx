"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { loadSession, sessionKeyFor, type Lang } from "@/hooks/useQuickCheck";
import { boardHref, portfolioHref } from "@/lib/boards";
import { LAST_BOARD_KEY, boardState, pathStop, resumeTarget, type BoardState, type HomeChrome } from "@/lib/home";
import { fillTemplate } from "@/lib/viewmodel";
import { useUsage } from "@/hooks/useUsage";
import { homeImageModel } from "@/lib/progress-image";
import { SaveProgressImage } from "./SaveProgressImage";
import { HomePath } from "./HomePath";
import { TutorialInvitation } from "./TutorialInvitation";
import { OrientationTour } from "./OrientationTour";
import { MetadataSync } from "./MetadataSync";
import { usePageLanguage } from "./usePageLanguage";
import { PAGE } from "@/lib/track";
import styles from "./HomeStudio.module.css";

function readStored(ids: readonly string[]): string {
  try { return JSON.stringify({ last: sessionStorage.getItem(LAST_BOARD_KEY), s: ids.map(id => sessionStorage.getItem(sessionKeyFor(id))) }); } catch { return ""; }
}
const noSubscribe = () => () => {};
const tones = { satisfied: "bg-ok", uncertain: "bg-unc", missing: "border border-miss bg-card", none: "bg-unchecked" };

export function HomeScreen({ chrome, initialLang }: { chrome: HomeChrome; initialLang: Lang }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  usePageLanguage(setLang); useUsage(PAGE.home);
  const ui = chrome[lang], c = ui.copy;
  const ids = useMemo(() => chrome.boards.filter(board => board.checked).map(board => board.id), [chrome.boards]);
  const stored = useSyncExternalStore(noSubscribe, () => readStored(ids), () => "");
  const { states, last } = useMemo(() => {
    const out: Record<string, BoardState> = {};
    for (const b of chrome.boards) out[b.id] = boardState(b, b.checked && stored ? loadSession(b.id, lang) : null);
    let lastBoard: string | null = null;
    try { lastBoard = stored ? (JSON.parse(stored) as { last: string | null }).last : null; } catch { /* no saved board */ }
    return { states: out, last: lastBoard };
  }, [chrome.boards, stored, lang]);
  const resume = resumeTarget(last, chrome.boards, states), here = pathStop(resume, chrome.boards, states);
  return <main lang={lang} className={styles.overview}>
    <MetadataSync title="EduBridge" description={ui.refresh["meta.home"]} lang={lang} />
    <OrientationTour scope="home" copy={ui.refresh} refreshKey={lang} steps={[
      { id: "boards", title: c.title, body: ui.refresh["tour.homeBoards"], target: { selector: "[data-node]" } },
      { id: "portfolio", title: ui.portfolio.title, body: ui.refresh["tour.homePortfolio"], target: { selector: '[data-tour="home-portfolio"]' } },
      { id: "practice", title: ui.refresh["tutorial.entry"], body: ui.refresh["tour.practiceOffer"], target: { selector: "[data-tour-practice-entry]" } },
      { id: "home", title: ui.refresh["nav.home"], body: ui.refresh["nav.homeAria"], target: { selector: "[data-home-navigation] a" } },
      { id: "replay", title: ui.refresh["tour.entry"], body: ui.refresh["tour.orientationComplete"], target: { selector: '[data-tour-entry="home"]' } },
    ]} />
    <header className={styles.hero}>
      <div className={styles.intro}><h1>{c.title}</h1><p>{c.subtitle}</p><TutorialInvitation lang={lang} copy={ui.refresh} /></div>
      <section className={styles.portfolio}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 22h8m-4-4v4M7 8h10M7 12h6" /></svg>
        <h2>{ui.portfolio.title}</h2><p>{ui.portfolio.subtitle}</p>
        <a data-tour="home-portfolio" className="btn btn-primary" href={portfolioHref(lang)}>{c.portfolio_button}</a>
        <p className={styles.fileNote}>{ui.portfolio.fileNote}</p>
      </section>
    </header>
    {resume && <section className={styles.resumeCard}><div><h2>{ui.refresh["home.continue"]}</h2><p>{resume.board.id} · {resume.board.name[lang]}</p><span>{resume.left === 1 ? c.left_one : fillTemplate(c.left_template, { count: resume.left })}</span></div><a className="btn btn-secondary" href={boardHref(resume.board.id, lang)}>{c.resume_button}</a></section>}
    <div className={styles.legendToolbar}>
      <ul>{(["satisfied", "uncertain", "missing", "none"] as const).map(kind => <li key={kind}><span className={tones[kind]} />{c[`legend_${kind}`]}</li>)}</ul>
      <SaveProgressImage model={homeImageModel(chrome.boards, states, lang, { title: c.title, progressTemplate: ui.progressTemplate, footer: ui.progressImage.footer, legend: { satisfied: c.legend_satisfied, uncertain: c.legend_uncertain, missing: c.legend_missing } })} label={ui.progressImage.home_button} note={ui.progressImage.note} failed={ui.progressImage.failed} fileName="edubridge-progress.png" asButton />
    </div>
    <HomePath boards={chrome.boards} states={states} lang={lang} copy={c} progressTemplate={ui.progressTemplate} explainLabel={ui.explain.row_link} hereId={here} />
    <footer className={styles.footer}>{c.footer}</footer>
  </main>;
}
