"use client";

import { useEffect, useRef, useState } from "react";
import { fillTemplate } from "@/lib/viewmodel";
import { PPTX_MAX_BYTES, readPptx, tickedText, type PptxError, type PptxSlide } from "@/lib/pptx";
import type { UiCopy } from "@/lib/types";
import { PptxLayoutPanel } from "./PptxLayoutPanel";

/** F11: the ticked slides were just put in the box; their pictures go to the tray. */
export type SlidesInserted = (bytes: Uint8Array, ticked: ReadonlySet<number>, slides: readonly PptxSlide[], signal: AbortSignal) => Promise<number>;

interface Props {
  copy: UiCopy["input"]["pptx"];
  /**
   * F11: only on a board that takes pictures. The slides' pictures are then listed for
   * the student to pick, so the "they weren't read" note would be false and is not shown.
   */
  images?: { chooseNote: string; onSlides: SlidesInserted };
  /** the draft box's text now: putting the slides in replaces it */
  current: string;
  onInsert: (text: string) => void;
}

type View =
  | { kind: "idle" }
  | { kind: "reading" }
  | { kind: "error"; error: PptxError }
  | { kind: "list"; slides: PptxSlide[]; images: number }
  | { kind: "inserted"; imageOnlyDraft?: string };

/**
 * A3: choose a .pptx, tick the slides, put their text in the box. The file is
 * read in this browser and kept only in memory; nothing of it is stored or sent.
 * Nothing is ticked at first: which slides hold this part is the student's call.
 */
export function PptxPicker({ copy, images, current, onInsert }: Props) {
  const input = useRef<HTMLInputElement>(null);
  // F11: the chosen file's bytes, in memory only, for the pictures of the ticked slides
  const fileBytes = useRef<Uint8Array | null>(null);
  const [view, setView] = useState<View>({ kind: "idle" });
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  // F15: the chosen file, in memory only, read again only when the layout button is pressed
  const [file, setFile] = useState<File | null>(null);

  const batch = useRef<AbortController | null>(null);
  const [processing, setProcessing] = useState(false);
  const [noPictures, setNoPictures] = useState(false);
  const resetBatch = () => {
    batch.current?.abort();
    setProcessing(false);
    setNoPictures(false);
  };
  useEffect(() => () => batch.current?.abort(), []);

  async function choose(file: File | undefined) {
    if (!file) return;
    resetBatch();
    if (file.size > PPTX_MAX_BYTES) {
      setView({ kind: "error", error: "too_big" });
      return;
    }
    const controller = new AbortController();
    batch.current = controller;
    setView({ kind: "reading" });
    setTicked(new Set());
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { unzip } = await import("fflate");
      const result = await readPptx(bytes, (data, opts) =>
        new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files)))),
        !!images
      );
      if (controller.signal.aborted) return;
      fileBytes.current = images && result.ok ? bytes : null;
      setFile(result.ok ? file : null);
      setView(result.ok ? { kind: "list", slides: result.slides, images: result.images } : { kind: "error", error: result.error });
    } catch {
      if (!controller.signal.aborted) setView({ kind: "error", error: "unreadable" });
    }
  }

  const reset = () => {
    resetBatch();
    setView({ kind: "idle" });
    setTicked(new Set());
    setFile(null);
    if (input.current) input.current.value = "";
  };
  const selectedText = view.kind === "list" ? tickedText(view.slides, ticked) : "";
  const imagesOnly = !!images && ticked.size > 0 && !selectedText.trim();
  const insert = async () => {
    if (view.kind !== "list" || !ticked.size || processing) return;
    resetBatch();
    const controller = new AbortController();
    batch.current = controller;
    if (!imagesOnly) onInsert(selectedText);
    if (images && fileBytes.current) {
      setProcessing(true);
      const count = await images.onSlides(fileBytes.current, ticked, view.slides, controller.signal).catch(() => 0);
      if (controller.signal.aborted) return;
      setProcessing(false);
      if (imagesOnly && count === 0) {
        setNoPictures(true);
        return;
      }
    }
    setView(imagesOnly ? { kind: "inserted", imageOnlyDraft: current } : { kind: "inserted" });
  };
  const secondary =
    "btn btn-secondary";
  const link = "text-sm text-link underline-offset-2 hover:underline";

  return (
    <div className="mb-3" aria-busy={view.kind === "reading"}>
      <input
        ref={input}
        type="file"
        accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        className="hidden"
        onChange={(e) => {
          const selected = e.currentTarget.files?.[0];
          if (!selected) return;
          e.currentTarget.value = "";
          void choose(selected);
        }}
      />
      {view.kind !== "list" && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={secondary} disabled={view.kind === "reading"} onClick={() => input.current?.click()}>
            {view.kind === "inserted" ? copy.choose_another_button : copy.choose_button}
          </button>
          {view.kind === "reading" && <span className="text-sm text-muted">{copy.reading}</span>}
        </div>
      )}
      {view.kind === "idle" && <p className="mt-1.5 text-sm leading-relaxed text-muted">{images ? images.chooseNote : copy.choose_note}</p>}
      {view.kind === "idle" && <p className="mt-0.5 text-sm leading-relaxed text-muted">{copy.managebac_note}</p>}
      {view.kind === "inserted" && (view.imageOnlyDraft === undefined || view.imageOnlyDraft === current) && (
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {view.imageOnlyDraft === undefined ? copy.inserted_note : copy.image_only_inserted_note}
        </p>
      )}
      {view.kind === "error" && (
        <p role="alert" className="mt-2 rounded-xl bg-danger-tint px-3 py-2 text-sm text-danger-ink">
          {images && view.error === "no_text" ? copy.empty_content : copy[`error_${view.error}`]}
        </p>
      )}
      {view.kind === "list" && (
        <div className="rounded-2xl border-2 border-b-4 border-line px-4 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-bold text-ink">{copy.list_heading}</p>
            <button type="button" className={link} onClick={reset}>
              {copy.choose_another_button}
            </button>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted">{copy.list_note}</p>
          {!images && view.images > 0 && (
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {view.images === 1 ? copy.images_note_one : fillTemplate(copy.images_note_many, { images: String(view.images) })}
            </p>
          )}
          <p className="mt-1 text-sm leading-relaxed text-muted">{copy.notes_not_read}</p>
          <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto">
            {view.slides.map((s) => (
              <li key={s.position}>
                <label className="flex cursor-pointer items-start gap-2 text-sm text-muted">
                  <input
                    type="checkbox"
                    className="mt-1"
                    disabled={processing}
                    checked={ticked.has(s.position)}
                    onChange={(e) => {
                      setNoPictures(false);
                      const next = new Set(ticked);
                      if (e.target.checked) next.add(s.position);
                      else next.delete(s.position);
                      setTicked(next);
                    }}
                  />
                  <span>
                    <span className="font-bold">{fillTemplate(copy.slide_label, { n: String(s.position) })}</span>{" "}
                    <span className="text-muted">{s.preview ?? copy.slide_empty}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-4">
            <button type="button" className={link} disabled={processing} onClick={() => { setNoPictures(false); setTicked(new Set(view.slides.map((s) => s.position))); }}>
              {copy.tick_all_button}
            </button>
            <button type="button" className={link} disabled={processing} onClick={() => { setNoPictures(false); setTicked(new Set()); }}>
              {copy.clear_ticks_button}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={secondary}
              disabled={ticked.size === 0 || processing}
              onClick={() => void insert()}
            >
              {imagesOnly ? copy.image_only_insert_button : copy.insert_button}
            </button>
            {processing && <span role="status">{copy.reading}</span>}
            {noPictures && <span role="status">{copy.image_only_no_usable_images}</span>}
            {current.trim() && !imagesOnly && <span className="text-sm text-muted">{copy.replace_note}</span>}
          </div>
        </div>
      )}
      {/* F15: one place for both states, so a result stays when the slides go into the box */}
      {(view.kind === "list" || view.kind === "inserted") && file && <PptxLayoutPanel copy={copy.layout} file={file} />}
    </div>
  );
}
