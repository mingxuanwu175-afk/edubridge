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
  /** ui.checklist.quote_template */
  quoteTemplate?: string;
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
  /** C photo addendum 1: the thumbnails of a multi-picture tick, those the page still holds */
  evidenceThumbs?: string[];
}

function StatusGlyph({ status }: { status: ChecklistRowVM["status"] }) {
  if (status === "satisfied") {
    return (
      <span className="row-check mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] bg-ok text-[12px] font-semibold text-on-primary">
        <svg aria-hidden="true" viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="m4 10 4 4 8-8" /></svg>
      </span>
    );
  }
  if (status === "skipped") {
    return (
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border-2 border-unc bg-unc-tint text-[10px] font-semibold text-unc-ink">
        <svg aria-hidden="true" viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m4 5 7 5-7 5V5Zm10 0v10" /></svg>
      </span>
    );
  }
  // uncertain and missing share the empty-square glyph (UI is three-state);
  // the status label and rationale carry the difference.
  return (
    <span className="mt-0.5 h-5 w-5 shrink-0 rounded-[3px] border-2 border-miss" />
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
                  ? "bg-ok"
                  : "border border-line"
              }`}
            />
            <span className="text-sm text-muted">{se.label}</span>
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
              ? "bg-ok"
              : "border border-line"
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
  quoteTemplate,
  skippedAction,
  active,
  revealDelayMs = 0,
  onPick,
  teacher,
  dotNames = false,
  evidenceThumb,
  evidenceThumbs,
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
      data-tour="checkpoint"
      data-tour-point={row.pointId}
      className={`row-reveal rounded-xl border  px-4 py-3 transition-colors ${
        active
          ? "border-line bg-info-tint"
          : "border-line bg-card"
      }`}
      style={{ animationDelay: `${revealDelayMs}ms` }}
    >
      <details open={!satisfied}>
        <summary className="flex min-h-11 cursor-pointer items-start gap-3">
          <StatusGlyph status={row.status} />
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-1">
            {!satisfied && onPick ? <button type="button" onClick={event => { event.preventDefault(); event.stopPropagation(); onPick(row.pointId); }} className="min-h-11 text-left font-semibold text-ink">{row.name}</button> : <span className="font-semibold text-ink">{row.name}</span>}
            <span className={`text-sm ${satisfied ? "text-ok-ink" : skipped ? "text-unc-ink" : "text-muted"}`}>{row.statusLabel}</span>
            <SubElementDots subElements={row.subElements} named={dotNames} />
          </span>
        </summary>
        <div className="mt-2 pl-8">
          {!satisfied && !skipped && rowRationale && (
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {rowRationale}
            </p>
          )}
          {/* A2 fix round 1, J1: the template line, after the row's own sentence */}
          {!satisfied && !skipped && rowRationale && row.rationaleAfter && (
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              {row.rationaleAfter.text}
            </p>
          )}
          {labelLines.map((line) => (
            <p key={line} className="mt-0.5 text-sm leading-relaxed text-muted">
              {line}
            </p>
          ))}
          {satisfied && row.evidenceQuote && (
            <p className="mt-1 text-sm leading-relaxed text-muted">
              <EvidenceLine
                template={evidenceLineTemplate}
                quoteTemplate={quoteTemplate}
                label={row.evidenceSource === "answer" ? evidencePrefixAnswer : evidencePrefix}
                quote={row.evidenceQuote}
                markClassName="rounded bg-ok-tint px-1 py-0.5 text-ok-ink"
              />
            </p>
          )}
          {satisfied && !row.evidenceQuote && row.evidenceImage && (
            // F11: the host's own line about the picture; the thumbnail only while the page still holds it
            <p className="mt-1 flex items-center gap-2 text-sm leading-relaxed text-muted">
              {evidenceThumb && (
                // eslint-disable-next-line @next/next/no-img-element -- a blob: URL of this page's own memory, never fetched
                <img src={evidenceThumb} alt="" className="h-10 w-14 shrink-0 rounded border border-line object-cover" />
              )}
              <span>{row.evidenceImage.label}</span>
            </p>
          )}
          {satisfied && !row.evidenceQuote && !row.evidenceImage && row.evidenceImages && (
            // C photo addendum 1: the host's one line for several pictures, with the thumbnails the page still holds
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm leading-relaxed text-muted">
              {evidenceThumbs?.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element -- a blob: URL of this page's own memory, never fetched
                <img key={src} src={src} alt="" className="h-10 w-14 shrink-0 rounded border border-line object-cover" />
              ))}
              <span>{row.evidenceImages.label}</span>
            </p>
          )}
          {skipped && onPick && (
            <button
              type="button"
              onClick={() => onPick(row.pointId)}
              className="mt-1 text-sm font-bold text-link underline-offset-2 hover:underline"
            >
              {skippedAction}
            </button>
          )}
        </div>
      </details>
      {teacher}
    </li>
  );
}
