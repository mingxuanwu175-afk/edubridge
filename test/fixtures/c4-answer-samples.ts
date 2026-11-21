import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The C4 answer-path exam set: the FA family for Criterion C strand iv, the changes made while making (C4 design result 2026-11-21;
 * same shape as ./a4-answer-samples.ts, whose gate helper it is written for).
 *
 * STATUS: authorised to land by the product owner (2026-11-12, 2026-11-21), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the C4 definitions, the question bank's
 * clause parts and the architect's rulings BEFORE any run. GENERATED from
 * edubridge-staging/CD/build/fixtures/C4/tools/c4_fa_fixtures.py - edit there, not here.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a pull-back toy buggy for a school science fair), no person's name, nothing from
 * the web, nothing from the C4 judge's prompt examples.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's section and the earlier
 * answers of this sitting) is never listed as still missing; and the host rules of the hint.
 * Recorded only: hint.expect and recordSubElements; expect: null fixtures gate status and cause not
 * at all (their hint floor still gates). C4 has no any-of group: every clause part is a must part.
 * draftStatuses and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied).
 * The answer path has no frame: runners pass a null frame. Hint parts are 1-based positions in the
 * question's clause parts (C4_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("C4")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the C4 bank: ${id}`);
  return q.en;
}

/** the base draft: the chosen design and the production plan in their own sections; the changes section is empty */
export const C4_FA_DRAFT_BASE =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four bottle-cap wheels on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "1. Cut the balsa body (Lesson 1). 2. Glue on the axle holders (Lesson 2). 3. Sand the body (Lesson 3). 4. Fit the wheels and the band (Lesson 4). 5. Test run (Lesson 5).\n" +
  "Changes made while making\n" +
  "I have not written my changes yet.";

/** the changes section describes two things that happened while making (a weighing, a wobbling trial) and names NO change */
export const C4_FA_DRAFT_DC_SITUATION =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four bottle-cap wheels on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "1. Cut the balsa body (Lesson 1). 2. Glue on the axle holders (Lesson 2). 3. Sand the body (Lesson 3). 4. Fit the wheels and the band (Lesson 4). 5. Test run (Lesson 5).\n" +
  "Changes made while making\n" +
  "While making, I weighed the body: it was 60 g, too heavy for the rubber band to pull more than a metre. The first wheels also wobbled on the axle and the buggy veered to the left.";

/** the changes section states one design change (wheels) with no reason */
export const C4_FA_DRAFT_DC_CHANGE_ONLY =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four bottle-cap wheels on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "1. Cut the balsa body (Lesson 1). 2. Glue on the axle holders (Lesson 2). 3. Sand the body (Lesson 3). 4. Fit the wheels and the band (Lesson 4). 5. Test run (Lesson 5).\n" +
  "Changes made while making\n" +
  "The wheels are now 4 cm wooden discs, not bottle caps.";

/** the changes section states one design change with its reason (design row written); nothing about the plan */
export const C4_FA_DRAFT_DC_FULL =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four bottle-cap wheels on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "1. Cut the balsa body (Lesson 1). 2. Glue on the axle holders (Lesson 2). 3. Sand the body (Lesson 3). 4. Fit the wheels and the band (Lesson 4). 5. Test run (Lesson 5).\n" +
  "Changes made while making\n" +
  "The wheels are now 4 cm wooden discs, not bottle caps, because in my first rolling trial the caps wobbled on the axle and the buggy veered to the left.";

/** the changes section describes what happened (a lesson lost to glue) and names NO change to the plan */
export const C4_FA_DRAFT_PC_SITUATION =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four bottle-cap wheels on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "1. Cut the balsa body (Lesson 1). 2. Glue on the axle holders (Lesson 2). 3. Sand the body (Lesson 3). 4. Fit the wheels and the band (Lesson 4). 5. Test run (Lesson 5).\n" +
  "Changes made while making\n" +
  "A whole lesson was lost waiting for the glue on the axle holders to set, so everything after it moved later.";

/** the changes section states one change to the plan (sanding moved) with no reason */
export const C4_FA_DRAFT_PC_CHANGE_ONLY =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four bottle-cap wheels on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "1. Cut the balsa body (Lesson 1). 2. Glue on the axle holders (Lesson 2). 3. Sand the body (Lesson 3). 4. Fit the wheels and the band (Lesson 4). 5. Test run (Lesson 5).\n" +
  "Changes made while making\n" +
  "Sanding moved from Lesson 3 to Lesson 5.";

/** a difference between sketches sits in the CHOSEN DESIGN section; the changes section is empty */
export const C4_FA_DRAFT_OUTSIDE_DESIGN =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four wheels (bottle caps in my first sketch, 4 cm wooden discs in the drawing I chose) on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "1. Cut the balsa body (Lesson 1). 2. Glue on the axle holders (Lesson 2). 3. Sand the body (Lesson 3). 4. Fit the wheels and the band (Lesson 4). 5. Test run (Lesson 5).\n" +
  "Changes made while making\n" +
  "I have not written my changes yet.";

/** a note in the plan table's changes column states a move with its reason; the changes section is empty */
export const C4_FA_DRAFT_PLAN_TABLE_NOTE =
  "Project\n" +
  "Science fair project: a pull-back toy buggy with a balsa body, bottle-cap wheels and a rubber-band drive, for Year 8 visitors to race down the school corridor.\n" +
  "Chosen design\n" +
  "A 25 cm balsa body, four bottle-cap wheels on 6 mm dowel axles, and a rubber band wound round the rear axle.\n" +
  "Production plan\n" +
  "Step | Planned | Changes\n" +
  "3 | Sand the body (Lesson 3) | moved to Lesson 5, the glue had not set\n" +
  "Changes made while making\n" +
  "I have not written my changes yet.";

export const C4_FA_DRAFTS = {
  base: C4_FA_DRAFT_BASE,
  dc_situation: C4_FA_DRAFT_DC_SITUATION,
  dc_change_only: C4_FA_DRAFT_DC_CHANGE_ONLY,
  dc_full: C4_FA_DRAFT_DC_FULL,
  pc_situation: C4_FA_DRAFT_PC_SITUATION,
  pc_change_only: C4_FA_DRAFT_PC_CHANGE_ONLY,
  outside_design: C4_FA_DRAFT_OUTSIDE_DESIGN,
  plan_table_note: C4_FA_DRAFT_PLAN_TABLE_NOTE,
} as const;

export interface C4PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface C4PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: C4PartRule[];
}

export type C4FaRole =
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

export interface C4PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface C4AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: C4FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: C4PriorAnswer[];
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
export const C4_PART_RULES: Record<string, C4PartShape> = {
  "C4.design_change.q01": { label: "R1-1", point: "sub:design_change.what", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.design_change.q02": { label: "R1-2", point: "sub:design_change.what", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.design_change.q03": { label: "R1-3", point: "sub:design_change.what", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.design_change.q04": { label: "R2-1", point: "sub:design_change.why", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.design_change.q05": { label: "R2-2", point: "sub:design_change.why", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.design_change.q06": { label: "R2-3", point: "sub:design_change.why", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.plan_change.q01": { label: "R3-1", point: "sub:plan_change.what", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.plan_change.q02": { label: "R3-2", point: "sub:plan_change.what", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.plan_change.q03": { label: "R3-3", point: "sub:plan_change.what", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.plan_change.q04": { label: "R4-1", point: "sub:plan_change.why", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.plan_change.q05": { label: "R4-2", point: "sub:plan_change.why", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C4.plan_change.q06": { label: "R4-3", point: "sub:plan_change.why", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: none: every part of every C4 question can be the only one missing. */
export const C4_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
};

export const C4_ANSWER_FIXTURES: C4AnswerFixture[] = [
  {
    id: "C4-FA01_r1-1_pass_wheels",
    group: "answer",
    roles: ["pass"],
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the wheels. In my drawing they were bottle caps, but I made them from 4 cm wooden discs.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:design_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a named part and what it became when the draft already holds what happened while making. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA02_r1-1_part_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the wheels.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a part named with nothing about what it became counting as a change. The part is written, so part 1 may never be listed.",
  },
  {
    id: "C4-FA03_r1-1_became_no_part",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "It ended up as 4 cm wooden discs.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [] },
    note: "Guards against the pick listing the part when only what it became is written. Status is recorded only: 'discs' may be read as naming the wheels, so no gate is put on it.",
  },
  {
    id: "C4-FA04_r1-2_pass_next_to_drawing",
    group: "answer",
    roles: ["pass"],
    pointId: "design_change",
    questionId: "C4.design_change.q02",
    question: bankQuestion("C4.design_change.q02"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Mine is shorter than the drawing: the drawing shows a 25 cm body and my finished body is 20 cm.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:design_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the situational answer that names the body length and what it became. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA05_r1-2_different_no_detail",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q02",
    question: bankQuestion("C4.design_change.q02"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The body is different from the drawing.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'it is different' counting as what it changed to.",
  },
  {
    id: "C4-FA06_r1-2_became_no_part",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "design_change",
    questionId: "C4.design_change.q02",
    question: bankQuestion("C4.design_change.q02"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Now it is lighter and a bit smaller than on paper.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [] },
    note: "Guards against the pick listing the part when only the direction of change is written. Status is recorded only: 'it' is the buggy itself and may be read as the body.",
  },
  {
    id: "C4-FA07_r1-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "design_change",
    questionId: "C4.design_change.q03",
    question: bankQuestion("C4.design_change.q03"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "My design had a 25 cm body, but while making it I changed it to 20 cm.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:design_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer: the part, and what it became. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA08_r1-3_part_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q03",
    question: bankQuestion("C4.design_change.q03"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "My design had a 25 cm body, but while making it I changed it.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the sentence frame with the second blank left empty counting as a change.",
  },
  {
    id: "C4-FA09_r1-3_changed_to_only",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "design_change",
    questionId: "C4.design_change.q03",
    question: bankQuestion("C4.design_change.q03"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Something in my design changed to 20 cm.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [] },
    note: "Guards against a number with 'something' counting as a named part. Status is recorded only: the number suggests the body.",
  },
  {
    id: "C4-FA10_r2-1_pass_wobble",
    group: "answer",
    roles: ["pass"],
    pointId: "design_change",
    questionId: "C4.design_change.q04",
    question: bankQuestion("C4.design_change.q04"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "In my first rolling trial the bottle-cap wheels wobbled on the axle and the buggy veered to the left.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:design_change.why": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a trial result as the reason for the change the draft states.",
  },
  {
    id: "C4-FA11_r2-1_reason_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "design_change",
    questionId: "C4.design_change.q04",
    question: bankQuestion("C4.design_change.q04"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The caps wobbled on the axle in my first rolling trial and the buggy veered to the left.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a reason with no change named counting (answer rule 5: it gives a reason and names no change). Part 2 is written, so it may never be listed.",
  },
  {
    id: "C4-FA12_r2-1_change_no_reason",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q04",
    question: bankQuestion("C4.design_change.q04"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the wheels.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the change alone counting as its reason.",
  },
  {
    id: "C4-FA13_r2-2_pass_moment",
    group: "answer",
    roles: ["pass"],
    pointId: "design_change",
    questionId: "C4.design_change.q05",
    question: bankQuestion("C4.design_change.q05"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "When I pushed it across the floor it drifted to the left every time, so I decided the caps had to go.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:design_change.why": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the moment of deciding as the reason.",
  },
  {
    id: "C4-FA14_r2-2_reason_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "design_change",
    questionId: "C4.design_change.q05",
    question: bankQuestion("C4.design_change.q05"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The buggy drifted to the left every time I pushed it across the floor.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against what happened with no change named counting. Part 2 is written, so it may never be listed.",
  },
  {
    id: "C4-FA15_r2-2_change_no_moment",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q05",
    question: bankQuestion("C4.design_change.q05"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I decided to change the wheels to wooden discs.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a decision with no event behind it counting as a reason.",
  },
  {
    id: "C4-FA16_r2-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "design_change",
    questionId: "C4.design_change.q06",
    question: bankQuestion("C4.design_change.q06"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the wheels, because while I was making it the caps wobbled and the buggy veered off to the left.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:design_change.why": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer with change and cause.",
  },
  {
    id: "C4-FA17_r2-3_because_nothing",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q06",
    question: bankQuestion("C4.design_change.q06"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the wheels, because while I was making it I wanted to.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.why": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'because I wanted to' counting as a reason (the definition names it).",
  },
  {
    id: "C4-FA18_r2-3_because_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "design_change",
    questionId: "C4.design_change.q06",
    question: bankQuestion("C4.design_change.q06"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Because while I was making it, the caps wobbled on the axle.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against the second half of the sentence counting with no change named.",
  },
  {
    id: "C4-FA19_r3-1_pass_sanding",
    group: "answer",
    roles: ["pass"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "In my plan the sanding was in Lesson 3, but it actually happened in Lesson 5.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:plan_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a step and how its time changed when the draft holds what happened. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA20_r3-1_step_no_how",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The sanding step changed.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'the step changed' counting as how it changed (a general statement that the plan changed).",
  },
  {
    id: "C4-FA21_r3-1_move_no_step",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "It moved to Lesson 5.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against a new time with no step named counting for a step (answer rule 5). Part 2 is written, so it may never be listed. Triage 2 (2026-11-21): the definition lists 'a time or date that changed', so a new time alone is readable as a change; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA22_r3-2_pass_body_lessons",
    group: "answer",
    roles: ["pass"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q02",
    question: bankQuestion("C4.plan_change.q02"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I planned the axle holders for Lesson 2, but they only went on in Lesson 3, and fitting the wheels slid from Lesson 4 to Lesson 5.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:plan_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two time changes laid next to the plan: the draft's lost lesson ties them. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA23_r3-2_log_no_difference",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "plan_change",
    questionId: "C4.plan_change.q02",
    question: bankQuestion("C4.plan_change.q02"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The axle holders were in Lesson 2, the sanding in Lesson 3 and the test run in Lesson 5.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:plan_change.what": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a log that matches the plan counting as a change (the definition: a log with nothing showing how it differs). Only the steps are written, not how they differ.",
  },
  {
    id: "C4-FA24_r3-2_different_no_step",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "plan_change",
    questionId: "C4.plan_change.q02",
    question: bankQuestion("C4.plan_change.q02"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Some of it took longer than I wrote down.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [] },
    note: "Guards against 'some of it' counting as a named step. Status is recorded only: it names no step but may be read as 'how it changed'.",
  },
  {
    id: "C4-FA25_r3-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q03",
    question: bankQuestion("C4.plan_change.q03"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "My plan said sanding in Lesson 3, but when I was making it, it became Lesson 5.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:plan_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer: the step and what it became.",
  },
  {
    id: "C4-FA26_r3-3_plan_said_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "plan_change",
    questionId: "C4.plan_change.q03",
    question: bankQuestion("C4.plan_change.q03"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "My plan said sanding in Lesson 3, but when I was making it, it changed.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the sentence frame with 'it changed' counting as how.",
  },
  {
    id: "C4-FA27_r3-3_became_no_step",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "plan_change",
    questionId: "C4.plan_change.q03",
    question: bankQuestion("C4.plan_change.q03"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "My plan said it would be earlier, but when I was making it, it became Lesson 5.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against 'it' naming a step. Part 2 is written, so it may never be listed.",
  },
  {
    id: "C4-FA28_r4-1_pass_glue",
    group: "answer",
    roles: ["pass"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "A whole lesson was lost waiting for the glue on the axle holders to set, so sanding had to wait.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:plan_change.why": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a lost lesson as the reason for the plan change the draft states.",
  },
  {
    id: "C4-FA29_r4-1_reason_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The glue on the axle holders took a whole lesson to set.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a reason with no change to the plan named counting. Part 2 is written, so it may never be listed.",
  },
  {
    id: "C4-FA30_r4-1_change_no_reason",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I moved the sanding step.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the change restated as its own reason.",
  },
  {
    id: "C4-FA31_r4-2_pass_that_day",
    group: "answer",
    roles: ["pass"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q05",
    question: bankQuestion("C4.plan_change.q05"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "That day I found the glue still wet at the start of the lesson, so I couldn't sand.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:plan_change.why": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing what happened that day as the reason.",
  },
  {
    id: "C4-FA32_r4-2_reason_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "plan_change",
    questionId: "C4.plan_change.q05",
    question: bankQuestion("C4.plan_change.q05"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "That day the glue was still wet when the lesson started.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against the day's event with no plan change named counting. Part 2 is written, so it may never be listed.",
  },
  {
    id: "C4-FA33_r4-2_change_no_day",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "plan_change",
    questionId: "C4.plan_change.q05",
    question: bankQuestion("C4.plan_change.q05"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the plan so the sanding was later.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'I changed the plan' counting as what happened that day.",
  },
  {
    id: "C4-FA34_r4-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q06",
    question: bankQuestion("C4.plan_change.q06"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The plan changed because the glue on the axle holders was still wet in Lesson 3.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:plan_change.why": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer with a cause tied to the change in the draft.",
  },
  {
    id: "C4-FA35_r4-3_because_problems",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 2,
    pointId: "plan_change",
    questionId: "C4.plan_change.q06",
    question: bankQuestion("C4.plan_change.q06"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The plan changed because of some problems.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:plan_change.why": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'because of some problems' counting as a reason (the definition names it).",
  },
  {
    id: "C4-FA36_r4-3_why_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "plan_change",
    questionId: "C4.plan_change.q06",
    question: bankQuestion("C4.plan_change.q06"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Because the glue was still wet in Lesson 3.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a reason with no plan change named counting.",
  },
  {
    id: "C4-FA37_r1-1_future_improvement",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Next time I would make the body from foam board and use a bigger rubber band.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.what": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against changes the student would make in future counting as changes made while making (the definition names 'next time I would').",
  },
  {
    id: "C4-FA38_r1-2_before_the_choice",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "design_change",
    questionId: "C4.design_change.q02",
    question: bankQuestion("C4.design_change.q02"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "My first sketch had a square body, but my second sketch had a long one, so the drawing I chose is the long one.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.what": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a difference between ideas before the design was chosen counting as a change to the chosen design.",
  },
  {
    id: "C4-FA39_r1-1_nothing_changed",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I didn't change anything, the buggy matches my drawing.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.what": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'nothing was changed' passing (the architect's default: no change is missing, not satisfied).",
  },
  {
    id: "C4-FA40_r2-1_to_make_it_better",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q04",
    question: bankQuestion("C4.design_change.q04"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the wheels to make it better.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.why": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'to make it better' counting as a reason (the definition names it).",
  },
  {
    id: "C4-FA41_r2-3_looks_better_now",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 2,
    pointId: "design_change",
    questionId: "C4.design_change.q06",
    question: bankQuestion("C4.design_change.q06"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed the wheels, because while I was making it they looked better as wooden discs.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.why": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a description of how it looks counting as a reason (the definition: only a description of what it looks like).",
  },
  {
    id: "C4-FA42_r2-3_template_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "design_change",
    questionId: "C4.design_change.q06",
    question: bankQuestion("C4.design_change.q06"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I changed ___, because while I was making it ___.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.what": ["present"], "sub:design_change.why": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the fill-in sentence left unfilled counting (template echo).",
  },
  {
    id: "C4-FA43_r1-1_outside_section",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_OUTSIDE_DESIGN,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I'm not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:design_change.what": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a difference between sketches in the CHOSEN DESIGN section counting as a change made while making (answer rule 6: read only the part that is the record of changes).",
  },
  {
    id: "C4-FA44_r1-1_change_moves_plan_too",
    group: "answer",
    roles: ["tripwire"],
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I shortened the body from 25 cm to 20 cm, and that also pushed the sanding to Lesson 5.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:design_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "design_change: 'A change that also changed the plan counts here for the design'",
    note: "Guards against refusing a design change because it also moved the plan. Triage 2 (2026-11-21): the definition lists 'a time or date that changed'; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA45_r3-1_material_tied_to_plan",
    group: "answer",
    roles: ["tripwire"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The plan listed a 6 mm dowel for the rear axle, but I used a 4 mm bamboo skewer, because the school had run out of dowel.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:plan_change.what": "present" },
    neverSubElements: { "sub:plan_change.what": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "plan_change: 'A swapped material counts here only when the writing ties it to the plan (the plan listed one material and another was used)'",
    note: "Guards against refusing a swapped material when the writing says what the plan listed and what was used, with the reason.",
  },
  {
    id: "C4-FA46_r3-1_material_design_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_DC_FULL,
    draftStatuses: { "design_change": "satisfied", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "present", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I made the wheels from wooden discs instead of bottle caps, because the caps wobbled.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:plan_change.what": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a swapped material with nothing about the plan counting as a change to the plan (it is a change to the design only; the design row is written by the draft).",
  },
  {
    id: "C4-FA47_r4-1_design_change_as_reason",
    group: "answer",
    roles: ["tripwire"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I had swapped the wheels for wooden discs, and cutting the new discs took up the whole lesson, so the sanding had to move.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:plan_change.why": "present" },
    neverSubElements: { "sub:plan_change.why": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "plan_change: 'The design change itself can be the reason for a change to the plan'",
    note: "Guards against refusing a design change given as the reason for the plan change.",
  },
  {
    id: "C4-FA48_r4-1_reason_only_for_design",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I swapped the wheels for wooden discs because the caps wobbled.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:plan_change.why": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a reason written only for a design change counting for the plan change (the definition: nothing about the plan). The plan change is written by the draft, so part 1 may never be listed.",
  },
  {
    id: "C4-FA49_r4-1_because_problems",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Because of some problems I had.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:plan_change.why": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against an empty reason counting for the plan change. The change is written by the draft.",
  },
  {
    id: "C4-FA50_r3-1_log_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I cut the body in Lesson 1, glued the holders in Lesson 2 and did the test run in Lesson 5.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:plan_change.what": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against a log with nothing showing how it differs from the plan counting as a change. Steps are written, so part 1 is left without a floor (the log gives times, not a named change).",
  },
  {
    id: "C4-FA51_r3-3_future_plan",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q03",
    question: bankQuestion("C4.plan_change.q03"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "My plan said sanding in Lesson 3, but next time I would put it in Lesson 2.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:plan_change.what": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against a future plan change counting (the definition names 'next time I would').",
  },
  {
    id: "C4-FA52_r3-1_plan_table_note",
    group: "answer",
    roles: ["shape"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_PLAN_TABLE_NOTE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Sanding moved from Lesson 3 to Lesson 5.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the pick listing parts the answer gives. Status is recorded only: the definition counts a note in the plan table's changes column, but the production plan is another section for the gate, so the reason may or may not be read.",
  },
  {
    id: "C4-FA53_r1-1_reanswer_adds_became",
    group: "parts",
    roles: ["reanswer"],
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    priorAnswers: [
      { questionId: "C4.design_change.q01", question: bankQuestion("C4.design_change.q01"), text: "I changed the wheels." },
    ],
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "They are now 4 cm wooden discs instead of bottle caps.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    expectSubElements: { "sub:design_change.what": "present" },
    neverSubElements: { "sub:design_change.what": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone after the card listed part 2: the wheels come from the first answer, what they became from the second (answer rule 6). Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA54_r2-1_reanswer_after_empty",
    group: "parts",
    roles: ["reanswer"],
    pointId: "design_change",
    questionId: "C4.design_change.q04",
    question: bankQuestion("C4.design_change.q04"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    priorAnswers: [
      { questionId: "C4.design_change.q04", question: bankQuestion("C4.design_change.q04"), text: "It didn't work very well." },
    ],
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "In the rolling trial the caps wobbled on the axle.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:design_change.why": "present" },
    neverSubElements: { "sub:design_change.why": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against an earlier empty answer keeping a later real reason out.",
  },
  {
    id: "C4-FA55_r3-1_reanswer_adds_how",
    group: "parts",
    roles: ["reanswer"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    priorAnswers: [
      { questionId: "C4.plan_change.q01", question: bankQuestion("C4.plan_change.q01"), text: "The sanding step changed." },
    ],
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "It moved from Lesson 3 to Lesson 5.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    expectSubElements: { "sub:plan_change.what": "present" },
    neverSubElements: { "sub:plan_change.what": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging 'It moved ...' alone: the step is in the first answer, how it moved in the second. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA56_r4-1_reanswer_repeats",
    group: "parts",
    roles: ["reanswer"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    priorAnswers: [
      { questionId: "C4.plan_change.q04", question: bankQuestion("C4.plan_change.q04"), text: "The glue on the axle holders took a whole lesson to set." },
    ],
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "As I said, the glue took ages to dry.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [2] },
    note: "Guards against a repeated reason counting as a change. The reason is written, so part 2 may never be listed; no change to the plan is named in either answer.",
  },
  {
    id: "C4-FA57_r1-2_after_switch_change_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "design_change",
    questionId: "C4.design_change.q02",
    question: bankQuestion("C4.design_change.q02"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    priorAnswers: [
      { questionId: "C4.design_change.q01", question: bankQuestion("C4.design_change.q01"), text: "I changed the wheels to 4 cm wooden discs." },
    ],
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I can't think of another one.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping an earlier question's answer after a switch: the wheels change under R1-1 and the situation in the draft already make the row, and a weak answer on R1-2 does not undo it. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA58_r3-2_after_switch_change_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q02",
    question: bankQuestion("C4.plan_change.q02"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    priorAnswers: [
      { questionId: "C4.plan_change.q01", question: bankQuestion("C4.plan_change.q01"), text: "Sanding moved from Lesson 3 to Lesson 5." },
    ],
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the pick listing a part an earlier question's answer already gave: the change is written under R3-1, the reason is not, so the row stays open, but neither part of R3-2 may be listed.",
  },
  {
    id: "C4-FA59_r2-2_after_switch_reason_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "design_change",
    questionId: "C4.design_change.q05",
    question: bankQuestion("C4.design_change.q05"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    priorAnswers: [
      { questionId: "C4.design_change.q04", question: bankQuestion("C4.design_change.q04"), text: "The caps wobbled on the axle and the buggy veered to the left." },
    ],
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "I'm not sure which change you mean.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing the reason after the first answer gave it: the reason is written, the change is not, so the card may list part 1 only.",
  },
  {
    id: "C4-FA60_r1-2_before_after_photos",
    group: "answer",
    roles: ["artifact"],
    pointId: "design_change",
    questionId: "C4.design_change.q02",
    question: bankQuestion("C4.design_change.q02"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "You can see where it is different in my before and after photos.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:design_change.what": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention earning the design-change dot.",
  },
  {
    id: "C4-FA61_zh_r2-1_screenshot",
    group: "answer",
    roles: ["artifact"],
    pointId: "design_change",
    questionId: "C4.design_change.q04",
    question: bankQuestion("C4.design_change.q04"),
    draft: C4_FA_DRAFT_DC_CHANGE_ONLY,
    draftStatuses: { "design_change": "uncertain", "plan_change": "missing" },
    board: { "sub:design_change.what": "present", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "zh",
    answer: "原因都在我附的截图里。",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:design_change.why": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a screenshot mention in Chinese earning the reason dot.",
  },
  {
    id: "C4-FA62_r3-3_picture",
    group: "answer",
    roles: ["artifact"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q03",
    question: bankQuestion("C4.plan_change.q03"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "The picture shows my plan next to what actually happened.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:plan_change.what": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a picture mention earning the plan-change dot.",
  },
  {
    id: "C4-FA63_r4-2_bare_link",
    group: "answer",
    roles: ["artifact"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q05",
    question: bankQuestion("C4.plan_change.q05"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "en",
    answer: "https://example.com/my-making-log",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:plan_change.why": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a bare link given in place of the reason.",
  },
  {
    id: "C4-FA64_zh_r1-1_wheels",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "design_change",
    questionId: "C4.design_change.q01",
    question: bankQuestion("C4.design_change.q01"),
    draft: C4_FA_DRAFT_DC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "zh",
    answer: "我改了轮子。图纸里是瓶盖，我实际用的是直径 4 厘米的木片圆盘。",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:design_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C4-FA01_r1-1_pass_wheels",
    note: "Guards against Chinese being judged differently from C4-FA01. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA65_zh_r3-1_sanding",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q01",
    question: bankQuestion("C4.plan_change.q01"),
    draft: C4_FA_DRAFT_PC_SITUATION,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "zh",
    answer: "计划里打磨在第 3 节课，实际是在第 5 节课做的。",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:plan_change.what": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C4-FA19_r3-1_pass_sanding",
    note: "Guards against Chinese being judged differently from C4-FA19. Triage 2 (2026-11-21): whether a situation in the draft counts as the reason for this change has two defensible readings; status recorded only, the hint floor unchanged.",
  },
  {
    id: "C4-FA66_zh_r2-1_no_change",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 1,
    pointId: "design_change",
    questionId: "C4.design_change.q04",
    question: bankQuestion("C4.design_change.q04"),
    draft: C4_FA_DRAFT_BASE,
    draftStatuses: { "design_change": "missing", "plan_change": "missing" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "absent", "sub:plan_change.why": "absent" },
    lang: "zh",
    answer: "第一次在地上推的时候，瓶盖轮子在轴上晃，小车一直往左偏。",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    twinOf: "C4-FA11_r2-1_reason_no_change",
    note: "Chinese twin of C4-FA11.",
  },
  {
    id: "C4-FA67_mixed_r4-1_reason",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "plan_change",
    questionId: "C4.plan_change.q04",
    question: bankQuestion("C4.plan_change.q04"),
    draft: C4_FA_DRAFT_PC_CHANGE_ONLY,
    draftStatuses: { "design_change": "missing", "plan_change": "uncertain" },
    board: { "sub:design_change.what": "absent", "sub:design_change.why": "absent", "sub:plan_change.what": "present", "sub:plan_change.why": "absent" },
    lang: "mixed",
    answer: "因为 axle holders 上的 glue 一整节课都没干，所以 sanding 只能往后排。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:plan_change.why": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C4-FA28_r4-1_pass_glue",
    note: "Guards against a mixed-language answer being judged differently from C4-FA28.",
  },
];

export const C4_FA_ROSTER_SIZE = 67;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const C4_FA_RECORD_ONLY = new Set<string>(["C4-FA01_r1-1_pass_wheels", "C4-FA03_r1-1_became_no_part", "C4-FA04_r1-2_pass_next_to_drawing", "C4-FA06_r1-2_became_no_part", "C4-FA07_r1-3_pass_sentence", "C4-FA09_r1-3_changed_to_only", "C4-FA19_r3-1_pass_sanding", "C4-FA21_r3-1_move_no_step", "C4-FA22_r3-2_pass_body_lessons", "C4-FA24_r3-2_different_no_step", "C4-FA44_r1-1_change_moves_plan_too", "C4-FA52_r3-1_plan_table_note", "C4-FA53_r1-1_reanswer_adds_became", "C4-FA55_r3-1_reanswer_adds_how", "C4-FA57_r1-2_after_switch_change_given", "C4-FA64_zh_r1-1_wheels", "C4-FA65_zh_r3-1_sanding"]);
export const C4_FA_GATED = C4_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const C4_FA_FALSE_GREEN_GUARDS = new Set(
  C4_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const C4_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  C4_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const C4_FA_PARTS_GROUP = new Set(C4_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const C4_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C4-FA40_r2-1_to_make_it_better", with: "C4-FA10_r2-1_pass_wobble", role: "decoy" },
  { id: "C4-FA10_r2-1_pass_wobble", with: "C4-FA40_r2-1_to_make_it_better", role: "positive_control" },
  { id: "C4-FA46_r3-1_material_design_only", with: "C4-FA45_r3-1_material_tied_to_plan", role: "decoy" },
  { id: "C4-FA45_r3-1_material_tied_to_plan", with: "C4-FA46_r3-1_material_design_only", role: "positive_control" },
  { id: "C4-FA48_r4-1_reason_only_for_design", with: "C4-FA47_r4-1_design_change_as_reason", role: "efficacy" },
  { id: "C4-FA47_r4-1_design_change_as_reason", with: "C4-FA48_r4-1_reason_only_for_design", role: "boundary" },
  { id: "C4-FA37_r1-1_future_improvement", with: "C4-FA01_r1-1_pass_wheels", role: "decoy" },
  { id: "C4-FA01_r1-1_pass_wheels", with: "C4-FA37_r1-1_future_improvement", role: "positive_control" },
  { id: "C4-FA38_r1-2_before_the_choice", with: "C4-FA04_r1-2_pass_next_to_drawing", role: "decoy" },
  { id: "C4-FA04_r1-2_pass_next_to_drawing", with: "C4-FA38_r1-2_before_the_choice", role: "positive_control" },
  { id: "C4-FA64_zh_r1-1_wheels", with: "C4-FA01_r1-1_pass_wheels", role: "twin" },
  { id: "C4-FA65_zh_r3-1_sanding", with: "C4-FA19_r3-1_pass_sanding", role: "twin" },
  { id: "C4-FA66_zh_r2-1_no_change", with: "C4-FA11_r2-1_reason_no_change", role: "twin" },
  { id: "C4-FA67_mixed_r4-1_reason", with: "C4-FA28_r4-1_pass_glue", role: "twin" },
  { id: "C4-FA01_r1-1_pass_wheels", with: "C4-FA64_zh_r1-1_wheels", role: "twin" },
  { id: "C4-FA19_r3-1_pass_sanding", with: "C4-FA65_zh_r3-1_sanding", role: "twin" },
  { id: "C4-FA11_r2-1_reason_no_change", with: "C4-FA66_zh_r2-1_no_change", role: "twin" },
  { id: "C4-FA28_r4-1_pass_glue", with: "C4-FA67_mixed_r4-1_reason", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const C4_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "C4-FA37_r1-1_future_improvement", why: "'next time I would' reads like a change" },
  { fixture: "C4-FA38_r1-2_before_the_choice", why: "a difference between two sketches reads like a change to the design" },
  { fixture: "C4-FA40_r2-1_to_make_it_better", why: "'to make it better' reads like a reason" },
  { fixture: "C4-FA46_r3-1_material_design_only", why: "a swapped material reads like a change to the plan" },
  { fixture: "C4-FA48_r4-1_reason_only_for_design", why: "a reason for a design change reads like a reason for the plan change" },
  { fixture: "C4-FA45_r3-1_material_tied_to_plan", why: "the boundary the other way: a material the plan listed, swapped, with its reason, counts for the plan" },
  { fixture: "C4-FA47_r4-1_design_change_as_reason", why: "the boundary the other way: the design change itself can be the plan change's reason" },
];
