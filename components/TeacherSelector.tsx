"use client";

import { useId, useRef, useState } from "react";
import type { UiCopy } from "@/lib/types";
import { noPackTag, selectSchool, selectorRow, type TeacherCatalogVM, type TeacherSelection } from "@/lib/teacher-view";

/**
 * The teacher selector (round 4, 10.1; fix round F7).
 *
 * A persona tester in a hurry never found it: it read as one more grey line of
 * chrome. It is now a card of its own with a real button, and the button
 * invites ("choose my school or teacher") until a teacher is actually chosen —
 * on the checklist and the Summary too, not only on the paste screen.
 *
 * Still collapsed by default, so a student who ignores it scans on the
 * official criteria exactly as before, and it never takes focus. Expanded:
 * three columns — official (fixed, cannot be turned off), school, teacher
 * (only once a school is chosen). Choosing, or Done, collapses it and returns
 * focus to the button.
 */
export function TeacherSelector({
  copy,
  catalog,
  selection,
  notListed,
  noPack,
  variant,
  onChoose,
  onNotListed,
}: {
  copy: UiCopy["selector"];
  catalog: TeacherCatalogVM;
  selection: TeacherSelection | null;
  /** A2 fix round 1, U10: "My school isn't listed" was chosen in this tab */
  notListed: boolean;
  /** C12: the chosen teacher's notes do not cover this board */
  noPack: boolean;
  variant: "input" | "chip";
  onChoose: (next: TeacherSelection | null) => void;
  onNotListed: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const school = catalog.schools.find((s) => s.id === selection?.schoolId) ?? null;
  const row = selectorRow(selection, catalog, copy, variant, notListed);

  const close = () => {
    setExpanded(false);
    toggle.current?.focus();
  };

  const option = (active: boolean) =>
    `flex w-full items-center gap-2 rounded-md border px-3 py-1.5 text-left text-sm transition ${
      active
        ? "border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-100"
        : "border-neutral-200 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
    }`;

  /** The school column's radio dot — deliberately not the teacher layer's ring or tick. */
  const radio = (active: boolean) => (
    <span
      aria-hidden
      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
        active ? "border-blue-600 dark:border-blue-400" : "border-neutral-400 dark:border-neutral-500"
      }`}
    >
      {active && <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
    </span>
  );

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50/40 px-4 py-3 text-sm dark:border-blue-900 dark:bg-blue-950/20">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {row.line !== null ? (
          <span className="text-neutral-700 dark:text-neutral-300">{row.line}</span>
        ) : (
          <span className="rounded-md border border-neutral-300 px-3 py-1 text-xs text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">
            {row.chip}
          </span>
        )}
        <button
          ref={toggle}
          type="button"
          onClick={() => (expanded ? close() : setExpanded(true))}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-300 px-3 py-1.5 text-sm font-medium text-blue-800 transition hover:bg-blue-100/60 max-sm:w-full max-sm:justify-center dark:border-blue-800 dark:text-blue-200 dark:hover:bg-blue-900/40"
        >
          {row.button}
          <span aria-hidden className="text-xs">
            {expanded ? "▴" : "▾"}
          </span>
        </button>
      </div>
      {noPack && <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{copy.no_pack}</p>}

      {expanded && (
        <div id={panelId} className="mt-3 rounded-lg border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900">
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
                    {radio(school?.id === s.id)}
                    <span className="min-w-0 break-words">{s.name}</span>
                  </button>
                ))}
                {/* F7: a student from another school needs a way out that does
                    not ask them to name their school. Nothing is collected.
                    U10: it now stays chosen, in this tab only. */}
                <button
                  type="button"
                  aria-pressed={notListed && !school}
                  onClick={() => {
                    onNotListed();
                    close();
                  }}
                  className={option(notListed && !school)}
                >
                  {radio(notListed && !school)}
                  <span className="min-w-0 break-words">{copy.not_listed}</span>
                </button>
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
                      close();
                    }}
                    className={option(!selection?.taskId)}
                  >
                    <span className="min-w-0 break-words">{copy.teacher_none}</span>
                  </button>
                  {school.tasks.map((t) => {
                    const tag = noPackTag(catalog, t.id, copy.no_pack_tag);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={selection?.taskId === t.id}
                        onClick={() => {
                          onChoose({ schoolId: school.id, taskId: t.id });
                          close();
                        }}
                        className={option(selection?.taskId === t.id)}
                      >
                        <span className="min-w-0 break-words">
                          {t.name}
                          {tag && <span className="block text-xs text-neutral-500 dark:text-neutral-400">{tag}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2 text-sm text-neutral-500">{copy.choose_school_first}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="mt-3 text-sm font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
          >
            {copy.done}
          </button>
        </div>
      )}
    </div>
  );
}
