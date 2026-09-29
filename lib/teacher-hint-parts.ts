import { redlineHits } from "./redlines";

/**
 * T1 addendum 4 — the hint names parts, it does not write sentences.
 *
 * Three rounds of a model writing its own line produced three new kinds of
 * false sentence, none of which a machine check could stop: steering and
 * overstating; inventing something "already done"; turning the requirement's
 * "or" into "and". The root was asking a model to paraphrase the product
 * owner's requirement. So the hint call now only picks which of the product
 * owner's own parts of "what to include" the answer does not yet contain
 * (by id), and the host shows those parts verbatim in a fixed frame. The
 * model's output holds no free text again; red line 1 is whole.
 *
 * Pure, so every step can be shown to bite.
 */

export type HintLang = "en" | "zh";

/** The ids the call may return for a question's parts, in order: p1, p2, … */
export function hintPartIds(parts: readonly string[]): string[] {
  return parts.map((_, i) => `p${i + 1}`);
}

/**
 * Which parts the call named, as positions in the clause, ascending: an id it
 * does not know exactly is dropped (the SDK does not enforce enums on the
 * wire, and nothing the model returns is trusted for shape), a repeat counts
 * once, and the clause's order wins over the order they were named in.
 */
export function missingPartIndexes(ids: readonly unknown[], parts: readonly string[]): number[] {
  const known = hintPartIds(parts);
  const picked = new Set<number>();
  for (const id of ids) {
    if (typeof id !== "string") continue;
    const i = known.indexOf(id);
    if (i >= 0) picked.add(i);
  }
  return [...picked].sort((a, b) => a - b);
}

export interface HintFrame {
  hint_template: string;
  hint_part: string;
  hint_join: string;
}

/**
 * The frame filled with the parts, verbatim — replacer functions, so no "$"
 * in a part is ever read as a replacement pattern. The whole rendered line goes
 * through the build's red-line check once more; a hit returns null (it cannot
 * happen with the product owner's own words and the approved frame, and if a
 * later edit ever makes it happen, the fixed sentence shows instead).
 */
export function renderHint(frame: HintFrame, parts: readonly string[]): { text: string | null; redline: string[] } {
  if (parts.length === 0) return { text: null, redline: [] };
  const shown = parts.map((p) => frame.hint_part.replace("{part}", () => p)).join(frame.hint_join);
  const text = frame.hint_template.replace("{parts}", () => shown);
  const hits = redlineHits(text);
  return hits.length > 0 ? { text: null, redline: hits } : { text, redline: [] };
}
