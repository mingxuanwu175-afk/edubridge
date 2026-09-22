/**
 * The teacher ANSWER exam family (round 4, D5, order §9.6): for each of the
 * nine machine-judgeable items, one answer that should meet it and one that
 * should not — 18 cases, the answers verbatim from the order's table.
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
 */

export type AnswerSlug =
  | "name" | "age" | "environment" | "bio" | "tasks"
  | "goals" | "characteristics" | "quote" | "majority";

export interface TeacherAnswerCase {
  id: string;
  slug: AnswerSlug;
  answer: string;
  should: "met" | "not_met";
}

export const ANSWER_BACKGROUND =
  "Many lamps are hard to adjust, so the light often ends up in the wrong place. " +
  "This design project looks at why that happens, how much it matters, and what a better lamp would need to change.";

const TABLE: Array<[AnswerSlug, string, string]> = [
  ["name", "Mia", "a student"],
  ["age", "She is 13.", "She is 16."],
  ["environment", "At the desk in her bedroom.", "In the school library."],
  ["bio", "She loves reading and does her homework every night after dinner.", "She has two cats."],
  ["tasks", "Studying and reading.", "Sleeping."],
  ["goals", "A light she can move to wherever she is writing.", "A new phone."],
  ["characteristics", "Curious and organised.", "Mia."],
  ["quote", "'I wish there was less shadow when my hand is on the page.'", "'I love pizza on Fridays.'"],
  ["majority", "She is 13 and studies at her bedroom desk, like most people in the survey.", "She is 17 and studies in a café."],
];

export const TEACHER_ANSWER_CASES: TeacherAnswerCase[] = TABLE.flatMap(([slug, yes, no]) => [
  { id: `TA-${slug}-met`, slug, answer: yes, should: "met" as const },
  { id: `TA-${slug}-not`, slug, answer: no, should: "not_met" as const },
]);
