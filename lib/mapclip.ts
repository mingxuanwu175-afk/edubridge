/**
 * A2 fix round 1, U5: a Summary map quote, clipped so it fits its box.
 *
 * English is clipped at eight words. Chinese has no spaces to split on, so a
 * long Chinese sentence came through whole, pushed its box out and made the
 * map scroll sideways. A text whose non-space characters are more than half
 * Han characters is clipped at 24 characters instead.
 */
export function clipForMap(text: string): string {
  const t = text.trim();
  const chars = Array.from(t.replace(/\s+/g, ""));
  const han = chars.filter((c) => /\p{Script=Han}/u.test(c)).length;
  if (han * 2 > chars.length) {
    const all = Array.from(t);
    return all.length <= 24 ? t : `${all.slice(0, 24).join("")}…`;
  }
  const words = t.split(/\s+/);
  return words.length <= 8 ? t : `${words.slice(0, 8).join(" ")}…`;
}
