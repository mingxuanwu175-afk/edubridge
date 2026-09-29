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
  ["majority", "She is 13, and she mostly studies and reads at her desk, like most people in the survey.", "She is 17 and studies in a café."],
];

/**
 * majority, after the withdrawal (T1 addendum §二.4, architect 2026-09-25).
 * The criterion no longer counts the study place, so the original positive
 * answer — one certain listed detail, and "studies" not read as the task — came
 * back not met ×3 under a declared tolerance, and the family held no majority
 * answer that could meet. The positive case above now carries two listed
 * details that are the survey's most common answers (age 13; studying and
 * reading). The original stays as a negative sample. Declared in
 * docs/t1_battles.md before the battle that gates it.
 */
const MAJORITY_ONE_DETAIL: TeacherAnswerCase = {
  id: "TA-majority-one-detail",
  slug: "majority",
  answer: "She is 13 and studies at her bedroom desk, like most people in the survey.",
  should: "not_met",
};

/**
 * age, after T1 addendum 4 §1b (product owner, 2026-09-29): a school grade
 * counts. Grade 8 and 9 are 13–14, the survey's most common answer; Grade 11
 * is not. The three answers are the addendum's, verbatim.
 */
const AGE_BY_GRADE: TeacherAnswerCase[] = [
  { id: "TA-age-grade9-met", slug: "age", answer: "She is in Grade 9.", should: "met" },
  { id: "TA-age-grade9-zh-met", slug: "age", answer: "她是九年级学生。", should: "met" },
  { id: "TA-age-grade11-not", slug: "age", answer: "She is in Grade 11.", should: "not_met" },
];

export const TEACHER_ANSWER_CASES: TeacherAnswerCase[] = [
  ...TABLE.flatMap(([slug, yes, no]) => [
    { id: `TA-${slug}-met`, slug, answer: yes, should: "met" as const },
    { id: `TA-${slug}-not`, slug, answer: no, should: "not_met" as const },
  ]),
  MAJORITY_ONE_DETAIL,
  ...AGE_BY_GRADE,
];
