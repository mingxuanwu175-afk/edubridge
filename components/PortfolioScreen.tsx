"use client";

import { useRef } from "react";
import { usePortfolio } from "@/hooks/usePortfolio";
import type { Lang } from "@/hooks/useQuickCheck";
import { homeHref } from "@/lib/boards";
import { useUsage } from "@/hooks/useUsage";
import { PAGE } from "@/lib/track";
import { fillTemplate } from "@/lib/viewmodel";
import type { PortfolioChrome } from "@/lib/portfolio-view";
import { IntegrityNotice } from "./IntegrityNotice";
import { PortfolioSortTable } from "./PortfolioSortTable";
import { PptxLayoutPanel } from "./PptxLayoutPanel";
import { PortfolioRunList } from "./PortfolioRunList";

const primary =
  "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 dark:bg-blue-500 dark:hover:bg-blue-600";
const secondary =
  "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200";

/**
 * The whole-portfolio page: choose a .pptx or paste the whole text, see where each page
 * went, then check every part that is registered. The client receives rendering-ready
 * data only (lib/portfolio-chrome.ts): it never imports a content pack.
 */
export function PortfolioScreen({ chrome, initialLang }: { chrome: PortfolioChrome; initialLang: Lang }) {
  const p = usePortfolio(chrome, initialLang);
  useUsage(PAGE.portfolio);
  const file = useRef<HTMLInputElement>(null);
  const ui = chrome[p.lang];
  const c = ui.copy;
  const skipped = chrome.strands.filter((s) => !s.scanned && (p.texts[s.id] ?? "").trim().length > 0);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">{c.title}</h1>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">{c.subtitle}</p>
          <a href={homeHref(p.lang)} className="mt-2 inline-block text-sm text-blue-700 underline-offset-2 hover:underline dark:text-blue-400">
            {ui.homeBackLink}
          </a>
        </div>
        <button
          type="button"
          onClick={() => {
            const next = p.lang === "zh" ? "en" : "zh";
            p.setLang(next);
            window.history.replaceState(null, "", next === "zh" ? "/portfolio?lang=zh" : "/portfolio");
          }}
          className="shrink-0 text-sm text-neutral-500 underline-offset-2 hover:underline"
        >
          {p.lang === "zh" ? "English" : "中文"}
        </button>
      </header>

      <div className="mt-5">
        {/* Red line 4: rendered on every screen; folded to one line away from the entry screen. */}
        <IntegrityNotice title={ui.integrity.title} body={ui.integrity.body} positioning={ui.integrity.positioning} compact={p.screen !== "entry"} />
      </div>

      <main className="mt-8 space-y-6">
        {p.screen === "entry" && (
          <div className="space-y-4">
            <div aria-busy={p.reading}>
              <input
                ref={file}
                type="file"
                accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                className="hidden"
                onChange={(e) => void p.chooseFile(e.target.files?.[0])}
              />
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={secondary} disabled={p.reading} onClick={() => file.current?.click()}>
                  {ui.pptx.choose_button}
                </button>
                {p.reading && <span className="text-sm text-neutral-500">{ui.pptx.reading}</span>}
              </div>
              {p.error && (
                <p role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                  {ui.pptx[`error_${p.error}`]}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="portfolio-paste" className="block text-sm font-medium text-neutral-800 dark:text-neutral-200">
                {c.paste_label}
              </label>
              <textarea
                id="portfolio-paste"
                value={p.paste}
                onChange={(e) => p.setPaste(e.target.value)}
                rows={10}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm leading-relaxed text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={primary} disabled={!p.paste.trim()} onClick={() => void p.sortPaste()}>
                {c.sort_button}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-neutral-500">{c.file_note}</p>
            <p className="text-xs leading-relaxed text-neutral-500">{ui.pptx.managebac_note}</p>
            <p className="text-xs leading-relaxed text-neutral-500">{c.ai_sort_note}</p>
          </div>
        )}

        {p.screen === "sorting" && (
          <p role="status" className="text-sm text-neutral-600 dark:text-neutral-400">
            {c.sorting}
          </p>
        )}

        {p.screen === "preview" && p.source && (
          <>
            <PortfolioSortTable
              chrome={ui}
              lang={p.lang}
              strands={chrome.strands}
              units={p.units}
              source={p.source}
              blank={p.blank}
              images={p.images}
              sortFailed={p.sortFailed}
              texts={p.texts}
              selectionOf={p.selectionOf}
              onSelect={p.setSelection}
              onAddPart={p.addPart}
            />
            {p.source === "pptx" && p.layoutFile && <PptxLayoutPanel copy={ui.pptx.layout} file={p.layoutFile} />}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={primary} disabled={p.toRun.length === 0} onClick={() => void p.run()}>
                  {p.toRun.length === 1 ? c.run_button_one : fillTemplate(c.run_button_template, { n: String(p.toRun.length) })}
                </button>
                <button type="button" className="text-sm text-neutral-600 underline-offset-2 hover:underline dark:text-neutral-400" onClick={p.startOver}>
                  {c.start_over_button}
                </button>
              </div>
              {p.replacing.length > 0 && (
                <p className="text-xs leading-relaxed text-neutral-500">
                  {fillTemplate(c.replace_note_template, {
                    parts: p.replacing.map((id) => chrome.strands.find((s) => s.id === id)?.label[p.lang] ?? id).join(p.lang === "zh" ? "、" : ", "),
                  })}
                </p>
              )}
            </div>
          </>
        )}

        {p.screen === "results" && (
          <PortfolioRunList chrome={ui} lang={p.lang} rows={p.rows} skipped={skipped} onRetry={p.retry} onBack={() => p.setScreen("preview")} onStartOver={p.startOver} />
        )}
      </main>

      <footer className="mt-12 border-t border-neutral-200 pt-4 text-xs leading-relaxed text-neutral-500 dark:border-neutral-800">{ui.sessionNote}</footer>
    </div>
  );
}
