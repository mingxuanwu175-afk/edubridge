import { normalizeForSpan } from "./rules/normalize";

/**
 * G10 fix round (the architect, 2026-11-26): a teacher quote that is the courseware's own
 * wording is not the student's. The pack registers the courseware's example lines and column
 * names word for word, each with the slide it is on (judge.template_lines). A quote is
 * template wording when, cut at line breaks and at the markers the courseware itself uses to
 * lay lines out (| ❌ ✅ □ • → , " / " and sentence ends), every piece is a contiguous part of
 * ONE registered line. One piece of the student's own and it is not: "6 mm plywood and
 * acrylic" stays the student's even though each word is somewhere in the deck.
 * Deterministic, host-side: the model is never asked whether something is a template.
 */

const SPLIT = /\n|\||❌|✅|□|•|→| \/ |(?<=[.!?])\s+/;
const TRIM = /^[\s:：.,;!?"“”'‘’()（）\-–—]+|[\s:：.,;!?"“”'‘’()（）\-–—]+$/g;

const pieces = (s: string) =>
  s
    .split(SPLIT)
    .map((p) => normalizeForSpan(p.replace(TRIM, "")).replace(TRIM, ""))
    .filter((p) => /[\p{L}\p{N}]/u.test(p));

export function isTemplateWording(quote: string, lines: readonly string[]): boolean {
  const parts = pieces(quote);
  if (parts.length === 0 || lines.length === 0) return false;
  const registered = lines.map((l) => normalizeForSpan(l));
  return parts.every((p) => registered.some((l) => l.includes(p)));
}
