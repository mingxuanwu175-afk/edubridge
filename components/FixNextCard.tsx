"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import type { ScanViewModel } from "@/lib/types";
import { answerFocusScrolls } from "@/lib/focus";
import { labelLine } from "@/lib/labelline";

interface Props {
  priority: NonNullable<ScanViewModel["priority"]>;
  question: ScanViewModel["question"];
  /** "Start here"; null on every card after the first */
  recommendLabel: string | null;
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
  submitDisabled?: boolean;
  onAnswerChange: (text: string) => void;
  onSubmit: () => void;
  /** F8: absent on the short draft's one question, where there is no other checkpoint to pick */
  onToggleGapPicker?: () => void;
  /** F8: absent on the short draft's one question */
  onSkip?: () => void;
  onEditDraft: () => void;
  /** C photo addendum 1: the "attach a picture" entry, only on a board with answer_images */
  attach?: ReactNode;
  previousFeedback?: { label: string; text: string } | null;
  answerNote?: string;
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
  submitDisabled = false,
  onAnswerChange,
  onSubmit,
  onToggleGapPicker,
  onSkip,
  onEditDraft,
  attach,
  previousFeedback,
  answerNote,
}: Props) {
  const id = useId();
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
    <section className="card p-5">
      {recommendLabel !== null && (
        <p className="text-sm font-semibold text-link">
          {recommendLabel}
        </p>
      )}
      <h2 className="mt-1 text-lg font-semibold text-ink">
        {priority.name}
      </h2>
      <p className="mt-1 text-sm text-muted">
        <span className="font-bold text-muted">{why.head}</span>
        {priority.why}
        {why.tail}
      </p>

      {question ? (
        <>
          <p className="mt-4 text-sm font-semibold text-muted">
            {questionLabel}
          </p>
          <p id={`${id}-question`} data-question-stem className="mt-1 text-xl font-semibold leading-normal text-ink">
            {question.text}
          </p>
          {/* Part two. Not decoration: the stem may be an imperative or open
              with a yes/no clause, and this is what tells the student what a
              complete answer actually contains. */}
          <p id={`${id}-requirements`} className="mt-2 text-sm leading-relaxed text-muted">
            <span className="font-bold text-muted">{inAnswer.head}</span>
            {question.inAnswer}
            {inAnswer.tail}
          </p>
          <textarea
            data-tour="answer"
            id={`${id}-answer`}
            aria-labelledby={`${id}-question`}
            aria-describedby={`${id}-requirements${previousFeedback ? ` ${id}-feedback` : ""}${answerNote ? ` ${id}-answer-note` : ""}`}
            ref={ref}
            disabled={busy}
            value={answerDraft}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder={answerPlaceholder}
            rows={3}
            className="field mt-3 w-full resize-y px-3 py-2.5 text-base leading-relaxed focus:border-focus"
          />
          <span data-tour-slot="answer" style={{ display: "contents" }} />
          {previousFeedback && <div data-tour="feedback" id={`${id}-feedback`} className="mt-3 border-l-2 border-line pl-3 text-sm text-muted">
            <p className="font-semibold">{previousFeedback.label}</p>
            <p>{previousFeedback.text}</p>
          </div>}
          {answerNote && <p id={`${id}-answer-note`} className="mt-2 text-sm text-muted">{answerNote}</p>}
          {attach}
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <button
              data-tour="submit"
              data-tour-action="answer"
              type="button"
              onClick={onSubmit}
              disabled={busy || submitDisabled || answerDraft.trim().length === 0}
              className="btn btn-primary"
            >
              {busy ? "…" : fixButtonText}
            </button>
            {onToggleGapPicker && (
              <button
                data-tour="pick"
                type="button"
                disabled={busy}
                onClick={onToggleGapPicker}
                className="text-sm text-muted underline-offset-2 hover:underline"
              >
                {chooseDifferentLabel}
              </button>
            )}
            {onSkip && (
              <button
                type="button"
                disabled={busy}
                onClick={onSkip}
                className="text-sm text-muted underline-offset-2 hover:underline"
              >
                {skipLabel}
              </button>
            )}
          </div>
          <span data-tour-slot="submit" style={{ display: "contents" }} />
          <span data-tour-slot="pick" style={{ display: "contents" }} />
          <span data-tour-slot="feedback" style={{ display: "contents" }} />
        </>
      ) : (
        <button
          type="button"
          onClick={onEditDraft}
          className="mt-4 btn btn-primary"
        >
          {reviseAction}
        </button>
      )}
    </section>
  );
}
