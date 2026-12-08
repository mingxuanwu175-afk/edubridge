"use client";

import { fillTemplate } from "@/lib/viewmodel";
import { boardHref } from "@/lib/boards";
import type { PartRow } from "@/hooks/usePortfolio";
import type { Lang } from "@/hooks/useQuickCheck";
import type { PortfolioLangChrome, PortfolioStrandVM } from "@/lib/portfolio-view";
import styles from "./PortfolioStudio.module.css";

interface Props {
  chrome: PortfolioLangChrome;
  lang: Lang;
  rows: PartRow[];
  /** parts that got pages but are not scanned (not registered, or never checked), with why */
  skipped: PortfolioStrandVM[];
  onRetry: (id: string) => void;
  onBack: () => void;
  onStartOver: () => void;
  /** what Start over clears and what it leaves (persona fix round 2026-12-04b, item 8) */
  startOverNote: string;
}

const secondary =
  "btn btn-secondary";
/**
 * The run list: one row per part that was scanned, its state read from that part's own
 * session, a link into that part's page (where its session is already waiting), and a
 * button to scan a part again when it did not come back.
 */
export function PortfolioRunList({ chrome, lang, rows, skipped, onRetry, onBack, onStartOver, startOverNote }: Props) {
  const c = chrome.copy;
  const busy = rows.some((r) => r.status === "queued" || r.status === "running");
  const text = (r: PartRow): string => {
    switch (r.status) {
      case "queued":
        return c.queued;
      case "running":
        return c.running;
      case "failed":
        return c.failed;
      case "degraded":
        return c.done_degraded;
      case "not_run":
        return c.not_run;
      default:
        return r.progress ? fillTemplate(chrome.progressTemplate, { satisfied: String(r.progress.satisfied), total: String(r.progress.total) }) : "";
    }
  };
  return (
    <section className={styles.results}>
      <div className={styles.sectionHeading}>
        <h2>{chrome.refresh["portfolio.resultsStage"]}</h2>
        {!busy && rows.length > 0 && <p role="status">{c.all_done}</p>}
      </div>
      <ul className={styles.runTable} aria-busy={busy}>
        {rows.map((r) => (
          <li key={r.strand.id} className={styles.runRow} data-status={r.status}>
            <span className={styles.runIndicator} aria-hidden="true">
              {r.status === "running" ? <span className={styles.spinner} /> : r.status === "done" ? <svg viewBox="0 0 20 20" fill="none"><path d="m5 10 3.3 3.3L15 6.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg> : <span className={styles.statusDot} />}
            </span>
            <div className={styles.runDescription}>
              <h3>{r.strand.label[lang]}</h3>
              <p className={styles.runStatus} aria-live={r.status === "running" || r.status === "queued" ? "polite" : undefined}>{text(r)}</p>
              {r.status === "done" && r.progress && r.progress.total > 0 && <span className={styles.partProgress} aria-hidden="true"><span style={{ inlineSize: `${Math.min(100, (r.progress.satisfied / r.progress.total) * 100)}%` }} /></span>}
            </div>
            <div className={styles.rowActions}>
              {(r.status === "failed" || r.status === "not_run" || r.status === "degraded") && (
                <button type="button" className={secondary} onClick={() => onRetry(r.strand.id)}>
                  {c.retry_button}
                </button>
              )}
              {r.status !== "queued" && r.status !== "running" && r.status !== "not_run" && r.status !== "failed" && (
                <a className={secondary} href={boardHref(r.strand.id, lang)}>
                  {c.open_button}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      {skipped.length > 0 && (
        <ul className={styles.skippedParts}>
          {skipped.map((s) => (
            <li key={s.id}>
              <span className={styles.summaryLabel}>{s.label[lang]}</span><p className={styles.note}>{!s.live ? c.not_live_note : c.not_checked_note}</p>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.resultActions}>
        <button type="button" className={secondary} onClick={onBack}>
          {c.back_to_sort_button}
        </button>
        <button type="button" className={styles.textButton} onClick={onStartOver}>
          {c.start_over_button}
        </button>
      </div>
      <p data-start-over-note className={styles.note}>{startOverNote}</p>
    </section>
  );
}
