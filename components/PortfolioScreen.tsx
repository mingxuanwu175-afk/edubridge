"use client";

import { useRef, useState } from "react";
import { usePortfolio } from "@/hooks/usePortfolio";
import type { Lang } from "@/hooks/useQuickCheck";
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
import { usePageLanguage } from "./usePageLanguage";
import styles from "./PortfolioStudio.module.css";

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
  usePageLanguage((next) => p.setLang(next));
  useUsage(PAGE.portfolio);
  const file = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [invalidDrop, setInvalidDrop] = useState(false);
  const [inputMode, setInputMode] = useState<"pptx" | "paste">("pptx");
  const ui = chrome[p.lang];
  const c = ui.copy;
  const stage = p.screen === "entry" ? 0 : p.screen === "results" ? 2 : 1;
  const stages = [ui.refresh["portfolio.importStage"], ui.refresh["portfolio.mappingStage"], ui.refresh["portfolio.resultsStage"]];
  const chooseFile = (selected: File | undefined) => {
    // A cancelled chooser must leave the previous sorting and every board's draft alone.
    if (!selected) return;
    setInvalidDrop(false);
    void p.chooseFile(selected);
  };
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
    <div lang={p.lang} className={styles.page}>
      <MetadataSync title={`EduBridge — ${c.title}`} description={ui.refresh["meta.portfolio"]} lang={p.lang} />
      <header className={styles.heading}>
        <h1>{c.title}</h1>
        <p>{c.subtitle}</p>
      </header>

      <ol className={styles.steps} aria-label={c.title}>
        {stages.map((label, index) => (
          <li key={label} className={styles.step} data-active={stage === index} data-past={stage > index} aria-current={stage === index ? "step" : undefined}>
            <span className={styles.stepNumber} aria-hidden="true">{stage > index ? <svg viewBox="0 0 20 20" fill="none"><path d="m5 10 3.3 3.3L15 6.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg> : index + 1}</span>
            <span>{label}</span>
          </li>
        ))}
      </ol>

      <div className={styles.integrity}>
        {/* Red line 4: rendered on every screen; folded to one line away from the entry screen. */}
        <IntegrityNotice title={ui.integrity.title} body={ui.integrity.body} positioning={ui.integrity.positioning} compact showPositioning />
      </div>

      <main className={styles.main}>
        {p.screen === "entry" && (
          <section className={styles.importPanel} aria-busy={p.reading}>
            <div className={styles.inputTabs} role="tablist" aria-label={ui.refresh["portfolio.importStage"]}>
              {(["pptx", "paste"] as const).map((mode, index) => (
                <button key={mode} id={`portfolio-tab-${mode}`} type="button" role="tab" aria-selected={inputMode === mode} aria-controls={`portfolio-input-${mode}`} tabIndex={inputMode === mode ? 0 : -1} onClick={() => setInputMode(mode)} onKeyDown={(event) => {
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? "pptx" : event.key === "End" ? "paste" : index === 0 ? "paste" : "pptx";
                  setInputMode(next);
                  document.getElementById(`portfolio-tab-${next}`)?.focus();
                }}>
                  {ui.refresh[mode === "pptx" ? "portfolio.pptxTab" : "portfolio.textTab"]}
                </button>
              ))}
            </div>
            <div id="portfolio-input-pptx" role="tabpanel" aria-labelledby="portfolio-tab-pptx" hidden={inputMode !== "pptx"}>
              <input
                ref={file}
                type="file"
                accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                className="hidden"
                onChange={(e) => {
                  const selected = e.currentTarget.files?.[0];
                  // Clear only the native control, so picking the same file fires another change.
                  e.currentTarget.value = "";
                  chooseFile(selected);
                }}
              />
              <div className={styles.dropzone} data-dragging={dragging} data-reading={p.reading} onDragEnter={(event) => {
                event.preventDefault();
                if (p.reading || !event.dataTransfer.types.includes("Files")) return;
                dragDepth.current += 1;
                setDragging(true);
              }} onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = p.reading ? "none" : "copy"; }} onDragLeave={(event) => {
                event.preventDefault();
                dragDepth.current = Math.max(0, dragDepth.current - 1);
                if (!dragDepth.current) setDragging(false);
              }} onDrop={(event) => {
                event.preventDefault();
                dragDepth.current = 0;
                setDragging(false);
                if (p.reading) return;
                const selected = event.dataTransfer.files[0];
                if (!selected) return;
                if (!/\.pptx$/i.test(selected.name)) { setInvalidDrop(true); return; }
                chooseFile(selected);
              }}>
                <span className={styles.fileIcon} aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M18 4H8a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V12L18 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M18 4v8h8M11 18h10M11 22h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg></span>
                <h2>{ui.refresh["portfolio.dropPptx"]}</h2>
                <p>{ui.refresh["portfolio.localRead"]}</p>
                <button type="button" className={primary} disabled={p.reading} onClick={() => file.current?.click()}>{ui.pptx.choose_button}</button>
                {p.reading && <span role="status" className={styles.inlineStatus}><span className={styles.spinner} aria-hidden="true" />{ui.pptx.reading}</span>}
              </div>
              <p className={styles.note}>{ui.pptx.managebac_note}</p>
            </div>
            <div id="portfolio-input-paste" role="tabpanel" aria-labelledby="portfolio-tab-paste" hidden={inputMode !== "paste"} className={styles.pastePanel}>
              <label htmlFor="portfolio-paste" className={styles.inputLabel}>
                {c.paste_label}
              </label>
              <textarea
                id="portfolio-paste"
                value={p.paste}
                onChange={(e) => p.setPaste(e.target.value)}
                rows={10}
                className={`field ${styles.pasteInput}`}
              />
              <button type="button" className={primary} disabled={!p.paste.trim()} onClick={() => { setInvalidDrop(false); void p.sortPaste(); }}>
                {c.sort_button}
              </button>
            </div>
            {(invalidDrop || p.error) && <p role="alert" className={styles.error}>{invalidDrop ? ui.pptx.error_not_pptx : p.error && ui.pptx[`error_${p.error}`]}</p>}
            <div className={styles.importNotes}>
              <p>{c.file_note}</p>
              <p>{c.ai_sort_note}</p>
            </div>
            {p.reading && <button type="button" className={styles.textButton} onClick={p.startOver}>{c.start_over_button}</button>}
          </section>
        )}

        {p.screen === "sorting" && (
          <section className={styles.sortingPanel}>
            <p role="status" className={styles.inlineStatus}><span className={styles.spinner} aria-hidden="true" />{c.sorting}</p>
            <button type="button" className={secondary} onClick={p.startOver}>{c.start_over_button}</button>
            <p data-start-over-note className={styles.note}>{startOverNote}</p>
          </section>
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
            <div className={styles.runAction}>
              <button type="button" className={primary} disabled={p.toRun.length === 0} onClick={() => void p.run()}>
                {p.toRun.length === 1 ? c.run_button_one : fillTemplate(c.run_button_template, { n: String(p.toRun.length) })}
              </button>
              {p.replacing.length > 0 && (
                <p className={styles.note}>
                  {fillTemplate(c.replace_note_template, {
                    parts: p.replacing.map((id) => chrome.strands.find((s) => s.id === id)?.label[p.lang] ?? id).join(p.lang === "zh" ? "、" : ", "),
                  })}
                </p>
              )}
            </div>
            {/* Persona fix round 2026-12-04, item 5: the button that clears everything sits on its own
                line, well below the main one, with a full-height touch target: on a phone the two were
                side by side and a thumb's width apart. */}
            <div className={styles.resetArea}>
              <button type="button" data-start-over className={styles.textButton} onClick={p.startOver}>
                {c.start_over_button}
              </button>
              <p data-start-over-note className={styles.note}>{startOverNote}</p>
            </div>
          </>
        )}

        {p.screen === "results" && (
          <PortfolioRunList chrome={ui} lang={p.lang} rows={p.rows} skipped={skipped} onRetry={p.retry} onBack={() => p.setScreen("preview")} onStartOver={p.startOver} startOverNote={startOverNote} />
        )}
        {/* Persona fix round 2026-12-04b, item 3: the layout result stays under the run list too */}
        {p.screen === "results" && layoutPanel}
        {(p.screen === "preview" || p.screen === "results") && p.units.some((unit) => unit.images > 0) && <div className={styles.handoff}><PortfolioImageHandoff units={p.units} selectionOf={p.selectionOf} strands={chrome.strands} lang={p.lang} copy={ui} /></div>}
      </main>

      <footer className={styles.footer}>{ui.sessionNote}</footer>
    </div>
  );
}
