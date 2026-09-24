import { redlineHits } from "./redlines";

/**
 * T1 step 2 — the machine checks on the one line a model writes after a failed
 * teacher answer. It is the first student-facing text in this product that no
 * person wrote in advance, so every line passes all five checks or it is thrown
 * away and the student sees the fixed sentence instead. Pure, so every check can
 * be shown to bite (acceptance 2).
 *
 *   1. not empty; Chinese ≤ 40 characters, English ≤ 30 words; one line
 *   2. not a question
 *   3. none of the red-line vocabulary (lib/redlines.ts — the build's own list)
 *   4. no echo of the student's own words: no Chinese run of 3+ characters and
 *      no English word of 4+ letters from the answer, unless the requirement's
 *      own stem or "what to include" clause uses it too
 *   5. no data: no digit, and no three consecutive words of the survey or its
 *      written responses (the hint call never sees them; checked anyway)
 *
 * Two readings the order left open, taken here and approved by the architect on
 * 2026-09-25 (T1 addendum §二.2):
 * - Check 4 exempts common English function words (that, with, their…) and the
 *   fixed openers the prompt asks the model to start with. Taken literally, any
 *   4-letter word shared with the answer would reject almost every English line —
 *   a guard that also stops good lines. A content word the student wrote is
 *   never exempt.
 * - Check 5 reads "any segment" of the survey as any three consecutive words.
 */

export type HintLang = "en" | "zh";

/** The openers the hint prompt asks for. Shared so the guard cannot convict its own scaffold. */
export const HINT_OPENERS: Record<HintLang, string[]> = {
  zh: ["你还需要写出", "你还需要说清"],
  en: ["You still need to"],
};

export interface HintGuardInput {
  line: string;
  lang: HintLang;
  /** the student's answer, exactly as sent */
  answer: string;
  /** the requirement's own words, in the hint's language */
  stem: string;
  inAnswer: string;
  survey: string[];
  writtenResponses: string[];
}

export type HintCheck = "empty" | "newline" | "too_long" | "question" | "redline" | "echo" | "digits" | "survey";

export interface HintGuardResult {
  ok: boolean;
  /** the line as it would be shown (trimmed), when ok */
  line: string | null;
  failures: Array<{ check: HintCheck; detail: string }>;
  /** the student's words the line echoed — for masking before any log */
  echoed: string[];
}

export const MAX_HINT_ZH_CHARS = 40;
export const MAX_HINT_EN_WORDS = 30;

// English function words of 4+ letters. Sharing one of these with the answer is
// not echoing the student. The exemption and this list: architect, 2026-09-25.
const EN_FUNCTION_WORDS = new Set([
  "that", "this", "these", "those", "with", "without", "have", "having", "they", "them", "their", "theirs",
  "there", "then", "than", "what", "when", "where", "which", "while", "whom", "whose", "your", "yours",
  "from", "about", "into", "onto", "been", "were", "will", "would", "could", "should", "does", "doing",
  "done", "some", "more", "most", "very", "just", "also", "only", "other", "each", "both", "over",
  "after", "before", "because", "every", "much", "many", "such", "same", "here", "even", "still",
  "need", "needs", "make", "made",
]);

const CJK_RUN = /[㐀-鿿]+/g;
const EN_WORD = /[A-Za-z][A-Za-z'-]{3,}/g;

const words = (s: string) => (s.toLowerCase().match(/[a-z0-9']+/g) ?? []);

function cjkTrigrams(s: string): string[] {
  const out = new Set<string>();
  for (const run of s.match(CJK_RUN) ?? []) {
    const chars = Array.from(run);
    for (let i = 0; i + 3 <= chars.length; i++) out.add(chars.slice(i, i + 3).join(""));
  }
  return [...out];
}

function hasWord(haystack: string, word: string): boolean {
  return new RegExp(`(^|[^a-z'-])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z'-])`, "i").test(haystack);
}

export function checkTeacherHint(input: HintGuardInput): HintGuardResult {
  const failures: HintGuardResult["failures"] = [];
  const echoed: string[] = [];
  const raw = input.line ?? "";
  const line = raw.trim();

  // 1 — present, one line, short
  if (line.length === 0) failures.push({ check: "empty", detail: "no text" });
  if (/[\r\n]/.test(line)) failures.push({ check: "newline", detail: "more than one line" });
  if (input.lang === "zh") {
    const n = Array.from(line).length;
    if (n > MAX_HINT_ZH_CHARS) failures.push({ check: "too_long", detail: `${n} characters > ${MAX_HINT_ZH_CHARS}` });
  } else {
    const n = line.split(/\s+/).filter(Boolean).length;
    if (n > MAX_HINT_EN_WORDS) failures.push({ check: "too_long", detail: `${n} words > ${MAX_HINT_EN_WORDS}` });
  }

  // 2 — a statement, not a question
  if (/[?？]\s*["'”’」]?\s*$/.test(line)) failures.push({ check: "question", detail: "ends with a question mark" });

  // 3 — the build's own red-line list
  for (const hit of redlineHits(line)) failures.push({ check: "redline", detail: hit });

  // 4 — the student's own words stay theirs
  const own = `${input.stem}\n${input.inAnswer}\n${HINT_OPENERS.zh.join("\n")}\n${HINT_OPENERS.en.join("\n")}`;
  for (const tri of cjkTrigrams(input.answer)) {
    if (line.includes(tri) && !own.includes(tri)) echoed.push(tri);
  }
  for (const w of new Set((input.answer.match(EN_WORD) ?? []).map((x) => x.toLowerCase()))) {
    if (EN_FUNCTION_WORDS.has(w)) continue;
    if (hasWord(line, w) && !hasWord(own, w)) echoed.push(w);
  }
  if (echoed.length > 0) failures.push({ check: "echo", detail: `${echoed.length} of the student's words` });

  // 5 — no data, from anywhere
  if (/[0-9０-９]/.test(line)) failures.push({ check: "digits", detail: "a digit" });
  const lineWords = ` ${words(line).join(" ")} `;
  for (const source of [...input.survey, ...input.writtenResponses]) {
    const w = words(source);
    for (let i = 0; i + 3 <= w.length; i++) {
      const tri = w.slice(i, i + 3).join(" ");
      if (lineWords.includes(` ${tri} `)) {
        failures.push({ check: "survey", detail: "three consecutive words of the survey" });
        break;
      }
    }
  }

  return { ok: failures.length === 0, line: failures.length === 0 ? line : null, failures, echoed };
}

/**
 * The line as it may be logged: every echoed student word replaced, so a log can
 * say what went wrong without carrying what the student wrote (the teacher logs
 * never carry student text — round-4 addendum, pinned in test/teacher-call.test.ts).
 * The work order asked for the rejected line as written; the earlier rule wins,
 * and the order's sentence is read this way (architect, 2026-09-25, T1 addendum §二.3).
 */
export function maskForLog(line: string, echoed: string[]): string {
  // Chinese trigrams overlap ("卧室书", "室书桌"), so mark every character any
  // of them covers and collapse each covered run into one marker.
  const chars = Array.from(line);
  const covered = new Array<boolean>(chars.length).fill(false);
  for (const tri of echoed.filter((e) => !/[A-Za-z]/.test(e))) {
    const t = Array.from(tri);
    for (let i = 0; i + t.length <= chars.length; i++) {
      if (t.every((c, k) => chars[i + k] === c)) for (let k = 0; k < t.length; k++) covered[i + k] = true;
    }
  }
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    if (!covered[i]) out += chars[i];
    else if (i === 0 || !covered[i - 1]) out += "[…]";
  }
  for (const w of echoed.filter((e) => /[A-Za-z]/.test(e))) {
    out = out.replace(new RegExp(`(^|[^A-Za-z'-])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^A-Za-z'-])`, "gi"), "$1[…]");
  }
  return out;
}
