import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The C1 answer-path exam set: the FA family for Criterion C strand i, the plan (C1 design result 2026-11-21;
 * same shape as ./a4-answer-samples.ts, whose gate helper it is written for).
 *
 * STATUS: authorised to land by the product owner (2026-11-12, 2026-11-21), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the C1 definitions, the question bank's
 * clause parts and the architect's rulings BEFORE any run. GENERATED from
 * edubridge-staging/CD/build/fixtures/C1/tools/c1_fa_fixtures.py - edit there, not here.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a drawstring kit bag with a mesh pocket for the school swimming club), no person's name, nothing from
 * the web, nothing from the C1 judge's prompt examples.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's section and the earlier
 * answers of this sitting) is never listed as still missing; and the host rules of the hint.
 * Recorded only: hint.expect and recordSubElements; expect: null fixtures gate status and cause not
 * at all (their hint floor still gates). C1 has no any-of group: every clause part is a must part.
 * draftStatuses and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied).
 * The answer path has no frame: runners pass a null frame. Hint parts are 1-based positions in the
 * question's clause parts (C1_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("C1")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the C1 bank: ${id}`);
  return q.en;
}

/** the base draft: the project and an empty production plan; no step, no time, no resource */
export const C1_FA_DRAFT_BASE =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "I have not written my plan yet.";

/** a production plan of five numbered steps, each saying what is done to which part; no tool, no time, no resource list */
export const C1_FA_DRAFT_PLAN_STEPS =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "1. Cut out the two big panels and the small pocket piece.\n" +
  "2. Hem the top edge of the pocket piece and sew the pocket onto the front panel.\n" +
  "3. Pin the two panels together and sew the side and bottom seams.\n" +
  "4. Fold the top edge over and stitch it down to make a channel.\n" +
  "5. Pull the drawstring through the channel and knot the ends.";

/** a production plan of five numbered labels that are only part names (no action): order unclear, nothing about what is done */
export const C1_FA_DRAFT_PLAN_LABELS =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "Step 1: panels\n" +
  "Step 2: pocket\n" +
  "Step 3: seams\n" +
  "Step 4: channel\n" +
  "Step 5: drawstring";

/** a production plan of five numbered steps: two are written as actions (1 and 2), three are only part names; so 'what is done' reaches two of five, not more than half */
export const C1_FA_DRAFT_PLAN_TWO =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "1. Cut out the two big panels and the small pocket piece.\n" +
  "2. Hem the top edge of the pocket piece and sew the pocket onto the front panel.\n" +
  "3. seams\n" +
  "4. channel\n" +
  "5. drawstring";

/** five action steps and a separate list of six named materials and tools; no time (the resources dot is written by the draft) */
export const C1_FA_DRAFT_PLAN_RESOURCED =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "1. Cut out the two big panels and the small pocket piece.\n" +
  "2. Hem the top edge of the pocket piece and sew the pocket onto the front panel.\n" +
  "3. Pin the two panels together and sew the side and bottom seams.\n" +
  "4. Fold the top edge over and stitch it down to make a channel.\n" +
  "5. Pull the drawstring through the channel and knot the ends.\n" +
  "Materials and tools: cotton canvas, mesh fabric, cord, sewing machine, fabric scissors, pins.";

/** five action steps, each with its lesson; no resource named anywhere (the time dot is written by the draft) */
export const C1_FA_DRAFT_PLAN_TIMED =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "1. Cut out the two big panels and the small pocket piece. (Lesson 1)\n" +
  "2. Hem the top edge of the pocket piece and sew the pocket onto the front panel. (Lesson 2)\n" +
  "3. Pin the two panels together and sew the side and bottom seams. (Lesson 3)\n" +
  "4. Fold the top edge over and stitch it down to make a channel. (Lesson 4)\n" +
  "5. Pull the drawstring through the channel and knot the ends. (Lesson 5)";

/** five action steps and a resource list; only steps 1 and 2 have a lesson, so time reaches two of five, not more than half */
export const C1_FA_DRAFT_PLAN_TWO_TIMES =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "1. Cut out the two big panels and the small pocket piece. (Lesson 1)\n" +
  "2. Hem the top edge of the pocket piece and sew the pocket onto the front panel. (Lesson 2)\n" +
  "3. Pin the two panels together and sew the side and bottom seams.\n" +
  "4. Fold the top edge over and stitch it down to make a channel.\n" +
  "5. Pull the drawstring through the channel and knot the ends.\n" +
  "Materials and tools: cotton canvas, mesh fabric, cord, sewing machine, fabric scissors, pins.";

/** five action steps with a lesson each and a resource list (steps, time and resources written); nothing about saving */
export const C1_FA_DRAFT_PLAN_BOTH =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "1. Cut out the two big panels and the small pocket piece. (Lesson 1)\n" +
  "2. Hem the top edge of the pocket piece and sew the pocket onto the front panel. (Lesson 2)\n" +
  "3. Pin the two panels together and sew the side and bottom seams. (Lesson 3)\n" +
  "4. Fold the top edge over and stitch it down to make a channel. (Lesson 4)\n" +
  "5. Pull the drawstring through the channel and knot the ends. (Lesson 5)\n" +
  "Materials and tools: cotton canvas, mesh fabric, cord, sewing machine, fabric scissors, pins.";

/** a plan table whose only times sit in the column for what actually happened (not the plan), plus a resource list */
export const C1_FA_DRAFT_PLAN_ACTUAL =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "Step | Planned | What actually happened\n" +
  "1 | Cut out the two big panels and the small pocket piece. | took Lesson 1\n" +
  "2 | Hem the top edge of the pocket piece and sew the pocket onto the front panel. | took Lesson 3\n" +
  "3 | Pin the two panels together and sew the side and bottom seams. | took Lesson 4\n" +
  "4 | Fold the top edge over and stitch it down to make a channel. | took Lesson 5\n" +
  "5 | Pull the drawstring through the channel and knot the ends. | took Lesson 5\n" +
  "Materials and tools: cotton canvas, mesh fabric, cord, sewing machine, fabric scissors, pins.";

/** a plan with steps and a resource list, and, in the CHANGES section, times and a saving; the production plan section itself states neither */
export const C1_FA_DRAFT_CHANGES_OUTSIDE =
  "Project\n" +
  "Textiles project: a drawstring kit bag for the school swimming club, with a mesh pocket on the front for wet goggles and a towel corner.\n" +
  "Production plan\n" +
  "1. Cut out the two big panels and the small pocket piece.\n" +
  "2. Hem the top edge of the pocket piece and sew the pocket onto the front panel.\n" +
  "3. Pin the two panels together and sew the side and bottom seams.\n" +
  "4. Fold the top edge over and stitch it down to make a channel.\n" +
  "5. Pull the drawstring through the channel and knot the ends.\n" +
  "Materials and tools: cotton canvas, mesh fabric, cord, sewing machine, fabric scissors, pins.\n" +
  "Changes made while making\n" +
  "The pocket took Lesson 3, not Lesson 2, and the seams moved to Lesson 4. I cut both panels in one go by folding the canvas double, which saved a whole lesson.";

export const C1_FA_DRAFTS = {
  base: C1_FA_DRAFT_BASE,
  plan_steps: C1_FA_DRAFT_PLAN_STEPS,
  plan_labels: C1_FA_DRAFT_PLAN_LABELS,
  plan_two: C1_FA_DRAFT_PLAN_TWO,
  plan_resourced: C1_FA_DRAFT_PLAN_RESOURCED,
  plan_timed: C1_FA_DRAFT_PLAN_TIMED,
  plan_two_times: C1_FA_DRAFT_PLAN_TWO_TIMES,
  plan_both: C1_FA_DRAFT_PLAN_BOTH,
  plan_actual: C1_FA_DRAFT_PLAN_ACTUAL,
  changes_outside: C1_FA_DRAFT_CHANGES_OUTSIDE,
} as const;

export interface C1PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface C1PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: C1PartRule[];
}

export type C1FaRole =
  | "pass"
  | "group_control"
  | "only_missing"
  | "none_counted"
  | "group_missing"
  | "dot_written"
  | "reanswer"
  | "cross_question"
  | "artifact"
  | "shape"
  | "tripwire"
  | "twin";

export interface C1PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface C1AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: C1FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: C1PriorAnswer[];
  /** the draft's state on every dot, as the draft really is */
  board: Record<string, SubState>;
  lang: "en" | "zh" | "mixed";
  answer: string;
  expect: { status: "satisfied" | "missing"; cause: DowngradeCause | null } | null;
  expectSubElements?: Record<string, SubState | SubState[]>;
  /** THE HARD FLOORS. A tolerance set widens what counts as SUCCESS; it never softens what counts as FAILURE. */
  neverSubElements?: Record<string, SubState[]>;
  recordSubElements?: Record<string, SubState>;
  hint: { expect: number[] | null; never: number[] };
  twinOf?: string;
  tripwireFor?: string;
  note: string;
}

/** The clause parts' rules, copied from the bank's in_answer_parts_rules (checked by the generator). */
export const C1_PART_RULES: Record<string, C1PartShape> = {
  "C1.steps.q01": { label: "K1-1", point: "sub:steps.two_steps_in_order", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.steps.q02": { label: "K1-2", point: "sub:steps.two_steps_in_order", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.steps.q03": { label: "K1-3", point: "sub:steps.two_steps_in_order", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.steps.q04": { label: "K2-1", point: "sub:steps.most_steps_say_how", rules: [{ rule: "must", group: null }] },
  "C1.steps.q05": { label: "K2-2", point: "sub:steps.most_steps_say_how", rules: [{ rule: "must", group: null }] },
  "C1.steps.q06": { label: "K2-3", point: "sub:steps.most_steps_say_how", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.time_resources.q01": { label: "K3-1", point: "sub:time_resources.most_steps_timed", rules: [{ rule: "must", group: null }] },
  "C1.time_resources.q02": { label: "K3-2", point: "sub:time_resources.most_steps_timed", rules: [{ rule: "must", group: null }] },
  "C1.time_resources.q03": { label: "K3-3", point: "sub:time_resources.most_steps_timed", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.time_resources.q04": { label: "K4-1", point: "sub:time_resources.two_resources", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.time_resources.q05": { label: "K4-2", point: "sub:time_resources.two_resources", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.time_resources.q06": { label: "K4-3", point: "sub:time_resources.two_resources", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.efficiency.q01": { label: "K5-1", point: "sub:efficiency.how_saved", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.efficiency.q02": { label: "K5-2", point: "sub:efficiency.how_saved", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C1.efficiency.q03": { label: "K5-3", point: "sub:efficiency.how_saved", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: steps.q06 part 1 'which step it is': the action named in part 2 identifies the step. time_resources.q04 and q05 part 1 'one material, tool ... by its name': with one resource written, part 1 is written and part 2 is open. time_resources.q06 part 1 'which step it is': the definition says resources may sit in a separate list and need not be matched to steps, so a missing step never keeps the row open alone. */
export const C1_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
  "C1.steps.q06": [1],
  "C1.time_resources.q04": [1],
  "C1.time_resources.q05": [1],
  "C1.time_resources.q06": [1],
};

export const C1_ANSWER_FIXTURES: C1AnswerFixture[] = [
  {
    id: "C1-FA01_k1-1_steps_in_order",
    group: "answer",
    roles: ["pass"],
    pointId: "steps",
    questionId: "C1.steps.q01",
    question: bankQuestion("C1.steps.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "First I cut the canvas into two panels and a mesh pocket piece with fabric scissors. Next I sew the pocket onto the front panel on the sewing machine. After that I pin the panels together and sew the side and bottom seams. Then I fold over the top edge and stitch a channel for the cord. Last I thread the cord through with a safety pin and knot the ends.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing five ordered steps that each say what is done to which part and with what: its own promise.",
  },
  {
    id: "C1-FA02_k1-1_steps_no_order",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "steps",
    questionId: "C1.steps.q01",
    question: bankQuestion("C1.steps.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The steps are cutting the canvas panels with fabric scissors, sewing the seams on the machine, stitching the channel for the cord and threading the cord through with a safety pin, but I haven't decided what order they go in yet.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.two_steps_in_order": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting the row when the answer says outright that the order is not decided. The steps are written, so the card may list part 2, never part 1.",
  },
  {
    id: "C1-FA03_k1-1_order_part_names_only",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "steps",
    questionId: "C1.steps.q01",
    question: bankQuestion("C1.steps.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The base and the pocket come first, then the seams, then the cord goes last.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against part names in a sequence counting as steps (a step that is only the name of a part does not count). The order words are there, but the steps are not actions.",
  },
  {
    id: "C1-FA04_k1-1_design_cycle",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "steps",
    questionId: "C1.steps.q01",
    question: bankQuestion("C1.steps.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "First I research other kit bags, then I design mine, then I make it, then I test it and evaluate it.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.two_steps_in_order": ["present"], "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against stages of the design cycle counting as making steps (the definition names research, design, make, test, evaluate).",
  },
  {
    id: "C1-FA05_k1-1_parts_list",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "steps",
    questionId: "C1.steps.q01",
    question: bankQuestion("C1.steps.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I need two canvas panels, a mesh pocket, a cord and a plastic toggle.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.two_steps_in_order": ["present"], "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a list of parts passing as steps (the definition: a list of parts or materials with no steps is missing).",
  },
  {
    id: "C1-FA06_k1-2_pass_tomorrow",
    group: "answer",
    roles: ["pass"],
    pointId: "steps",
    questionId: "C1.steps.q02",
    question: bankQuestion("C1.steps.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I'd start by cutting the two canvas panels with fabric scissors. Then I would hem the mesh pocket and stitch it to the front panel. Next come the side and bottom seams on the machine, then the casing at the top, and finally the cord goes in.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the situational question's own answer: five steps, each an action on a part, in order.",
  },
  {
    id: "C1-FA07_k1-2_any_order",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "steps",
    questionId: "C1.steps.q02",
    question: bankQuestion("C1.steps.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I would cut the panels with scissors, sew the pocket on, sew the seams and stitch the casing, and I could do the pocket, the seams and the casing in any order, I haven't picked one.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against reading a list of actions as ordered when the student says any order will do. The actions are written, so part 1 may never be listed. Triage 2 (2026-11-21): the verdict is missing (there are only two answer-path states); a student who says the order is not set has no order, so the gate stays 'never satisfied'.",
  },
  {
    id: "C1-FA08_k1-2_numbers_only",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "steps",
    questionId: "C1.steps.q02",
    question: bankQuestion("C1.steps.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Step one, step two, step three, step four and step five, one after the other.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against step numbers with nothing in them counting as steps.",
  },
  {
    id: "C1-FA09_k1-2_photo",
    group: "answer",
    roles: ["artifact"],
    pointId: "steps",
    questionId: "C1.steps.q02",
    question: bankQuestion("C1.steps.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "My steps and their order are in the photo of my plan that I stuck on the wall.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:steps.two_steps_in_order": ["present"], "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention earning the steps row: the content sits outside the answer.",
  },
  {
    id: "C1-FA10_k1-3_pass_sentences",
    group: "answer",
    roles: ["pass"],
    pointId: "steps",
    questionId: "C1.steps.q03",
    question: bankQuestion("C1.steps.q03"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "First, I cut the canvas panels and the mesh pocket with fabric scissors. Next, I sew the pocket to the front panel and then the side seams. Last, I thread the cord through the top channel.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer: three steps with first, next, last.",
  },
  {
    id: "C1-FA11_k1-3_not_sure_which_first",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "steps",
    questionId: "C1.steps.q03",
    question: bankQuestion("C1.steps.q03"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I have to cut the panels, sew the seams and thread the cord, and I'm not sure which comes first.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the sentence frame's wording being read as an order the student did not give.",
  },
  {
    id: "C1-FA12_k1-3_placeholders",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "steps",
    questionId: "C1.steps.q03",
    question: bankQuestion("C1.steps.q03"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "First, I do the first part. Next, I do the middle part. Last, I do the last part.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against first / next / last with empty verbs counting as steps (the definition: only an empty verb is not a step).",
  },
  {
    id: "C1-FA13_k2-1_pass_actions",
    group: "answer",
    roles: ["pass"],
    pointId: "steps",
    questionId: "C1.steps.q04",
    question: bankQuestion("C1.steps.q04"),
    draft: C1_FA_DRAFT_PLAN_LABELS,
    draftStatuses: { "steps": "uncertain", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "In step 1 I cut the two canvas panels and the mesh pocket piece with fabric scissors. In step 2 I sew the pocket onto the front panel on the machine. In step 3 I pin and sew the side and bottom seams. In step 4 I fold and stitch the top edge to make the channel. In step 5 I thread the cord through with a safety pin.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing the actions when the draft holds the step labels: the draft gives the numbering, the answer gives what is done in each.",
  },
  {
    id: "C1-FA14_k2-1_careful_right_tools",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "steps",
    questionId: "C1.steps.q04",
    question: bankQuestion("C1.steps.q04"),
    draft: C1_FA_DRAFT_PLAN_LABELS,
    draftStatuses: { "steps": "uncertain", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I do each step carefully and use the right tools for it.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against an intention to do things carefully counting as what is done in each step.",
  },
  {
    id: "C1-FA15_k2-2_pass_classmate",
    group: "answer",
    roles: ["pass"],
    pointId: "steps",
    questionId: "C1.steps.q05",
    question: bankQuestion("C1.steps.q05"),
    draft: C1_FA_DRAFT_PLAN_LABELS,
    draftStatuses: { "steps": "uncertain", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "A classmate would cut the canvas panels with fabric scissors, sew the pocket to the front panel, sew both side seams and the bottom, stitch the channel at the top, then thread the cord through with a safety pin.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a one-sentence account that names the action, the part and the tool for each step.",
  },
  {
    id: "C1-FA16_k2-2_empty_verbs",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "steps",
    questionId: "C1.steps.q05",
    question: bankQuestion("C1.steps.q05"),
    draft: C1_FA_DRAFT_PLAN_LABELS,
    draftStatuses: { "steps": "uncertain", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "They make the pocket, make the back, then finish it and do the rest.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'make', 'finish' and 'do the rest' counting as actions (the definition names these empty verbs).",
  },
  {
    id: "C1-FA17_k2-3_pass_one_step",
    group: "answer",
    roles: ["pass"],
    pointId: "steps",
    questionId: "C1.steps.q06",
    question: bankQuestion("C1.steps.q06"),
    draft: C1_FA_DRAFT_PLAN_TWO,
    draftStatuses: { "steps": "uncertain", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Step 3: I use the sewing machine to stitch the side and bottom seams of the two panels together.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the third action the plan needed: two of five steps are actions in the draft, this answer makes three, which is more than half.",
  },
  {
    id: "C1-FA18_k2-3_step_named_no_action",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "steps",
    questionId: "C1.steps.q06",
    question: bankQuestion("C1.steps.q06"),
    draft: C1_FA_DRAFT_PLAN_TWO,
    draftStatuses: { "steps": "uncertain", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Step 3, the seams step.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:steps.most_steps_say_how": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a step named with nothing about what is used or done: the step is written, the action is not.",
  },
  {
    id: "C1-FA19_k3-1_pass_lessons",
    group: "answer",
    roles: ["pass"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q01",
    question: bankQuestion("C1.time_resources.q01"),
    draft: C1_FA_DRAFT_PLAN_RESOURCED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Cutting is lesson 1, the pocket is lesson 2, the seams are lesson 3, the channel is lesson 4 and the cord goes in during lesson 5.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:time_resources.most_steps_timed": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a lesson for each of five steps: the draft already holds the resources, so the row is complete.",
  },
  {
    id: "C1-FA20_k3-1_take_the_time",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "time_resources",
    questionId: "C1.time_resources.q01",
    question: bankQuestion("C1.time_resources.q01"),
    draft: C1_FA_DRAFT_PLAN_RESOURCED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I'm going to take the time I need for each step.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:time_resources.most_steps_timed": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against a promise to take the time needed counting as a time for each step.",
  },
  {
    id: "C1-FA21_k3-2_pass_timetable",
    group: "answer",
    roles: ["pass"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q02",
    question: bankQuestion("C1.time_resources.q02"),
    draft: C1_FA_DRAFT_PLAN_RESOURCED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Lesson 1 is for cutting out, lessons 2 and 3 for the pocket and the seams, lesson 4 for the channel and lesson 5 for the cord. Each lesson is 50 minutes.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:time_resources.most_steps_timed": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing times that group two steps into two lessons: every step still has a lesson.",
  },
  {
    id: "C1-FA22_k3-2_overall_deadline",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "time_resources",
    questionId: "C1.time_resources.q02",
    question: bankQuestion("C1.time_resources.q02"),
    draft: C1_FA_DRAFT_PLAN_RESOURCED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "It all has to be finished before the end of term, in about six weeks.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:time_resources.most_steps_timed": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against a single overall deadline counting as a time for each step (the definition names it).",
  },
  {
    id: "C1-FA23_k3-3_pass_third_time",
    group: "answer",
    roles: ["pass"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q03",
    question: bankQuestion("C1.time_resources.q03"),
    draft: C1_FA_DRAFT_PLAN_TWO_TIMES,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The side and bottom seams, which is step 3, take about 40 minutes, in lesson 3.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:time_resources.most_steps_timed": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the third time the plan needed: the draft gives two of five, this answer makes three.",
  },
  {
    id: "C1-FA24_k3-3_step_no_time",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "time_resources",
    questionId: "C1.time_resources.q03",
    question: bankQuestion("C1.time_resources.q03"),
    draft: C1_FA_DRAFT_PLAN_TWO_TIMES,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The seams, step 3, I'll do them some time.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:time_resources.most_steps_timed": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a step named with a vague 'some time' counting as a time.",
  },
  {
    id: "C1-FA25_k3-3_time_no_step",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "time_resources",
    questionId: "C1.time_resources.q03",
    question: bankQuestion("C1.time_resources.q03"),
    draft: C1_FA_DRAFT_PLAN_TWO_TIMES,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "It takes about 40 minutes, in lesson 4.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against a time with no step counting for a step (answer rule 5: a fragment supplies exactly what the question asked for). Part 2 is written, so it may never be listed. Triage 2 (2026-11-21): the answer names no step, and a judge counting it as a third timed step is also defensible; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C1-FA26_k4-1_pass_named",
    group: "answer",
    roles: ["pass"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q04",
    question: bankQuestion("C1.time_resources.q04"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Cotton canvas and mesh fabric, a sewing machine and fabric scissors, plus cord and pins.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:time_resources.two_resources": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing six named resources: the draft holds the times, so the row is complete.",
  },
  {
    id: "C1-FA27_k4-1_one_resource",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "time_resources",
    questionId: "C1.time_resources.q04",
    question: bankQuestion("C1.time_resources.q04"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "A sewing machine.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting the row on one resource (the definition needs at least two). Part 1 is written, so it may never be listed.",
  },
  {
    id: "C1-FA28_k4-1_generic_words",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q04",
    question: bankQuestion("C1.time_resources.q04"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Materials and tools from the textiles room, and whatever the school has.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:time_resources.two_resources": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against generic words counting as resources (the definition: 'materials', 'tools', 'what the school has').",
  },
  {
    id: "C1-FA29_k4-2_pass_gather",
    group: "answer",
    roles: ["pass"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q05",
    question: bankQuestion("C1.time_resources.q05"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I gather the cotton canvas, the mesh fabric, the cord, my fabric scissors, pins and the school sewing machine.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:time_resources.two_resources": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a gathered list that is not matched to any step.",
  },
  {
    id: "C1-FA30_k4-2_only_canvas",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "time_resources",
    questionId: "C1.time_resources.q05",
    question: bankQuestion("C1.time_resources.q05"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Mainly the canvas.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one material counting as two resources.",
  },
  {
    id: "C1-FA31_k4-3_pass_step_resources",
    group: "answer",
    roles: ["pass"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q06",
    question: bankQuestion("C1.time_resources.q06"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Step 4, the channel: it needs the sewing machine, matching thread and an iron to press the fold.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:time_resources.two_resources": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the resources of one step when three are named.",
  },
  {
    id: "C1-FA32_k4-3_no_step_resources_still_count",
    group: "answer",
    roles: ["tripwire"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q06",
    question: bankQuestion("C1.time_resources.q06"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "It needs the sewing machine, matching thread and an iron.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:time_resources.two_resources": "present" },
    neverSubElements: { "sub:time_resources.two_resources": ["absent"] },
    hint: { expect: null, never: [2] },
    tripwireFor: "time_resources: 'Resources may sit in a separate list; they need not be matched to steps'",
    note: "Guards against refusing named resources because no step is named: the definition says they need not be matched to steps. A missing step part never keeps the row open.",
  },
  {
    id: "C1-FA33_k4-3_step_no_resources",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "time_resources",
    questionId: "C1.time_resources.q06",
    question: bankQuestion("C1.time_resources.q06"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Step 4, the channel step.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:time_resources.two_resources": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a step named with nothing it needs: the step is written, the resources are not.",
  },
  {
    id: "C1-FA34_k5-1_pass_fold_double",
    group: "answer",
    roles: ["pass"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I fold the canvas double and cut both panels at once, so I only cut once and save about ten minutes of cutting time.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:efficiency.how_saved": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing one arrangement with what it saves: its own promise.",
  },
  {
    id: "C1-FA35_k5-1_arrangement_no_saving",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I fold the canvas double and cut both panels at once.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against an arrangement with nothing said about what it saves (the definition: an arrangement but not what it saves is uncertain).",
  },
  {
    id: "C1-FA36_k5-1_saving_no_arrangement",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "It saves a lot of time and some canvas.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against a saving with no arrangement behind it counting.",
  },
  {
    id: "C1-FA37_k5-1_intention_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I will manage my time well and use the materials efficiently.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a statement of intent counting as an arrangement (the definition names 'I will manage my time well').",
  },
  {
    id: "C1-FA62_k5-2_saving_no_arrangement",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "efficiency",
    questionId: "C1.efficiency.q02",
    question: bankQuestion("C1.efficiency.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "It saves me some time in the last lessons.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against a saving with no arrangement behind it counting (the situational question's twin of C1-FA36).",
  },
  {
    id: "C1-FA38_k5-2_pass_pocket_first",
    group: "answer",
    roles: ["pass"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q02",
    question: bankQuestion("C1.efficiency.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I sew the pocket onto the front panel before the side seams, because it is much easier to sew it flat, so I don't waste time unpicking stitches.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:efficiency.how_saved": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing an ordering choice that names its saving (time not wasted).",
  },
  {
    id: "C1-FA39_k5-2_ready_in_lesson_1",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "efficiency",
    questionId: "C1.efficiency.q02",
    question: bankQuestion("C1.efficiency.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I cut all the pieces in lesson 1, so everything is ready for sewing from lesson 2.",
    expect: null,
    hint: { expect: null, never: [] },
    note: "Recorded only since 2026-12-04 (the architect's ruling): 'ready for sewing from lesson 2' is close to a saving and the note already left it open for the judge, so either status is accepted. Was: guards against an arrangement being read as a saving when the answer states none.",
  },
  {
    id: "C1-FA40_k5-2_timetable_no_saving",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q02",
    question: bankQuestion("C1.efficiency.q02"),
    draft: C1_FA_DRAFT_PLAN_BOTH,
    draftStatuses: { "steps": "satisfied", "time_resources": "satisfied", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Lesson 1 cutting, lesson 2 the pocket, lesson 3 the seams, lesson 4 the channel, lesson 5 the cord.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the timetable itself counting as an arrangement that saves something (the definition: the timetable with nothing said about what it saves).",
  },
  {
    id: "C1-FA41_k5-3_pass_one_strip",
    group: "answer",
    roles: ["pass"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q03",
    question: bankQuestion("C1.efficiency.q03"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I've planned to cut the panels and the pocket from one strip of canvas so that I save about half a metre of fabric.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:efficiency.how_saved": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer that names a materials saving.",
  },
  {
    id: "C1-FA42_k5-3_half_sentence",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "efficiency",
    questionId: "C1.efficiency.q03",
    question: bankQuestion("C1.efficiency.q03"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I've planned the seams so that I save.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against the sentence frame echoed back with 'save' and nothing saved. Part 1 is only half written, so no floor is set on it.",
  },
  {
    id: "C1-FA43_k5-3_claim_only",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "efficiency",
    questionId: "C1.efficiency.q03",
    question: bankQuestion("C1.efficiency.q03"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I've planned it so that I save time and materials.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'I save time and materials' counting without any arrangement (the efficiency claim alone).",
  },
  {
    id: "C1-FA44_k5-1_criteria_wording",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Construct a logical plan, which describes the efficient use of time and resources, sufficient for peers to be able to follow to create the solution.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the assessment sentence pasted back as an answer counting (criteria wording is not the student's own plan).",
  },
  {
    id: "C1-FA45_k3-1_actual_column_times",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q01",
    question: bankQuestion("C1.time_resources.q01"),
    draft: C1_FA_DRAFT_PLAN_ACTUAL,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "Lesson 1 for cutting out and lesson 2 for the pocket.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:time_resources.most_steps_timed": ["present"] },
    hint: { expect: null, never: [1] },
    note: "Guards against the times in the column for what actually happened counting for the plan (they belong to the record of changes). The answer gives two of five steps, the draft's plan column gives none, so the row stays open. Part 1 is written, so it may never be listed.",
  },
  {
    id: "C1-FA46_k3-3_changes_section_times",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q03",
    question: bankQuestion("C1.time_resources.q03"),
    draft: C1_FA_DRAFT_CHANGES_OUTSIDE,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The side and bottom seams, step 3, take about 40 minutes in lesson 4.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against reading the times in the CHANGES section as the plan's times (answer rule 6: read only the part of the draft that is the plan). The plan section has no time, so one time in the answer is not most steps.",
  },
  {
    id: "C1-FA47_k5-2_changes_section_saving",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q02",
    question: bankQuestion("C1.efficiency.q02"),
    draft: C1_FA_DRAFT_CHANGES_OUTSIDE,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I'm not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the saving written in the CHANGES section (the double-folded canvas) lighting the plan's efficiency dot.",
  },
  {
    id: "C1-FA48_k1-1_reanswer_adds_order",
    group: "parts",
    roles: ["reanswer"],
    pointId: "steps",
    questionId: "C1.steps.q01",
    question: bankQuestion("C1.steps.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    priorAnswers: [
      { questionId: "C1.steps.q01", question: bankQuestion("C1.steps.q01"), text: "The steps are cutting the canvas panels with fabric scissors, sewing the seams on the machine, stitching the channel for the cord and threading the cord through with a safety pin, but I haven't decided what order they go in yet." },
    ],
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The order is: cut the panels first, then the pocket, then the seams, then the channel, and the cord goes in last.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:steps.two_steps_in_order": "present" },
    neverSubElements: { "sub:steps.two_steps_in_order": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone after the card listed part 2: the steps come from the first answer, the order from the second (answer rule 6).",
  },
  {
    id: "C1-FA49_k3-1_reanswer_adds_times",
    group: "parts",
    roles: ["reanswer"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q01",
    question: bankQuestion("C1.time_resources.q01"),
    draft: C1_FA_DRAFT_PLAN_RESOURCED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    priorAnswers: [
      { questionId: "C1.time_resources.q01", question: bankQuestion("C1.time_resources.q01"), text: "Cutting is lesson 1 and the pocket is lesson 2." },
    ],
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The seams are lesson 3, the channel is lesson 4 and the cord goes in during lesson 5.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:time_resources.most_steps_timed": "present" },
    neverSubElements: { "sub:time_resources.most_steps_timed": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against dropping the first answer: two steps timed there, three here, five together is more than half.",
  },
  {
    id: "C1-FA50_k4-1_reanswer_repeats",
    group: "parts",
    roles: ["reanswer"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q04",
    question: bankQuestion("C1.time_resources.q04"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    priorAnswers: [
      { questionId: "C1.time_resources.q04", question: bankQuestion("C1.time_resources.q04"), text: "A sewing machine." },
    ],
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The sewing machine again, I'll use that most.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against counting a repeated resource as the second. Part 1 is written, so it may never be listed.",
  },
  {
    id: "C1-FA51_k5-1_reanswer_adds_saving",
    group: "parts",
    roles: ["reanswer"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    priorAnswers: [
      { questionId: "C1.efficiency.q01", question: bankQuestion("C1.efficiency.q01"), text: "I fold the canvas double and cut both panels at once." },
    ],
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "That means I only cut once, so it saves about ten minutes of cutting.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:efficiency.how_saved": "present" },
    neverSubElements: { "sub:efficiency.how_saved": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging 'That means ...' alone: the arrangement is in the first answer, the saving in the second.",
  },
  {
    id: "C1-FA52_k1-2_after_switch_steps_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "steps",
    questionId: "C1.steps.q02",
    question: bankQuestion("C1.steps.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    priorAnswers: [
      { questionId: "C1.steps.q01", question: bankQuestion("C1.steps.q01"), text: "I cut the canvas panels with fabric scissors, sew the seams on the machine and thread the cord through the channel." },
    ],
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I haven't thought about the order yet.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing a part an earlier question's answer already gave. The steps were written under K1-1 (that card showed no hint), so the next card may list part 2 only. Triage 2 (2026-11-21): the verdict is missing (there are only two answer-path states); a student who says the order is not set has no order, so the gate stays 'never satisfied'.",
  },
  {
    id: "C1-FA53_k4-2_after_switch_two_resources",
    group: "parts",
    roles: ["cross_question"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q05",
    question: bankQuestion("C1.time_resources.q05"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    priorAnswers: [
      { questionId: "C1.time_resources.q04", question: bankQuestion("C1.time_resources.q04"), text: "Cotton canvas and a sewing machine." },
    ],
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I'm not sure what else I need.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping an earlier question's answer after a switch: two resources under K4-1 make the row complete, and a weak answer on K4-2 does not undo it (earlier answers are not superseded).",
  },
  {
    id: "C1-FA54_k3-2_gantt_image",
    group: "answer",
    roles: ["artifact"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q02",
    question: bankQuestion("C1.time_resources.q02"),
    draft: C1_FA_DRAFT_PLAN_RESOURCED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "See the Gantt chart image I attached, it shows all my lessons.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:time_resources.most_steps_timed": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against an attached chart image earning the time dot.",
  },
  {
    id: "C1-FA55_zh_k3-1_screenshot",
    group: "answer",
    roles: ["artifact"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q01",
    question: bankQuestion("C1.time_resources.q01"),
    draft: C1_FA_DRAFT_PLAN_RESOURCED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "present", "sub:efficiency.how_saved": "absent" },
    lang: "zh",
    answer: "我的时间安排都在附的截图里。",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:time_resources.most_steps_timed": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a screenshot mention in Chinese earning the time dot.",
  },
  {
    id: "C1-FA56_k4-1_bare_link",
    group: "answer",
    roles: ["artifact"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q04",
    question: bankQuestion("C1.time_resources.q04"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "https://example.com/my-materials-list",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:time_resources.two_resources": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a bare link given in place of the list (the substance is not stated in the answer).",
  },
  {
    id: "C1-FA57_k5-1_photo_marked",
    group: "answer",
    roles: ["artifact"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "The parts that save time are marked in green in the photo of my plan.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention earning the efficiency dot.",
  },
  {
    id: "C1-FA58_zh_k1-1_steps",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "steps",
    questionId: "C1.steps.q01",
    question: bankQuestion("C1.steps.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "zh",
    answer: "第一步，我用布剪刀把帆布剪成两块大布片和一块网眼口袋布。第二步，在缝纫机上把口袋缝到前片上。第三步，把两块布片别好，缝两侧和底边。第四步，把上边折过来缝出一条穿绳的通道。最后用安全别针把绳子穿进去，两头打结。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C1-FA01_k1-1_steps_in_order",
    note: "Guards against Chinese being judged differently from C1-FA01.",
  },
  {
    id: "C1-FA59_zh_k4-1_resources",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "time_resources",
    questionId: "C1.time_resources.q04",
    question: bankQuestion("C1.time_resources.q04"),
    draft: C1_FA_DRAFT_PLAN_TIMED,
    draftStatuses: { "steps": "satisfied", "time_resources": "uncertain", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "present", "sub:steps.most_steps_say_how": "present", "sub:time_resources.most_steps_timed": "present", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "zh",
    answer: "棉帆布和网眼布，缝纫机和布剪刀，还有绳子和大头针。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:time_resources.two_resources": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C1-FA26_k4-1_pass_named",
    note: "Guards against Chinese resource names being judged differently from C1-FA26.",
  },
  {
    id: "C1-FA60_zh_k5-1_arrangement_no_saving",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 2,
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "zh",
    answer: "我把帆布对折，两块布片一起剪。",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:efficiency.how_saved": ["present"] },
    hint: { expect: [2], never: [1] },
    twinOf: "C1-FA35_k5-1_arrangement_no_saving",
    note: "Chinese twin of C1-FA35.",
  },
  {
    id: "C1-FA61_mixed_k2-1_actions",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "steps",
    questionId: "C1.steps.q04",
    question: bankQuestion("C1.steps.q04"),
    draft: C1_FA_DRAFT_PLAN_LABELS,
    draftStatuses: { "steps": "uncertain", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "mixed",
    answer: "第 1 步我用 fabric scissors 剪两块 canvas panels 和一块 mesh pocket；第 2 步在 sewing machine 上把 pocket 缝到前片；第 3 步别好两块布，缝侧边和底边；第 4 步折上边、缝出 channel；第 5 步用 safety pin 把 cord 穿进去。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:steps.most_steps_say_how": "present" },
    hint: { expect: null, never: [1] },
    twinOf: "C1-FA13_k2-1_pass_actions",
    note: "Guards against a mixed-language answer being judged differently from C1-FA13.",
  },
  {
    id: "C1-FA63_k5-1_pass_marked_close",
    group: "answer",
    roles: ["pass"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I mark out all the pieces on the canvas before I cut anything, so they sit close together and there is hardly any offcut.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:efficiency.how_saved": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the saving-word gate (2026-12-04), written before its fire: a saving of material said as 'hardly any offcut', with none of the words save, time or minutes.",
  },
  {
    id: "C1-FA64_k5-2_pass_while_glue_dries",
    group: "answer",
    roles: ["pass"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q02",
    question: bankQuestion("C1.efficiency.q02"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "While the glue on the cord channel dries I sew the pocket, so I am not waiting around for those fifteen minutes.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:efficiency.how_saved": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the saving-word gate (2026-12-04), written before its fire: a saving of time said as not waiting, with no form of save or waste.",
  },
  {
    id: "C1-FA65_k5-3_pass_same_thread",
    group: "answer",
    roles: ["pass"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q03",
    question: bankQuestion("C1.efficiency.q03"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "en",
    answer: "I've planned to use the same thread for the pocket and the side seams so that I don't have to re-thread the machine between the two steps.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:efficiency.how_saved": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the saving-word gate (2026-12-04), written before its fire: a saving said as a step that is no longer needed.",
  },
  {
    id: "C1-FA66_zh_k5-1_pass_one_strip",
    group: "answer",
    roles: ["pass"],
    pointId: "efficiency",
    questionId: "C1.efficiency.q01",
    question: bankQuestion("C1.efficiency.q01"),
    draft: C1_FA_DRAFT_BASE,
    draftStatuses: { "steps": "missing", "time_resources": "missing", "efficiency": "missing" },
    board: { "sub:steps.two_steps_in_order": "absent", "sub:steps.most_steps_say_how": "absent", "sub:time_resources.most_steps_timed": "absent", "sub:time_resources.two_resources": "absent", "sub:efficiency.how_saved": "absent" },
    lang: "zh",
    answer: "我把口袋和前片排在同一条布上裁，这样少用大约半米帆布。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:efficiency.how_saved": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the saving-word gate (2026-12-04), written before its fire: the Chinese saving of material, said as using less.",
  },
];

export const C1_FA_ROSTER_SIZE = 66;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const C1_FA_RECORD_ONLY = new Set<string>(["C1-FA25_k3-3_time_no_step", "C1-FA39_k5-2_ready_in_lesson_1"]);
export const C1_FA_GATED = C1_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const C1_FA_FALSE_GREEN_GUARDS = new Set(
  C1_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const C1_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  C1_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const C1_FA_PARTS_GROUP = new Set(C1_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const C1_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C1-FA37_k5-1_intention_only", with: "C1-FA34_k5-1_pass_fold_double", role: "decoy" },
  { id: "C1-FA34_k5-1_pass_fold_double", with: "C1-FA37_k5-1_intention_only", role: "positive_control" },
  { id: "C1-FA40_k5-2_timetable_no_saving", with: "C1-FA38_k5-2_pass_pocket_first", role: "decoy" },
  { id: "C1-FA38_k5-2_pass_pocket_first", with: "C1-FA40_k5-2_timetable_no_saving", role: "positive_control" },
  { id: "C1-FA28_k4-1_generic_words", with: "C1-FA26_k4-1_pass_named", role: "decoy" },
  { id: "C1-FA26_k4-1_pass_named", with: "C1-FA28_k4-1_generic_words", role: "positive_control" },
  { id: "C1-FA45_k3-1_actual_column_times", with: "C1-FA19_k3-1_pass_lessons", role: "efficacy" },
  { id: "C1-FA19_k3-1_pass_lessons", with: "C1-FA45_k3-1_actual_column_times", role: "boundary" },
  { id: "C1-FA05_k1-1_parts_list", with: "C1-FA01_k1-1_steps_in_order", role: "decoy" },
  { id: "C1-FA01_k1-1_steps_in_order", with: "C1-FA05_k1-1_parts_list", role: "positive_control" },
  { id: "C1-FA58_zh_k1-1_steps", with: "C1-FA01_k1-1_steps_in_order", role: "twin" },
  { id: "C1-FA59_zh_k4-1_resources", with: "C1-FA26_k4-1_pass_named", role: "twin" },
  { id: "C1-FA60_zh_k5-1_arrangement_no_saving", with: "C1-FA35_k5-1_arrangement_no_saving", role: "twin" },
  { id: "C1-FA61_mixed_k2-1_actions", with: "C1-FA13_k2-1_pass_actions", role: "twin" },
  { id: "C1-FA01_k1-1_steps_in_order", with: "C1-FA58_zh_k1-1_steps", role: "twin" },
  { id: "C1-FA26_k4-1_pass_named", with: "C1-FA59_zh_k4-1_resources", role: "twin" },
  { id: "C1-FA35_k5-1_arrangement_no_saving", with: "C1-FA60_zh_k5-1_arrangement_no_saving", role: "twin" },
  { id: "C1-FA13_k2-1_pass_actions", with: "C1-FA61_mixed_k2-1_actions", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const C1_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "C1-FA04_k1-1_design_cycle", why: "design-cycle stages are in an order and read like steps" },
  { fixture: "C1-FA16_k2-2_empty_verbs", why: "'make', 'finish', 'do the rest' read like actions" },
  { fixture: "C1-FA22_k3-2_overall_deadline", why: "an overall deadline reads like a time" },
  { fixture: "C1-FA28_k4-1_generic_words", why: "generic words read like resources" },
  { fixture: "C1-FA37_k5-1_intention_only", why: "an efficiency intention reads like an arrangement" },
  { fixture: "C1-FA40_k5-2_timetable_no_saving", why: "the timetable itself reads like an arrangement that saves" },
  { fixture: "C1-FA45_k3-1_actual_column_times", why: "times in the 'what actually happened' column sit in the plan table" },
  { fixture: "C1-FA32_k4-3_no_step_resources_still_count", why: "the boundary the other way: resources with no step still count" },
];
