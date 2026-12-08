"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import type { UiCopy } from "@/lib/types";
import { PptxPicker, type SlidesInserted } from "./PptxPicker";
import styles from "./Workspace.module.css";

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
  scanPrimary?: boolean;
  canScan?: boolean;
  value: string;
  truncated: boolean;
  busy: boolean;
  error: string | null;
  onChange: (text: string) => void;
  onScan: () => void;
  editorRef?: RefObject<HTMLTextAreaElement | null>;
  scanRowRef?: RefObject<HTMLDivElement | null>;
  onPlaced?: () => void;
  limit?: number;
  toolsEpoch?: number;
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
  scanPrimary = true,
  canScan,
  value,
  truncated,
  busy,
  error,
  onChange,
  onScan,
  editorRef,
  scanRowRef,
  onPlaced,
  limit,
  toolsEpoch,
}: Props) {
  const localRef = useRef<HTMLTextAreaElement>(null);
  const ref = editorRef ?? localRef;

  // Desktop gets focus for free; touch devices do not — a popped-up keyboard
  // would bury the checklist (R7.2). A2 fix round 1, U9: without moving the
  // page, so the title stays on the first screen.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) ref.current?.focus({ preventScroll: true });
  }, [ref]);

  return (
    <div>
      <div ref={scanRowRef} className={styles.docToolbar}>
        <label htmlFor="draft" className="text-sm font-bold text-ink">
          {label}
        </label>
        <div className={styles.docActions}>
          <span className={styles.charCount}>{limit ? `${value.length.toLocaleString("en-US")} / ${limit.toLocaleString("en-US")}` : charLimitNote}</span>
          <button data-tour="scan" data-tour-action="scan" type="button" onClick={onScan} disabled={busy || !(canScan ?? value.trim().length > 0)} className={`btn ${scanPrimary ? "btn-primary" : "btn-secondary"}`}>{scanLabel}</button>
        </div>
      </div>
      <span data-tour-slot="scan" style={{ display: "contents" }} />
      <textarea
        data-tour="draft"
        id="draft"
        ref={ref}
        disabled={busy}
        value={value}
        onChange={(e) => { onPlaced?.(); onChange(e.target.value); }}
        onMouseDown={onPlaced}
        onKeyDown={onPlaced}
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
        className={styles.docCanvas}
      />
      <span data-tour-slot="draft" style={{ display: "contents" }} />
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
      <div className={styles.docFooter}>
        <p className={styles.docNote}>
          {genreNote && <><span>{genreNote}</span>{" "}</>}
          <span>{images ? images.copy.no_upload_note : pptx ? pptx.no_upload_note : noUploadNote}</span>
        </p>
      {(pptx || images) && <div className={styles.docTools}>
      {pptx && (
        <PptxPicker
          key={toolsEpoch}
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
      </div>}
      </div>
    </div>
  );
}
