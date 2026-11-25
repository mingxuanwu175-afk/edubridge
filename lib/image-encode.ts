import { ENCODE_TRIES, fitsOne, scaledSize, toHex, tooSmall } from "./images";

/**
 * F11 reading pictures (design §1.2): one picture, drawn and re-encoded in this browser.
 * Every picture is redrawn on a white canvas as JPEG, which also drops its EXIF (a
 * phone photo's location goes with it). Browser-only (canvas, createImageBitmap,
 * crypto.subtle); the rules it follows are lib/images.ts and are tested there.
 */

export type Encoded = { ok: true; data: string; sha256: string; bytes: number; thumbUrl: string };
export type EncodeFailure = { ok: false; error: "format" | "too_big" | "too_small" };

async function base64Of(blob: Blob): Promise<string> {
  const url: string = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
  return url.slice(url.indexOf(",") + 1);
}

/**
 * `crop` is a slide's a:srcRect (thousandths of a percent cut from each side); `minEdge`
 * applies to slide pictures only (a picture the student added is their choice).
 */
export async function encodeImage(
  source: Blob,
  opts: { crop?: { l: number; t: number; r: number; b: number } | null; minEdge?: boolean } = {}
): Promise<Encoded | EncodeFailure> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(source);
  } catch {
    return { ok: false, error: "format" };
  }
  try {
    const c = opts.crop;
    const sx = c ? (bmp.width * c.l) / 100000 : 0;
    const sy = c ? (bmp.height * c.t) / 100000 : 0;
    const sw = c ? bmp.width * (1 - (c.l + c.r) / 100000) : bmp.width;
    const sh = c ? bmp.height * (1 - (c.t + c.b) / 100000) : bmp.height;
    if (sw < 1 || sh < 1) return { ok: false, error: "format" };
    if (opts.minEdge && tooSmall(sw, sh)) return { ok: false, error: "too_small" };
    for (const t of ENCODE_TRIES) {
      const { width, height } = scaledSize(Math.round(sw), Math.round(sh), t.longEdge);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return { ok: false, error: "format" };
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, width, height);
      const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", t.quality));
      if (!blob) return { ok: false, error: "format" };
      if (!fitsOne(blob.size)) continue;
      const buf = await blob.arrayBuffer();
      const sha256 = toHex(await crypto.subtle.digest("SHA-256", buf));
      return { ok: true, data: await base64Of(blob), sha256, bytes: blob.size, thumbUrl: URL.createObjectURL(blob) };
    }
    return { ok: false, error: "too_big" };
  } finally {
    bmp.close();
  }
}
