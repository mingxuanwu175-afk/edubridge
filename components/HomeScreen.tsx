"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { loadSession, sessionKeyFor, type Lang } from "@/hooks/useQuickCheck";
import { boardHref, languageHref, misconceptionsHref, portfolioHref } from "@/lib/boards";
import {
  LAST_BOARD_KEY,
  boardState,
  pathStop,
  resumeTarget,
  type BoardState,
  type CellState,
  type HomeChrome,
} from "@/lib/home";
import { fillTemplate } from "@/lib/viewmodel";
import { useUsage } from "@/hooks/useUsage";
import { homeImageModel } from "@/lib/progress-image";
import { SaveProgressImage } from "./SaveProgressImage";
import { HomePath } from "./HomePath";
import { TutorialInvitation } from "./TutorialInvitation";
import { OrientationTour } from "./OrientationTour";
import { MetadataSync } from "./MetadataSync";
import { PAGE } from "@/lib/track";


const cellClass: Record<CellState, string> = {
  satisfied: "bg-ok",
  uncertain: "bg-unc",
  missing: "border-2 border-miss bg-card",
  none: "bg-unchecked",
};

function Square({ state, title }: { state: CellState; title: string }) {
  return <span title={title || undefined} className={`inline-block size-3.5 shrink-0 rounded-[3px] ${cellClass[state]}`} />;
}

/** What this browser holds for every board: one string, so it can be a store snapshot. */
function readStored(ids: readonly string[]): string {
  try {
    return JSON.stringify({ last: sessionStorage.getItem(LAST_BOARD_KEY), s: ids.map((id) => sessionStorage.getItem(sessionKeyFor(id))) });
  } catch {
    return "";
  }
}

const noSubscribe = () => () => {};

/**
 * The home page: every part on one page, one row each, one square per checkpoint, read from
 * this browser's own sessions. The client gets rendering-ready data only (lib/home-chrome.ts)
 * and never imports a content pack (architecture invariant 1). Squares show the official
 * layer only; a board nobody has scanned is grey, whatever its draft holds. The only count
 * on the page is a board's own, in the board page's own sentence (DESIGN_LAWS §七): nothing
 * adds boards together.
 */
export function HomeScreen({ chrome, initialLang }: { chrome: HomeChrome; initialLang: Lang }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  useUsage(PAGE.home);
  const ui = chrome[lang];
  const c = ui.copy;
  const ids = useMemo(() => chrome.boards.filter((b) => b.checked).map((b) => b.id), [chrome.boards]);
  const stored = useSyncExternalStore(
    noSubscribe,
    () => readStored(ids),
    () => ""
  );

  const { states, last } = useMemo(() => {
    const out: Record<string, BoardState> = {};
    for (const b of chrome.boards) out[b.id] = boardState(b, b.checked && stored ? loadSession(b.id, lang) : null);
    let lastBoard: string | null = null;
    try {
      lastBoard = stored ? (JSON.parse(stored) as { last: string | null }).last : null;
    } catch {
      lastBoard = null;
    }
    return { states: out, last: lastBoard };
  }, [chrome.boards, stored, lang]);

  const resume = resumeTarget(last, chrome.boards, states);
  const here = pathStop(resume, chrome.boards, states);

  const switchLang = () => {
    const next: Lang = lang === "zh" ? "en" : "zh";
    setLang(next);
    window.history.replaceState(null, "", languageHref(window.location.search, next));
  };
  const langLabel = lang === "zh" ? "English" : "中文";
  const navItem = "block rounded-xl border-2 px-3.5 py-3 text-[15px] font-extrabold";
  const navOff = `${navItem} border-transparent text-muted hover:bg-field`;

  const resumeCard = resume && (
    <section className="card px-5 py-4">
      <h2 className="text-lg font-black text-ink">{c.resume_heading}</h2>
      <p className="mt-1 font-extrabold text-ink">
        {resume.board.id} · {resume.board.name[lang]}
      </p>
      <p className="mt-0.5 text-sm text-muted">{resume.left === 1 ? c.left_one : fillTemplate(c.left_template, { count: String(resume.left) })}</p>
      <a href={boardHref(resume.board.id, lang)} className="btn btn-primary mt-3.5 w-full">
        {c.resume_button}
      </a>
    </section>
  );
  const portfolioCard = (
    <section className="card px-5 py-4">
      <h2 className="text-lg font-black text-ink">{ui.portfolio.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{ui.portfolio.subtitle}</p>
      <a data-tour="home-portfolio" href={portfolioHref(lang)} className="btn btn-primary mt-3.5 w-full">
        {c.portfolio_button}
      </a>
      <p className="mt-3 text-sm leading-relaxed text-muted">{ui.portfolio.fileNote}</p>
    </section>
  );
  // F10 (PRD 4.4): only parts scanned in this browser, each with its own count; never a total
  const saveImage = (
    <SaveProgressImage
      model={homeImageModel(chrome.boards, states, lang, {
        title: c.title,
        progressTemplate: ui.progressTemplate,
        footer: ui.progressImage.footer,
        legend: { satisfied: c.legend_satisfied, uncertain: c.legend_uncertain, missing: c.legend_missing },
      })}
      label={ui.progressImage.home_button}
      note={ui.progressImage.note}
      failed={ui.progressImage.failed}
      fileName="edubridge-progress.png"
      asButton
    />
  );
  const legend = (
    <ul className="grid list-none grid-cols-2 gap-2 p-0 text-sm text-muted">
      {(["satisfied", "uncertain", "missing", "none"] as const).map((k) => (
        <li key={k} className="flex items-center gap-1.5">
          <Square state={k} title="" />
          {c[`legend_${k}` as const]}
        </li>
      ))}
    </ul>
  );
  const footer = <p className="text-sm leading-relaxed text-muted">{c.footer}</p>;
  // the side column's blocks; on narrower screens the same blocks sit above the path instead
  const side = (
    <>
      {resumeCard}
      {portfolioCard}
      {saveImage}
      {legend}
    </>
  );

  /*
   * Restyle addendum 2: three columns from 1100 px, two from 760 (the right column's blocks move
   * above the path), one below 760 (a top bar instead of the left column). Each block is
   * written once per layout it appears in; the copies a layout does not use are display:none,
   * so they are neither seen, read out nor reached with Tab.
   */
  return (
    <div lang={lang} className="flex w-full justify-center gap-12 px-4 min-[760px]:px-6">
      <MetadataSync title="EduBridge" description={ui.refresh["meta.home"]} lang={lang} />
      <nav className="sticky top-(--home-nav-height) hidden h-[calc(100dvh-var(--home-nav-height))] w-60 shrink-0 flex-col gap-1.5 border-r-2 border-line py-6 pr-4 min-[760px]:flex">
        <a href={portfolioHref(lang)} className={navOff}>
          {ui.portfolio.title}
        </a>
        <a href={misconceptionsHref(lang)} className={navOff}>
          {ui.explain.misconceptions_link}
        </a>
        <button type="button" onClick={switchLang} className={`${navOff} text-left`}>
          {langLabel}
        </button>
      </nav>

      <main className="w-full min-w-0 max-w-[600px] pb-20">
        <div className="flex items-center justify-end gap-4 pt-4 min-[760px]:hidden">
          <button type="button" onClick={switchLang} className="btn btn-secondary shrink-0">
            {langLabel}
          </button>
        </div>
        <header className="pt-6">
          <h1 className="text-[22px] font-black leading-tight text-ink text-balance">{c.title}</h1>
          <p className="mt-1 text-[15px] leading-relaxed text-muted">{c.subtitle}</p>
          <a href={misconceptionsHref(lang)} className="mt-2 inline-block text-sm font-bold text-link underline-offset-2 hover:underline min-[760px]:hidden">
            {ui.explain.misconceptions_link}
          </a>
        </header>
        <div className="mt-5 flex flex-col gap-4 min-[1100px]:hidden">{side}</div>
        <TutorialInvitation lang={lang} copy={ui.refresh} />
        <OrientationTour scope="home" copy={ui.refresh} refreshKey={lang} steps={[
          { id: "boards", title: c.title, body: ui.refresh["tour.homeBoards"], target: { selector: "button[data-node]" } },
          { id: "portfolio", title: ui.portfolio.title, body: ui.refresh["tour.homePortfolio"], target: { selector: '[data-tour="home-portfolio"]' } },
          { id: "practice", title: ui.refresh["tutorial.entry"], body: ui.refresh["tour.practiceOffer"], target: { selector: "[data-tour-practice-entry]" } },
          { id: "home", title: ui.refresh["nav.home"], body: ui.refresh["nav.homeAria"], target: { selector: "[data-home-navigation] a" } },
          { id: "replay", title: ui.refresh["tour.entry"], body: ui.refresh["tour.orientationComplete"], target: { selector: '[data-tour-entry="home"]' } },
        ]} />
        <HomePath
          boards={chrome.boards}
          states={states}
          lang={lang}
          copy={c}
          progressTemplate={ui.progressTemplate}
          explainLabel={ui.explain.row_link}
          hereId={here}
        />
        <footer className="mt-6 min-[1100px]:hidden">{footer}</footer>
      </main>

      <aside className="sticky top-0 hidden w-[330px] shrink-0 flex-col gap-4 self-start pt-6 min-[1100px]:flex">
        {side}
        {footer}
      </aside>
    </div>
  );
}
