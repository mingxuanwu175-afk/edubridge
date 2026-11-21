"use client";

import { fillTemplate } from "@/lib/viewmodel";
import { boardHref } from "@/lib/boards";
import type { PartRow } from "@/hooks/usePortfolio";
import type { Lang } from "@/hooks/useQuickCheck";
import type { PortfolioLangChrome, PortfolioStrandVM } from "@/lib/portfolio-view";

interface Props {
  chrome: PortfolioLangChrome;
  lang: Lang;
  rows: PartRow[];
  /** parts that got pages but are not scanned (not registered, or never checked), with why */
  skipped: PortfolioStrandVM[];
  onRetry: (id: string) => void;
  onBack: () => void;
  onStartOver: () => void;
}

const secondary =
  "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200";
const link = "text-sm text-blue-700 underline-offset-2 hover:underline dark:text-blue-400";

/**
 * The run list: one row per part that was scanned, its state read from that part's own
 * session, a link into that part's page (where its session is already waiting), and a
 * button to scan a part again when it did not come back.
 */
export function PortfolioRunList({ chrome, lang, rows, skipped, onRetry, onBack, onStartOver }: Props) {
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
    <div className="space-y-4">
      {!busy && rows.length > 0 && <p role="status" className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{c.all_done}</p>}
      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800" aria-busy={busy}>
        {rows.map((r) => (
          <li key={r.strand.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5">
            <div className="min-w-0 flex-1 min-w-[13rem]">
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{r.strand.label[lang]}</p>
              <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">{text(r)}</p>
            </div>
            {(r.status === "failed" || r.status === "not_run") && (
              <button type="button" className={secondary} onClick={() => onRetry(r.strand.id)}>
                {c.retry_button}
              </button>
            )}
            {r.status !== "queued" && r.status !== "running" && r.status !== "not_run" && r.status !== "failed" && (
              <a className={secondary} href={boardHref(r.strand.id, lang)}>
                {c.open_button}
              </a>
            )}
          </li>
        ))}
      </ul>
      {skipped.length > 0 && (
        <ul className="space-y-1 text-sm text-neutral-500">
          {skipped.map((s) => (
            <li key={s.id}>
              <span className="font-medium">{s.label[lang]}</span> {!s.live ? c.not_live_note : c.not_checked_note}
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-4">
        <button type="button" className={link} onClick={onBack}>
          {c.back_to_sort_button}
        </button>
        <button type="button" className={link} onClick={onStartOver}>
          {c.start_over_button}
        </button>
      </div>
    </div>
  );
}
