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
  quoteTemplate,
  inAnswerLabel,
  inAnswerLineTemplate,
  answerPlaceholder,
  onSubmitAnswer,
  submitDisabled = false,
  answerPrimary = true,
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
  quoteTemplate?: string;
  inAnswerLabel: string;
  inAnswerLineTemplate: string;
  answerPlaceholder: string;
  onSubmitAnswer: (itemId: string, text: string) => void;
  submitDisabled?: boolean;
  answerPrimary?: boolean;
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
    <div className="mt-3 border-t border-line pt-2">
      <p className="text-sm font-semibold text-link">
        {copy.heading}
      </p>
      {view.kind === "line" ? (
        <p className="mt-1 text-sm leading-relaxed text-muted">{view.text}</p>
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
              <li key={item.id} data-teacher-item={item.id} tabIndex={-1} className="flex items-start gap-2">
                <TeacherGlyph mark={mark} label={markLabel[mark]} />
                <div className="min-w-0 flex-1 text-sm leading-relaxed text-muted">
                  <span>{item.label}</span>
                  {mark === "dashed" && (
                    <span className="ml-2 text-sm text-muted">{copy.check_yourself}</span>
                  )}
                  {mark === "tick_answer" && (
                    <p className="text-sm text-muted">
                      <EvidenceLine
                        template={evidenceLineTemplate}
                        quoteTemplate={quoteTemplate}
                        label={answerCaption}
                        quote={teacher.litByAnswer[item.id]}
                        markClassName="rounded bg-info-tint px-1 py-0.5 text-info-ink"
                      />
                    </p>
                  )}
                  {askable && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setOpen(open === item.id ? null : item.id)}
                        disabled={answering}
                        className="text-sm font-bold text-link underline-offset-2 hover:underline disabled:opacity-50"
                      >
                        {copy.answer_button}
                      </button>
                      {open === item.id && item.question && (
                        <TeacherQuestionCard
                          primary={answerPrimary}
                          stem={item.question.text}
                          inAnswerLabel={inAnswerLabel}
                          inAnswerLineTemplate={inAnswerLineTemplate}
                          inAnswer={item.question.inAnswer}
                          placeholder={answerPlaceholder}
                          submitLabel={copy.answer_submit}
                          busy={answering}
                          submitDisabled={submitDisabled}
                          notice={teacherAnswerNotice(teacher, item.id, lang, copy)}
                          onSubmit={(text) => { if (!submitDisabled) onSubmitAnswer(item.id, text); }}
                        />
                      )}
                    </div>
                  )}
                  {exhausted && <p className="text-sm text-muted">{copy.answer_exhausted}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
