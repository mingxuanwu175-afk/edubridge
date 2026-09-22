import type { ReactNode } from "react";
import type { ChecklistRowVM } from "@/lib/types";
import { ownQuoteMarks } from "@/lib/quotes";

interface Props {
  row: ChecklistRowVM;
  evidencePrefix: string;
  /** caption for answer-earned spans — those sentences are not in the draft */
  evidencePrefixAnswer: string;
  skippedAction: string;
  active: boolean;
  revealDelayMs?: number;
  onPick?: (pointId: string) => void;
  /**
   * round 4: the teacher requirements on this row, rendered after the skipped
   * block. Counted only in the teacher layer's own blue bar (fix round F5) —
   * never in the official progress, the all-clear test, priority or the map.
   */
  teacher?: ReactNode;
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
  teacher,
}: Props) {
  const satisfied = row.status === "satisfied";
  const skipped = row.status === "skipped";

  // 修二 (production self-test, 2026-08-10). Once the board shows EVERY half
  // lit and the row is still not satisfied, the scan-time sentence has been
  // outgrown: it names one missing element while the display shows none
  // missing. Measured in production — evidence sat at ●● still captioned
  // "a source was detected, but it supports why solving this matters".
  //
  // In that state the row switches to the elements_unlinked sentence, the only
  // one true of it: each part was found, and they were not confirmed as joined
  // into one. The verdict is right to withhold — an article that is checkable
  // but argues the benefit, plus a sighting that shows the problem but is hard
  // to check, are two halves of two different tickets. What was broken was the
  // display going mute about why.
  //
  // Display only: this picks between two sentences the server already wrote.
  // It moves no status, and a satisfied row never reaches it.
  // Round 4: elements_unlinked needs at least two halves. The client never
  // sees the declared count, only the reported dots — but the server ships
  // rationaleAllLit ONLY for a checkpoint with two or more, so its presence
  // is the guard here.
  const allLit =
    row.rationaleAllLit !== null &&
    row.subElements.length > 0 &&
    row.subElements.every((s) => s.present);
  const rowRationale =
    !satisfied && allLit && row.rationaleAllLit ? row.rationaleAllLit : row.rationale;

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
          {!satisfied && !skipped && rowRationale && (
            <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {rowRationale}
            </p>
          )}
          {satisfied && row.evidenceQuote && (
            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
              {row.evidenceSource === "answer" ? evidencePrefixAnswer : evidencePrefix}{" "}
              <mark className="rounded bg-green-100 px-1 py-0.5 text-green-900 dark:bg-green-900/60 dark:text-green-100">
                {ownQuoteMarks(row.evidenceQuote) ? row.evidenceQuote : `“${row.evidenceQuote}”`}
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
          {teacher}
        </div>
      </div>
    </li>
  );
}
