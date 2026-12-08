"use client";

import { useId, useState } from "react";
import { labelLine } from "@/lib/labelline";

/**
 * D5 — the teacher layer's own question, opened under one unconfirmed teacher
 * item (10.5). Stem, the "your answer should include" clause, one box, one
 * button. Entirely apart from the official Fix Next card: it takes no place in
 * the official question order, no part of the official answer history, and
 * none of the official budget or fuse. The answer goes to the teacher call only.
 */
export function TeacherQuestionCard({
  stem,
  inAnswerLabel,
  inAnswerLineTemplate,
  inAnswer,
  placeholder,
  submitLabel,
  busy,
  submitDisabled = false,
  primary = true,
  notice,
  onSubmit,
}: {
  stem: string;
  inAnswerLabel: string;
  /** A2 fix round 1, U6: "{label} {items}" / 「{label}{items}」 */
  inAnswerLineTemplate: string;
  inAnswer: string;
  placeholder: string;
  submitLabel: string;
  busy: boolean;
  submitDisabled?: boolean;
  primary?: boolean;
  /** C31 (not confirmed) or C33 (could not be checked), from the last try */
  notice: string | null;
  onSubmit: (text: string) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const line = labelLine(inAnswerLineTemplate, "items", inAnswerLabel);
  return (
    <div className="mt-2 rounded-xl border  border-line bg-card p-3">
      <p id={`${id}-question`} className="text-sm leading-relaxed text-ink">{stem}</p>
      <p id={`${id}-requirements`} className="mt-1 text-sm leading-relaxed text-muted">
        <span className="font-bold">{line.head}</span>
        {inAnswer}
        {line.tail}
      </p>
      <textarea
        id={`${id}-answer`}
        aria-labelledby={`${id}-question`}
        aria-describedby={`${id}-requirements${notice ? ` ${id}-feedback` : ""}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        disabled={busy}
        rows={3}
        className="field mt-2 block w-full resize-y px-3 py-2 text-base leading-relaxed disabled:opacity-60 focus:border-focus"
      />
      {notice && <p id={`${id}-feedback`} className="mt-1.5 text-sm leading-relaxed text-muted">{notice}</p>}
      <button
        type="button"
        onClick={() => onSubmit(text)}
        // an empty answer is never sent (addendum 三.1)
        disabled={busy || submitDisabled || text.trim().length === 0}
        className={`mt-2 btn ${primary ? "btn-primary" : "btn-secondary"}`}
      >
        {submitLabel}
      </button>
    </div>
  );
}
