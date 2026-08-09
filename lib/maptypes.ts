import type { Criterion } from "./types";

/**
 * S2-P3 — type labels for the structure map, from a CLOSED system vocabulary.
 *
 * WHY THIS IS DISPLAY-ONLY, AND WHY THAT MATTERS
 *
 * The map's rule is that node text may only be (a) a word from a fixed system
 * list or (b) a verbatim substring of the student's own writing. Free rewriting
 * is red line 1 with extra steps: a node saying "informal peer survey" when the
 * student wrote "I asked three friends" is the tool composing content.
 *
 * This function produces (a). It runs inside the submit report builder — a pure
 * client function downstream of every verdict — and reads two things that both
 * already exist: the content pack's SOURCE_MARKER lexicon, and the
 * already-span-verified evidence quote. It has no path to a verdict, a cause, a
 * span, or a priority. Nothing in the judgment layer was touched to build it:
 * no prompt, no schema, no merge, no rules, no model.
 *
 * That distinction is the whole reason this could be built at all. Asking the
 * model for a source type would have been a change to what the model is obliged
 * to output — which this sprint measured as a judgment change costing a full
 * battle (CLAUDE.md, third wall).
 *
 * HONESTY BOUND (invariant 8): a label may only assert what the student's own
 * words say. "survey" appears because the quote contains a survey word, not
 * because anything judged the work to be a survey. When no marker matches, the
 * node carries NO label — an unlabelled node is correct, a guessed one is not.
 */

/** The closed vocabulary. Adding a member is a copy change, not a code change. */
export type MapTypeLabel =
  | "photo"
  | "link"
  | "survey"
  | "quote"
  | "observation"
  | "count"
  | "measurement";

/**
 * Marker → label. Every key here must also be reachable from the pack's
 * SOURCE_MARKER lexicon; markers with no entry simply produce no label, which
 * is the safe direction.
 *
 * Order matters: the FIRST matching group wins, most specific first. A quote
 * that both surveys and counts reads better as "survey" — the method is more
 * informative than the arithmetic.
 */
const MARKER_GROUPS: { label: MapTypeLabel; markers: string[] }[] = [
  { label: "survey", markers: ["survey", "surveyed", "questionnaire", "respondents", "participants", "问卷", "调查"] },
  { label: "quote", markers: ["interview", "interviewed", "told me", "told", "said that", "says", "say", "reported that", "feedback", "访谈", "反馈"] },
  { label: "photo", markers: ["photo", "photograph", "image shows"] },
  { label: "measurement", markers: ["measured"] },
  { label: "count", markers: ["counted", "statistic", "statistics", "data", "统计", "数据"] },
  { label: "observation", markers: ["observed", "observation", "noticed", "watched", "saw", "seen", "witness", "观察", "亲眼", "看到"] },
];

const WORD_BOUNDED = /^[a-z][a-z\s]*$/;

function containsMarker(haystack: string, marker: string): boolean {
  // Latin markers match on word boundaries so "say" does not fire inside
  // "essay"; CJK markers have no word boundaries and match as substrings.
  if (!WORD_BOUNDED.test(marker)) return haystack.includes(marker);
  const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`).test(haystack);
}

/**
 * Which type labels the student's own quoted words support. Returns at most
 * two: a node with five badges is noise, and the map is meant to be read at a
 * glance. A URL is always worth showing alongside the method, so `link` is
 * additive rather than competing.
 */
export function typeLabelsFor(
  criterion: Criterion,
  quote: string | null
): MapTypeLabel[] {
  if (!quote) return [];
  const hay = quote.toLowerCase();
  const out: MapTypeLabel[] = [];

  if (/https?:\/\/|www\./.test(hay)) out.push("link");

  const allowed = new Set(
    (criterion.lexicons?.SOURCE_MARKER ?? []).map((m) => m.toLowerCase())
  );
  for (const group of MARKER_GROUPS) {
    if (out.length >= 2) break;
    if (out.includes(group.label)) continue;
    const hit = group.markers.some(
      (m) => allowed.has(m) && containsMarker(hay, m)
    );
    if (hit) out.push(group.label);
  }
  return out.slice(0, 2);
}
