import type { SubmitReport } from "@/lib/submit";

interface Props {
  report: SubmitReport;
  shownHeading: string;
  openHeading: string;
  backLabel: string;
  onBack: () => void;
}

/** The decision report: preset copy only, assembled client-side, zero AI. */
export function SubmitReadiness({
  report,
  shownHeading,
  openHeading,
  backLabel,
  onBack,
}: Props) {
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

      <button
        type="button"
        onClick={onBack}
        className="mt-6 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
      >
        {backLabel}
      </button>
    </section>
  );
}
