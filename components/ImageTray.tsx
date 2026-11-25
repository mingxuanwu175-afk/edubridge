"use client";

import { useRef } from "react";
import { fillTemplate } from "@/lib/viewmodel";
import { originFill } from "@/lib/images";
import type { TrayImage } from "@/lib/image-tray";
import type { TrayNotice } from "@/hooks/useImageTray";
import type { UiCopy } from "@/lib/types";

interface Props {
  copy: UiCopy["input"]["images"];
  max: number;
  tray: readonly TrayImage[];
  notice: TrayNotice;
  onAdd: (files: File[]) => void;
  onToggle: (key: string) => void;
}

/**
 * F11 reading pictures: the pictures that can go with the text. The line saying they are
 * sent to an AI is always shown, pictures or none (the architect's order, item 5). Every
 * label is the host's (which slide, which picture); nothing here reads what a picture holds.
 */
export function ImageTray({ copy, max, tray, notice, onAdd, onToggle }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const unreadable = tray.filter((t) => t.origin.kind === "slide" && t.error).length;
  const label = (t: TrayImage) => fillTemplate(t.origin.kind === "slide" ? copy.slide_image_label : copy.added_image_label, originFill(t.origin));
  const secondary =
    "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200";
  const noticeText =
    notice === "limit"
      ? fillTemplate(copy.limit_reached, { max: String(max) })
      : notice === "total"
        ? copy.total_reached
        : notice === "format"
          ? copy.error_format
          : notice === "too_big"
            ? copy.error_too_big
            : null;

  return (
    <div className="mb-3 rounded-lg border border-neutral-200 px-4 py-3 dark:border-neutral-800">
      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{fillTemplate(copy.heading, { max: String(max) })}</p>
      <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{copy.send_note}</p>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          onAdd(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" className={secondary} onClick={() => input.current?.click()}>
          {copy.add_button}
        </button>
        <span className="text-xs text-neutral-500">{copy.paste_note}</span>
      </div>
      {noticeText && (
        <p role="status" className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          {noticeText}
        </p>
      )}
      {unreadable > 0 && (
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">
          {unreadable === 1 ? copy.unreadable_one : fillTemplate(copy.unreadable_many, { n: String(unreadable) })}
        </p>
      )}
      {tray.some((t) => !t.error) && (
        <ul className="mt-3 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
          {tray
            .filter((t) => !t.error)
            .map((t) => (
              <li key={t.key}>
                <label className="flex cursor-pointer flex-col gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                  <span className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
                    {t.thumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- a blob: URL of this page's own memory, never fetched
                      <img src={t.thumbUrl} alt={label(t)} className="h-full w-full object-contain" />
                    ) : null}
                  </span>
                  <span className="flex items-start gap-1.5">
                    <input type="checkbox" className="mt-0.5" checked={t.ticked} disabled={!t.data} onChange={() => onToggle(t.key)} />
                    <span>{label(t)}</span>
                  </span>
                </label>
              </li>
            ))}
        </ul>
      )}
      <p className="mt-2 text-xs leading-relaxed text-neutral-400">{copy.memory_note}</p>
    </div>
  );
}
