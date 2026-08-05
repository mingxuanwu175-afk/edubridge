/**
 * Text normalization shared by the absence gate, the prior extractor, and the
 * span-verification gate. One definition so "substring of the student's text"
 * means the same thing everywhere.
 */

export interface NormalizedText {
  /** original text, whitespace-collapsed (for case-sensitive regexes) */
  raw: string;
  /** lowercased + straightened quotes + collapsed whitespace */
  norm: string;
  hasChinese: boolean;
  /** whitespace tokens; CJK runs contribute per-character */
  wordCount: number;
}

export function normalizeText(input: string): NormalizedText {
  const collapsed = input
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const norm = collapsed.toLowerCase();
  const hasChinese = /[一-鿿]/.test(collapsed);

  const cjkChars = (collapsed.match(/[一-鿿]/g) ?? []).length;
  const latinTokens = collapsed
    .replace(/[一-鿿]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  return {
    raw: collapsed,
    norm,
    hasChinese,
    wordCount: latinTokens + cjkChars,
  };
}

/** Normalization used for span-existence checks (Layer 2b). */
export function normalizeForSpan(input: string): string {
  return normalizeText(input).norm;
}
