"use client";

import { useState } from "react";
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
  /** C31 (not confirmed) or C33 (could not be checked), from the last try */
  notice: string | null;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const line = labelLine(inAnswerLineTemplate, "items", inAnswerLabel);
  return (
    <div className="mt-2 rounded-2xl border-2 border-b-4 border-line bg-card p-3">
      <p className="text-sm leading-relaxed text-ink">{stem}</p>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        <span className="font-bold">{line.head}</span>
        {inAnswer}
        {line.tail}
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        disabled={busy}
        rows={3}
        className="field mt-2 block w-full resize-y px-3 py-2 text-base leading-relaxed disabled:opacity-60 focus:border-focus"
      />
      {notice && <p className="mt-1.5 text-sm leading-relaxed text-muted">{notice}</p>}
      <button
        type="button"
        onClick={() => onSubmit(text)}
        // an empty answer is never sent (addendum 三.1)
        disabled={busy || text.trim().length === 0}
        className="mt-2 btn btn-primary"
      >
        {submitLabel}
      </button>
    </div>
  );
}
