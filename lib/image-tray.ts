import type { AnalyzeImage, AnswerImage, ImageOrigin } from "./types";
import { ANSWER_IMAGE_IDS, MAX_ANSWER_IMAGES, MAX_IMAGES_MULTI, MAX_TOTAL_IMAGE_BYTES, REQUEST_IMAGE_IDS } from "./image-limits";

/**
 * F11 reading pictures: the picture tray's state, pure (the browser half that draws and
 * encodes is lib/image-encode.ts). Pictures live in page memory only (design §4.1): this
 * state is never put in the session the page saves, so a refresh or another part clears it.
 *
 * Slide pictures arrive unticked (whether and which to send is the student's call, as for
 * the slides themselves); a picture the student pasted or added arrives ticked, because
 * adding it was the choice. Ticking stops at the board's maximum and at the total size.
 */

export interface TrayImage {
  key: string;
  origin: ImageOrigin;
  ticked: boolean;
  /** encoded JPEG, base64, and its sha256; absent while encoding or when it could not be read */
  data?: string;
  sha256?: string;
  bytes?: number;
  /** a blob: URL of the encoded picture, for this page's own thumbnails */
  thumbUrl?: string;
  error?: "format" | "too_big";
}

export type TickRefusal = "limit" | "total" | null;

export function tickedImages(tray: readonly TrayImage[]): TrayImage[] {
  return tray.filter((t) => t.ticked && t.data && t.sha256);
}

/** Why ticking `key` is refused now, or null when it may be ticked. */
export function tickRefusal(tray: readonly TrayImage[], key: string, max: number, budget: number = MAX_TOTAL_IMAGE_BYTES): TickRefusal {
  const img = tray.find((t) => t.key === key);
  if (!img || img.ticked || !img.data) return null;
  const on = tickedImages(tray);
  if (on.length >= max) return "limit";
  if (on.reduce((a, t) => a + (t.bytes ?? 0), 0) + (img.bytes ?? 0) > budget) return "total";
  return null;
}

/** Toggle one picture; a refused tick leaves the tray as it was. */
export function toggle(tray: readonly TrayImage[], key: string, max: number, budget?: number): { tray: TrayImage[]; refused: TickRefusal } {
  const img = tray.find((t) => t.key === key);
  if (!img || !img.data) return { tray: [...tray], refused: null };
  if (img.ticked) return { tray: tray.map((t) => (t.key === key ? { ...t, ticked: false } : t)), refused: null };
  const refused = tickRefusal(tray, key, max, budget);
  if (refused) return { tray: [...tray], refused };
  return { tray: tray.map((t) => (t.key === key ? { ...t, ticked: true } : t)), refused: null };
}

/**
 * A picture the student added becomes ready: ticked when the limits allow, else left
 * unticked (the refusal says why). A slide picture becomes ready unticked.
 */
export function ready(tray: readonly TrayImage[], key: string, encoded: { data: string; sha256: string; bytes: number; thumbUrl: string }, max: number, budget?: number): { tray: TrayImage[]; refused: TickRefusal } {
  const next = tray.map((t) => (t.key === key ? { ...t, ...encoded, ticked: false, error: undefined } : t));
  const img = next.find((t) => t.key === key);
  if (!img || img.origin.kind === "slide") return { tray: next, refused: null };
  return toggle(next, key, max, budget);
}

/** C photo addendum 1: the bytes of the ticked pictures, so the answer tray can leave room for the scan's. */
export function tickedBytes(tray: readonly TrayImage[]): number {
  return tickedImages(tray).reduce((a, t) => a + (t.bytes ?? 0), 0);
}

/**
 * C photo addendum 1: an answer request's pictures: the scan's ticked pictures first, then the
 * attached ones, ids numbered on across both (architect, 2026-11-26). Undefined when there are none.
 */
export function answerRequestImages(scanTray: readonly TrayImage[], answerTray: readonly TrayImage[]): AnswerImage[] | undefined {
  const all = [
    ...tickedImages(scanTray).slice(0, MAX_IMAGES_MULTI).map((t) => ({ t, attached: false })),
    ...tickedImages(answerTray).slice(0, MAX_ANSWER_IMAGES).map((t) => ({ t, attached: true })),
  ];
  if (all.length === 0) return undefined;
  return all.map(({ t, attached }, i) => ({
    id: ANSWER_IMAGE_IDS[i],
    media_type: "image/jpeg" as const,
    data: t.data!,
    sha256: t.sha256!,
    origin: t.origin,
    attached,
  }));
}

/** The next "you added" number: added and pasted pictures count together, from 1. */
export function nextAddedIndex(tray: readonly TrayImage[]): number {
  return tray.filter((t) => t.origin.kind === "pasted").reduce((m, t) => Math.max(m, t.origin.index), 0) + 1;
}

/** The ticked pictures as the request carries them: ids img1… in tray order. */
export function requestImages(tray: readonly TrayImage[]): AnalyzeImage[] {
  return tickedImages(tray)
    .slice(0, MAX_IMAGES_MULTI)
    .map((t, i) => ({ id: REQUEST_IMAGE_IDS[i], media_type: "image/jpeg" as const, data: t.data!, sha256: t.sha256!, origin: t.origin }));
}

/** sha256 → this page's thumbnail URL, for a row confirmed by a picture. */
export function thumbsBySha(tray: readonly TrayImage[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of tray) if (t.sha256 && t.thumbUrl) out[t.sha256] = t.thumbUrl;
  return out;
}
