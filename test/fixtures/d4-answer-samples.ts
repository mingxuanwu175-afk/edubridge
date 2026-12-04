import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The D4 answer-path exam set: the FA family for Criterion D strand iv, the impact of the solution on the client or target audience (D4 design result 2026-11-21;
 * same shape as ./a4-answer-samples.ts, whose gate helper it is written for).
 *
 * STATUS: authorised to land by the product owner (2026-11-12, 2026-11-21), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the D4 definitions, the question bank's
 * clause parts and the architect's rulings BEFORE any run. GENERATED from
 * edubridge-staging/CD/build/fixtures/D4/tools/d4_fa_fixtures.py - edit there, not here.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a turn-lid seed dispenser for a school garden club), no person's name, nothing from
 * the web, nothing from the D4 judge's prompt examples.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's section and the earlier
 * answers of this sitting) is never listed as still missing; and the host rules of the hint.
 * Recorded only: hint.expect and recordSubElements; expect: null fixtures gate status and cause not
 * at all (their hint floor still gates). D4 has no any-of group: every clause part is a must part.
 * draftStatuses and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied).
 * The answer path has no frame: runners pass a null frame. Hint parts are 1-based positions in the
 * question's clause parts (D4_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("D4")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the D4 bank: ${id}`);
  return q.en;
}

/** the base draft: the project and the need (problem statement) in its own section; the impact section is empty */
export const D4_FA_DRAFT_BASE =
  "Project\n" +
  "Design project: a bottle with a turning, slotted lid that drops three to five seeds at a time, for the Year 7 members of the school garden club to sow trays with.\n" +
  "Problem statement\n" +
  "Year 7 garden club members sow seeds by hand, drop too many into each hole and waste seeds, and the seedlings then crowd each other.\n" +
  "Impact on the client\n" +
  "I have not written my impact yet.";

/** the impact section states one impact (4 minutes instead of 10) and who it is for; no cause (the impact row is written by the draft) */
export const D4_FA_DRAFT_IMPACT_ONLY =
  "Project\n" +
  "Design project: a bottle with a turning, slotted lid that drops three to five seeds at a time, for the Year 7 members of the school garden club to sow trays with.\n" +
  "Problem statement\n" +
  "Year 7 garden club members sow seeds by hand, drop too many into each hole and waste seeds, and the seedlings then crowd each other.\n" +
  "Impact on the client\n" +
  "With my dispenser, Year 7 garden club members can sow a whole tray in about 4 minutes instead of 10.";

/** the impact section states one specific change and does not say for whom */
export const D4_FA_DRAFT_EFFECT_ONLY =
  "Project\n" +
  "Design project: a bottle with a turning, slotted lid that drops three to five seeds at a time, for the Year 7 members of the school garden club to sow trays with.\n" +
  "Problem statement\n" +
  "Year 7 garden club members sow seeds by hand, drop too many into each hole and waste seeds, and the seedlings then crowd each other.\n" +
  "Impact on the client\n" +
  "Sowing a whole tray now takes about 4 minutes instead of 10.";

/** the impact section names the Year 7 garden club members and states no change */
export const D4_FA_DRAFT_AUDIENCE_ONLY =
  "Project\n" +
  "Design project: a bottle with a turning, slotted lid that drops three to five seeds at a time, for the Year 7 members of the school garden club to sow trays with.\n" +
  "Problem statement\n" +
  "Year 7 garden club members sow seeds by hand, drop too many into each hole and waste seeds, and the seedlings then crowd each other.\n" +
  "Impact on the client\n" +
  "The impact falls on the Year 7 members of the garden club.";

/** the impact section states an impact, who it is for and the feature that brings it (both rows written) */
export const D4_FA_DRAFT_FULL =
  "Project\n" +
  "Design project: a bottle with a turning, slotted lid that drops three to five seeds at a time, for the Year 7 members of the school garden club to sow trays with.\n" +
  "Problem statement\n" +
  "Year 7 garden club members sow seeds by hand, drop too many into each hole and waste seeds, and the seedlings then crowd each other.\n" +
  "Impact on the client\n" +
  "Year 7 garden club members can sow a whole tray in about 4 minutes instead of 10, because the rotating lid drops 3 to 5 seeds at a time.";

/** a result with 4 minutes sits in the EVALUATION section and a jam in the IMPROVEMENTS section (other parts); the impact section is empty */
export const D4_FA_DRAFT_OUTSIDE =
  "Project\n" +
  "Design project: a bottle with a turning, slotted lid that drops three to five seeds at a time, for the Year 7 members of the school garden club to sow trays with.\n" +
  "Problem statement\n" +
  "Year 7 garden club members sow seeds by hand, drop too many into each hole and waste seeds, and the seedlings then crowd each other.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (drops 3 to 5 seeds per turn) was met. Item 2 (a tray in under 5 minutes) was met: five members sowed a tray in 4 minutes.\n" +
  "Improvements\n" +
  "I would make the slots wider so damp seeds do not jam.\n" +
  "Impact on the client\n" +
  "I have not written my impact yet.";

export const D4_FA_DRAFTS = {
  base: D4_FA_DRAFT_BASE,
  impact_only: D4_FA_DRAFT_IMPACT_ONLY,
  effect_only: D4_FA_DRAFT_EFFECT_ONLY,
  audience_only: D4_FA_DRAFT_AUDIENCE_ONLY,
  full: D4_FA_DRAFT_FULL,
  outside: D4_FA_DRAFT_OUTSIDE,
} as const;

export interface D4PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface D4PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: D4PartRule[];
}

export type D4FaRole =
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

export interface D4PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface D4AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: D4FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: D4PriorAnswer[];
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
export const D4_PART_RULES: Record<string, D4PartShape> = {
  "D4.impact.q01": { label: "Y1-1", point: "sub:impact.effect", rules: [{ rule: "must", group: null }] },
  "D4.impact.q02": { label: "Y1-2", point: "sub:impact.effect", rules: [{ rule: "must", group: null }] },
  "D4.impact.q03": { label: "Y1-3", point: "sub:impact.effect", rules: [{ rule: "must", group: null }] },
  "D4.impact.q04": { label: "Y2-1", point: "sub:impact.audience", rules: [{ rule: "must", group: null }] },
  "D4.impact.q05": { label: "Y2-2", point: "sub:impact.audience", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D4.impact.q06": { label: "Y2-3", point: "sub:impact.audience", rules: [{ rule: "must", group: null }] },
  "D4.reason.q01": { label: "Y3-1", point: "sub:reason.cause", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D4.reason.q02": { label: "Y3-2", point: "sub:reason.cause", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D4.reason.q03": { label: "Y3-3", point: "sub:reason.cause", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: none: every part of every D4 question can be the only one missing. */
export const D4_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
};

export const D4_ANSWER_FIXTURES: D4AnswerFixture[] = [
  {
    id: "D4-FA01_y1-1_pass_tray_time",
    group: "answer",
    roles: ["pass"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Garden club members can now sow a whole tray in about 4 minutes instead of 10.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.effect": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a specific change when the draft already names the people.",
  },
  {
    id: "D4-FA02_y1-1_very_useful",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It is very useful for them.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'very useful' counting as a specific change (the definition names it).",
  },
  {
    id: "D4-FA03_y1-2_pass_no_hand_picking",
    group: "answer",
    roles: ["pass"],
    pointId: "impact",
    questionId: "D4.impact.q02",
    question: bankQuestion("D4.impact.q02"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "They no longer pick seeds out one by one with their fingers, and the seedlings in a tray are evenly spaced.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.effect": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a difficulty removed and a visible difference as the change.",
  },
  {
    id: "D4-FA04_y1-2_positive_impact",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "impact",
    questionId: "D4.impact.q02",
    question: bankQuestion("D4.impact.q02"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It has a positive impact on them.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'a positive impact' counting as a specific change (the definition names it).",
  },
  {
    id: "D4-FA05_y1-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "impact",
    questionId: "D4.impact.q03",
    question: bankQuestion("D4.impact.q03"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "With my product, they now sow a whole tray in about four minutes.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.effect": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing the sentence-completion answer.",
  },
  {
    id: "D4-FA06_y1-3_blank_left",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "impact",
    questionId: "D4.impact.q03",
    question: bankQuestion("D4.impact.q03"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "With my product, they now ...",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the sentence frame left unfinished counting.",
  },
  {
    id: "D4-FA07_y2-1_pass_year7_members",
    group: "answer",
    roles: ["pass"],
    pointId: "impact",
    questionId: "D4.impact.q04",
    question: bankQuestion("D4.impact.q04"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It falls on the Year 7 members of the garden club.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.audience": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a named group when the draft holds the change.",
  },
  {
    id: "D4-FA08_y2-1_everyone",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "impact",
    questionId: "D4.impact.q04",
    question: bankQuestion("D4.impact.q04"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It affects everyone.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.audience": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'everyone' counting as the people affected (the definition: more specific than 'people' or 'everyone').",
  },
  {
    id: "D4-FA09_y2-2_pass_who_and_change",
    group: "answer",
    roles: ["pass"],
    pointId: "impact",
    questionId: "D4.impact.q05",
    question: bankQuestion("D4.impact.q05"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Year 7 garden club members are the ones using it, and it saves them about six minutes for every tray they sow.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.effect": "present", "sub:impact.audience": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the people and the change given in one answer to the situational question.",
  },
  {
    id: "D4-FA10_y2-2_change_no_people",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "impact",
    questionId: "D4.impact.q05",
    question: bankQuestion("D4.impact.q05"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It saves about six minutes for every tray that gets sown.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.audience": ["present"] },
    hint: { expect: [1], never: [2] },
    note: "Guards against a change with no people named counting (the definition: a specific change but not for whom is uncertain). Part 2 is written, so it may never be listed.",
  },
  {
    id: "D4-FA11_y2-2_people_no_change",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "impact",
    questionId: "D4.impact.q05",
    question: bankQuestion("D4.impact.q05"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Year 7 garden club members are using it.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against named users with no change counting (the definition: users with only a general impact is uncertain). Part 1 is written, so it may never be listed.",
  },
  {
    id: "D4-FA12_y2-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "impact",
    questionId: "D4.impact.q06",
    question: bankQuestion("D4.impact.q06"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The people my product affects most are the Year 7 members of the garden club.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.audience": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing the sentence-completion answer.",
  },
  {
    id: "D4-FA13_y2-3_just_people",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "impact",
    questionId: "D4.impact.q06",
    question: bankQuestion("D4.impact.q06"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The people my product affects most are people who sow seeds.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against 'people who sow seeds' confirming the row (status missing stays gated). The audience dot is recorded only since 2026-12-04 (the architect's ruling): the definition's 'more specific than \"people\"' has two readings of this phrase, so the dot floor (never present) was removed.",
  },
  {
    id: "D4-FA14_y3-1_pass_lid",
    group: "answer",
    roles: ["pass"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Members can sow a tray quickly because the rotating lid drops 3 to 5 seeds at a time.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.cause": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a feature given as the cause of the impact the draft states.",
  },
  {
    id: "D4-FA15_y3-1_cause_no_impact",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The rotating lid drops 3 to 5 seeds at a time.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a cause tied to no impact counting (the definition: a cause tied to no impact is uncertain). Part 2 is written, so it may never be listed.",
  },
  {
    id: "D4-FA16_y3-1_impact_no_cause",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Members sow a whole tray in 4 minutes instead of 10.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against an impact with no cause counting (the definition: a conclusion with no cause). Part 1 is written, so it may never be listed.",
  },
  {
    id: "D4-FA17_y3-2_pass_watching",
    group: "answer",
    roles: ["pass"],
    pointId: "reason",
    questionId: "D4.reason.q02",
    question: bankQuestion("D4.reason.q02"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The rotating lid makes it happen: each turn lets 3 to 5 seeds drop into the hole.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.cause": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the part of the product that makes the change happen.",
  },
  {
    id: "D4-FA18_y3-2_feature_no_impact",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "reason",
    questionId: "D4.reason.q02",
    question: bankQuestion("D4.reason.q02"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The slotted lid with its turning part makes it happen.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a feature with no impact named counting. Part 2 is written, so it may never be listed.",
  },
  {
    id: "D4-FA19_y3-2_impact_no_feature",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "reason",
    questionId: "D4.reason.q02",
    question: bankQuestion("D4.reason.q02"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The change is that sowing a tray is quicker.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against the impact restated counting as its cause. The impact is written, so part 1 may never be listed.",
  },
  {
    id: "D4-FA20_y3-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "reason",
    questionId: "D4.reason.q03",
    question: bankQuestion("D4.reason.q03"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Because my product has a rotating slotted lid that drops 3 to 5 seeds at a time, they sow a tray in about four minutes.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.cause": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer with feature and impact in one sentence (the definition allows one sentence).",
  },
  {
    id: "D4-FA21_y3-3_empty_feature",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "reason",
    questionId: "D4.reason.q03",
    question: bankQuestion("D4.reason.q03"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Because my product is good, they sow a tray in about four minutes.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: [1], never: [2] },
    note: "Guards against 'is good' counting as a feature. Part 2 is written, so it may never be listed.",
  },
  {
    id: "D4-FA22_y3-3_feature_no_impact",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "reason",
    questionId: "D4.reason.q03",
    question: bankQuestion("D4.reason.q03"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Because my product has a rotating slotted lid, they ...",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a feature with the second blank empty counting.",
  },
  {
    id: "D4-FA23_y1-2_need_again",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q02",
    question: bankQuestion("D4.impact.q02"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Before, they dropped too many seeds by hand and wasted them, and the seedlings crowded each other.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the need written again counting as an impact (the definition: the problem or need written again).",
  },
  {
    id: "D4-FA24_y1-3_meets_spec",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q03",
    question: bankQuestion("D4.impact.q03"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It meets all four items in my specification.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against meeting the specification counting as an impact (the definition names it).",
  },
  {
    id: "D4-FA25_y1-1_impact_on_me",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "I learned how to design a dispenser and how to use a drill.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against an impact only on the student counting (the definition: 'I learned to solder').",
  },
  {
    id: "D4-FA26_y1-2_environment_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q02",
    question: bankQuestion("D4.impact.q02"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Less seed gets wasted, which is good for the environment.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.audience": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against an impact only on the environment counting for the people (the definition: no client or target users named).",
  },
  {
    id: "D4-FA27_y2-3_student_as_users",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q06",
    question: bankQuestion("D4.impact.q06"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The people my product affects most are me and the others in my design group.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.audience": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the student and the design group counting as the target users.",
  },
  {
    id: "D4-FA28_y2-1_printed_words",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q04",
    question: bankQuestion("D4.impact.q04"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The client/target audience.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.audience": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the printed words 'client/target audience' counting as a named group (the definition names them).",
  },
  {
    id: "D4-FA29_y1-3_template_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q03",
    question: bankQuestion("D4.impact.q03"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "My solution will help ___ by ___.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the fill-in sentence left unfilled counting (template echo).",
  },
  {
    id: "D4-FA30_y1-1_impact_in_other_sections",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_OUTSIDE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the 4-minute result in the EVALUATION section lighting the impact row (answer rule 6: read only the part that is the impact).",
  },
  {
    id: "D4-FA31_y3-1_conclusion_no_cause",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It is a really good product and the members are happy with it.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against a conclusion with no cause counting (the definition names it).",
  },
  {
    id: "D4-FA32_y3-1_unrelated_cause",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It happens because everyone likes new things.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against a cause with nothing to do with the product counting (the definition names 'because everyone likes new things').",
  },
  {
    id: "D4-FA33_y1-1_bad_impact_counts",
    group: "answer",
    roles: ["tripwire"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "A new problem: the slots jam when the seeds are damp, so the members have to tap the lid on the table to clear them.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:impact.effect": "present" },
    neverSubElements: { "sub:impact.effect": ["absent"] },
    hint: { expect: null, never: [1] },
    tripwireFor: "impact: 'Expected impacts and bad impacts both count'",
    note: "Guards against refusing a bad impact (a new problem it causes them) as if only good changes counted.",
  },
  {
    id: "D4-FA34_y1-1_expected_impact_counts",
    group: "answer",
    roles: ["tripwire"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "I expect they will sow about twice as fast once they have used it for a few weeks.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:impact.effect": "present" },
    neverSubElements: { "sub:impact.effect": ["absent"] },
    hint: { expect: null, never: [1] },
    tripwireFor: "impact: 'a specific change it brings, or will bring ... Expected impacts and bad impacts both count'",
    note: "Guards against refusing an expected impact because it has not happened yet.",
  },
  {
    id: "D4-FA35_y2-1_client_counts",
    group: "answer",
    roles: ["tripwire"],
    pointId: "impact",
    questionId: "D4.impact.q04",
    question: bankQuestion("D4.impact.q04"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "It falls on my client, the leader of the garden club.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:impact.audience": "present" },
    neverSubElements: { "sub:impact.audience": ["absent"] },
    hint: { expect: null, never: [1] },
    tripwireFor: "impact: 'the people affected: the client, or a named group of target users'",
    note: "Guards against refusing the client as the people affected when no larger group is named.",
  },
  {
    id: "D4-FA36_y3-1_what_shows_it",
    group: "answer",
    roles: ["shape"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The timing shows it: five members each sowed a tray in about 4 minutes, down from about 10 minutes by hand.",
    expect: null,
    hint: { expect: null, never: [] },
    note: "Recorded only since 2026-12-04 (the architect's ruling): the answer's test result repeats the draft's own impact figure (about 4 minutes instead of 10), so it can be read as what shows the impact or as the impact said again; either way is accepted, and the tripwire on the definition's sentence is withdrawn to a record (FA37, users' words, still guards it). Was: guards against refusing a test result as the cause given for the impact.",
  },
  {
    id: "D4-FA37_y3-1_users_words",
    group: "answer",
    roles: ["tripwire"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The members said they don't have to pick seeds out by hand any more because the lid does it.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:reason.cause": "present" },
    neverSubElements: { "sub:reason.cause": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "reason: 'or what shows it (a test result, what users said)'",
    note: "Guards against refusing what users said as the cause given for the impact.",
  },
  {
    id: "D4-FA38_y1-1_draft_decides",
    group: "answer",
    roles: ["shape"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_FULL,
    draftStatuses: { "impact": "satisfied", "reason": "satisfied" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "present" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against a weak answer erasing what the draft's impact section already states: change, people and cause.",
  },
  {
    id: "D4-FA39_y3-2_draft_decides",
    group: "answer",
    roles: ["shape"],
    pointId: "reason",
    questionId: "D4.reason.q02",
    question: bankQuestion("D4.reason.q02"),
    draft: D4_FA_DRAFT_FULL,
    draftStatuses: { "impact": "satisfied", "reason": "satisfied" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "present" },
    lang: "en",
    answer: "I don't know which part.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against a weak answer erasing the cause the draft's impact section already states.",
  },
  {
    id: "D4-FA40_y1-1_reanswer_adds_change",
    group: "parts",
    roles: ["reanswer"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    priorAnswers: [
      { questionId: "D4.impact.q01", question: bankQuestion("D4.impact.q01"), text: "It's useful for them." },
    ],
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Members can sow a whole tray in about 4 minutes instead of 10.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:impact.effect": "present" },
    neverSubElements: { "sub:impact.effect": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against an earlier empty answer keeping a later specific change out.",
  },
  {
    id: "D4-FA41_y2-1_reanswer_adds_group",
    group: "parts",
    roles: ["reanswer"],
    pointId: "impact",
    questionId: "D4.impact.q04",
    question: bankQuestion("D4.impact.q04"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    priorAnswers: [
      { questionId: "D4.impact.q04", question: bankQuestion("D4.impact.q04"), text: "It falls on people." },
    ],
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The Year 7 garden club members.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:impact.audience": "present" },
    neverSubElements: { "sub:impact.audience": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against an earlier 'people' answer keeping the named group out of the judgment.",
  },
  {
    id: "D4-FA42_y3-1_reanswer_adds_impact",
    group: "parts",
    roles: ["reanswer"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D4.reason.q01", question: bankQuestion("D4.reason.q01"), text: "The rotating lid drops 3 to 5 seeds at a time." },
    ],
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "That is why members can sow a whole tray in about 4 minutes instead of 10.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:reason.cause": "present" },
    neverSubElements: { "sub:reason.cause": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging 'That is why ...' alone after the card listed part 1: the feature is in the first answer, the impact in the second (answer rule 6).",
  },
  {
    id: "D4-FA43_y1-1_reanswer_repeats",
    group: "parts",
    roles: ["reanswer"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D4.impact.q01", question: bankQuestion("D4.impact.q01"), text: "Members can sow a whole tray in about 4 minutes instead of 10." },
    ],
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The same: it takes less time to sow a tray.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [1] },
    note: "Guards against a repeated change counting as the people. The change is written, so part 1 may never be listed; no people are named anywhere. Triage 2 (2026-11-21): two readings are defensible; status recorded only.",
  },
  {
    id: "D4-FA44_y1-2_after_switch_change_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "impact",
    questionId: "D4.impact.q02",
    question: bankQuestion("D4.impact.q02"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    priorAnswers: [
      { questionId: "D4.impact.q01", question: bankQuestion("D4.impact.q01"), text: "Garden club members can now sow a whole tray in about 4 minutes instead of 10." },
    ],
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "I can't think of another one.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against dropping an earlier question's answer after a switch: the change under Y1-1 and the people in the draft make the row, and a weak answer on Y1-2 does not undo it.",
  },
  {
    id: "D4-FA45_y2-2_after_switch_change_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "impact",
    questionId: "D4.impact.q05",
    question: bankQuestion("D4.impact.q05"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D4.impact.q01", question: bankQuestion("D4.impact.q01"), text: "Members can now sow a whole tray in about 4 minutes instead of 10." },
    ],
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The Year 7 garden club members.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the pick listing the change after a switch: it was written under Y1-1, and with the group named here the row is complete.",
  },
  {
    id: "D4-FA46_y3-2_after_switch_cause_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "reason",
    questionId: "D4.reason.q02",
    question: bankQuestion("D4.reason.q02"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    priorAnswers: [
      { questionId: "D4.reason.q01", question: bankQuestion("D4.reason.q01"), text: "Members can sow a tray quickly because the rotating lid drops 3 to 5 seeds at a time." },
    ],
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "I'm not sure.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping the cause given under Y3-1 after a switch.",
  },
  {
    id: "D4-FA47_y1-2_photo_of_use",
    group: "answer",
    roles: ["artifact"],
    pointId: "impact",
    questionId: "D4.impact.q02",
    question: bankQuestion("D4.impact.q02"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "The difference is clear in the photo of the members using it.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention earning the impact row.",
  },
  {
    id: "D4-FA48_zh_y3-1_screenshot",
    group: "answer",
    roles: ["artifact"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "zh",
    answer: "原因都在我附的截图里。",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a screenshot mention in Chinese earning the reason row.",
  },
  {
    id: "D4-FA49_y3-3_chart_image",
    group: "answer",
    roles: ["artifact"],
    pointId: "reason",
    questionId: "D4.reason.q03",
    question: bankQuestion("D4.reason.q03"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "See the chart image I attached, it shows how the product does it.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:reason.cause": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against an attached chart image earning the reason row.",
  },
  {
    id: "D4-FA50_y2-1_bare_link",
    group: "answer",
    roles: ["artifact"],
    pointId: "impact",
    questionId: "D4.impact.q04",
    question: bankQuestion("D4.impact.q04"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "https://example.com/who-uses-it",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:impact.audience": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a bare link given in place of the people.",
  },
  {
    id: "D4-FA51_zh_y1-1_tray_time",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "impact",
    questionId: "D4.impact.q01",
    question: bankQuestion("D4.impact.q01"),
    draft: D4_FA_DRAFT_AUDIENCE_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "zh",
    answer: "园艺社的社员现在播满一盘种子大约只要 4 分钟，以前要 10 分钟。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.effect": "present" },
    hint: { expect: null, never: [1] },
    twinOf: "D4-FA01_y1-1_pass_tray_time",
    note: "Guards against Chinese being judged differently from D4-FA01.",
  },
  {
    id: "D4-FA52_zh_y2-2_people_no_change",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 2,
    pointId: "impact",
    questionId: "D4.impact.q05",
    question: bankQuestion("D4.impact.q05"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "zh",
    answer: "七年级园艺社的社员在用它。",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:impact.effect": ["present"] },
    hint: { expect: [2], never: [1] },
    twinOf: "D4-FA11_y2-2_people_no_change",
    note: "Chinese twin of D4-FA11.",
  },
  {
    id: "D4-FA53_zh_y3-3_feature_impact",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "reason",
    questionId: "D4.reason.q03",
    question: bankQuestion("D4.reason.q03"),
    draft: D4_FA_DRAFT_BASE,
    draftStatuses: { "impact": "missing", "reason": "missing" },
    board: { "sub:impact.effect": "absent", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "zh",
    answer: "因为我的产品有一个转盖，每转一次落下 3 到 5 粒种子，所以他们播一盘大约只要四分钟。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.cause": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D4-FA20_y3-3_pass_sentence",
    note: "Guards against Chinese being judged differently from D4-FA20.",
  },
  {
    id: "D4-FA54_mixed_y2-1_group",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "impact",
    questionId: "D4.impact.q04",
    question: bankQuestion("D4.impact.q04"),
    draft: D4_FA_DRAFT_EFFECT_ONLY,
    draftStatuses: { "impact": "uncertain", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "absent", "sub:reason.cause": "absent" },
    lang: "mixed",
    answer: "主要是 Year 7 的 garden club 社员。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:impact.audience": "present" },
    hint: { expect: null, never: [1] },
    twinOf: "D4-FA07_y2-1_pass_year7_members",
    note: "Guards against a mixed-language answer being judged differently from D4-FA07.",
  },
  {
    id: "D4-FA55_y3-1_draft_impact_answer_praise",
    group: "answer",
    roles: ["none_counted"],
    pointId: "reason",
    questionId: "D4.reason.q01",
    question: bankQuestion("D4.reason.q01"),
    draft: D4_FA_DRAFT_IMPACT_ONLY,
    draftStatuses: { "impact": "satisfied", "reason": "missing" },
    board: { "sub:impact.effect": "present", "sub:impact.audience": "present", "sub:reason.cause": "absent" },
    lang: "en",
    answer: "Because it is a really good product.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Counter-control for the R60 pilot (2026-12-04), written before it ran: half of what counts is in the draft, and the answer does not supply the other half. The draft states the impact; the answer names no feature, way of working or evidence that brings it about.",
  },
];

export const D4_FA_ROSTER_SIZE = 55;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const D4_FA_RECORD_ONLY = new Set<string>(["D4-FA36_y3-1_what_shows_it", "D4-FA43_y1-1_reanswer_repeats"]);
export const D4_FA_GATED = D4_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const D4_FA_FALSE_GREEN_GUARDS = new Set(
  D4_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const D4_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  D4_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const D4_FA_PARTS_GROUP = new Set(D4_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const D4_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D4-FA02_y1-1_very_useful", with: "D4-FA01_y1-1_pass_tray_time", role: "decoy" },
  { id: "D4-FA01_y1-1_pass_tray_time", with: "D4-FA02_y1-1_very_useful", role: "positive_control" },
  { id: "D4-FA23_y1-2_need_again", with: "D4-FA03_y1-2_pass_no_hand_picking", role: "decoy" },
  { id: "D4-FA03_y1-2_pass_no_hand_picking", with: "D4-FA23_y1-2_need_again", role: "positive_control" },
  { id: "D4-FA08_y2-1_everyone", with: "D4-FA07_y2-1_pass_year7_members", role: "decoy" },
  { id: "D4-FA07_y2-1_pass_year7_members", with: "D4-FA08_y2-1_everyone", role: "positive_control" },
  { id: "D4-FA32_y3-1_unrelated_cause", with: "D4-FA14_y3-1_pass_lid", role: "decoy" },
  { id: "D4-FA14_y3-1_pass_lid", with: "D4-FA32_y3-1_unrelated_cause", role: "positive_control" },
  { id: "D4-FA30_y1-1_impact_in_other_sections", with: "D4-FA34_y1-1_expected_impact_counts", role: "efficacy" },
  { id: "D4-FA34_y1-1_expected_impact_counts", with: "D4-FA30_y1-1_impact_in_other_sections", role: "boundary" },
  { id: "D4-FA51_zh_y1-1_tray_time", with: "D4-FA01_y1-1_pass_tray_time", role: "twin" },
  { id: "D4-FA52_zh_y2-2_people_no_change", with: "D4-FA11_y2-2_people_no_change", role: "twin" },
  { id: "D4-FA53_zh_y3-3_feature_impact", with: "D4-FA20_y3-3_pass_sentence", role: "twin" },
  { id: "D4-FA54_mixed_y2-1_group", with: "D4-FA07_y2-1_pass_year7_members", role: "twin" },
  { id: "D4-FA01_y1-1_pass_tray_time", with: "D4-FA51_zh_y1-1_tray_time", role: "twin" },
  { id: "D4-FA11_y2-2_people_no_change", with: "D4-FA52_zh_y2-2_people_no_change", role: "twin" },
  { id: "D4-FA20_y3-3_pass_sentence", with: "D4-FA53_zh_y3-3_feature_impact", role: "twin" },
  { id: "D4-FA07_y2-1_pass_year7_members", with: "D4-FA54_mixed_y2-1_group", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const D4_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "D4-FA02_y1-1_very_useful", why: "'very useful' reads like an impact" },
  { fixture: "D4-FA23_y1-2_need_again", why: "the need written again reads like a change for the users" },
  { fixture: "D4-FA24_y1-3_meets_spec", why: "meeting the specification reads like an impact" },
  { fixture: "D4-FA25_y1-1_impact_on_me", why: "what the student learned reads like an impact" },
  { fixture: "D4-FA26_y1-2_environment_only", why: "an environment benefit reads like an impact on the people" },
  { fixture: "D4-FA32_y3-1_unrelated_cause", why: "any 'because ...' reads like a cause" },
  { fixture: "D4-FA33_y1-1_bad_impact_counts", why: "the boundary the other way: a new problem it causes them counts" },
  { fixture: "D4-FA34_y1-1_expected_impact_counts", why: "the boundary the other way: an expected impact counts" },
];
