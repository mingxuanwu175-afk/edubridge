"use client";

import { useEffect, useRef, useState } from "react";
import { fillTemplate } from "@/lib/viewmodel";
import { PPTX_MAX_BYTES, readPptx, tickedText, type PptxError, type PptxSlide } from "@/lib/pptx";
import type { PptxSource } from "@/lib/pptx-archive";
import type { UiCopy } from "@/lib/types";
import { PptxLayoutPanel } from "./PptxLayoutPanel";
import styles from "./PortfolioStudio.module.css";

/** F11: the ticked slides were just put in the box; their pictures go to the tray. */
export type SlidesInserted = (source: PptxSource, ticked: ReadonlySet<number>, slides: readonly PptxSlide[], signal: AbortSignal) => Promise<number>;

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
  // Keep the File handle, so unselected media never needs a full in-memory copy.
  const fileSource = useRef<PptxSource | null>(null);
  const [view, setView] = useState<View>({ kind: "idle" });
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  // F15: the chosen file, in memory only, read again only when the layout button is pressed
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);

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
    fileSource.current = null;
    if (file.size > PPTX_MAX_BYTES) {
      setView({ kind: "error", error: "too_big" });
      return;
    }
    const controller = new AbortController();
    batch.current = controller;
    setView({ kind: "reading" });
    setTicked(new Set());
    try {
      const { unzip } = await import("fflate");
      const result = await readPptx(file, (data, opts) =>
        new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files)))),
        !!images
      );
      if (controller.signal.aborted) return;
      fileSource.current = images && result.ok ? file : null;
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
    fileSource.current = null;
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
    if (images && fileSource.current) {
      setProcessing(true);
      const count = await images.onSlides(fileSource.current, ticked, view.slides, controller.signal).catch(() => 0);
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
  return (
    <div className={styles.picker} aria-busy={view.kind === "reading"}>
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
        <div className={styles.pickerDrop} data-dragging={dragging} onDragEnter={(event) => {
          event.preventDefault();
          if (view.kind === "reading" || !event.dataTransfer.types.includes("Files")) return;
          dragDepth.current += 1;
          setDragging(true);
        }} onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = view.kind === "reading" ? "none" : "copy"; }} onDragLeave={(event) => {
          event.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragging(false);
        }} onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          if (view.kind === "reading") return;
          const selected = event.dataTransfer.files[0];
          if (!selected) return;
          if (!/\.pptx$/i.test(selected.name)) { setView({ kind: "error", error: "not_pptx" }); return; }
          void choose(selected);
        }}>
          <button type="button" className={secondary} disabled={view.kind === "reading"} onClick={() => input.current?.click()}>
            {view.kind === "inserted" ? copy.choose_another_button : copy.choose_button}
          </button>
          {view.kind === "reading" && <span role="status" className={styles.inlineStatus}><span className={styles.spinner} aria-hidden="true" />{copy.reading}</span>}
        </div>
      )}
      {view.kind === "idle" && <div className={styles.pickerIntro}><p className={styles.note}>{images ? images.chooseNote : copy.choose_note}</p><p className={styles.note}>{copy.managebac_note}</p></div>}
      {view.kind === "inserted" && (view.imageOnlyDraft === undefined || view.imageOnlyDraft === current) && (
        <p className={styles.note}>
          {view.imageOnlyDraft === undefined ? copy.inserted_note : copy.image_only_inserted_note}
        </p>
      )}
      {view.kind === "error" && (
        <p role="alert" className={styles.error}>
          {images && view.error === "no_text" ? copy.empty_content : copy[`error_${view.error}`]}
        </p>
      )}
      {view.kind === "list" && (
        <div className={styles.pickerList}>
          <div className={styles.pickerListHeader}>
            <h3>{copy.list_heading}</h3>
            <button type="button" className={styles.textButton} onClick={reset}>
              {copy.choose_another_button}
            </button>
          </div>
          <p className={styles.note}>{copy.list_note}</p>
          {!images && view.images > 0 && (
            <p className={styles.note}>
              {view.images === 1 ? copy.images_note_one : fillTemplate(copy.images_note_many, { images: String(view.images) })}
            </p>
          )}
          <p className={styles.note}>{copy.notes_not_read}</p>
          <ul className={styles.slideList}>
            {view.slides.map((s) => (
              <li key={s.position}>
                <label className={styles.slideChoice}>
                  <input
                    type="checkbox"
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
                    <strong>{fillTemplate(copy.slide_label, { n: String(s.position) })}</strong>{" "}
                    <span dir="auto">{s.preview ?? copy.slide_empty}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className={styles.slideControls}>
            <button type="button" className={styles.textButton} disabled={processing} onClick={() => { setNoPictures(false); setTicked(new Set(view.slides.map((s) => s.position))); }}>
              {copy.tick_all_button}
            </button>
            <button type="button" className={styles.textButton} disabled={processing} onClick={() => { setNoPictures(false); setTicked(new Set()); }}>
              {copy.clear_ticks_button}
            </button>
          </div>
          <div className={styles.insertActions}>
            <button
              type="button"
              className={secondary}
              disabled={ticked.size === 0 || processing}
              onClick={() => void insert()}
            >
              {imagesOnly ? copy.image_only_insert_button : copy.insert_button}
            </button>
            {processing && <span role="status" className={styles.inlineStatus}><span className={styles.spinner} aria-hidden="true" />{copy.reading}</span>}
            {noPictures && <span role="status" className={styles.note}>{copy.image_only_no_usable_images}</span>}
            {current.trim() && !imagesOnly && <span className={styles.note}>{copy.replace_note}</span>}
          </div>
        </div>
      )}
      {/* F15: one place for both states, so a result stays when the slides go into the box */}
      {(view.kind === "list" || view.kind === "inserted") && file && <PptxLayoutPanel copy={copy.layout} file={file} />}
    </div>
  );
}
