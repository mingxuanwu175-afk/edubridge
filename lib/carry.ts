import { normalizeForSpan } from "./rules/normalize";
import type { Criterion, EvidenceImage, PreviousAssessment } from "./types";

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

/**
 * The pointIds whose previous satisfied judgment carries into `newText`.
 *
 * F11 (design §3.4): a tick a picture earned has no sentence; its anchor is the picture's
 * sha256, and it carries only when that same picture is among `imageShas`, the pictures
 * sent with this scan. A scan with no pictures carries no picture-earned tick (the
 * picture is not there to stand on); the row is judged fresh, a visible downgrade after
 * an explicit re-scan (invariant 3).
 */
export function carriedPointIds(
  criterion: Criterion,
  previous: PreviousAssessment[] | undefined,
  newText: string,
  imageShas?: readonly string[]
): Set<string> {
  const carried = new Set<string>();
  for (const prev of previous ?? []) {
    if (prev.status !== "satisfied") continue;
    if (prev.contentVersion !== criterion.content_version) continue;
    if (prev.evidenceImageSha !== undefined) {
      if (imageShas?.includes(prev.evidenceImageSha)) carried.add(prev.pointId);
      continue;
    }
    // C photo addendum 1: a tick that cites several pictures carries only when every one is sent again
    if (prev.evidenceImageShas !== undefined) {
      if (prev.evidenceImageShas.length > 0 && prev.evidenceImageShas.every((s) => imageShas?.includes(s))) carried.add(prev.pointId);
      continue;
    }
    if (!prev.evidenceSentence) continue;
    if (!sentenceSurvives(prev.evidenceSentence, newText)) continue;
    carried.add(prev.pointId);
  }
  return carried;
}

/** C photo addendum 1: the pictures a carried multi-picture tick stands on in THIS scan; undefined unless all are here. */
export function carriedEvidenceImages(
  prev: PreviousAssessment | undefined,
  images: readonly { id: string; sha256: string; origin: EvidenceImage["origin"] }[] | undefined
): EvidenceImage[] | undefined {
  if (!prev?.evidenceImageShas?.length) return undefined;
  const found = prev.evidenceImageShas.map((sha) => images?.find((i) => i.sha256 === sha));
  return found.every((f) => f !== undefined) ? found.map((img) => ({ id: img!.id, sha256: img!.sha256, origin: img!.origin })) : undefined;
}

/** F11: the picture a carried picture-earned tick stands on in THIS scan (its id may differ). */
export function carriedEvidenceImage(
  prev: PreviousAssessment | undefined,
  images: readonly { id: string; sha256: string; origin: EvidenceImage["origin"] }[] | undefined
): EvidenceImage | undefined {
  if (!prev?.evidenceImageSha) return undefined;
  const img = images?.find((i) => i.sha256 === prev.evidenceImageSha);
  return img ? { id: img.id, sha256: img.sha256, origin: img.origin } : undefined;
}
