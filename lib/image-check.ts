import { createHash } from "crypto";
import type { AnalyzeImage, Criterion } from "./types";
import { imageDimensions, sniffMediaType } from "./images";
import { IMAGE_IDS, IMAGE_LONG_EDGE, MAX_IMAGE_BYTES, MAX_TOTAL_IMAGE_BYTES } from "./image-limits";

/**
 * F11 reading pictures: the route's check of the pictures in a scan request (design §6.2).
 * The browser shrinks and re-encodes before sending; this refuses anything that did not
 * come out of that path, so what reaches the model is what the limits promise. Every
 * refusal is a 400, never a degraded scan: a bad request is not a model failure.
 */
export type ImageCheck = { ok: true } | { ok: false; reason: string };

export function checkImages(criterion: Criterion, images: readonly AnalyzeImage[] | undefined): ImageCheck {
  if (images === undefined) return { ok: true };
  const policy = criterion.input_images;
  if (!policy?.enabled) return { ok: false, reason: "this part takes no pictures" };
  if (images.length > policy.max_images) return { ok: false, reason: "too many pictures" };
  let total = 0;
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    if (img.id !== IMAGE_IDS[i]) return { ok: false, reason: "picture ids out of order" };
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(img.data)) return { ok: false, reason: "picture is not base64" };
    const bytes = new Uint8Array(Buffer.from(img.data, "base64"));
    if (bytes.length > MAX_IMAGE_BYTES) return { ok: false, reason: "picture too large" };
    total += bytes.length;
    if (sniffMediaType(bytes) !== img.media_type) return { ok: false, reason: "picture format does not match" };
    const dims = imageDimensions(bytes);
    if (!dims || Math.max(dims.width, dims.height) > IMAGE_LONG_EDGE) return { ok: false, reason: "picture size not allowed" };
    if (createHash("sha256").update(bytes).digest("hex") !== img.sha256) return { ok: false, reason: "picture hash does not match" };
  }
  if (total > MAX_TOTAL_IMAGE_BYTES) return { ok: false, reason: "pictures too large together" };
  return { ok: true };
}
