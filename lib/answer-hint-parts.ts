import type { Question } from "./types";
import { missingPartIndexes } from "./teacher-hint-parts";
import { redlineHits } from "./redlines";

/**
 * The host side of the official hint (A2 code order, item 11): the ids the
 * hint call named become the product owner's own parts, verbatim, in a fixed
 * frame — the model writes nothing the student reads. Pure, so every step can
 * be shown to bite.
 *
 *   ids → positions (lib/teacher-hint-parts.ts: unknown dropped, once each,
 *   in the clause's order) → an any_of group stays only when every one of its
 *   parts was named, otherwise the whole group goes → more than one group left,
 *   or nothing left: no hint → the frame: musts only, the group only, or both
 *   → both languages from the same positions, each in its own words → a
 *   red-line hit in either: no hint in either.
 */

export interface AnswerHintFrame {
  hint_template: string;
  hint_template_any: string;
  hint_template_mixed: string;
  hint_part: string;
  hint_join: string;
  hint_any_join: string;
}

export interface RenderedAnswerHint {
  /** the parts shown, counted from 1 */
  parts: number[];
  partStrings: { en: string[]; zh: string[] };
  text: { en: string; zh: string };
}

export function renderAnswerHint(
  ids: readonly unknown[],
  question: Pick<Question, "in_answer_parts_en" | "in_answer_parts_zh" | "in_answer_parts_rules">,
  frames: { en: AnswerHintFrame; zh: AnswerHintFrame }
): RenderedAnswerHint | null {
  const en = question.in_answer_parts_en, zh = question.in_answer_parts_zh, rules = question.in_answer_parts_rules;
  if (!en || !zh || !rules) return null;

  const named = new Set(missingPartIndexes(ids, en));
  // A group "any one will do" is missing only when ALL of it is: a group with
  // one part named and another not is a group the answer already satisfied.
  const groupOf = (i: number) => (rules[i].rule === "any_of" ? rules[i].group : null);
  const keep = [...named].filter((i) => {
    const g = groupOf(i);
    if (g === null) return true;
    return rules.every((r, j) => r.rule !== "any_of" || r.group !== g || named.has(j));
  });
  if (keep.length === 0) return null;
  const groups = new Set(keep.map(groupOf).filter((g): g is string => g !== null));
  if (groups.size > 1) return null;

  const musts = keep.filter((i) => groupOf(i) === null);
  const group = keep.filter((i) => groupOf(i) !== null);

  const render = (lang: "en" | "zh"): string => {
    const f = frames[lang];
    const words = lang === "en" ? en : zh;
    // replacer functions, so no "$" in a part is read as a replacement pattern
    const show = (at: number[], join: string) => at.map((i) => f.hint_part.replace("{part}", () => words[i])).join(join);
    if (group.length === 0) return f.hint_template.replace("{parts}", () => show(musts, f.hint_join));
    if (musts.length === 0) return f.hint_template_any.replace("{parts}", () => show(group, f.hint_any_join));
    return f.hint_template_mixed
      .replace("{parts}", () => show(musts, f.hint_join))
      .replace("{group}", () => show(group, f.hint_any_join));
  };
  const text = { en: render("en"), zh: render("zh") };
  if (redlineHits(text.en).length > 0 || redlineHits(text.zh).length > 0) return null;

  const at = [...musts, ...group].sort((a, b) => a - b);
  return {
    parts: at.map((i) => i + 1),
    partStrings: { en: at.map((i) => en[i]), zh: at.map((i) => zh[i]) },
    text,
  };
}
