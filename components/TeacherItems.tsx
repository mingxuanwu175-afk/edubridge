"use client";

import { useState } from "react";
import type { UiCopy } from "@/lib/types";
import {
  teacherAnswerNotice,
  teacherAnswersLeft,
  teacherAskable,
  teacherBlockView,
  teacherMark,
  type TeacherItemVM,
  type TeacherMark,
  type TeacherSlice,
} from "@/lib/teacher-view";
import { TeacherGlyph } from "./TeacherGlyph";
import { TeacherQuestionCard } from "./TeacherQuestionCard";
import { EvidenceLine } from "./EvidenceLine";

/**
 * The teacher requirements on one checklist row (round 4, 10.3 and 10.5): a
 * small block under the heading C13, inside the row, after the skipped block.
 * Never counted. Marks only for a finished judgment; otherwise one sentence
 * and no box. An unconfirmed, machine-judgeable item carries "Answer this"
 * (C30), which opens the teacher layer's own question under it.
 */
export function TeacherItems({
  items,
  teacher,
  lang,
  copy,
  noPack,
  answerCaption,
  evidenceLineTemplate = "{label} {quote}",
  inAnswerLabel,
  inAnswerLineTemplate,
  answerPlaceholder,
  onSubmitAnswer,
}: {
  items: TeacherItemVM[];
  teacher: TeacherSlice;
  /** T1: a hint is shown only in the language it was written in */
  lang: "en" | "zh";
  copy: UiCopy["teacher"];
  /** C12, for the server's no_pack backstop */
  noPack: string;
  /** "From your answer:" — the official caption, reused (10.5) */
  answerCaption: string;
  /** A2 fix round 2, V8: ui.checklist.evidence_line_template, "{label} {quote}" when not given */
  evidenceLineTemplate?: string;
  inAnswerLabel: string;
  inAnswerLineTemplate: string;
  answerPlaceholder: string;
  onSubmitAnswer: (itemId: string, text: string) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  // One teacher answer in flight at a time: a second one would make the first
  // reply stale, and the student would see nothing for it.
  const answering = teacher.answerPending !== null;
  const view = teacherBlockView(teacher, { ...copy, no_pack: noPack });
  if (view.kind === "none" || items.length === 0) return null;

  const markLabel: Record<TeacherMark, string> = {
    tick: copy.legend_blue_tick,
    tick_answer: copy.legend_blue_tick,
    ring: copy.legend_blue_ring,
    dashed: copy.legend_dashed,
  };

  return (
    <div className="mt-3 border-t border-blue-100 pt-2 dark:border-blue-900/60">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300">
        {copy.heading}
      </p>
      {view.kind === "line" ? (
        <p className="mt-1 text-sm leading-relaxed text-neutral-500">{view.text}</p>
      ) : (
        <ul className="mt-1.5 space-y-1.5">
          {items.map((item) => {
            const mark = teacherMark(item, teacher);
            const left = teacherAnswersLeft(teacher, item.id);
            // F3: one source for "can this be answered now" (lib/teacher-view)
            const askable = teacherAskable(item, teacher);
            // the three-tries note keeps its own condition: an item with no
            // tries left is no longer askable, but still says so
            const exhausted = mark === "ring" && item.question !== null && left === 0;
            return (
              // tabIndex -1: the all-green dialog returns focus here once this
              // item's answer form has left the page (celebrationFocusTarget)
              <li key={item.id} data-teacher-item={item.id} tabIndex={-1} className="flex items-start gap-2">
                <TeacherGlyph mark={mark} label={markLabel[mark]} />
                <div className="min-w-0 flex-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                  <span>{item.label}</span>
                  {mark === "dashed" && (
                    <span className="ml-2 text-xs text-neutral-500">{copy.check_yourself}</span>
                  )}
                  {mark === "tick_answer" && (
                    <p className="text-xs text-neutral-500">
                      <EvidenceLine
                        template={evidenceLineTemplate}
                        label={answerCaption}
                        quote={teacher.litByAnswer[item.id]}
                        markClassName="rounded bg-blue-100 px-1 py-0.5 text-blue-900 dark:bg-blue-900/60 dark:text-blue-100"
                      />
                    </p>
                  )}
                  {askable && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setOpen(open === item.id ? null : item.id)}
                        disabled={answering}
                        className="text-xs font-medium text-blue-700 underline-offset-2 hover:underline disabled:opacity-50 dark:text-blue-400"
                      >
                        {copy.answer_button}
                      </button>
                      {open === item.id && item.question && (
                        <TeacherQuestionCard
                          stem={item.question.text}
                          inAnswerLabel={inAnswerLabel}
                          inAnswerLineTemplate={inAnswerLineTemplate}
                          inAnswer={item.question.inAnswer}
                          placeholder={answerPlaceholder}
                          submitLabel={copy.answer_submit}
                          busy={answering}
                          notice={teacherAnswerNotice(teacher, item.id, lang, copy)}
                          onSubmit={(text) => onSubmitAnswer(item.id, text)}
                        />
                      )}
                    </div>
                  )}
                  {exhausted && <p className="text-xs text-neutral-500">{copy.answer_exhausted}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
