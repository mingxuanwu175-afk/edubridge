import { normalizeForSpan } from "./rules/normalize";
import type { Criterion, PreviousAssessment } from "./types";

/**
 * J3② — sentence-anchored span carry.
 *
 * A previously satisfied checkpoint survives a re-scan ONLY when the COMPLETE
 * SENTENCE that contained its evidence quote is still present, verbatim
 * (normalized) and UNIQUE, in the new text. The bare quote is not enough: the
 * quoted words can survive while the sentence around them was rewritten into a
 * different or negated claim — the sentence is the smallest unit whose
 * survival implies the judged claim survived. Ambiguity (the sentence appears
 * twice) also abandons carry: we cannot know which instance the old judgment
 * attached to, so the point is judged fresh.
 *
 * Version mismatch (content pack changed since the judgment) abandons carry
 * for the same reason: the judgment was made under different rules.
 */

const SENTENCE_SPLIT = /(?<=[.!?。！？])\s+/;

/** The complete sentence of `text` that contains `span`, or null. */
export function sentenceContaining(text: string, span: string): string | null {
  const normSpan = normalizeForSpan(span);
  if (!normSpan) return null;
  const sentences = text.split(SENTENCE_SPLIT).filter((s) => s.trim().length > 0);
  for (const sentence of sentences) {
    if (normalizeForSpan(sentence).includes(normSpan)) return sentence.trim();
  }
  // The span crosses a sentence boundary — no single containing sentence, so
  // no carry anchor exists for it.
  return null;
}

/** True when `sentence` appears in `newText` exactly once (normalized). */
export function sentenceSurvives(sentence: string, newText: string): boolean {
  const norm = normalizeForSpan(sentence);
  if (!norm) return false;
  const haystack = normalizeForSpan(newText);
  const first = haystack.indexOf(norm);
  if (first === -1) return false;
  return haystack.indexOf(norm, first + 1) === -1;
}

/** The pointIds whose previous satisfied judgment carries into `newText`. */
export function carriedPointIds(
  criterion: Criterion,
  previous: PreviousAssessment[] | undefined,
  newText: string
): Set<string> {
  const carried = new Set<string>();
  for (const prev of previous ?? []) {
    if (prev.status !== "satisfied") continue;
    if (prev.contentVersion !== criterion.content_version) continue;
    if (!prev.evidenceSentence) continue;
    if (!sentenceSurvives(prev.evidenceSentence, newText)) continue;
    carried.add(prev.pointId);
  }
  return carried;
}
