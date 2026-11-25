import type { ReactNode } from "react";
import type { ChecklistRowVM } from "@/lib/types";
import { checklistRowRationale, labelOnlyLines } from "@/lib/rowtext";
import { EvidenceLine } from "./EvidenceLine";

interface Props {
  row: ChecklistRowVM;
  evidencePrefix: string;
  /** caption for answer-earned spans — those sentences are not in the draft */
  evidencePrefixAnswer: string;
  /** A2 fix round 2, V8: caption and quote, "{label} {quote}" when not given */
  evidenceLineTemplate?: string;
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
  /** A2 fix round 1, U16: write each dot's name after it */
  dotNames?: boolean;
  /** F11: this page's own thumbnail of the picture that confirmed the row, if it is still in memory */
  evidenceThumb?: string;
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
function SubElementDots({ subElements, named = false }: { subElements: ChecklistRowVM["subElements"]; named?: boolean }) {
  if (!subElements?.length) return null;
  // A2 fix round 1, U16: six testers of seven could not tell what the dots
  // meant, and the name rode only on a hover title a phone never shows. On a
  // board that sets the switch, each dot's name follows it in small text (the
  // dot labels, nothing new); the title and the screen-reader label stay.
  if (named) {
    return (
      <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
        {subElements.map((se) => (
          <span key={se.id} className="inline-flex items-center gap-1">
            <span
              title={se.label}
              aria-label={se.label}
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                se.present
                  ? "bg-green-600 dark:bg-green-500"
                  : "border border-neutral-300 dark:border-neutral-600"
              }`}
            />
            <span className="text-xs text-neutral-500 dark:text-neutral-400">{se.label}</span>
          </span>
        ))}
      </span>
    );
  }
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
  evidenceLineTemplate = "{label} {quote}",
  skippedAction,
  active,
  revealDelayMs = 0,
  onPick,
  teacher,
  dotNames = false,
  evidenceThumb,
}: Props) {
  const satisfied = row.status === "satisfied";
  const skipped = row.status === "skipped";

  // 修二: once every half is lit and the row is still not satisfied, the row
  // switches to the elements_unlinked sentence — unless the server withheld it
  // (fix round 2: never over a coherence_mismatch). The choice, and why, live
  // in lib/rowtext.ts so a test runs exactly what this screen runs.
  const rowRationale = checklistRowRationale(row);
  // A2 fix round 2, V1: a label alone in the plan's table, then the half's definition
  const labelLines = labelOnlyLines(row);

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
            <SubElementDots subElements={row.subElements} named={dotNames} />
          </div>
          {!satisfied && !skipped && rowRationale && (
            <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {rowRationale}
            </p>
          )}
          {/* A2 fix round 1, J1: the template line, after the row's own sentence */}
          {!satisfied && !skipped && rowRationale && row.rationaleAfter && (
            <p className="mt-0.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {row.rationaleAfter.text}
            </p>
          )}
          {labelLines.map((line) => (
            <p key={line} className="mt-0.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {line}
            </p>
          ))}
          {satisfied && row.evidenceQuote && (
            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
              <EvidenceLine
                template={evidenceLineTemplate}
                label={row.evidenceSource === "answer" ? evidencePrefixAnswer : evidencePrefix}
                quote={row.evidenceQuote}
                markClassName="rounded bg-green-100 px-1 py-0.5 text-green-900 dark:bg-green-900/60 dark:text-green-100"
              />
            </p>
          )}
          {satisfied && !row.evidenceQuote && row.evidenceImage && (
            // F11: the host's own line about the picture; the thumbnail only while the page still holds it
            <p className="mt-1 flex items-center gap-2 text-sm leading-relaxed text-neutral-500">
              {evidenceThumb && (
                // eslint-disable-next-line @next/next/no-img-element -- a blob: URL of this page's own memory, never fetched
                <img src={evidenceThumb} alt="" className="h-10 w-14 shrink-0 rounded border border-neutral-200 object-cover dark:border-neutral-800" />
              )}
              <span>{row.evidenceImage.label}</span>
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
