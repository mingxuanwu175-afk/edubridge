/**
 * F15 colour arithmetic (design §4 rows 2 and 7). WCAG 2.2 relative luminance with the
 * 0.04045 threshold (W3C WAI errata), contrast (L1 + 0.05) / (L2 + 0.05), and a 16-level
 * quantising so #333333 and #343434 count as one colour.
 */

export const HEX = /^#[0-9A-F]{6}$/;

/** "a0a0a0" or "#A0A0A0" → "#A0A0A0"; anything else → null */
export function normHex(v: string | undefined | null): string | null {
  if (!v) return null;
  const s = `#${v.replace(/^#/, "").toUpperCase()}`;
  return HEX.test(s) ? s : null;
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Each channel to one of 16 levels; the returned key is used only to count, never shown. */
export function quantise(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => (c >> 4).toString(16)).join("");
}
