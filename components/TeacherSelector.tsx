"use client";

import { useId, useRef, useState } from "react";
import { useAnchoredPanel } from "./useAnchoredPanel";
import styles from "./Popover.module.css";
import { useUIPresence } from "./UIInteraction";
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
  const present = useUIPresence(expanded);
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const position = useAnchoredPanel(expanded, root, toggle, restore => { setExpanded(false); if (restore) toggle.current?.focus({ preventScroll: true }); }, 640);
  const school = catalog.schools.find((s) => s.id === selection?.schoolId) ?? null;
  const row = selectorRow(selection, catalog, copy, variant, notListed);
  const triggerLabel = `${row.chip ?? copy.chip_official} · ${row.button}`;

  const close = () => {
    setExpanded(false);
    toggle.current?.focus();
  };

  const option = (active: boolean) =>
    `${styles.teacherOption} flex w-full items-center gap-2 rounded-md border px-3 py-1.5 text-left transition ${
      active
        ? "border-primary bg-info-tint text-info-ink"
        : "border-line text-muted hover:bg-field"
    }`;

  /** The school column's radio dot — deliberately not the teacher layer's ring or tick. */
  const radio = (active: boolean) => (
    <span
      aria-hidden
      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
        active ? "border-primary" : "border-miss"
      }`}
    >
      {active && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
    </span>
  );

  return (
    <div ref={root} data-teacher-selector data-variant={variant} className={styles.control}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button
          data-tour="standards"
          ref={toggle}
          type="button"
          onClick={() => (expanded ? close() : setExpanded(true))}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={triggerLabel}
          title={triggerLabel}
          className={styles.trigger}
        >
          <span className={styles.triggerText}>{triggerLabel}</span>
          <span aria-hidden className="text-sm">
            {expanded ? "▴" : "▾"}
          </span>
        </button>
        <span data-tour-slot="standards" style={{ display: "contents" }} />
      </div>
      {noPack && <p className={styles.note}>{copy.no_pack}</p>}

      {present && (
        <div id={panelId} data-popover-panel data-ui-open={expanded} inert={!expanded} aria-hidden={!expanded} className={styles.panel} style={position}>
          {row.line && <p className={styles.note}>{row.line}</p>}
          <div className={styles.teacherColumns}>
            <div>
              <p className="text-sm font-semibold text-muted">{copy.official_heading}</p>
              <p className="mt-2 flex items-start gap-2 text-sm text-ink">
                <span
                  aria-hidden
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-bold leading-none text-on-primary"
                >
                  ✓
                </span>
                <span>{copy.official_item}</span>
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted">{copy.school_heading}</p>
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
              <p className="text-sm font-semibold text-muted">{copy.teacher_heading}</p>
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
                          {tag && <span className="block text-sm text-muted">{tag}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted">{copy.choose_school_first}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="mt-3 text-sm font-bold text-link underline-offset-2 hover:underline"
          >
            {copy.done}
          </button>
        </div>
      )}
    </div>
  );
}
