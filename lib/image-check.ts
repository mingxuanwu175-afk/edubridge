import { createHash } from "crypto";
import type { AnalyzeImage, AnswerImage, Criterion } from "./types";
import { imageDimensions, sniffMediaType } from "./images";
import { MAX_ANSWER_IMAGES, IMAGE_LONG_EDGE, MAX_IMAGE_BYTES, MAX_TOTAL_IMAGE_BYTES } from "./image-limits";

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
  return checkBytes(images);
}

/**
 * C photo addendum 1: the pictures of an answer request. Only a multi-picture board with
 * answer_images takes any; the scan's pictures (at most max_images) come first, then at most
 * three attached, ids img1.. in order across both; every byte check is the scan's.
 */
export function checkAnswerImages(criterion: Criterion, images: readonly AnswerImage[] | undefined): ImageCheck {
  if (images === undefined) return { ok: true };
  const policy = criterion.input_images;
  if (!policy?.enabled || policy.answer_images !== true || policy.image_evidence !== "multi") {
    return { ok: false, reason: "this part takes no pictures with an answer" };
  }
  const firstAttached = images.findIndex((i) => i.attached);
  const scanCount = firstAttached === -1 ? images.length : firstAttached;
  if (images.slice(scanCount).some((i) => !i.attached)) return { ok: false, reason: "attached pictures out of order" };
  if (scanCount > policy.max_images) return { ok: false, reason: "too many pictures" };
  if (images.length - scanCount > MAX_ANSWER_IMAGES) return { ok: false, reason: "too many attached pictures" };
  return checkBytes(images);
}

function checkBytes(images: readonly (AnalyzeImage | AnswerImage)[]): ImageCheck {
  let total = 0;
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    if (img.id !== `img${i + 1}`) return { ok: false, reason: "picture ids out of order" };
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
