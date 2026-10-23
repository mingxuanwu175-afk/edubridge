import { normalizeText } from "./rules/normalize";

/**
 * A Chinese answer beside an English draft (fix round F1). A student who
 * switches the interface to Chinese answers in Chinese, and inserting that
 * verbatim leaves a Chinese paragraph in an English assignment. The tool says
 * so and does nothing else: it never translates, and it never blocks the
 * insert — the words are the student's.
 *
 * Counting follows lib/rules/normalize.ts: Chinese characters count one each,
 * Latin tokens count one each.
 */
function shares(text: string): { cjk: number; latin: number } {
  const collapsed = normalizeText(text).raw;
  const cjk = (collapsed.match(/[一-鿿]/g) ?? []).length;
  const latin = collapsed.replace(/[一-鿿]/g, " ").split(/\s+/).filter(Boolean).length;
  return { cjk, latin };
}

/** Mostly one script, by the same counting the scan uses. */
function mostly(text: string): "zh" | "en" | "mixed" {
  const { cjk, latin } = shares(text);
  const total = cjk + latin;
  if (total === 0) return "mixed";
  if (cjk / total >= 0.6) return "zh";
  if (latin / total >= 0.6) return "en";
  return "mixed";
}

/** True when this answer is mostly Chinese and the draft it would join is mostly English. */
export function answerNeedsEnglishReminder(answer: string, draft: string): boolean {
  return mostly(answer) === "zh" && mostly(draft) === "en";
}

/**
 * A2 fix round 1, U15: an answer of this session that is mostly Chinese still
 * sits, word for word, in a draft that is mostly English. 小雨 answered in
 * Chinese, inserted it and scanned again; the all-confirmed Summary said
 * nothing about it, and the reminder under each answer is far down the page.
 * Word for word means the test the insert itself uses (lib/insert.ts).
 */
export function chineseAnswerInDraft(answers: readonly { text: string }[], draft: string): boolean {
  if (mostly(draft) !== "en") return false;
  return answers.some((a) => {
    const text = a.text.trim();
    return text.length > 0 && mostly(text) === "zh" && draft.includes(text);
  });
}
