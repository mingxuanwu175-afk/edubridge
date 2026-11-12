"use client";

import { useEffect, useRef } from "react";
import type { UiCopy } from "@/lib/types";
import { PptxPicker } from "./PptxPicker";

interface Props {
  label: string;
  placeholder: string;
  charLimitNote: string;
  truncationNotice: string;
  /** P1: genre-only reassurance under the box — never subject-matter content */
  genreNote: string;
  /** 修二: there is no upload — said, not left to be inferred */
  noUploadNote: string;
  /** A3: the .pptx picker's words, only where the board accepts a .pptx */
  pptx?: UiCopy["input"]["pptx"];
  /** P2: shown only when the input was entered via "Final scan" */
  scanLabel: string;
  value: string;
  truncated: boolean;
  busy: boolean;
  error: string | null;
  onChange: (text: string) => void;
  onScan: () => void;
}

export function DraftInput({
  label,
  placeholder,
  charLimitNote,
  truncationNotice,
  genreNote,
  noUploadNote,
  pptx,
  scanLabel,
  value,
  truncated,
  busy,
  error,
  onChange,
  onScan,
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Desktop gets focus for free; touch devices do not — a popped-up keyboard
  // would bury the checklist (R7.2). A2 fix round 1, U9: without moving the
  // page, so the title stays on the first screen.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div>
      <p className="mb-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        {pptx ? pptx.no_upload_note : noUploadNote}
      </p>
      {pptx && (
        <PptxPicker
          copy={pptx}
          current={value}
          onInsert={(text) => {
            onChange(text);
            ref.current?.focus({ preventScroll: false });
          }}
        />
      )}
      <div className="flex items-baseline justify-between">
        <label htmlFor="draft" className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
          {label}
        </label>
        <span className="text-xs text-neutral-400">{charLimitNote}</span>
      </div>
      <textarea
        id="draft"
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={10}
        className="mt-2 w-full resize-y rounded-lg border border-neutral-300 bg-white px-4 py-3 text-[15px] leading-relaxed text-neutral-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:ring-blue-950"
      />
      <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">{genreNote}</p>
      {truncated && (
        <p className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          {truncationNotice}
        </p>
      )}
      {error && (
        <p className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={onScan}
        disabled={busy || value.trim().length === 0}
        className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {scanLabel}
      </button>
    </div>
  );
}
