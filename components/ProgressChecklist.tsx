import type { ReactNode } from "react";
import type { ChecklistRowVM } from "@/lib/types";
import { ChecklistRow } from "./ChecklistRow";

interface Props {
  rows: ChecklistRowVM[];
  satisfiedCount: number;
  totalCount: number;
  progressLabel: string; // pre-filled template, no "X/5" fraction rendering
  evidencePrefix: string;
  evidencePrefixAnswer: string;
  skippedAction: string;
  activePointId: string | null;
  animateReveal: boolean;
  onPick?: (pointId: string) => void;
  /** round 4: the teacher block for a row, or null — never counted in the progress above */
  teacherFor?: (pointId: string) => ReactNode;
  /** round 4: teacher items that hang on no row (C18) — their own <li>, never in view.rows */
  teacherTrailing?: ReactNode;
}

export function ProgressChecklist({
  rows,
  satisfiedCount,
  totalCount,
  progressLabel,
  evidencePrefix,
  evidencePrefixAnswer,
  skippedAction,
  activePointId,
  animateReveal,
  onPick,
  teacherFor,
  teacherTrailing,
}: Props) {
  const pct = totalCount > 0 ? (satisfiedCount / totalCount) * 100 : 0;
  return (
    <section aria-label={progressLabel}>
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{progressLabel}</p>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="h-full rounded-full bg-green-600 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <ul className="mt-4 space-y-2">
        {rows.map((row, i) => (
          <ChecklistRow
            key={row.pointId}
            row={row}
            evidencePrefix={evidencePrefix}
            evidencePrefixAnswer={evidencePrefixAnswer}
            skippedAction={skippedAction}
            active={row.pointId === activePointId}
            revealDelayMs={animateReveal ? i * 120 : 0}
            onPick={onPick}
            teacher={teacherFor?.(row.pointId)}
          />
        ))}
        {teacherTrailing}
      </ul>
    </section>
  );
}
