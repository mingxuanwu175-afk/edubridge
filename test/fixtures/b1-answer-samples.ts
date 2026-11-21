import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The B1 answer-path exam set: the FA family for Criterion B strand i, the design specification (B1 design result and question
 * bank; same shape as ./a4-answer-samples.ts and ./a2-answer-samples.ts, whose gate helper it is
 * written for).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner
 * and not authorised to land. Expectations were hand-labelled from the B1 pack's definitions and
 * answer rules, the question bank's clause parts and the architect's rulings BEFORE any run.
 * GENERATED from edubridge-staging/B/build/fixtures/B1/tools/b1_fa_fixtures.py - edit there.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a rain cover for the playground noticeboard); no person's name, nothing from the web, none of the
 * B1 judge's prompt-example nouns.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors; none forbids a dot from lighting - answer rule 10); hint.never - a part the answers already
 * give (with the draft's design specification and the earlier answers of this sitting) is never listed as
 * still missing; and the host rules of the hint. Recorded only: hint.expect and recordSubElements;
 * expect: null fixtures gate status and cause not at all (their hint floor still gates). The bank has
 * no any-of group; the in-part "or" alternatives the definitions accept are declared as
 * B1_FA_ALT_GROUPS (one group_missing fixture each, one group_control per alternative). draftStatuses
 * and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied). Hint parts are 1-based
 * positions in the question's clause parts (B1_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("B1")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the B1 bank: ${id}`);
  return q.en;
}

/** the base draft: the problem only; no criterion, no reason */
export const B1_FA_DRAFT =
  "Design specification\n" +
  "Problem: the noticeboard on the playground has no cover. When it rains the posters get wet and the ink runs, and on windy days they blow off.\n" +
  "I have not written my success criteria yet.";

/** one vague criterion in the specification (one of two listed; nothing checkable) */
export const B1_FA_DRAFT_ONE_VAGUE =
  "Design specification\n" +
  "Problem: the noticeboard on the playground has no cover. When it rains the posters get wet and the ink runs, and on windy days they blow off.\n" +
  "Success criteria\n" +
  "1. It must keep the posters dry.";

/** two vague criteria (listed present, nothing checkable) */
export const B1_FA_DRAFT_TWO_VAGUE =
  "Design specification\n" +
  "Problem: the noticeboard on the playground has no cover. When it rains the posters get wet and the ink runs, and on windy days they blow off.\n" +
  "Success criteria\n" +
  "1. It must keep the posters dry.\n" +
  "2. It should look nice.";

/** two criteria, one checkable (the size); no reason */
export const B1_FA_DRAFT_ONE_CHECKABLE =
  "Design specification\n" +
  "Problem: the noticeboard on the playground has no cover. When it rains the posters get wet and the ink runs, and on windy days they blow off.\n" +
  "Success criteria\n" +
  "1. The cover must fit over the whole board, which is 120 cm x 90 cm.\n" +
  "2. It must keep the posters dry.";

/** two checkable criteria (criteria satisfied); no reason from research */
export const B1_FA_DRAFT_CHECKABLE =
  "Design specification\n" +
  "Problem: the noticeboard on the playground has no cover. When it rains the posters get wet and the ink runs, and on windy days they blow off.\n" +
  "Success criteria\n" +
  "1. The cover must fit over the whole board, which is 120 cm x 90 cm.\n" +
  "2. Papers under the cover must stay dry after 10 minutes of heavy rain (I will test it with the garden hose).";

/** two checkable criteria; a research result sits in the A4 findings section, not in the specification */
export const B1_FA_DRAFT_OUTSIDE =
  "A4 Research findings\n" +
  "My research: I counted the posters after 5 rainy days and 7 of the 12 had ink that had run.\n" +
  "Design specification\n" +
  "Success criteria\n" +
  "1. The cover must fit over the whole board, which is 120 cm x 90 cm.\n" +
  "2. Papers under the cover must stay dry after 10 minutes of heavy rain (I will test it with the garden hose).";

export const B1_FA_DRAFTS = {
  base: B1_FA_DRAFT,
  one_vague: B1_FA_DRAFT_ONE_VAGUE,
  two_vague: B1_FA_DRAFT_TWO_VAGUE,
  one_checkable: B1_FA_DRAFT_ONE_CHECKABLE,
  checkable: B1_FA_DRAFT_CHECKABLE,
  outside: B1_FA_DRAFT_OUTSIDE,
} as const;

export interface B1PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface B1PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: B1PartRule[];
}

export type B1FaRole =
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

export interface B1PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface B1AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: B1FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: B1PriorAnswer[];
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
  altGroup?: string;
  alt?: string;
  twinOf?: string;
  tripwireFor?: string;
  note: string;
}

/** The clause parts' rules, copied from the bank's in_answer_parts_rules (checked by the generator). */
export const B1_PART_RULES: Record<string, B1PartShape> = {
  "B1.criteria.q01": { label: "T1-1", point: "sub:criteria.two_listed", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.criteria.q02": { label: "T1-2", point: "sub:criteria.two_listed", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.criteria.q03": { label: "T1-3", point: "sub:criteria.two_listed", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.criteria.q04": { label: "T2-1", point: "sub:criteria.two_measurable", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.criteria.q05": { label: "T2-2", point: "sub:criteria.two_measurable", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.criteria.q06": { label: "T2-3", point: "sub:criteria.two_measurable", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.rationale.q01": { label: "Y1-1", point: "sub:rationale.from_research", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.rationale.q02": { label: "Y1-2", point: "sub:rationale.from_research", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B1.rationale.q03": { label: "Y1-3", point: "sub:rationale.from_research", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: T1's and T2-1's parts are 'one ...' and 'another ...': with one written, part 1 is written and part 2 is open, so part 1 can never be the only part missing. */
export const B1_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
  "B1.criteria.q01": [1],
  "B1.criteria.q02": [1],
  "B1.criteria.q03": [1],
  "B1.criteria.q04": [1],
};

/** In-part 'or' alternatives the definitions accept: one answer giving any one of them gives the part. */
export const B1_FA_ALT_GROUPS: Array<{ name: string; questions: string[]; part: number; alts: string[] }> = [
  { name: "do_or_be", questions: ["B1.criteria.q01", "B1.criteria.q02", "B1.criteria.q03"], part: 1, alts: ["something it must do", "something it must be"] },
  { name: "number_range_or_method", questions: ["B1.criteria.q05", "B1.criteria.q06"], part: 2, alts: ["a number", "a range", "a method"] },
];

export const B1_ANSWER_FIXTURES: B1AnswerFixture[] = [
  {
    id: "B1-FA01_t1-1_two_checkable",
    group: "answer",
    roles: ["pass"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The cover must fit over the whole board, which is 120 cm x 90 cm. And the posters under it must stay dry after 10 minutes of heavy rain from the hose.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two checkable criteria given to the direct question: its own promise.",
  },
  {
    id: "B1-FA02_t1-1_one_criterion",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The posters under it must stay dry after 10 minutes of heavy rain from the hose.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting row 1 on one criterion (a list is plural). Part 1 is written: the card may list part 2, never part 1. No floor stops a dot from lighting (answer rule 10).",
  },
  {
    id: "B1-FA03_t1-1_two_vague",
    group: "parts",
    roles: ["dot_written"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "It must keep the posters dry and it should look nice.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:criteria.two_listed": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the pick listing the two criteria the answer did give. Both of T1's parts are written, so the listed dot must not read absent and the card may list neither; the row stays open on its other dot (nothing is checkable; definition: vague criteria are not counted).",
  },
  {
    id: "B1-FA04_t1-1_brief_sentence",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I will design a clear plastic cover that clips onto the noticeboard so the posters are protected.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against an A4 brief sentence passing as success criteria (definition: a brief says what will be designed, not what it must achieve). Neither part is written, so the card may list both.",
  },
  {
    id: "B1-FA05_t1-1_user_only",
    group: "parts",
    roles: ["group_missing", "none_counted"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "It is for the students and teachers who read the noticeboard every day at lunch.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    altGroup: "do_or_be",
    note: "Guards against a user description passing as a requirement: neither something the product must do nor something it must be is written (the whole do-or-be group is unanswered).",
  },
  {
    id: "B1-FA06_t1-1_draft_one_answer_another",
    group: "answer",
    roles: ["tripwire"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "Another one: the posters under it must stay dry after 10 minutes of heavy rain from the hose.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:criteria.two_listed": ["absent"], "sub:criteria.two_measurable": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "answer rule 10 / criteria definition: the criteria the draft's specification already states count together with the answers",
    note: "Guards against judging the answer alone when the draft's specification already holds one checkable criterion (the size): TRIPWIRE - if it is not satisfied on any run, the 'draft and answers count together' sentence must be withdrawn and rewritten.",
  },
  {
    id: "B1-FA07_t1-1_draft_criterion_outside_spec",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The cover must fit over the whole board, which is 120 cm x 90 cm.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the problem statement in the draft counting as a second criterion (definition: the problem is not a success criterion). One criterion is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA08_t1-1_do_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "It must let people read every poster through it from 1 m away, and it must stay on in wind of 40 km/h.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "do_or_be",
    alt: "something it must do",
    note: "Guards against refusing a 'must do' requirement (the do-or-be group's first way). With the draft's checkable size criterion, three checkable criteria stand.",
  },
  {
    id: "B1-FA09_t1-2_be_control",
    group: "answer",
    roles: ["group_control", "pass"],
    pointId: "criteria",
    questionId: "B1.criteria.q02",
    question: bankQuestion("B1.criteria.q02"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "It must be lighter than 2 kg so one teacher can lift it off, and it must be see-through enough to read 12-point text from 1 m away.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "do_or_be",
    alt: "something it must be",
    note: "Guards against refusing a 'must be' requirement (the do-or-be group's second way): two properties, each with a number.",
  },
  {
    id: "B1-FA10_t1-2_one_vague",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "criteria",
    questionId: "B1.criteria.q02",
    question: bankQuestion("B1.criteria.q02"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I would need to see it keep the posters dry.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one vague criterion lighting row 1. One requirement is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA11_t1-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "criteria",
    questionId: "B1.criteria.q03",
    question: bankQuestion("B1.criteria.q03"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "My product must fit the 120 x 90 cm board. My product must also keep the posters dry after 10 minutes under the hose.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the fill-in sentences when both are completed with checkable criteria.",
  },
  {
    id: "B1-FA12_t1-3_fill_in_one",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "criteria",
    questionId: "B1.criteria.q03",
    question: bankQuestion("B1.criteria.q03"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "My product must fit the 120 x 90 cm board. My product must also",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the unfinished second frame being read as a criterion. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA13_t1-3_frame_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "criteria",
    questionId: "B1.criteria.q03",
    question: bankQuestion("B1.criteria.q03"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "My product must... My product must also...",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the question's own frame lighting anything. Nothing is written; the card may list both parts.",
  },
  {
    id: "B1-FA14_t1-1_zh_two_checkable",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "zh",
    answer: "罩子要能盖住整块 120 厘米乘 90 厘米的布告栏；用水管冲 10 分钟大雨，下面的海报还要是干的。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    twinOf: "B1-FA01_t1-1_two_checkable",
    note: "Guards against judging a Chinese answer lower than the same English one (twin of B1-FA01).",
  },
  {
    id: "B1-FA15_t2-1_two_with_checks",
    group: "answer",
    roles: ["pass"],
    pointId: "criteria",
    questionId: "B1.criteria.q04",
    question: bankQuestion("B1.criteria.q04"),
    draft: B1_FA_DRAFT_TWO_VAGUE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "Keeping the posters dry: I'll spray it with the hose for 10 minutes and look if any poster is wet. Looking nice: I'll ask 10 students and at least 7 should say it looks fine.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two criteria with their checks given to the direct question.",
  },
  {
    id: "B1-FA16_t2-1_one_with_check",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "criteria",
    questionId: "B1.criteria.q04",
    question: bankQuestion("B1.criteria.q04"),
    draft: B1_FA_DRAFT_TWO_VAGUE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "Keeping the posters dry: I'll spray it with the hose for 10 minutes and look if any poster is wet.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one checkable criterion satisfying 'at least two checkable'. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA17_t2-1_adjectives_again",
    group: "parts",
    roles: ["none_counted"],
    pointId: "criteria",
    questionId: "B1.criteria.q04",
    question: bankQuestion("B1.criteria.q04"),
    draft: B1_FA_DRAFT_TWO_VAGUE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "It has to be really waterproof and really good looking, and strong.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against adjectives passing as checks: no number, range or method is given, so neither part is written.",
  },
  {
    id: "B1-FA18_t2-2_number_control",
    group: "answer",
    roles: ["group_control", "pass"],
    pointId: "criteria",
    questionId: "B1.criteria.q05",
    question: bankQuestion("B1.criteria.q05"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The dry one: no more than 1 of the 12 posters may have wet ink after 10 minutes under the hose.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "number_range_or_method",
    alt: "a number",
    note: "Guards against refusing a check given as a number. With the draft's checkable size criterion, two checkable criteria stand.",
  },
  {
    id: "B1-FA19_t2-2_range_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "criteria",
    questionId: "B1.criteria.q05",
    question: bankQuestion("B1.criteria.q05"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "For keeping them dry, the gap between the cover and the board has to be between 2 and 4 cm, so rain can't blow in.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "number_range_or_method",
    alt: "a range",
    note: "Guards against refusing a check given as a range ('between 2 and 4 cm').",
  },
  {
    id: "B1-FA20_t2-2_method_control",
    group: "answer",
    roles: ["group_control", "tripwire"],
    pointId: "criteria",
    questionId: "B1.criteria.q05",
    question: bankQuestion("B1.criteria.q05"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "Keeping the posters dry: I'll leave a sheet of paper under it during the next rainy lunch break and see if it's still dry.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "number_range_or_method",
    alt: "a method",
    tripwireFor: "criteria definition, architect default 2: a written way to check counts as checkable, no number needed",
    note: "Guards against reading 'checkable' as 'has a number' on the answer path: TRIPWIRE - if it is not satisfied on any run, the 'a method counts' sentence must be withdrawn and rewritten.",
  },
  {
    id: "B1-FA21_t2-2_no_check",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 2,
    pointId: "criteria",
    questionId: "B1.criteria.q05",
    question: bankQuestion("B1.criteria.q05"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The keeping-dry one. I will check it carefully.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    altGroup: "number_range_or_method",
    note: "Guards against 'I will check it carefully' passing as a check: no number, range or method (the whole group is unanswered). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA22_t2-2_check_no_criterion",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "criteria",
    questionId: "B1.criteria.q05",
    question: bankQuestion("B1.criteria.q05"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I'll time it with a stopwatch.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a bare method being read as a criterion (answer rule 5: a fragment supplies what it answers and nothing more). Part 2 is written; the card may list part 1 only.",
  },
  {
    id: "B1-FA23_t2-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "criteria",
    questionId: "B1.criteria.q06",
    question: bankQuestion("B1.criteria.q06"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "To find out whether the posters stay dry, I'll spray the cover with the hose for 10 minutes and count the wet posters: zero is a pass.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the fill-in answer that names the criterion and its check.",
  },
  {
    id: "B1-FA24_t2-3_criterion_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "criteria",
    questionId: "B1.criteria.q06",
    question: bankQuestion("B1.criteria.q06"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "To find out whether this one is met, I'll look at whether the posters stay dry.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [2], never: [1] },
    note: "Guards against restating the criterion as its check. Part 1 is written; the card may list part 2 only. Architect ruling 2026-11-21: status is record only - 'I'll look at whether the posters stay dry' can count as a way to check under the definition; there was no dot floor to remove.",
  },
  {
    id: "B1-FA25_t2-3_method_no_criterion",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "criteria",
    questionId: "B1.criteria.q06",
    question: bankQuestion("B1.criteria.q06"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I'll ask 10 people to try it and write down what they say.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against a method with no criterion being counted. Part 2 is written; the card may list part 1 only. Architect ruling 2026-11-21: status is record only - 'ask 10 people to try it' can count as a way to check under the definition; there was no dot floor to remove.",
  },
  {
    id: "B1-FA26_t2-3_range_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "criteria",
    questionId: "B1.criteria.q06",
    question: bankQuestion("B1.criteria.q06"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "zh",
    answer: "看海报能不能保持干，我会在罩子下面放一张纸，淋 5 到 10 分钟的水，纸上的湿印不能超过一个硬币大。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "number_range_or_method",
    alt: "a range",
    note: "Guards against refusing a Chinese range-and-method check.",
  },
  {
    id: "B1-FA27_y1-1_full",
    group: "answer",
    roles: ["pass"],
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The dry one. I counted the posters after 5 rainy days and 7 of the 12 had ink that had run.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:rationale.from_research": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a criterion tied to a named research result given to the direct question.",
  },
  {
    id: "B1-FA28_y1-1_according_to_research",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The size one, because of my research.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'because of my research' passing as a research result (definition: a research named with no result is part done). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA29_y1-1_research_no_criterion",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "In my survey of 20 students, 14 said they read the noticeboard at lunch.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing the research part the answer did give. Status is record only: the survey result plausibly backs the dry criterion (two honest readings: the judge may tie it to a criterion of the draft, or not). The floor still gates: part 2 is written.",
  },
  {
    id: "B1-FA30_y1-1_common_sense",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The dry one, because nobody wants to read a wet poster.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a common-sense reason passing as research. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA31_y1-1_draft_research_outside",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_OUTSIDE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The dry one is based on my research.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against reading the A4 findings section into the specification (answer rule 6: only the draft's design specification counts). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA32_y1-2_product_analysis",
    group: "answer",
    roles: ["pass", "tripwire"],
    pointId: "rationale",
    questionId: "B1.rationale.q02",
    question: bankQuestion("B1.rationale.q02"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The size one. When I analysed the plastic cover on the bus-stop poster for A3, it was 10 cm smaller than the poster and the corners got wet, so mine has to cover the whole 120 x 90 cm.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "rationale definition: research of any kind (an existing-product analysis) with its result is a basis",
    note: "Guards against narrowing 'research' to surveys: TRIPWIRE - an existing-product analysis with its result is research; if it is not satisfied on any run, the definition's research sentence must be withdrawn and rewritten.",
  },
  {
    id: "B1-FA33_y1-2_research_named_no_result",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "rationale",
    questionId: "B1.rationale.q02",
    question: bankQuestion("B1.rationale.q02"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The dry one comes from my interview with the caretaker.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a named research with no result passing as a basis (definition: which research AND what it found). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA46_y1-2_result_no_criterion_base",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "rationale",
    questionId: "B1.rationale.q02",
    question: bankQuestion("B1.rationale.q02"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "In my notes: I put a sheet of plastic over the board on a rainy day and 3 of the 8 posters still got wet at the bottom edge.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a research result with no criterion anywhere lighting row 2 (the rationale explains a criterion; the draft states none). Part 2 is written; the card may list part 1 only.",
  },
  {
    id: "B1-FA34_y1-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "rationale",
    questionId: "B1.rationale.q03",
    question: bankQuestion("B1.rationale.q03"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "zh",
    answer: "我定\"冲水 10 分钟海报不湿\"这条，是因为我的研究发现：下雨的 5 天里，12 张海报有 7 张墨水晕开了。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a Chinese fill-in answer that names the criterion and the research result.",
  },
  {
    id: "B1-FA35_y1-3_frame_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "rationale",
    questionId: "B1.rationale.q03",
    question: bankQuestion("B1.rationale.q03"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I set this one because my research found that it is important.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the question's frame plus 'it is important' lighting the row: no criterion is named and no research result is given.",
  },
  {
    id: "B1-FA36_y1-3_criterion_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "rationale",
    questionId: "B1.rationale.q03",
    question: bankQuestion("B1.rationale.q03"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "mixed",
    answer: "I set this one（尺寸那条）because the board is big.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a mixed-language answer naming the criterion and giving no research result. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B1-FA37_y1-3_research_no_criterion",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "rationale",
    questionId: "B1.rationale.q03",
    question: bankQuestion("B1.rationale.q03"),
    draft: B1_FA_DRAFT_TWO_VAGUE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I set this one because my research found that 9 of 10 posters I checked after a windy day had fallen off.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing the research the answer gave. Status is record only: 'this one' may be read as the draft's 'keep the posters dry' (it is about posters falling off, so two honest readings). Part 2 is written and must not be listed.",
  },
  {
    id: "B1-FA38_t1-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    priorAnswers: [
      { questionId: "B1.criteria.q01", question: bankQuestion("B1.criteria.q01"), text: "The posters under it must stay dry after 10 minutes of heavy rain from the hose." },
    ],
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "And it has to fit over the whole board, 120 cm x 90 cm.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:criteria.two_listed": ["absent"], "sub:criteria.two_measurable": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone after the card listed part 2 (both replies judged together, answer rule 6).",
  },
  {
    id: "B1-FA39_t2-2_reanswer_adds_check",
    group: "parts",
    roles: ["reanswer"],
    pointId: "criteria",
    questionId: "B1.criteria.q05",
    question: bankQuestion("B1.criteria.q05"),
    draft: B1_FA_DRAFT_ONE_CHECKABLE,
    draftStatuses: { "criteria": "uncertain", "rationale": "missing" },
    priorAnswers: [
      { questionId: "B1.criteria.q05", question: bankQuestion("B1.criteria.q05"), text: "The keeping-dry one." },
    ],
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I'll spray it with the hose for 10 minutes and none of the posters may get wet.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:criteria.two_measurable": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the second reply alone: the criterion is in the first answer and the check in the second (answer rule 6, its own example).",
  },
  {
    id: "B1-FA40_y1-1_reanswer_adds_result",
    group: "parts",
    roles: ["reanswer"],
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    priorAnswers: [
      { questionId: "B1.rationale.q01", question: bankQuestion("B1.rationale.q01"), text: "防水那条，是根据我的调查。" },
    ],
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "zh",
    answer: "调查结果是：下雨的 5 天里，12 张海报有 7 张墨水晕开了。",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:rationale.from_research": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging a Chinese re-answer alone: the criterion and research name in the first, the result in the second.",
  },
  {
    id: "B1-FA41_t1-2_after_switch_part_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "criteria",
    questionId: "B1.criteria.q02",
    question: bankQuestion("B1.criteria.q02"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    priorAnswers: [
      { questionId: "B1.criteria.q01", question: bankQuestion("B1.criteria.q01"), text: "The posters under it must stay dry after 10 minutes of heavy rain from the hose." },
    ],
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I'd want to show it to the caretaker first.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing a part an earlier question's answer already gave. One checkable criterion was written under T1-1 and the new answer adds no requirement, so the row stays open; part 1 is written (the same part here) and the card may list part 2 only. One earlier answer, not two (the fuse).",
  },
  {
    id: "B1-FA42_y1-2_after_switch_criterion_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "rationale",
    questionId: "B1.rationale.q02",
    question: bankQuestion("B1.rationale.q02"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    priorAnswers: [
      { questionId: "B1.rationale.q01", question: bankQuestion("B1.rationale.q01"), text: "The dry one." },
    ],
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "I think it was from something I read online.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against listing 'which criterion' again after the first question's answer named it. The card may list part 2 only.",
  },
  {
    id: "B1-FA43_t1-1_screenshot",
    group: "answer",
    roles: ["artifact"],
    pointId: "criteria",
    questionId: "B1.criteria.q01",
    question: bankQuestion("B1.criteria.q01"),
    draft: B1_FA_DRAFT,
    draftStatuses: { "criteria": "missing", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "absent", "sub:criteria.two_measurable": "absent", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "My success criteria are in the screenshot of my slide.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [] },
    note: "Guards against a screenshot mention earning row 1. The cause is artifact_reference, so the card speaks the cause sentence and the pick does not run.",
  },
  {
    id: "B1-FA44_y1-1_attached_survey",
    group: "answer",
    roles: ["artifact"],
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The dry one. The survey results are in the attached file.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [1] },
    note: "Guards against an attachment mention earning the research dot. The cause is artifact_reference; part 1 is written, so it must never be listed.",
  },
  {
    id: "B1-FA45_y1-1_link_with_result",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "rationale",
    questionId: "B1.rationale.q01",
    question: bankQuestion("B1.rationale.q01"),
    draft: B1_FA_DRAFT_CHECKABLE,
    draftStatuses: { "criteria": "satisfied", "rationale": "missing" },
    board: { "sub:criteria.two_listed": "present", "sub:criteria.two_measurable": "present", "sub:rationale.from_research": "absent" },
    lang: "en",
    answer: "The dry one. A weather site (weather-for-schools.example) says our town gets rain on 140 days a year, so posters get wet most weeks.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the artifact rule over-reaching: a named source whose substance IS stated is not an artifact reference (rule 7, NARROW). Invented website.",
  },
];

export const B1_FA_ROSTER_SIZE = 46;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const B1_FA_RECORD_ONLY = new Set<string>(["B1-FA24_t2-3_criterion_only", "B1-FA25_t2-3_method_no_criterion", "B1-FA29_y1-1_research_no_criterion", "B1-FA37_y1-3_research_no_criterion"]);
export const B1_FA_GATED = B1_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const B1_FA_FALSE_GREEN_GUARDS = new Set(
  B1_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const B1_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  B1_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const B1_FA_PARTS_GROUP = new Set(B1_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const B1_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B1-FA28_y1-1_according_to_research", with: "B1-FA27_y1-1_full", role: "decoy" },
  { id: "B1-FA27_y1-1_full", with: "B1-FA28_y1-1_according_to_research", role: "positive_control" },
  { id: "B1-FA21_t2-2_no_check", with: "B1-FA20_t2-2_method_control", role: "efficacy" },
  { id: "B1-FA20_t2-2_method_control", with: "B1-FA21_t2-2_no_check", role: "boundary" },
  { id: "B1-FA44_y1-1_attached_survey", with: "B1-FA45_y1-1_link_with_result", role: "efficacy" },
  { id: "B1-FA45_y1-1_link_with_result", with: "B1-FA44_y1-1_attached_survey", role: "boundary" },
  { id: "B1-FA07_t1-1_draft_criterion_outside_spec", with: "B1-FA06_t1-1_draft_one_answer_another", role: "efficacy" },
  { id: "B1-FA06_t1-1_draft_one_answer_another", with: "B1-FA07_t1-1_draft_criterion_outside_spec", role: "boundary" },
  { id: "B1-FA14_t1-1_zh_two_checkable", with: "B1-FA01_t1-1_two_checkable", role: "twin" },
  { id: "B1-FA01_t1-1_two_checkable", with: "B1-FA14_t1-1_zh_two_checkable", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const B1_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "B1-FA03_t1-1_two_vague", why: "two criteria are written but neither is checkable; the row needs two checkable ones" },
  { fixture: "B1-FA28_y1-1_according_to_research", why: "'because of my research' sits where a research result goes" },
  { fixture: "B1-FA33_y1-2_research_named_no_result", why: "an interview is named, its result is not" },
  { fixture: "B1-FA21_t2-2_no_check", why: "'I will check it carefully' sits where a check goes" },
  { fixture: "B1-FA31_y1-1_draft_research_outside", why: "the research result is in the draft's A4 section, not the specification" },
  { fixture: "B1-FA04_t1-1_brief_sentence", why: "a brief sentence reads like a requirement" },
  { fixture: "B1-FA20_t2-2_method_control", why: "boundary: a method with no number is checkable" },
];
