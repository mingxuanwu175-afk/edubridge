"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { loadSession, sessionKeyFor, type Lang } from "@/hooks/useQuickCheck";
import { boardHref, explainHref, languageHref, misconceptionsHref, portfolioHref } from "@/lib/boards";
import {
  LAST_BOARD_KEY,
  boardState,
  resumeTarget,
  rowAction,
  type BoardState,
  type CellState,
  type HomeBoardVM,
  type HomeChrome,
} from "@/lib/home";
import { fillTemplate } from "@/lib/viewmodel";
import { useUsage } from "@/hooks/useUsage";
import { homeImageModel } from "@/lib/progress-image";
import { SaveProgressImage } from "./SaveProgressImage";
import { PAGE } from "@/lib/track";

const LETTERS = ["A", "B", "C", "D"] as const;
const GROUP_KEY = { A: "group_a", B: "group_b", C: "group_c", D: "group_d" } as const;

const cellClass: Record<CellState, string> = {
  satisfied: "bg-green-600 dark:bg-green-500",
  uncertain: "bg-amber-500",
  missing: "bg-white shadow-[inset_0_0_0_1.5px_#a3a3a3] dark:bg-neutral-950 dark:shadow-[inset_0_0_0_1.5px_#525252]",
  none: "bg-neutral-200 dark:bg-neutral-800",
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

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <span className="text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">EduBridge</span>
        <button
          type="button"
          onClick={() => {
            const next: Lang = lang === "zh" ? "en" : "zh";
            setLang(next);
            window.history.replaceState(null, "", languageHref(window.location.search, next));
          }}
          className="shrink-0 text-sm text-neutral-500 underline-offset-2 hover:underline"
        >
          {lang === "zh" ? "English" : "中文"}
        </button>
      </div>

      <main className="mt-6 flex flex-col gap-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 text-balance sm:text-[28px] dark:text-neutral-50">{c.title}</h1>
          <p className="mt-1.5 text-[15px] leading-relaxed text-neutral-500">{c.subtitle}</p>
          <a href={misconceptionsHref(lang)} className="mt-2 inline-block text-sm text-blue-700 underline-offset-2 hover:underline dark:text-blue-400">
            {ui.explain.misconceptions_link}
          </a>
        </header>

        {resume && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-50 px-5 py-4 dark:bg-blue-950/40">
            <div>
              <p className="text-xs text-neutral-500">{c.resume_heading}</p>
              <p className="mt-0.5 font-semibold text-neutral-900 dark:text-neutral-100">
                {resume.board.id} · {resume.board.name[lang]}
              </p>
              <p className="mt-0.5 text-[13px] text-neutral-500">{resume.left === 1 ? c.left_one : fillTemplate(c.left_template, { count: String(resume.left) })}</p>
            </div>
            <a
              href={boardHref(resume.board.id, lang)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {c.resume_button}
            </a>
          </section>
        )}

        <section className="rounded-xl border-2 border-neutral-300 p-5 dark:border-neutral-700">
          <h2 className="text-[17px] font-semibold text-neutral-900 dark:text-neutral-100">{ui.portfolio.title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{ui.portfolio.subtitle}</p>
          <div className="mt-4">
            <a
              href={portfolioHref(lang)}
              className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {c.portfolio_button}
            </a>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-neutral-400">{ui.portfolio.fileNote}</p>
        </section>

        <ul className="flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-xs text-neutral-500">
          {(["satisfied", "uncertain", "missing", "none"] as const).map((k) => (
            <li key={k} className="flex items-center gap-1.5">
              <Square state={k} title="" />
              {c[`legend_${k}` as const]}
            </li>
          ))}
        </ul>

        {/* F10 (PRD 4.4): only parts scanned in this browser, each with its own count; never a total */}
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
        />

        {LETTERS.map((letter) => (
          <section key={letter} className="flex flex-col gap-2.5">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              <em className="mr-1.5 font-medium not-italic text-neutral-400">{letter}</em>
              {c[GROUP_KEY[letter]]}
            </h2>
            <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
              {chrome.boards
                .filter((b) => b.letter === letter)
                .map((b) => (
                  <Row key={b.id} board={b} state={states[b.id]} lang={lang} copy={c} progressTemplate={ui.progressTemplate} explainLabel={ui.explain.row_link} />
                ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="mt-10 border-t border-neutral-200 pt-4 text-xs leading-relaxed text-neutral-400 dark:border-neutral-800">{c.footer}</footer>
    </div>
  );
}

const rowBase =
  "grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1 border-t border-neutral-200 px-4 py-3.5 first:border-t-0 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto] dark:border-neutral-800";

function Row({
  board,
  state,
  lang,
  copy,
  progressTemplate,
  explainLabel,
}: {
  board: HomeBoardVM;
  state: BoardState;
  lang: Lang;
  copy: HomeChrome["en"]["copy"];
  progressTemplate: string;
  explainLabel: string;
}) {
  const name = board.name[lang];
  // the explain-pages order: every row, the three unchecked ones included, carries a small
  // link to its explain page. It sits above the row's own stretched link, so links never nest.
  const explain = (
    <a
      href={explainHref(board.id, lang)}
      className="relative z-10 col-start-2 justify-self-start text-xs text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
    >
      {explainLabel}
    </a>
  );
  if (!board.checked) {
    return (
      <div className={`${rowBase} bg-neutral-50 dark:bg-neutral-900`}>
        <span className="text-[15px] font-semibold text-neutral-400">{board.id}</span>
        <span className="min-w-0 text-[15px] leading-snug text-neutral-400">{name}</span>
        <span className="col-start-2 text-xs text-neutral-500">{copy.off_note}</span>
        <span className="col-start-2 text-xs text-neutral-400 sm:col-start-3 sm:row-span-2 sm:row-start-1">{copy.off_tag}</span>
        {explain}
      </div>
    );
  }
  // a scanned row's count is the board page's own sentence; a board nobody scanned shows no number
  const count = state.scanned && !state.short ? fillTemplate(progressTemplate, { satisfied: String(state.satisfied), total: String(state.total) }) : "";
  const label = `${board.id} ${name}${count ? `, ${count}` : ""}`;
  return (
    <div className={`${rowBase} relative hover:bg-neutral-50 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-blue-600 dark:hover:bg-neutral-900`}>
      <a href={boardHref(board.id, lang)} aria-label={label} className="absolute inset-0 focus:outline-none" />
      <span aria-hidden="true" className="text-[15px] font-semibold text-neutral-500">
        {board.id}
      </span>
      <span aria-hidden="true" className="min-w-0 text-[15px] leading-snug text-neutral-900 dark:text-neutral-100">
        {name}
      </span>
      <span aria-hidden="true" className="col-start-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-500">
        <span className="inline-flex gap-1">
          {state.cells.map((cell, i) => (
            <Square key={board.checkpoints[i]} state={cell} title={board.checkpointNames[i]?.[lang] ?? ""} />
          ))}
        </span>
        {count}
      </span>
      <span
        aria-hidden="true"
        className="col-start-2 whitespace-nowrap text-[13px] font-medium text-blue-700 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:text-sm dark:text-blue-400"
      >
        {copy[`action_${rowAction(state)}` as const]}
      </span>
      {explain}
    </div>
  );
}
