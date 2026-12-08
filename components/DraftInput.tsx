"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { UiCopy } from "@/lib/types";
import { PptxPicker, type SlidesInserted } from "./PptxPicker";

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
  /**
   * F11: only on a board that takes pictures. Absent, and this renders exactly what it
   * rendered before pictures existed.
   */
  images?: {
    copy: UiCopy["input"]["images"];
    tray: ReactNode;
    onPaste: (files: File[]) => void;
    onSlides: SlidesInserted;
  };
  /** P2: shown only when the input was entered via "Final scan" */
  scanLabel: string;
  canScan?: boolean;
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
  images,
  scanLabel,
  canScan,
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
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label htmlFor="draft" className="text-sm font-bold text-ink">
          {label}
        </label>
        <span className="text-sm text-muted">{charLimitNote}</span>
      </div>
      <textarea
        data-tour="draft"
        id="draft"
        ref={ref}
        disabled={busy}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...(images
          ? {
              // F11: a paste of pictures only goes to the tray; anything with text is pasted
              // as text, so a copy from PowerPoint (text plus a picture of it) stays text
              onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
                const files = Array.from(e.clipboardData.files).filter((f) => f.type.startsWith("image/"));
                if (files.length === 0 || e.clipboardData.getData("text/plain").length > 0) return;
                e.preventDefault();
                images.onPaste(files);
              },
            }
          : {})}
        placeholder={placeholder}
        rows={10}
        className="field mt-2 w-full resize-y px-4 py-3 text-base leading-relaxed focus:border-focus"
      />
      <span data-tour-slot="draft" style={{ display: "contents" }} />
      {genreNote && <p className="mt-1.5 text-sm leading-relaxed text-muted">{genreNote}</p>}
      {truncated && (
        <p className="mt-2 rounded-xl bg-info-tint px-3 py-2 text-sm text-info-ink">
          {truncationNotice}
        </p>
      )}
      {error && (
        <p data-tour="service-error" className="mt-2 rounded-xl bg-danger-tint px-3 py-2 text-sm text-danger-ink">
          {error}
        </p>
      )}
      <button
        data-tour="scan"
        data-tour-action="scan"
        type="button"
        onClick={onScan}
        disabled={busy || !(canScan ?? value.trim().length > 0)}
        className="mt-4 btn btn-primary"
      >
        {scanLabel}
      </button>
      <span data-tour-slot="scan" style={{ display: "contents" }} />
      <div className="mt-6 space-y-3 border-t border-line pt-4">
      <p className="mb-2 text-sm leading-relaxed text-muted">
        {images ? images.copy.no_upload_note : pptx ? pptx.no_upload_note : noUploadNote}
      </p>
      {pptx && (
        <PptxPicker
          copy={pptx}
          {...(images ? { images: { chooseNote: images.copy.choose_note, onSlides: images.onSlides } } : {})}
          current={value}
          onInsert={(text) => {
            onChange(text);
            ref.current?.focus({ preventScroll: false });
          }}
        />
      )}
      {images?.tray}
      </div>
    </div>
  );
}
