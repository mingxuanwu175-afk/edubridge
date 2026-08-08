import type { ChecklistRowVM } from "@/lib/types";

interface Props {
  row: ChecklistRowVM;
  evidencePrefix: string;
  /** caption for answer-earned spans — those sentences are not in the draft */
  evidencePrefixAnswer: string;
  skippedAction: string;
  active: boolean;
  revealDelayMs?: number;
  onPick?: (pointId: string) => void;
}

function StatusGlyph({ status }: { status: ChecklistRowVM["status"] }) {
  if (status === "satisfied") {
    return (
      <span className="row-check mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-green-600 text-[11px] font-bold text-white">
        ✓
      </span>
    );
  }
  if (status === "skipped") {
    return (
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-amber-500 text-[10px] font-bold text-amber-600">
        ⏭
      </span>
    );
  }
  // uncertain and missing share the empty-square glyph (UI is three-state);
  // the status label and rationale carry the difference.
  return (
    <span className="mt-0.5 h-5 w-5 shrink-0 rounded-md border-2 border-neutral-300 dark:border-neutral-600" />
  );
}

/**
 * S2-J1 — which halves of a compound checkpoint are present.
 *
 * Marks only. No count, no total, no percentage, no "2 of 2" — the score red
 * line's neighbourhood, and 增补 I forbids a second countable quantity beside
 * the existing "n of 5 checkpoints". The dimension name rides in `title` and
 * in the screen-reader label, so a student can find out what a mark means
 * without the row ever displaying a tally.
 */
function SubElementDots({ subElements }: { subElements: ChecklistRowVM["subElements"] }) {
  if (!subElements?.length) return null;
  return (
    <span className="inline-flex items-center gap-1" aria-hidden={false}>
      {subElements.map((se) => (
        <span
          key={se.id}
          title={se.label}
          aria-label={se.label}
          className={`h-1.5 w-1.5 rounded-full ${
            se.present
              ? "bg-green-600 dark:bg-green-500"
              : "border border-neutral-300 dark:border-neutral-600"
          }`}
        />
      ))}
    </span>
  );
}

export function ChecklistRow({
  row,
  evidencePrefix,
  evidencePrefixAnswer,
  skippedAction,
  active,
  revealDelayMs = 0,
  onPick,
}: Props) {
  const satisfied = row.status === "satisfied";
  const skipped = row.status === "skipped";
  return (
    <li
      className={`row-reveal rounded-lg border px-4 py-3 transition-colors ${
        active
          ? "border-blue-300 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/30"
          : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
      }`}
      style={{ animationDelay: `${revealDelayMs}ms` }}
    >
      <div className="flex items-start gap-3">
        <StatusGlyph status={row.status} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-medium text-neutral-900 dark:text-neutral-100">{row.name}</span>
            <span
              className={`text-xs ${
                satisfied
                  ? "text-green-700 dark:text-green-400"
                  : skipped
                    ? "text-amber-600"
                    : "text-neutral-400"
              }`}
            >
              {row.statusLabel}
            </span>
            <SubElementDots subElements={row.subElements} />
          </div>
          {!satisfied && !skipped && row.rationale && (
            <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {row.rationale}
            </p>
          )}
          {satisfied && row.evidenceQuote && (
            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
              {row.evidenceSource === "answer" ? evidencePrefixAnswer : evidencePrefix}{" "}
              <mark className="rounded bg-green-100 px-1 py-0.5 text-green-900 dark:bg-green-900/60 dark:text-green-100">
                “{row.evidenceQuote}”
              </mark>
            </p>
          )}
          {skipped && onPick && (
            <button
              type="button"
              onClick={() => onPick(row.pointId)}
              className="mt-1 text-sm text-amber-700 underline-offset-2 hover:underline dark:text-amber-400"
            >
              {skippedAction}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
