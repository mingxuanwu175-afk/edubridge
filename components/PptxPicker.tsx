"use client";

import { useRef, useState } from "react";
import { fillTemplate } from "@/lib/viewmodel";
import { PPTX_MAX_BYTES, readPptx, tickedText, type PptxError, type PptxSlide } from "@/lib/pptx";
import type { UiCopy } from "@/lib/types";
import { PptxLayoutPanel } from "./PptxLayoutPanel";

/** F11: the ticked slides were just put in the box; their pictures go to the tray. */
export type SlidesInserted = (bytes: Uint8Array, ticked: ReadonlySet<number>, slides: readonly PptxSlide[]) => void;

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
  | { kind: "inserted" };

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

  async function choose(file: File | undefined) {
    if (!file) return;
    if (file.size > PPTX_MAX_BYTES) {
      setView({ kind: "error", error: "too_big" });
      return;
    }
    setView({ kind: "reading" });
    setTicked(new Set());
    const bytes = new Uint8Array(await file.arrayBuffer());
    fileBytes.current = images ? bytes : null;
    const { unzip } = await import("fflate");
    const result = await readPptx(bytes, (data, opts) =>
      new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files))))
    );
    setFile(result.ok ? file : null);
    setView(result.ok ? { kind: "list", slides: result.slides, images: result.images } : { kind: "error", error: result.error });
  }

  const reset = () => {
    setView({ kind: "idle" });
    setTicked(new Set());
    setFile(null);
    if (input.current) input.current.value = "";
  };
  const secondary =
    "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200";
  const link = "text-sm text-blue-700 underline-offset-2 hover:underline dark:text-blue-400";

  return (
    <div className="mb-3" aria-busy={view.kind === "reading"}>
      <input
        ref={input}
        type="file"
        accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        className="hidden"
        onChange={(e) => void choose(e.target.files?.[0])}
      />
      {view.kind !== "list" && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={secondary} disabled={view.kind === "reading"} onClick={() => input.current?.click()}>
            {view.kind === "inserted" ? copy.choose_another_button : copy.choose_button}
          </button>
          {view.kind === "reading" && <span className="text-sm text-neutral-500">{copy.reading}</span>}
        </div>
      )}
      {view.kind === "idle" && <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">{images ? images.chooseNote : copy.choose_note}</p>}
      {view.kind === "idle" && <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">{copy.managebac_note}</p>}
      {view.kind === "inserted" && <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{copy.inserted_note}</p>}
      {view.kind === "error" && (
        <p role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {copy[`error_${view.error}`]}
        </p>
      )}
      {view.kind === "list" && (
        <div className="rounded-lg border border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{copy.list_heading}</p>
            <button type="button" className={link} onClick={reset}>
              {copy.choose_another_button}
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">{copy.list_note}</p>
          {!images && view.images > 0 && (
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              {view.images === 1 ? copy.images_note_one : fillTemplate(copy.images_note_many, { images: String(view.images) })}
            </p>
          )}
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">{copy.notes_not_read}</p>
          <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto">
            {view.slides.map((s) => (
              <li key={s.position}>
                <label className="flex cursor-pointer items-start gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={ticked.has(s.position)}
                    onChange={(e) => {
                      const next = new Set(ticked);
                      if (e.target.checked) next.add(s.position);
                      else next.delete(s.position);
                      setTicked(next);
                    }}
                  />
                  <span>
                    <span className="font-medium">{fillTemplate(copy.slide_label, { n: String(s.position) })}</span>{" "}
                    <span className="text-neutral-500">{s.preview ?? copy.slide_empty}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-4">
            <button type="button" className={link} onClick={() => setTicked(new Set(view.slides.map((s) => s.position)))}>
              {copy.tick_all_button}
            </button>
            <button type="button" className={link} onClick={() => setTicked(new Set())}>
              {copy.clear_ticks_button}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={secondary}
              disabled={ticked.size === 0}
              onClick={() => {
                onInsert(tickedText(view.slides, ticked));
                if (images && fileBytes.current) images.onSlides(fileBytes.current, ticked, view.slides);
                setView({ kind: "inserted" });
              }}
            >
              {copy.insert_button}
            </button>
            {current.trim() && <span className="text-xs text-neutral-500">{copy.replace_note}</span>}
          </div>
        </div>
      )}
      {/* F15: one place for both states, so a result stays when the slides go into the box */}
      {(view.kind === "list" || view.kind === "inserted") && file && <PptxLayoutPanel copy={copy.layout} file={file} />}
    </div>
  );
}
