"use client";

import { useState } from "react";
import type { UiCopy } from "@/lib/types";
import { chipText, selectSchool, type TeacherCatalogVM, type TeacherSelection } from "@/lib/teacher-view";

/**
 * The teacher selector (round 4, 10.1). Collapsed by default, so a student who
 * never touches it scans on the official criteria exactly as before; it never
 * takes focus. Expanded: three columns — official (fixed, cannot be turned
 * off), school, teacher (only once a school is chosen). Picking "official
 * criteria, no teacher notes", picking a teacher, or Done collapses it.
 *
 * `variant="input"` is the paste screen's collapsed line (C1 + C2) while no
 * teacher is chosen; everywhere else, and once a teacher is chosen, the chip
 * (C10 / C11) with a separate Change button (C9).
 */
export function TeacherSelector({
  copy,
  catalog,
  selection,
  noPack,
  variant,
  onChoose,
}: {
  copy: UiCopy["selector"];
  catalog: TeacherCatalogVM;
  selection: TeacherSelection | null;
  /** C12: the chosen teacher's notes do not cover this board */
  noPack: boolean;
  variant: "input" | "chip";
  onChoose: (next: TeacherSelection | null) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const school = catalog.schools.find((s) => s.id === selection?.schoolId) ?? null;
  const showCollapsedLine = variant === "input" && !selection?.taskId;

  const option = (active: boolean) =>
    `w-full rounded-md border px-3 py-1.5 text-left text-sm transition ${
      active
        ? "border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-100"
        : "border-neutral-200 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
    }`;

  return (
    <div className="text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {showCollapsedLine ? (
          <span className="text-neutral-600 dark:text-neutral-400">{copy.collapsed}</span>
        ) : (
          <span className="rounded-full border border-neutral-300 px-3 py-0.5 text-xs text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">
            {chipText(selection, catalog, copy)}
          </span>
        )}
        {!expanded && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            className="text-sm font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
          >
            {showCollapsedLine ? copy.expand : copy.change}
          </button>
        )}
      </div>
      {noPack && <p className="mt-1 text-xs leading-relaxed text-neutral-500">{copy.no_pack}</p>}

      {expanded && (
        <div className="mt-3 rounded-lg border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{copy.official_heading}</p>
              <p className="mt-2 flex items-start gap-2 text-sm text-neutral-800 dark:text-neutral-200">
                <span
                  aria-hidden
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-neutral-500 text-[10px] font-bold leading-none text-white"
                >
                  ✓
                </span>
                <span>{copy.official_item}</span>
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{copy.school_heading}</p>
              <div className="mt-2 space-y-1.5">
                {catalog.schools.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={school?.id === s.id}
                    onClick={() => onChoose(selectSchool(selection, s.id))}
                    className={option(school?.id === s.id)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{copy.teacher_heading}</p>
              {school ? (
                <div className="mt-2 space-y-1.5">
                  <button
                    type="button"
                    aria-pressed={!selection?.taskId}
                    onClick={() => {
                      onChoose({ schoolId: school.id, taskId: null });
                      setExpanded(false);
                    }}
                    className={option(!selection?.taskId)}
                  >
                    {copy.teacher_none}
                  </button>
                  {school.tasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={selection?.taskId === t.id}
                      onClick={() => {
                        onChoose({ schoolId: school.id, taskId: t.id });
                        setExpanded(false);
                      }}
                      className={option(selection?.taskId === t.id)}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-neutral-500">{copy.choose_school_first}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="mt-3 text-sm font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
          >
            {copy.done}
          </button>
        </div>
      )}
    </div>
  );
}
