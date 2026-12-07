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
import { MetadataSync } from "./MetadataSync";
import { PortfolioImageHandoff } from "./PortfolioImageHandoff";
import styles from "./Workspace.module.css";

const primary =
  "btn btn-primary";
const secondary =
  "btn btn-secondary";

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
  // The layout panel, on the sort table and on the run list alike: with the file while it is
  // in memory, and with the result kept for this visit once it is not (after the page was left
  // and opened again). Keyed by screen so each drawing starts from the kept result.
  // Item 8: Start over leaves every part's draft and answers; the page now says so. It clears
  // the kept layout result too, so while there is one the line names it.
  const startOverNote = p.layoutResult ? c.start_over_note_layout : c.start_over_note;
  const layoutPanel =
    p.source === "pptx" && (p.layoutFile || p.layoutResult) ? (
      <PptxLayoutPanel key={p.screen} copy={ui.pptx.layout} file={p.layoutFile} saved={p.layoutResult} onResult={p.setLayoutResult} />
    ) : null;

  return (
    <div lang={p.lang} className={styles.workspace}>
      <MetadataSync title={`EduBridge — ${c.title}`} description={ui.refresh["meta.portfolio"]} lang={p.lang} />
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-black leading-tight text-ink sm:text-3xl">{c.title}</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted">{c.subtitle}</p>
          <a href={homeHref(p.lang)} className="btn btn-secondary mt-3">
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
          className="btn btn-secondary shrink-0"
        >
          {p.lang === "zh" ? "English" : "中文"}
        </button>
      </header>

      <div className="mt-5">
        {/* Red line 4: rendered on every screen; folded to one line away from the entry screen. */}
        <IntegrityNotice title={ui.integrity.title} body={ui.integrity.body} positioning={ui.integrity.positioning} compact showPositioning />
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
                {p.reading && <span className="text-sm text-muted">{ui.pptx.reading}</span>}
              </div>
              {p.error && (
                <p role="alert" className="mt-2 rounded-xl bg-danger-tint px-3 py-2 text-sm text-danger-ink">
                  {ui.pptx[`error_${p.error}`]}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="portfolio-paste" className="block text-sm font-bold text-ink">
                {c.paste_label}
              </label>
              <textarea
                id="portfolio-paste"
                value={p.paste}
                onChange={(e) => p.setPaste(e.target.value)}
                rows={10}
                className="field mt-1.5 w-full px-3 py-2 text-base leading-relaxed focus:border-focus"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={primary} disabled={!p.paste.trim()} onClick={() => void p.sortPaste()}>
                {c.sort_button}
              </button>
            </div>
            <p className="text-sm leading-relaxed text-muted">{c.file_note}</p>
            <p className="text-sm leading-relaxed text-muted">{ui.pptx.managebac_note}</p>
            <p className="text-sm leading-relaxed text-muted">{c.ai_sort_note}</p>
          </div>
        )}

        {p.screen === "sorting" && (
          <p role="status" className="text-sm text-muted">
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
            {layoutPanel}
            <div className="space-y-2">
              <button type="button" className={primary} disabled={p.toRun.length === 0} onClick={() => void p.run()}>
                {p.toRun.length === 1 ? c.run_button_one : fillTemplate(c.run_button_template, { n: String(p.toRun.length) })}
              </button>
              {p.replacing.length > 0 && (
                <p className="text-sm leading-relaxed text-muted">
                  {fillTemplate(c.replace_note_template, {
                    parts: p.replacing.map((id) => chrome.strands.find((s) => s.id === id)?.label[p.lang] ?? id).join(p.lang === "zh" ? "、" : ", "),
                  })}
                </p>
              )}
            </div>
            {/* Persona fix round 2026-12-04, item 5: the button that clears everything sits on its own
                line, well below the main one, with a full-height touch target: on a phone the two were
                side by side and a thumb's width apart. */}
            <div className="mt-6 border-t border-line pt-3">
              <button type="button" data-start-over className="py-2 text-sm text-muted underline-offset-2 hover:underline" onClick={p.startOver}>
                {c.start_over_button}
              </button>
              <p data-start-over-note className="text-sm leading-relaxed text-muted">{startOverNote}</p>
            </div>
          </>
        )}

        {p.screen === "results" && (
          <PortfolioRunList chrome={ui} lang={p.lang} rows={p.rows} skipped={skipped} onRetry={p.retry} onBack={() => p.setScreen("preview")} onStartOver={p.startOver} startOverNote={startOverNote} />
        )}
        {/* Persona fix round 2026-12-04b, item 3: the layout result stays under the run list too */}
        {p.screen === "results" && layoutPanel}
        {(p.screen === "preview" || p.screen === "results") && <PortfolioImageHandoff units={p.units} selectionOf={p.selectionOf} strands={chrome.strands} lang={p.lang} copy={ui} />}
      </main>

      <footer className="mt-12 border-t border-line pt-4 text-sm leading-relaxed text-muted">{ui.sessionNote}</footer>
    </div>
  );
}
