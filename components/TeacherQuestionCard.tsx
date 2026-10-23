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
    <div className="mt-2 rounded-lg border border-blue-200 bg-white p-3 dark:border-blue-900 dark:bg-neutral-900">
      <p className="text-sm leading-relaxed text-neutral-900 dark:text-neutral-100">{stem}</p>
      <p className="mt-1 text-xs leading-relaxed text-neutral-500">
        <span className="font-medium">{line.head}</span>
        {inAnswer}
        {line.tail}
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        disabled={busy}
        rows={3}
        className="mt-2 block w-full resize-y rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm leading-relaxed text-neutral-900 outline-none transition focus:border-blue-500 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
      />
      {notice && <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{notice}</p>}
      <button
        type="button"
        onClick={() => onSubmit(text)}
        // an empty answer is never sent (addendum 三.1)
        disabled={busy || text.trim().length === 0}
        className="mt-2 inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitLabel}
      </button>
    </div>
  );
}
