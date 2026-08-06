"use client";

import { useState } from "react";
import type { SubmitReport } from "@/lib/submit";

interface Props {
  report: SubmitReport;
  shownHeading: string;
  openHeading: string;
  copiedNote: string;
  backLabel: string;
  /** P2: closing action — back to the prefilled input with the weave-in hint */
  finalScanLabel: string;
  onFinalScan: () => void;
  onBack: () => void;
}

/** Full answer text with the carrying span highlighted (P2). */
function HighlightedAnswer({ text, span }: { text: string; span: string | null }) {
  if (span) {
    const idx = text.toLowerCase().indexOf(span.toLowerCase());
    if (idx !== -1) {
      return (
        <>
          {text.slice(0, idx)}
          <mark className="rounded bg-green-100 px-0.5 text-green-900 dark:bg-green-900/60 dark:text-green-100">
            {text.slice(idx, idx + span.length)}
          </mark>
          {text.slice(idx + span.length)}
        </>
      );
    }
  }
  return <>{text}</>;
}

/** The decision report: preset copy only, assembled client-side, zero AI. */
export function SubmitReadiness({
  report,
  shownHeading,
  openHeading,
  copiedNote,
  backLabel,
  finalScanLabel,
  onFinalScan,
  onBack,
}: Props) {
  const [copied, setCopied] = useState(false);
  return (
    <section className="confirm-pop">
      <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
        {report.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-500">{report.framing}</p>

      {report.shown.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700 dark:text-green-400">
            {shownHeading}
          </p>
          <ul className="mt-2 space-y-2">
            {report.shown.map((r) => (
              <li
                key={r.pointId}
                className="rounded-lg border border-green-200 bg-green-50/50 px-4 py-2.5 dark:border-green-900 dark:bg-green-950/30"
              >
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  {r.name}
                </span>
                {r.evidenceQuote && (
                  <p className="mt-0.5 text-sm text-neutral-500">
                    “{r.evidenceQuote}”
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {report.allClear ? (
        <p className="mt-6 rounded-lg border border-green-200 bg-green-50/60 px-4 py-3 text-sm leading-relaxed text-green-950/90 dark:border-green-900 dark:bg-green-950/40 dark:text-green-100">
          {report.allClear}
        </p>
      ) : (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            {openHeading}
          </p>
          <ul className="mt-2 space-y-2">
            {report.open.map((r) => (
              <li
                key={r.pointId}
                className="rounded-lg border border-amber-200 bg-amber-50/40 px-4 py-3 dark:border-amber-900 dark:bg-amber-950/20"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {r.name}
                  </span>
                  <span className="text-xs text-amber-700 dark:text-amber-400">
                    {r.statusLabel}
                  </span>
                </div>
                {r.perception && (
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {r.perception}
                  </p>
                )}
                {r.skippedNote && (
                  <p className="mt-1 text-xs text-amber-600">{r.skippedNote}</p>
                )}
              </li>
            ))}
          </ul>
          {report.strongerLine && (
            <p className="mt-4 text-sm font-medium text-neutral-800 dark:text-neutral-200">
              {report.strongerLine}
            </p>
          )}
        </div>
      )}

      {report.answers && (
        <div className="mt-8 border-t border-neutral-200 pt-5 dark:border-neutral-800">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {report.answers.heading}
            </p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard
                  .writeText(report.answers!.plainText)
                  .then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  })
                  .catch(() => {});
              }}
              className="text-sm text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
            >
              {copied ? copiedNote : report.answers.copyLabel}
            </button>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">
            {report.answers.note}
          </p>
          <ul className="mt-3 space-y-3">
            {report.answers.groups.map((g) => (
              <li
                key={g.pointId}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900"
              >
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {g.name}
                </p>
                {g.entries.map((e, i) => (
                  <p
                    key={i}
                    className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-neutral-700 dark:text-neutral-300"
                  >
                    <HighlightedAnswer text={e.text} span={e.span} />
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onFinalScan}
          className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          {finalScanLabel}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-neutral-600 underline-offset-2 hover:underline dark:text-neutral-400"
        >
          {backLabel}
        </button>
      </div>
    </section>
  );
}
