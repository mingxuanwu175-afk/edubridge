import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { renderAnswerHint } from "@/lib/answer-hint-parts";
import { buildAnswerHintJsonSchema } from "@/lib/ai/answer-hint";
import type { Question } from "@/lib/types";
import FROZEN from "./fixtures/a2-bank-parts-battle4.json";

/**
 * A2 fix round 1, JC (J5): the four questions J5 rewords keep their part
 * numbering. The hint call names parts by position (p1, p2, …;
 * lib/ai/answer-hint.ts) and the host shows each language's words at that
 * position (lib/answer-hint-parts.ts), so a rewording that added, dropped or
 * reordered a part in one language would point a "still missing" hint at the
 * wrong words. Counts come from the bank as it stood at 18e069e (the frozen
 * parts file); the rules and the per-position meaning are written here.
 */

type Part = { en: string; zh: string };
type Rule = { rule: "must" | "any_of"; group: string | null };

const MUST: Rule = { rule: "must", group: null };
const ANY_G1: Rule = { rule: "any_of", group: "g1" };

// what each position means, in both languages: an English phrase of J5's words and the Chinese words at the same position
const J5: Record<string, { rules: Rule[]; meaning: Part[] }> = {
  "A2.secondary.q04": { rules: [MUST], meaning: [{ en: "what you'll look for", zh: "要从资料里查的是什么" }] },
  "A2.purpose.q01": {
    rules: [ANY_G1, ANY_G1, ANY_G1],
    meaning: [
      { en: "decide about your product (a size, an amount or a feature it needs)", zh: "定下产品的哪一样" },
      { en: "choose or drop", zh: "选出或排除" },
      { en: "which part of the problem", zh: "问题的哪一部分" },
    ],
  },
  "A2.purpose.q02": { rules: [MUST], meaning: [{ en: "choose or drop", zh: "选出或排除" }] },
  "A2.purpose.q03": { rules: [MUST], meaning: [{ en: "decide about your product (a size, an amount or a feature it needs)", zh: "定下产品的哪一样" }] },
};

type Parts = Pick<Question, "in_answer_parts_en" | "in_answer_parts_zh" | "in_answer_parts_rules">;
const frozenParts = (FROZEN as { parts: Record<string, { en: string[]; zh: string[] }> }).parts;

/** Every way a question's parts can stop lining up with the frozen count, the rules and each position's meaning. */
function partIssues(id: string, q: Parts): string[] {
  const want = J5[id];
  const en = q.in_answer_parts_en ?? [], zh = q.in_answer_parts_zh ?? [], rules = q.in_answer_parts_rules ?? [];
  const issues: string[] = [];
  const count = frozenParts[id].en.length;
  if (en.length !== count || zh.length !== count || rules.length !== count) issues.push(`${id}: ${en.length}/${zh.length}/${rules.length} parts, 18e069e had ${count}`);
  if (JSON.stringify(rules) !== JSON.stringify(want.rules)) issues.push(`${id}: rules ${JSON.stringify(rules)}`);
  want.meaning.forEach((m, i) => {
    if (!(en[i] ?? "").includes(m.en)) issues.push(`${id}: English part ${i + 1} is not "${m.en}": ${en[i]}`);
    if (!(zh[i] ?? "").includes(m.zh)) issues.push(`${id}: Chinese part ${i + 1} is not "${m.zh}": ${zh[i]}`);
  });
  return issues;
}

const bank = Object.values(getContentPack("A2")!.questions.sets).flat();
const questionOf = (id: string) => bank.find((q) => q.id === id)!;
const frames = { en: getUiCopy("en").revise, zh: getUiCopy("zh").revise };

describe("J5 keeps every reworded question's part numbering (A2 fix round 1, JC)", () => {
  it.each(Object.keys(J5))("%s: the count, the rules and each position's meaning in both languages", (id) => {
    expect(partIssues(id, questionOf(id))).toEqual([]);
  });

  it.each(Object.keys(J5))("%s: the hint names p1…pn, and each id shows both languages' words at its own position", (id) => {
    const q = questionOf(id);
    const n = q.in_answer_parts_en!.length;
    const schema = buildAnswerHintJsonSchema(n) as { properties: { missing: { items: { enum: string[] } } } };
    expect(schema.properties.missing.items.enum).toEqual(Array.from({ length: n }, (_, i) => `p${i + 1}`));
    // an any_of group shows only when every one of its parts is named, so name them all
    const ids = Array.from({ length: n }, (_, i) => `p${i + 1}`);
    const hint = renderAnswerHint(ids, q, frames)!;
    expect(hint.parts).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    expect(hint.partStrings).toEqual({ en: q.in_answer_parts_en, zh: q.in_answer_parts_zh });
  });

  it("bites: a dropped part, a changed rule and two English parts swapped are each caught", () => {
    const q = questionOf("A2.purpose.q01");
    const dropped = { ...q, in_answer_parts_en: q.in_answer_parts_en!.slice(0, 2), in_answer_parts_zh: q.in_answer_parts_zh!.slice(0, 2), in_answer_parts_rules: q.in_answer_parts_rules!.slice(0, 2) };
    expect(partIssues("A2.purpose.q01", dropped).some((s) => s.includes("18e069e had 3"))).toBe(true);
    const rule = { ...q, in_answer_parts_rules: [MUST, ANY_G1, ANY_G1] };
    expect(partIssues("A2.purpose.q01", rule).some((s) => s.includes("rules"))).toBe(true);
    const en = q.in_answer_parts_en!;
    const swapped = { ...q, in_answer_parts_en: [en[1], en[0], en[2]] };
    expect(partIssues("A2.purpose.q01", swapped).filter((s) => s.includes("English part")).length).toBe(2);
  });
});
