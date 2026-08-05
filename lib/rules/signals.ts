import type { NormalizedText } from "./normalize";

/**
 * Lexical primitives for Layer 1. Design notes:
 *
 * - ASCII lexicon entries match on word boundaries (bare substrings would let
 *   "me" fire inside "time" and "so" inside "source"). Entries with a trailing
 *   space keep it (e.g. "year " is meant to catch "year 9").
 * - CJK entries match as plain substrings — \b is meaningless for CJK.
 * - Entries containing regex metacharacters (the SELF_RATING_DECOY percent
 *   pattern) are compiled as regexes.
 * - Absence rules err toward NOT firing: a missed lexicon hit sends the
 *   checkpoint to Layer 2, which is safe; a false "missing" is not.
 */

const REGEXISH = /[\\()|[\]+*?{}]/;

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const entryCache = new Map<string, RegExp>();

function entryToRegex(entry: string): RegExp {
  let re = entryCache.get(entry);
  if (re) return re;
  if (REGEXISH.test(entry)) {
    re = new RegExp(entry, "i");
  } else if (/[一-鿿]/.test(entry)) {
    re = new RegExp(escapeRe(entry));
  } else {
    // Plural-tolerant tail: "shadow" must catch "shadows", "struggle" must
    // catch "struggles". Over-matching here only stops an absence proof from
    // firing (the safe direction) — presence is never granted by Layer 1.
    const body = escapeRe(entry);
    const lead = /^[a-z0-9]/i.test(entry) ? "\\b" : "";
    const tail = /[a-z0-9]$/i.test(entry) ? "(?:e?s)?\\b" : "";
    re = new RegExp(lead + body + tail, "i");
  }
  entryCache.set(entry, re);
  return re;
}

export function matchAny(text: NormalizedText, lexicon: string[]): boolean {
  return lexicon.some((entry) => entryToRegex(entry).test(text.norm));
}

export function matchCount(text: NormalizedText, lexicon: string[]): number {
  return lexicon.filter((entry) => entryToRegex(entry).test(text.norm)).length;
}

export function testRegex(text: NormalizedText, pattern: string, flags = "i"): boolean {
  try {
    return new RegExp(pattern, flags).test(text.norm);
  } catch {
    return false;
  }
}

/** Case-sensitive variant against the raw text (named-individual detection). */
export function testRegexRaw(text: NormalizedText, pattern: string): boolean {
  try {
    return new RegExp(pattern).test(text.raw);
  } catch {
    return false;
  }
}

/**
 * Windowed co-occurrence: some token from `first` occurs, and within
 * `windowTokens` following tokens some token from `second` occurs. This is
 * what stops "desk lamp" (product name) from registering as a context — the
 * place noun only counts when a preposition governs it.
 */
export function windowMatch(
  text: NormalizedText,
  first: string[],
  second: string[],
  windowTokens: number
): boolean {
  const tokens = text.norm.split(/\s+/).filter(Boolean);
  const firstSet = new Set(first.map((f) => f.trim()));
  const secondRes = second.map((s) => entryToRegex(s));
  for (let i = 0; i < tokens.length; i++) {
    const bare = tokens[i].replace(/[^\p{L}\p{N}']/gu, "");
    if (!firstSet.has(bare)) continue;
    for (let j = i + 1; j <= Math.min(i + windowTokens, tokens.length - 1); j++) {
      if (secondRes.some((re) => re.test(tokens[j]))) return true;
    }
  }
  return false;
}

/** Numeral within `windowTokens` tokens of any lexicon hit (evidence prior). */
export function numeralNearLexicon(
  text: NormalizedText,
  lexicon: string[],
  windowTokens: number
): boolean {
  const tokens = text.norm.split(/\s+/).filter(Boolean);
  const res = lexicon.map((s) => entryToRegex(s));
  const numeralAt = tokens.map((t) => /\d/.test(t));
  const lexAt = tokens.map((t) => res.some((re) => re.test(t)));
  for (let i = 0; i < tokens.length; i++) {
    if (!numeralAt[i]) continue;
    for (
      let j = Math.max(0, i - windowTokens);
      j <= Math.min(tokens.length - 1, i + windowTokens);
      j++
    ) {
      if (lexAt[j]) return true;
    }
  }
  return false;
}
