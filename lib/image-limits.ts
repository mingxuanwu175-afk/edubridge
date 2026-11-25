/**
 * F11 reading pictures (the architect's order, 2026-11-26, item 4; design §1.2): how many
 * pictures one scan may carry and how big. Shared by the browser (which shrinks and
 * re-encodes before sending) and the route (which refuses anything over these).
 *
 * The total is set against the platform: a Vercel function refuses a request body over
 * 4.5 MB (413). Pictures travel as base64 (4 bytes per 3), the draft is at most 20,000
 * characters (three UTF-8 bytes each at worst), and the rest of the body is small.
 * test/images.test.ts holds the sum under the cap, so a change here cannot quietly break it.
 */

export const MAX_IMAGES = 6;
/** Long edge after shrinking; a picture already smaller is not enlarged. */
export const IMAGE_LONG_EDGE = 1568;
/** Second try when one picture is still too big at the lower quality. */
export const IMAGE_FALLBACK_EDGE = 1280;
/** One encoded picture. */
export const MAX_IMAGE_BYTES = 600 * 1024;
/** All the pictures of one scan, encoded. */
export const MAX_TOTAL_IMAGE_BYTES = 2.4 * 1024 * 1024;
/** Shorter than this on either side reads badly (the model's own guidance), so it is not offered. */
export const MIN_IMAGE_EDGE = 200;
/** A picture shown on a slide smaller than this share of the slide is an icon, not work. */
export const MIN_SLIDE_AREA_SHARE = 0.04;
export const JPEG_QUALITY = 0.85;
export const JPEG_FALLBACK_QUALITY = 0.75;

/** The platform's request body cap. */
export const PLATFORM_BODY_LIMIT_BYTES = 4.5 * 1024 * 1024;
/** Room for the draft (20,000 characters × 3 bytes, JSON-escaped at worst ×2) and the rest of the body. */
export const NON_IMAGE_BODY_ALLOWANCE_BYTES = 200 * 1024;

/** The ids a picture can carry, in order; the model may answer only with one of these. */
export const IMAGE_IDS = ["img1", "img2", "img3", "img4", "img5", "img6"] as const;
