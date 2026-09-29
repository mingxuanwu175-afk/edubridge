/**
 * The red-line vocabulary (CLAUDE.md red lines 1 and 2, A1_judgment_design §4),
 * shared by the two places that must agree on it: `test/redlines.test.ts`, which
 * gates every string in every content JSON, and the teacher hint
 * (`lib/teacher-hint-parts.ts`), which checks the rendered line once more before
 * it is shown. One list, so the hint can never show a word the build would
 * refuse in authored copy. Moved here verbatim from the test (T1 step 2); since
 * T1 addendum 4 the hint is the product owner's own words in a fixed frame.
 */

// Union of CLAUDE.md and A1_judgment_design §4 lists.
export const BANNED_EN_SUBSTRINGS = [
  "you can",
  "you could",
  "you should",
  "you might",
  "suggest", // also catches suggestion/suggested
  "for example",
  "e.g.",
  "such as",
  "like this",
  "try ",
  "try writing",
  "improve to",
  "well done",
  "good job",
  "great work",
];

// Score language as word-boundary regexes. "checkpoint(s)" is product
// vocabulary and is stripped before the scan so "points" inside it cannot
// false-positive.
export const BANNED_EN_PATTERNS: Array<[string, RegExp]> = [
  ["score(s)", /\bscores?\b/i],
  ["mark(s)", /\bmarks?\b/i],
  ["point(s)", /\bpoints?\b/i],
  // "Grade 10" (year group) is legitimate; assessment "grade(d/s)" is not.
  ["grade(s/d)", /\bgraded?s?\b(?!\s*\d)/i],
  ["level N", /\blevel\s/i],
  ["band N", /\bband\s/i],
  ["X/N fraction", /\b\d+\s*\/\s*\d+\b/],
  // P3: the numerator/denominator ban includes SPELLED forms ("three of the
  // five"). Totality phrasing ("all five checkpoints") is not a fraction and
  // stays legal.
  [
    "spelled X of Y",
    /\b(one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:out\s+)?of\s+(?:the\s+)?(one|two|three|four|five|six|seven|eight|nine|ten|checkpoints)\b/i,
  ],
];

// Note: bare "可以" is NOT banned — the addendum §4 evidence copy ("评审者可以
// 核实") is authored product voice explicitly declared red-line-checked; the
// suggestion pattern the rule targets is "你可以". CLAUDE.md's own list agrees.
export const BANNED_ZH = [
  "建议",
  "例如",
  "比如",
  "譬如",
  "你可以",
  "不妨",
  "分数",
  "得分",
  "评分",
  "等级",
  "做得好",
  "很棒",
  "不错",
  "加油",
];

// Product-specified glyphs allowed in copy (checklist iconography), exempt
// from the no-emoji tone rule.
export const ALLOWED_GLYPHS = /[✅⏭✓]/g;

/**
 * Every red-line hit in one string, applied exactly as the build's linter
 * applies it: English substrings case-insensitively, the score patterns after
 * "checkpoint(s)" and the allowed glyphs are stripped, Chinese substrings as
 * written. Empty when the string is clean.
 */
export function redlineHits(value: string): string[] {
  const hits: string[] = [];
  const lower = value.toLowerCase();
  for (const banned of BANNED_EN_SUBSTRINGS) if (lower.includes(banned)) hits.push(banned);
  const stripped = value.replace(/checkpoints?/gi, "").replace(ALLOWED_GLYPHS, "");
  for (const [label, re] of BANNED_EN_PATTERNS) if (re.test(stripped)) hits.push(label);
  for (const banned of BANNED_ZH) if (value.includes(banned)) hits.push(banned);
  return hits;
}
