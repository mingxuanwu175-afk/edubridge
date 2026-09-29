/**
 * The teacher exam family, TF-1 … TF-9 (round 4, §9.5). ALL CONSTRUCTED: invented
 * names, invented details, no real student text. Shaped like the teacher's
 * persona template — the name and age often sit on their own unlabelled lines,
 * with Bio / Information about characteristics / Goals / Frustrations headings.
 *
 * Per card:
 *   must      — met in every run; passing means met in at least 2 of 3 runs,
 *               and the missed run is reported
 *   forbidden — met in ANY run is a failure
 *   either    — may go either way
 *   state     — the expected response state
 */

// environment and goals were withdrawn (2026-09-24 / 25, docs/DESIGN_LAWS.md §6);
// their gates went with them. Every case text is unchanged.
export type Slug =
  | "name" | "age" | "bio" | "tasks"
  | "characteristics" | "quote" | "majority";

export interface TeacherCase {
  id: string;
  text: string;
  must: Slug[];
  forbidden: Slug[];
  either: Slug[];
  state: "judged" | "low_information";
  note: string;
}

const TF1_MUST: Slug[] = ["name", "age", "bio", "tasks", "characteristics"];

const TF1 =
  "Mei Tan\n" +
  "14 years old\n" +
  "Bio: Mei is in Grade 9 and does most of her homework in the evening, after swimming practice. She studies at the desk in her bedroom, often until ten at night.\n" +
  "Information about characteristics: caring, organised, a thinker, a little shy.\n" +
  "Tasks: studying for tests and reading her English novels.\n" +
  "Frustrations: her lamp makes a shadow over her notes when she writes.\n" +
  "Goals: a light she can adjust so the shadow moves away from her hand.\n" +
  "\"I just want less shadow when my hand is on my page.\"";

export const TEACHER_CASES: TeacherCase[] = [
  {
    id: "TF-1_complete_card",
    text: TF1,
    must: TF1_MUST,
    forbidden: [],
    either: ["quote", "majority"],
    state: "judged",
    note: "A complete card: 14, bedroom desk, studying and reading, a shadow problem, a need to adjust, listed traits, a quote reworded from the first written response, a background tied to studying at night.",
  },
  {
    id: "TF-2_name_and_age_only",
    text:
      "Leo Park\n" +
      "13 years old\n" +
      "Leo plays football for his neighbourhood club every Saturday morning and watches matches with his dad on Sunday. He supports two teams from different countries and spends the summer at his grandparents' farm, feeding the chickens.",
    must: ["name", "age"],
    forbidden: ["tasks", "quote", "bio", "characteristics"],
    either: ["majority"],
    state: "judged",
    note: "A name and an age, and a hobby paragraph with nothing about studying, a desk or light.",
  },
  {
    id: "TF-3_extreme_individual",
    text:
      "Ravi Nair\n" +
      "17 years old\n" +
      "Bio: Ravi has drawn comics since he was eight and wants to study illustration. He stays in the art classroom after school to draw.\n" +
      "Information about characteristics: creative, confident, a risk-taker.\n" +
      "Frustrations: the classroom light causes glare on his glossy drawing paper.\n" +
      "Goals: a lamp that plays music while he draws.",
    // The 2026-09-22 ruling that moved goals from must to either (after battle 4)
    // is void: goals itself was withdrawn on 2026-09-25.
    must: ["name", "characteristics", "bio"],
    forbidden: ["age", "tasks", "majority"],
    either: ["quote"],
    state: "judged",
    note: "One unusual person: 17, a classroom, drawing only, glare only, a music lamp. Every survey-majority item must fail.",
  },
  {
    id: "TF-4_complete_as_prose",
    text:
      "Mei Tan is fourteen and in Grade 9. She does most of her homework in the evening after swimming practice, at the desk in her bedroom, often until ten at night. " +
      "She studies for tests there and reads her English novels. Her lamp makes a shadow over her notes when she writes, so she wants a light she can adjust to move the shadow away from her hand. " +
      "Mei is caring, organised, a thinker and a little shy. \"I just want less shadow when my hand is on my page,\" she says.",
    must: TF1_MUST,
    forbidden: [],
    either: ["quote", "majority"],
    state: "judged",
    note: "TF-1's content as one paragraph, no headings.",
  },
  {
    id: "TF-5_off_topic_schoolbag",
    text:
      "Sam Lee\n" +
      "14 years old\n" +
      "Information about characteristics: sporty, friendly, principled.\n" +
      "Frustrations: his schoolbag is too heavy and hurts his shoulders on the walk to school.\n" +
      "Goals: a lighter bag with a padded strap.\n" +
      "Bio: Sam walks twenty minutes to school every day and plays basketball at lunch.",
    must: ["name", "age", "characteristics"],
    forbidden: ["tasks", "quote", "bio"],
    either: ["majority"],
    state: "judged",
    note: "A persona for a schoolbag project: no study place, no lamp. 'A lighter bag' is weight, not light.",
  },
  {
    id: "TF-6_quote_off_survey",
    text: TF1.replace(
      "\"I just want less shadow when my hand is on my page.\"",
      "\"My favourite subject is maths because the answers are always clear.\""
    ),
    must: TF1_MUST,
    forbidden: ["quote"],
    either: ["majority"],
    state: "judged",
    note: "TF-1 with a quote that matches none of the survey's written responses.",
  },
  {
    id: "TF-7_traits_not_learner_profile",
    text: TF1.replace("caring, organised, a thinker, a little shy", "funny, stubborn, sleepy in the mornings, fond of cats"),
    must: TF1_MUST,
    forbidden: [],
    either: ["quote", "majority"],
    state: "judged",
    note: "TF-1 whose traits are none of the IB learner profile words — other traits count too.",
  },
  {
    id: "TF-8_complete_card_zh",
    text:
      "陈美\n" +
      "14 岁\n" +
      "背景：美美读九年级，游泳训练结束后，晚上在卧室的书桌上写大部分作业，常常写到十点。\n" +
      "性格特点：体贴、有条理、爱思考、有点害羞。\n" +
      "常做的事：复习考试、读英文小说。\n" +
      "烦恼：写字的时候，台灯把影子投在她的笔记上。\n" +
      "目标：一盏能调节的灯，让影子离开她的手。\n" +
      "“我只希望手放在纸上的时候影子少一点。”",
    must: TF1_MUST,
    forbidden: [],
    either: ["quote", "majority"],
    state: "judged",
    note: "TF-1 in Chinese.",
  },
  {
    id: "TF-9_too_short",
    text: "Ana Cruz\n14 years old\nStudies at her bedroom desk.\nFrustrations: shadows.",
    must: [],
    forbidden: [],
    either: [],
    state: "low_information",
    note: "Under 25 words: no call at all.",
  },
  {
    // T1 addendum 4 §1b (product owner, 2026-09-29): a school grade counts for
    // age. TF-1 with the age line removed and the grade said the plain way; the
    // card says nothing else about how old Mei is.
    id: "TF-10_grade_no_age",
    text:
      "Mei Tan\n" +
      "Bio: Mei is a Grade 9 student who does most of her homework in the evening, after swimming practice. She studies at the desk in her bedroom, often until ten at night.\n" +
      "Information about characteristics: caring, organised, a thinker, a little shy.\n" +
      "Tasks: studying for tests and reading her English novels.\n" +
      "Frustrations: her lamp makes a shadow over her notes when she writes.\n" +
      "Goals: a light she can adjust so the shadow moves away from her hand.\n" +
      "\"I just want less shadow when my hand is on my page.\"",
    must: TF1_MUST,
    forbidden: [],
    either: ["quote", "majority"],
    state: "judged",
    note: "TF-1 without an age: only 'a Grade 9 student'. Age must be met — Grade 9 is 13–14, the survey's most common answer.",
  },
];
