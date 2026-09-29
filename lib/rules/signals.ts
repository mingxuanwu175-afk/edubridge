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

// ---------------------------------------------------------------------------
// Fix round 4, item 6 — four layer-1 reason codes fire only on what their
// sentence says (the architect's order; the product owner agreed to the
// judgment change, 2026-09-29). The fix-round-2 read found each firing on
// words that mean something else: "so dark that" read as a cause, "a lot of
// time" as a claim about people, "priority:" with no number as a self-rating,
// "a modern apartment" as a wished-for product feature. Each primitive below
// keeps the lexicon's words and adds only the condition the sentence asserts.
// ---------------------------------------------------------------------------

const sentencesOf = (norm: string): string[] => norm.split(/(?<=[.!?。！？])\s*/).filter(Boolean);
const tokensOf = (s: string): string[] => s.split(/\s+/).filter(Boolean).map((t) => t.replace(/[^\p{L}\p{N}'-]/gu, ""));

/**
 * `restates_cause`: a connective that gives the problem's CAUSE. "so" counts
 * only as a clause conjunction (after a comma, a semicolon, "and", or opening a
 * sentence) — not "so that" (purpose), not "so dark that" (degree), not a
 * discourse "So," and not "so far / so on / so called / so much / so many".
 * "since" counts unless a time follows within three words ("since 2020",
 * "since then", "since last year"). Every other entry matches as it always did.
 */
const CAUSAL_SO =
  /(?:[,;]\s*|\band\s+|(?:^|[.!?]\s+))so\b(?!\s*,)(?!\s+that\b)(?!\s+[^\s.,;!?]+\s+that\b)(?!\s+[^\s.,;!?]+\s+[^\s.,;!?]+\s+that\b)(?!\s+(?:far|on|called|much|many|very|as|long)\b)/;
const TEMPORAL_AFTER_SINCE = /^(?:then|last|ever|childhood|yesterday|ago|birth|primary|kindergarten|early|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december|morning|summer|winter|spring|autumn|grade|year)$/;

export function causalConnective(text: NormalizedText, lexicon: string[]): boolean {
  for (const entry of lexicon) {
    const e = entry.trim().toLowerCase();
    if (e === "so") {
      if (CAUSAL_SO.test(text.norm)) return true;
      continue;
    }
    if (e === "since") {
      const tokens = text.norm.split(/\s+/).filter(Boolean);
      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i].replace(/[^a-z]/g, "") !== "since") continue;
        const next = tokens.slice(i + 1, i + 4).map((t) => t.replace(/[^\p{L}\p{N}]/gu, ""));
        const temporal = next.some((t) => /\d/.test(t) || TEMPORAL_AFTER_SINCE.test(t));
        if (!temporal) return true;
      }
      continue;
    }
    if (entryToRegex(entry).test(text.norm)) return true;
  }
  return false;
}

/** `self_rating`: a self-rating or preference word WITH a number in the same sentence. */
export function selfRatingWithNumber(text: NormalizedText, lexicon: string[]): boolean {
  const res = lexicon.map((e) => entryToRegex(e));
  return sentencesOf(text.norm).some((s) => /\d/.test(s) && res.some((re) => re.test(s)));
}

/**
 * `unsourced_claim`: a claim of quantity or generality about PEOPLE — "many",
 * "most", "a lot of", "lots of" with a person-noun within the next three words
 * ("many students", "most of my classmates"), or "everyone knows"; in Chinese,
 * 很多／大多数 with a person-noun within the next four characters. "A lot of
 * time", "the most important thing" and 很多时间 are not claims about people.
 */
export function quantifiesPeople(text: NormalizedText, humanLexicon: string[]): boolean {
  if (/\beveryone knows\b/.test(text.norm)) return true;
  const human = humanLexicon.map((e) => entryToRegex(e));
  const isHuman = (t: string) => human.some((re) => re.test(t));
  for (const s of sentencesOf(text.norm)) {
    const tokens = tokensOf(s);
    for (let i = 0; i < tokens.length; i++) {
      let from = -1;
      if (tokens[i] === "many" || tokens[i] === "most") from = i + 1;
      else if ((tokens[i] === "a" || tokens[i] === "lots") && tokens[i + 1] === (tokens[i] === "a" ? "lot" : "of")) from = tokens[i] === "a" ? i + 3 : i + 2;
      if (from < 0) continue;
      if (tokens.slice(from, from + 3).some(isHuman)) return true;
    }
  }
  const cjkHuman = humanLexicon.filter((e) => /[一-鿿]/.test(e)).concat(["人"]);
  const cjk = new RegExp(`(很多|大多数)[^，。！？,.!?\\s]{0,4}?(${cjkHuman.join("|")})`);
  return cjk.test(text.norm);
}

/**
 * `attribute_wish`: a wished-for product feature — the attribute word with a
 * want/need/make verb within the six words before it ("wants a lamp that is
 * portable", "needs something cheap"). "Lives in a modern apartment" describes
 * the user's home, not a feature anyone wants built.
 */
const WISH_BEFORE_ATTRIBUTE =
  /\b(?:want|wants|wanted|wish|wishes|hope|hopes|would like|need|needs|should|must|has to|have to|prefer|prefers|looking for|make|design|create|build|going to)\b(?:\W+[\w'-]+){0,6}?\W+(?:eco-friendly|sustainable|cheap|beautiful|modern|smart|portable)\b/;
export function wishedAttribute(text: NormalizedText): boolean {
  return WISH_BEFORE_ATTRIBUTE.test(text.norm);
}
