"use client";

import { useEffect, useRef } from "react";
import type { ScanViewModel } from "@/lib/types";
import { answerFocusScrolls } from "@/lib/focus";
import { labelLine } from "@/lib/labelline";

interface Props {
  priority: NonNullable<ScanViewModel["priority"]>;
  question: ScanViewModel["question"];
  recommendLabel: string;
  whyLabel: string;
  /** A2 fix round 1, U6: the why line, in the language's own punctuation */
  whyLineTemplate: string;
  questionLabel: string;
  /** S2-P1 ruling 4: the label above every question's "what to include" clause */
  inAnswerLabel: string;
  inAnswerLineTemplate: string;
  answerPlaceholder: string;
  fixButtonText: string; // pre-filled template
  chooseDifferentLabel: string;
  skipLabel: string;
  reviseAction: string;
  /** U9: the student has moved the card since the page loaded (QuickCheckScreen); only then may a fresh card scroll */
  studentMoved: boolean;
  answerDraft: string;
  busy: boolean;
  onAnswerChange: (text: string) => void;
  onSubmit: () => void;
  /** F8: absent on the short draft's one question, where there is no other checkpoint to pick */
  onToggleGapPicker?: () => void;
  /** F8: absent on the short draft's one question */
  onSkip?: () => void;
  onEditDraft: () => void;
}

/**
 * The single primary action area (V1.5 screen spec): priority point, why it
 * matters, ONE question, answer box, ONE primary button. Everything else on
 * the page is visually secondary.
 */
export function FixNextCard({
  priority,
  question,
  recommendLabel,
  whyLabel,
  whyLineTemplate,
  questionLabel,
  inAnswerLabel,
  inAnswerLineTemplate,
  answerPlaceholder,
  fixButtonText,
  chooseDifferentLabel,
  skipLabel,
  reviseAction,
  studentMoved,
  answerDraft,
  busy,
  onAnswerChange,
  onSubmit,
  onToggleGapPicker,
  onSkip,
  onEditDraft,
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const why = labelLine(whyLineTemplate, "why", whyLabel);
  const inAnswer = labelLine(inAnswerLineTemplate, "items", inAnswerLabel);
  // A2 fix round 1, U9: the focus on page load and on a restored session does
  // not move the page; after an answer, a new question is brought into view
  // as before (lib/focus.ts). After an answer this card has just mounted again
  // (the result panel stood in its place), so `studentMoved` decides its first run.
  const lastQuestion = useRef<string | null>(null);
  useEffect(() => {
    const key = `${priority.pointId}|${question?.id ?? ""}`;
    const scroll = answerFocusScrolls(lastQuestion.current, key, studentMoved);
    lastQuestion.current = key;
    if (window.matchMedia("(pointer: fine)").matches) {
      ref.current?.focus(scroll ? undefined : { preventScroll: true });
    } else if (scroll) {
      ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [priority.pointId, question?.id, studentMoved]);

  return (
    <section className="rounded-xl border-2 border-blue-200 bg-white p-5 shadow-sm dark:border-blue-900 dark:bg-neutral-900">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
        {recommendLabel}
      </p>
      <h2 className="mt-1 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        {priority.name}
      </h2>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        <span className="font-medium text-neutral-500 dark:text-neutral-500">{why.head}</span>
        {priority.why}
        {why.tail}
      </p>

      {question ? (
        <>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-neutral-400">
            {questionLabel}
          </p>
          <p className="mt-1 text-[17px] font-medium leading-snug text-neutral-900 dark:text-neutral-50">
            {question.text}
          </p>
          {/* Part two. Not decoration: the stem may be an imperative or open
              with a yes/no clause, and this is what tells the student what a
              complete answer actually contains. */}
          <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            <span className="font-medium text-neutral-500">{inAnswer.head}</span>
            {question.inAnswer}
            {inAnswer.tail}
          </p>
          <textarea
            ref={ref}
            value={answerDraft}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder={answerPlaceholder}
            rows={3}
            className="mt-3 w-full resize-y rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-[15px] leading-relaxed outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:ring-blue-950"
          />
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onSubmit}
              disabled={busy || answerDraft.trim().length === 0}
              className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? "…" : fixButtonText}
            </button>
            {onToggleGapPicker && (
              <button
                type="button"
                onClick={onToggleGapPicker}
                className="text-sm text-neutral-500 underline-offset-2 hover:underline"
              >
                {chooseDifferentLabel}
              </button>
            )}
            {onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="text-sm text-neutral-400 underline-offset-2 hover:underline"
              >
                {skipLabel}
              </button>
            )}
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={onEditDraft}
          className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          {reviseAction}
        </button>
      )}
    </section>
  );
}
