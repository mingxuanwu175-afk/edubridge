import type { ReactNode } from "react";
import type { ChecklistRowVM } from "@/lib/types";
import { ChecklistRow } from "./ChecklistRow";
import { BoardNotes } from "./BoardNotes";

interface Props {
  rows: ChecklistRowVM[];
  satisfiedCount: number;
  totalCount: number;
  progressLabel: string; // pre-filled template, no "X/5" fraction rendering
  evidencePrefix: string;
  evidencePrefixAnswer: string;
  /** A2 fix round 2, V8: ui.checklist.evidence_line_template (the row falls back to "{label} {quote}") */
  evidenceLineTemplate?: string;
  quoteTemplate?: string;
  skippedAction: string;
  activePointId: string | null;
  animateReveal: boolean;
  onPick?: (pointId: string) => void;
  /** round 4: the teacher block for a row, or null — never counted in the green bar above */
  teacherFor?: (pointId: string) => ReactNode;
  /** round 4: teacher items that hang on no row (C18) — their own <li>, never in view.rows */
  teacherTrailing?: ReactNode;
  /**
   * Fix round F5 (product owner's ruling 3): the teacher layer's own bar,
   * beside the official one and never merged into it. Pre-filled label and the
   * counts from lib/teacher-view's teacherProgress; null until judged.
   */
  teacherProgressLabel?: string | null;
  teacherProgressValue?: { met: number; total: number } | null;
  /** fix round F6: what a filled and a hollow dot mean, when any row shows dots */
  subElementLegend?: string | null;
  /** A2 code order, item 7: the board's two standing lines, under the whole progress block */
  coverageNote?: string | null;
  limitsNote?: string | null;
  /** A3: the board's third standing line */
  oneProductNote?: string | null;
  /** A2 fix round 1, U16: write each dot's name after it (A2) */
  dotNames?: boolean;
  /** F11: sha256 → this page's thumbnail of a picture sent with the scan */
  thumbs?: Readonly<Record<string, string>>;
}

export function ProgressChecklist({
  rows,
  satisfiedCount,
  totalCount,
  progressLabel,
  evidencePrefix,
  evidencePrefixAnswer,
  evidenceLineTemplate,
  quoteTemplate,
  skippedAction,
  activePointId,
  animateReveal,
  onPick,
  teacherFor,
  teacherTrailing,
  teacherProgressLabel = null,
  teacherProgressValue = null,
  subElementLegend = null,
  coverageNote = null,
  limitsNote = null,
  oneProductNote = null,
  dotNames = false,
  thumbs,
}: Props) {
  const pct = totalCount > 0 ? (satisfiedCount / totalCount) * 100 : 0;
  const teacherPct =
    teacherProgressValue && teacherProgressValue.total > 0
      ? (teacherProgressValue.met / teacherProgressValue.total) * 100
      : 0;
  const official = (
    <>
      <div className="flex items-baseline justify-between">
        <p data-progress-line tabIndex={-1} className="text-sm font-bold text-ink">
          {progressLabel}
        </p>
      </div>
      <span data-tour-slot="checklist" style={{ display: "contents" }} />
      <div className="mt-2 h-3.5 overflow-hidden rounded-full bg-unchecked">
        <div
          className="h-full rounded-full bg-ok transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </>
  );
  return (
    <section aria-label={progressLabel}>
      {teacherProgressValue && teacherProgressLabel ? (
        // Two bars, side by side and counted apart: green is the official
        // checkpoints, blue is the teacher's own requirements. A teacher item
        // never enters the green one.
        <div className="grid grid-cols-2 gap-4">
          <div className="min-w-0">{official}</div>
          <div className="min-w-0">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-bold text-info-ink">{teacherProgressLabel}</p>
            </div>
            <div className="mt-2 h-3.5 overflow-hidden rounded-full bg-unchecked">
              <div
                className="h-full rounded-full bg-teacher transition-all duration-500"
                style={{ width: `${teacherPct}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        official
      )}
      {/* after the whole progress block (both bars, when a teacher is chosen),
          never between the label and its bar or inside one column */}
      <BoardNotes coverageNote={coverageNote} limitsNote={limitsNote} oneProductNote={oneProductNote} />
      {subElementLegend && (
        <p className="mt-2 flex items-center gap-1.5 text-sm leading-relaxed text-muted">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-ok" />
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full border border-line" />
          <span>{subElementLegend}</span>
        </p>
      )}
      <ul className="mt-4 space-y-2">
        {rows.map((row, i) => (
          <ChecklistRow
            key={row.pointId}
            row={row}
            evidencePrefix={evidencePrefix}
            evidencePrefixAnswer={evidencePrefixAnswer}
            evidenceLineTemplate={evidenceLineTemplate}
            quoteTemplate={quoteTemplate}
            skippedAction={skippedAction}
            active={row.pointId === activePointId}
            revealDelayMs={animateReveal ? i * 120 : 0}
            onPick={onPick}
            teacher={teacherFor?.(row.pointId)}
            dotNames={dotNames}
            {...(row.evidenceImage && thumbs?.[row.evidenceImage.sha256] ? { evidenceThumb: thumbs[row.evidenceImage.sha256] } : {})}
            {...(row.evidenceImages && thumbs
              ? { evidenceThumbs: row.evidenceImages.items.map((i) => thumbs[i.sha256]).filter((s): s is string => typeof s === "string") }
              : {})}
          />
        ))}
        {teacherTrailing}
      </ul>
    </section>
  );
}
