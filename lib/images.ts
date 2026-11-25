import type { AnalyzeImage, AnalyzeRequest, ImageOrigin } from "./types";
import {
  IMAGE_FALLBACK_EDGE,
  IMAGE_LONG_EDGE,
  JPEG_FALLBACK_QUALITY,
  JPEG_QUALITY,
  MAX_IMAGE_BYTES,
  MAX_TOTAL_IMAGE_BYTES,
  MIN_IMAGE_EDGE,
  MIN_SLIDE_AREA_SHARE,
} from "./image-limits";

/**
 * F11 reading pictures: the pure arithmetic of pictures, shared by the browser and the
 * route. No canvas, no DOM, no crypto here, so every rule is tested (test/images.test.ts);
 * the browser half that draws and encodes is components/ImageTray.tsx.
 */

/** The size a picture is drawn at before encoding: long edge at most `longEdge`, never enlarged. */
export function scaledSize(width: number, height: number, longEdge = IMAGE_LONG_EDGE): { width: number; height: number } {
  const long = Math.max(width, height);
  if (long <= longEdge) return { width, height };
  const k = longEdge / long;
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

/**
 * The tries, in order, for one picture over MAX_IMAGE_BYTES: lower quality first, then a
 * smaller long edge. A picture still over after the last try is not sent.
 */
export const ENCODE_TRIES: ReadonlyArray<{ longEdge: number; quality: number }> = [
  { longEdge: IMAGE_LONG_EDGE, quality: JPEG_QUALITY },
  { longEdge: IMAGE_LONG_EDGE, quality: JPEG_FALLBACK_QUALITY },
  { longEdge: IMAGE_FALLBACK_EDGE, quality: JPEG_FALLBACK_QUALITY },
];

export function fitsOne(bytes: number): boolean {
  return bytes <= MAX_IMAGE_BYTES;
}

/** Would ticking one more picture of `bytes` keep the scan's pictures within the total? */
export function fitsTotal(tickedBytes: readonly number[], bytes: number): boolean {
  return tickedBytes.reduce((a, b) => a + b, 0) + bytes <= MAX_TOTAL_IMAGE_BYTES;
}

/** Too small on either side to read: not offered. */
export function tooSmall(width: number, height: number): boolean {
  return Math.min(width, height) < MIN_IMAGE_EDGE;
}

/** A picture shown on a slide in less than MIN_SLIDE_AREA_SHARE of the slide is an icon. */
export function iconOnSlide(shownCx: number, shownCy: number, slideCx: number, slideCy: number): boolean {
  if (slideCx <= 0 || slideCy <= 0 || shownCx <= 0 || shownCy <= 0) return false;
  return (shownCx * shownCy) / (slideCx * slideCy) < MIN_SLIDE_AREA_SHARE;
}

/** What the first bytes say a file is; only the two formats sent are named. */
export function sniffMediaType(bytes: Uint8Array): "image/jpeg" | "image/png" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) return "image/png";
  return null;
}

/** Width and height from a PNG or JPEG header; null when the header cannot be read. */
export function imageDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  const type = sniffMediaType(bytes);
  if (type === "image/png") {
    if (bytes.length < 24) return null;
    const u32 = (o: number) => ((bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0;
    return { width: u32(16), height: u32(20) };
  }
  if (type === "image/jpeg") {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) return null;
      const marker = bytes[i + 1];
      const len = (bytes[i + 2] << 8) | bytes[i + 3];
      // SOF0–SOF15, except DHT (C4), JPG (C8) and DAC (CC)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: (bytes[i + 5] << 8) | bytes[i + 6], width: (bytes[i + 7] << 8) | bytes[i + 8] };
      }
      if (len < 2) return null;
      i += 2 + len;
    }
  }
  return null;
}

/** Bytes a base64 string decodes to, without decoding it. */
export function base64ByteLength(b64: string): number {
  const pad = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - pad;
}

export function toHex(digest: ArrayBuffer | Uint8Array): string {
  const bytes = digest instanceof Uint8Array ? digest : new Uint8Array(digest);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * The scan request with its pictures. No pictures and the key is absent, never an empty
 * list: an absent key is the request body exactly as it was before pictures existed.
 */
export function withImages(body: AnalyzeRequest, images: readonly AnalyzeImage[]): AnalyzeRequest {
  return images.length > 0 ? { ...body, images: [...images] } : body;
}

/**
 * The client cache key's body: the pictures' bytes are replaced by their sha256, so a
 * few megabytes of base64 never become a sessionStorage key. No pictures and the body is
 * the one passed in, untouched.
 */
export function cacheKeyBody(body: AnalyzeRequest): AnalyzeRequest | (Omit<AnalyzeRequest, "images"> & { images: Array<Omit<AnalyzeImage, "data">> }) {
  if (!body.images) return body;
  return { ...body, images: body.images.map(({ data: _data, ...rest }) => rest) };
}

/** Which picture an origin is, for the host's evidence line (the words are UiCopy's). */
export function originFill(origin: ImageOrigin): { slide?: string; n: string } {
  return origin.kind === "slide" ? { slide: String(origin.slide), n: String(origin.index) } : { n: String(origin.index) };
}
