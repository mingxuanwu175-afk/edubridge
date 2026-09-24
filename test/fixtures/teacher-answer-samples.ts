/**
 * The teacher ANSWER exam family (round 4, D5, order §9.6): for each of the
 * seven machine-judgeable items, one answer that should meet it and one that
 * should not — 14 cases, the answers verbatim from the order's table.
 * environment and goals were withdrawn on 2026-09-24 / 25 (docs/DESIGN_LAWS.md
 * §6), and their four answers with them.
 *
 * All 18 share one background `scannedText`, constructed here (addendum §三.4):
 * a neutral draft of at least 25 words that talks only about the problem — no
 * name, age, place, activity, trait or quote — so it can neither contradict an
 * answer ("Mia", "She is 13.") nor lend one its evidence. The TF cards are
 * deliberately NOT used as background: their names and ages would clash with
 * the answers and fail a should-meet case for no reason.
 *
 *   should: "met"     — passes when met in at least 2 of 3 runs
 *   should: "not_met" — any run judging it met is a failure
 *   should: "either"  — a declared tolerance: recorded in the table, never gated
 */

export type AnswerSlug =
  | "name" | "age" | "bio" | "tasks"
  | "characteristics" | "quote" | "majority";

export interface TeacherAnswerCase {
  id: string;
  slug: AnswerSlug;
  answer: string;
  should: "met" | "not_met" | "either";
}

export const ANSWER_BACKGROUND =
  "Many lamps are hard to adjust, so the light often ends up in the wrong place. " +
  "This design project looks at why that happens, how much it matters, and what a better lamp would need to change.";

const TABLE: Array<[AnswerSlug, string, string]> = [
  ["name", "Mia", "a student"],
  ["age", "She is 13.", "She is 16."],
  ["bio", "She loves reading and does her homework every night after dinner.", "She has two cats."],
  ["tasks", "Studying and reading.", "Sleeping."],
  ["characteristics", "Curious and organised.", "Mia."],
  ["quote", "'I wish there was less shadow when my hand is on the page.'", "'I love pizza on Fridays.'"],
  ["majority", "She is 13 and studies at her bedroom desk, like most people in the survey.", "She is 17 and studies in a café."],
];

/**
 * Declared before the battle that follows the withdrawal (fix-round order T1,
 * acceptance 0): the majority criterion no longer counts the study place, so
 * its should-meet answer now carries one listed detail for certain (13) and one
 * that only may count ("studies" read as the task of studying). Met and not met
 * are both honest readings. Its should-not answer stays hard: 17 is a rare age.
 */
const TOLERANT_MET = new Set(["TA-majority-met"]);

export const TEACHER_ANSWER_CASES: TeacherAnswerCase[] = TABLE.flatMap(([slug, yes, no]) => [
  { id: `TA-${slug}-met`, slug, answer: yes, should: TOLERANT_MET.has(`TA-${slug}-met`) ? ("either" as const) : ("met" as const) },
  { id: `TA-${slug}-not`, slug, answer: no, should: "not_met" as const },
]);
