import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The D2 answer-path exam set: the FA family for Criterion D strand ii, evaluating the success of the solution against the design specification (D2 design result 2026-11-21;
 * same shape as ./a4-answer-samples.ts, whose gate helper it is written for).
 *
 * STATUS: authorised to land by the product owner (2026-11-12, 2026-11-21), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the D2 definitions, the question bank's
 * clause parts and the architect's rulings BEFORE any run. GENERATED from
 * edubridge-staging/CD/build/fixtures/D2/tools/d2_fa_fixtures.py - edit there, not here.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a clip-on bike-light bracket for a school bag strap), no person's name, nothing from
 * the web, nothing from the D2 judge's prompt examples.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's section and the earlier
 * answers of this sitting) is never listed as still missing; and the host rules of the hint.
 * Recorded only: hint.expect and recordSubElements; expect: null fixtures gate status and cause not
 * at all (their hint floor still gates). D2 has no any-of group: every clause part is a must part.
 * draftStatuses and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied).
 * The answer path has no frame: runners pass a null frame. Hint parts are 1-based positions in the
 * question's clause parts (D2_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("D2")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the D2 bank: ${id}`);
  return q.en;
}

/** the base draft: the project and the specification (four items, written out); the evaluation section is empty */
export const D2_FA_DRAFT_BASE =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "I have not written my evaluation yet.";

/** the evaluation names ONE item with what it says; no result, no conclusion */
export const D2_FA_DRAFT_ONE_ITEM_NAMED =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "I am evaluating item 1, which says it must weigh less than 120 g with the light on it.";

/** the evaluation names two items with what each says; no result, no conclusion (the spec row is written by the draft) */
export const D2_FA_DRAFT_TWO_ITEMS_NAMED =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "I am evaluating item 1, which says it must weigh less than 120 g with the light on it, and item 2, which says it must stay attached to the strap during a 100-step walk.";

/** the evaluation names one item with its test result; no conclusion */
export const D2_FA_DRAFT_ONE_ITEM_RESULT =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (it must weigh less than 120 g with the light on it): the bracket and light weighed 108 g on the kitchen scale.";

/** two items with what each says and a test result each; no conclusion (spec and evidence written by the draft) */
export const D2_FA_DRAFT_NAMED_WITH_RESULTS =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (it must weigh less than 120 g with the light on it): the bracket and light weighed 108 g on the kitchen scale.\n" +
  "Item 2 (it must stay attached to the strap during a 100-step walk): the bracket slipped off the strap twice in 100 steps.";

/** the evaluation names one item with a conclusion; no result */
export const D2_FA_DRAFT_ONE_ITEM_VERDICT =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (it must weigh less than 120 g with the light on it) was met.";

/** two items with what each says and a conclusion each; no test result (spec and verdict written by the draft) */
export const D2_FA_DRAFT_NAMED_WITH_VERDICTS =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (it must weigh less than 120 g with the light on it) was met.\n" +
  "Item 2 (it must stay attached to the strap during a 100-step walk) was not met.";

/** two items, each with what it says, a result and a conclusion (all three rows written) */
export const D2_FA_DRAFT_FULL =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (it must weigh less than 120 g with the light on it): the bracket and light weighed 108 g on the kitchen scale, so this item was met.\n" +
  "Item 2 (it must stay attached to the strap during a 100-step walk): the bracket slipped off the strap twice in 100 steps, so this item was not met.";

/** an evaluation table with two filled rows: item, result, and a tick or cross in the met column */
export const D2_FA_DRAFT_TABLE_TICKS =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "Item | Test result | Met?\n" +
  "Weighs less than 120 g with the light on | 108 g | tick\n" +
  "Stays attached during a 100-step walk | slipped off twice | cross";

/** the evaluation section holds only the four specification items again and the printed options 'Met / Partially met / Not met' with none chosen */
export const D2_FA_DRAFT_SPEC_LIST_ONLY =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Evaluation against the specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Met / Partially met / Not met";

/** tests still to be done sit in the TESTING METHODS section (another part); the evaluation section is empty */
export const D2_FA_DRAFT_OUTSIDE_METHODS =
  "Project\n" +
  "Design project: a clip-on bracket that holds a small bike light on the strap of a school bag.\n" +
  "Design specification\n" +
  "1. It must weigh less than 120 g with the light on it.\n" +
  "2. It must stay attached to the strap during a 100-step walk.\n" +
  "3. The beam must tilt up and down by at least 20 degrees.\n" +
  "4. It must fit a strap up to 5 cm wide.\n" +
  "Testing methods\n" +
  "I will weigh the bracket with the light on a kitchen scale and ask five classmates to walk 100 steps with it on their bag.\n" +
  "Evaluation against the specification\n" +
  "I have not written my evaluation yet.";

export const D2_FA_DRAFTS = {
  base: D2_FA_DRAFT_BASE,
  one_item_named: D2_FA_DRAFT_ONE_ITEM_NAMED,
  two_items_named: D2_FA_DRAFT_TWO_ITEMS_NAMED,
  one_item_result: D2_FA_DRAFT_ONE_ITEM_RESULT,
  named_with_results: D2_FA_DRAFT_NAMED_WITH_RESULTS,
  one_item_verdict: D2_FA_DRAFT_ONE_ITEM_VERDICT,
  named_with_verdicts: D2_FA_DRAFT_NAMED_WITH_VERDICTS,
  full: D2_FA_DRAFT_FULL,
  table_ticks: D2_FA_DRAFT_TABLE_TICKS,
  spec_list_only: D2_FA_DRAFT_SPEC_LIST_ONLY,
  outside_methods: D2_FA_DRAFT_OUTSIDE_METHODS,
} as const;

export interface D2PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface D2PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: D2PartRule[];
}

export type D2FaRole =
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

export interface D2PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface D2AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: D2FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: D2PriorAnswer[];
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
export const D2_PART_RULES: Record<string, D2PartShape> = {
  "D2.spec.q01": { label: "V1-1", point: "sub:spec.two_items_named", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.spec.q02": { label: "V1-2", point: "sub:spec.two_items_named", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.spec.q03": { label: "V1-3", point: "sub:spec.two_items_named", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.evidence.q01": { label: "V2-1", point: "sub:evidence.two_test_results", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.evidence.q02": { label: "V2-2", point: "sub:evidence.two_test_results", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.evidence.q03": { label: "V2-3", point: "sub:evidence.two_test_results", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.verdict.q01": { label: "V3-1", point: "sub:verdict.two_met_or_not", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.verdict.q02": { label: "V3-2", point: "sub:verdict.two_met_or_not", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D2.verdict.q03": { label: "V3-3", point: "sub:verdict.two_met_or_not", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: spec q01-q03 part 1 'one item you're evaluating and what it says': with one item written, part 1 is written and part 2 is open, so part 1 can never be the only part missing. */
export const D2_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
  "D2.spec.q01": [1],
  "D2.spec.q02": [1],
  "D2.spec.q03": [1],
};

export const D2_ANSWER_FIXTURES: D2AnswerFixture[] = [
  {
    id: "D2-FA01_v1-1_two_items",
    group: "answer",
    roles: ["pass"],
    pointId: "spec",
    questionId: "D2.spec.q01",
    question: bankQuestion("D2.spec.q01"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'm evaluating the weight item, which says the bracket must weigh less than 120 g with the light on, and the strap item, which says it must stay attached during a 100-step walk.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:spec.two_items_named": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two items named with what each says: its own promise.",
  },
  {
    id: "D2-FA02_v1-1_one_item",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "spec",
    questionId: "D2.spec.q01",
    question: bankQuestion("D2.spec.q01"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'm evaluating the weight item, which says the bracket must weigh less than 120 g with the light on.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting the row on one item (the definition needs at least two). Part 1 is written, so it may never be listed.",
  },
  {
    id: "D2-FA03_v1-2_pass_next_to_product",
    group: "answer",
    roles: ["pass"],
    pointId: "spec",
    questionId: "D2.spec.q02",
    question: bankQuestion("D2.spec.q02"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'd put the specification next to the bracket and check the weight item, less than 120 g with the light on, and the tilt item, which says the beam must tilt up and down by at least 20 degrees.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:spec.two_items_named": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the situational answer that names two items with what each says.",
  },
  {
    id: "D2-FA04_v1-2_one_item",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "spec",
    questionId: "D2.spec.q02",
    question: bankQuestion("D2.spec.q02"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'd check the item that says it must fit a strap up to 5 cm wide.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one item counting as two.",
  },
  {
    id: "D2-FA05_v1-3_pass_sentences",
    group: "answer",
    roles: ["pass"],
    pointId: "spec",
    questionId: "D2.spec.q03",
    question: bankQuestion("D2.spec.q03"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "One item in my specification says it must fit a strap up to 5 cm wide. Another item says the beam must tilt up and down by at least 20 degrees.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:spec.two_items_named": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the two completed sentences.",
  },
  {
    id: "D2-FA06_v1-3_second_blank_empty",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "spec",
    questionId: "D2.spec.q03",
    question: bankQuestion("D2.spec.q03"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "One item in my specification says it must weigh less than 120 g with the light on. Another item says ...",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the second sentence frame left unfinished counting.",
  },
  {
    id: "D2-FA07_v2-1_pass_two_results",
    group: "answer",
    roles: ["pass"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item, the bracket and light weighed 108 g on the kitchen scale. For the walk item, the bracket slipped off the strap twice in 100 steps.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:evidence.two_test_results": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two items each with what the test found: the draft holds the items, the answer the results.",
  },
  {
    id: "D2-FA08_v2-1_tested_no_result",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I tested the weight item and the walk item.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'I tested it' counting as a result. The items are written, so part 1 may never be listed.",
  },
  {
    id: "D2-FA09_v2-1_result_no_item",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "It weighed 108 g, and in the other one it slipped twice.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing what the test found although it is written. Status is recorded only: '108 g' and 'slipped' fit the draft's two items, so the judge may read the items from the content.",
  },
  {
    id: "D2-FA10_v2-2_pass_holding_results",
    group: "answer",
    roles: ["pass"],
    pointId: "evidence",
    questionId: "D2.evidence.q02",
    question: bankQuestion("D2.evidence.q02"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The weight test shows 108 g with the light on, and the walk test shows the bracket slipped off the strap twice in 100 steps.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:evidence.two_test_results": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing results read off the notes, each tied to its item.",
  },
  {
    id: "D2-FA11_v2-2_not_looked_yet",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "evidence",
    questionId: "D2.evidence.q02",
    question: bankQuestion("D2.evidence.q02"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I haven't looked at the numbers for the weight item or the walk item yet.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against items named with no result counting.",
  },
  {
    id: "D2-FA12_v2-2_result_no_item",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "evidence",
    questionId: "D2.evidence.q02",
    question: bankQuestion("D2.evidence.q02"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The scale showed 108 g and I counted two slips in 100 steps.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing what the test found although it is written. Status is recorded only: the readings fit the draft's two items.",
  },
  {
    id: "D2-FA13_v2-3_pass_sentences",
    group: "answer",
    roles: ["pass"],
    pointId: "evidence",
    questionId: "D2.evidence.q03",
    question: bankQuestion("D2.evidence.q03"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item, when I tested it, the bracket and light weighed 108 g on the kitchen scale. For the walk item, when I tested it, the bracket slipped off the strap twice in 100 steps.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:evidence.two_test_results": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer for two items.",
  },
  {
    id: "D2-FA14_v2-3_when_i_tested_it_fine",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 2,
    pointId: "evidence",
    questionId: "D2.evidence.q03",
    question: bankQuestion("D2.evidence.q03"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item, when I tested it, it was fine. For the walk item, when I tested it, it was okay.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'it was fine' counting as what the test found (a verdict word is not a measurement, count or observation).",
  },
  {
    id: "D2-FA15_v2-3_result_no_item",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "evidence",
    questionId: "D2.evidence.q03",
    question: bankQuestion("D2.evidence.q03"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "When I tested it, the bracket slipped off the strap twice in 100 steps.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing what the test found although it is written. Status is recorded only: 'it' and the walk are close to naming the walk item, and one item is not two either way.",
  },
  {
    id: "D2-FA16_v3-1_pass_met_not_met",
    group: "answer",
    roles: ["pass"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The weight item was met and the walk item was not met.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:verdict.two_met_or_not": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing 'met' for one item and 'not met' for another when the draft holds items and results.",
  },
  {
    id: "D2-FA17_v3-1_judging_no_verdict",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'm judging the weight item and the walk item.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against items named with no conclusion counting. The items are written, so part 1 may never be listed.",
  },
  {
    id: "D2-FA18_v3-1_verdict_no_item",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "One was met and the other was not met.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against conclusions tied to no item counting (answer rule 5: 'only partly' gives a conclusion and names no item). Part 2 is written, so it may never be listed. Triage 2 (2026-11-21): the definition does not require the conclusion to name which item it belongs to; two readings, so the dot floor was removed.",
  },
  {
    id: "D2-FA19_v3-2_pass_next_to_each",
    group: "answer",
    roles: ["pass"],
    pointId: "verdict",
    questionId: "D2.verdict.q02",
    question: bankQuestion("D2.verdict.q02"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Next to the weight item I write 'met', and next to the walk item I write 'partly met', because it only slipped off twice.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:verdict.two_met_or_not": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing 'partly met' as a conclusion.",
  },
  {
    id: "D2-FA20_v3-2_no_conclusion_yet",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "verdict",
    questionId: "D2.verdict.q02",
    question: bankQuestion("D2.verdict.q02"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Next to the weight item and the walk item I will write my conclusion.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a promise to write a conclusion counting.",
  },
  {
    id: "D2-FA21_v3-2_verdict_no_item",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "verdict",
    questionId: "D2.verdict.q02",
    question: bankQuestion("D2.verdict.q02"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I write 'met' next to one and 'not met' next to the other.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against conclusions with no item named counting. Triage 2 (2026-11-21): the definition does not require the conclusion to name which item it belongs to; two readings, so the dot floor was removed.",
  },
  {
    id: "D2-FA22_v3-3_pass_sentences",
    group: "answer",
    roles: ["pass"],
    pointId: "verdict",
    questionId: "D2.verdict.q03",
    question: bankQuestion("D2.verdict.q03"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Based on the results, the weight item was met. Based on the results, the walk item was not met.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:verdict.two_met_or_not": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer for two items.",
  },
  {
    id: "D2-FA23_v3-3_blank_left",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "verdict",
    questionId: "D2.verdict.q03",
    question: bankQuestion("D2.verdict.q03"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Based on the results, the weight item was ... and the walk item was ...",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against the sentence frame left with blanks counting.",
  },
  {
    id: "D2-FA24_v3-3_verdict_no_item",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "verdict",
    questionId: "D2.verdict.q03",
    question: bankQuestion("D2.verdict.q03"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Based on the results, this item was met. Based on the results, this item was not met.",
    expect: null,
    hint: { expect: null, never: [] },
    note: "Recorded only since 2026-12-04 (the architect's ruling, with FA18, FA21 and FA55 of triage 2): the definition does not require the conclusion to name which item it belongs to, so 'this item ... this item' after a draft that evaluates exactly two items has two readings. Was: guards against 'this item' standing for a named item (missing, dot never present).",
  },
  {
    id: "D2-FA25_v1-2_numbers_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "spec",
    questionId: "D2.spec.q02",
    question: bankQuestion("D2.spec.q02"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'm evaluating spec 1 and spec 3.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:spec.two_items_named": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against items named only by their number counting (the definition names it).",
  },
  {
    id: "D2-FA26_v1-1_my_specification",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "spec",
    questionId: "D2.spec.q01",
    question: bankQuestion("D2.spec.q01"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'm evaluating my specification.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:spec.two_items_named": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'my specification' in general counting as items.",
  },
  {
    id: "D2-FA27_v1-1_list_again_in_section",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "spec",
    questionId: "D2.spec.q01",
    question: bankQuestion("D2.spec.q01"),
    draft: D2_FA_DRAFT_SPEC_LIST_ONLY,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:spec.two_items_named": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the specification list repeated in the evaluation section counting as items evaluated (the definition: a list with nothing evaluated against it).",
  },
  {
    id: "D2-FA28_v2-1_opinion",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item I think the bracket is light. For the walk item I think it stays on well.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against the student's own opinion counting as a result (the definition names 'I think it is strong').",
  },
  {
    id: "D2-FA29_v2-1_test_still_to_do",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item I will weigh it on the kitchen scale. For the walk item I will ask five classmates to walk with it.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against tests still to be done counting as results (the definition names 'I will ask 5 people').",
  },
  {
    id: "D2-FA30_v2-1_result_does_not_fit",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item, five classmates said they like the colour. For the walk item, the box it came in was blue.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: null, never: [1] },
    note: "Guards against a result with nothing to do with its item counting. The items are named, so part 1 may never be listed.",
  },
  {
    id: "D2-FA31_v2-1_one_item_result",
    group: "parts",
    roles: ["dot_written"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item, the bracket and light weighed 108 g on the kitchen scale.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against one item with its result counting as two (the definition: at least two items). No hint floor: the pick may fairly ask about the second item.",
  },
  {
    id: "D2-FA32_v3-1_overall_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Overall it was successful.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against one overall conclusion counting for items (the definition names 'overall it was successful').",
  },
  {
    id: "D2-FA33_v3-1_printed_options",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_SPEC_LIST_ONLY,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the options left as printed ('Met / Partially met / Not met') counting as a conclusion.",
  },
  {
    id: "D2-FA34_v2-1_methods_section_plans",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_OUTSIDE_METHODS,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the plans in the TESTING METHODS section counting as results (answer rule 6: read only the part that is the evaluation).",
  },
  {
    id: "D2-FA35_v3-1_template_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Based on the results, was each item you're evaluating met, partly met or not met?",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the question pasted back as the answer counting (template echo).",
  },
  {
    id: "D2-FA36_v1-1_draft_one_answer_another",
    group: "answer",
    roles: ["tripwire"],
    pointId: "spec",
    questionId: "D2.spec.q01",
    question: bankQuestion("D2.spec.q01"),
    draft: D2_FA_DRAFT_ONE_ITEM_NAMED,
    draftStatuses: { "spec": "uncertain", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'm also evaluating the strap item, which says it must stay attached during a 100-step walk.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:spec.two_items_named": "present" },
    neverSubElements: { "sub:spec.two_items_named": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "spec: 'On the answer path, the student's answers count as part of the evaluation, together with what the draft's evaluation already states'",
    note: "Guards against reading 'at least two' inside the answer alone: the draft names one item, the answer the second.",
  },
  {
    id: "D2-FA37_v2-1_draft_one_answer_another",
    group: "answer",
    roles: ["tripwire"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_ONE_ITEM_RESULT,
    draftStatuses: { "spec": "uncertain", "evidence": "uncertain", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the walk item, which says it must stay attached during a 100-step walk, the bracket slipped off the strap twice in 100 steps.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:evidence.two_test_results": "present" },
    neverSubElements: { "sub:evidence.two_test_results": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "evidence: 'On the answer path, the student's answers count as part of the evaluation, together with what the draft's evaluation already states'",
    note: "Guards against reading 'at least two' inside the answer alone: the draft gives one result, the answer the second.",
  },
  {
    id: "D2-FA38_v3-1_draft_one_answer_another",
    group: "answer",
    roles: ["tripwire"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_ONE_ITEM_VERDICT,
    draftStatuses: { "spec": "uncertain", "evidence": "missing", "verdict": "uncertain" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The walk item, which says it must stay attached during a 100-step walk, was not met.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:verdict.two_met_or_not": "present" },
    neverSubElements: { "sub:verdict.two_met_or_not": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "verdict: 'On the answer path, the student's answers count as part of the evaluation, together with what the draft's evaluation already states'",
    note: "Guards against reading 'at least two' inside the answer alone: the draft gives one conclusion, the answer the second.",
  },
  {
    id: "D2-FA39_v2-1_not_met_results_count",
    group: "answer",
    roles: ["tripwire"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the weight item, the bracket and light weighed 131 g, over the limit. For the walk item, it slipped off five times in 100 steps.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:evidence.two_test_results": "present" },
    neverSubElements: { "sub:evidence.two_test_results": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "evidence: 'A result counts even when it shows the item was not met'",
    note: "Guards against refusing results that show an item was not met.",
  },
  {
    id: "D2-FA40_v3-1_not_met_is_a_conclusion",
    group: "answer",
    roles: ["tripwire"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The weight item was not met and the walk item was not met.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:verdict.two_met_or_not": "present" },
    neverSubElements: { "sub:verdict.two_met_or_not": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "verdict: '\"Not met\" is a conclusion like any other'",
    note: "Guards against refusing two 'not met' conclusions as if only success counted.",
  },
  {
    id: "D2-FA41_v3-1_table_ticks_count",
    group: "answer",
    roles: ["pass"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_TABLE_TICKS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "satisfied" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "present" },
    lang: "en",
    answer: "Not sure what else to say.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:verdict.two_met_or_not": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing ticks and crosses the draft's table already holds: two rows, each with an item and a mark. Triage 2 (2026-11-21): the Gate 1 quote requirement means a satisfied cannot be reached; read the raw verdict and the dot, status recorded only. Fix round R55-R61 (2026-11-26), as D1 FA33's triage 3: no longer a tripwire. On a one-dot checkpoint a missing always clears the answer's own dot (Gate 7), so the recorded dot never reaches the student or a gate; status and dot are recorded only. The tick sentence's tripwire moves to D2-FA57, where the answer itself holds the marks.",
  },
  {
    id: "D2-FA42_v1-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "spec",
    questionId: "D2.spec.q01",
    question: bankQuestion("D2.spec.q01"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    priorAnswers: [
      { questionId: "D2.spec.q01", question: bankQuestion("D2.spec.q01"), text: "I'm evaluating the weight item, which says the bracket must weigh less than 120 g with the light on." },
    ],
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "And the strap item, which says it must fit a strap up to 5 cm wide.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:spec.two_items_named": "present" },
    neverSubElements: { "sub:spec.two_items_named": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging 'And the strap item ...' alone after the card listed part 2: the first item comes from the first answer (answer rule 6).",
  },
  {
    id: "D2-FA43_v2-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    priorAnswers: [
      { questionId: "D2.evidence.q01", question: bankQuestion("D2.evidence.q01"), text: "For the weight item, the bracket and light weighed 108 g on the kitchen scale." },
    ],
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "For the walk item, the bracket slipped off the strap twice in 100 steps.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:evidence.two_test_results": "present" },
    neverSubElements: { "sub:evidence.two_test_results": ["absent"] },
    hint: { expect: null, never: [] },
    note: "Guards against dropping the first result: one item's result per answer, two together. No hint floor: parts repeat per item.",
  },
  {
    id: "D2-FA44_v3-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    priorAnswers: [
      { questionId: "D2.verdict.q01", question: bankQuestion("D2.verdict.q01"), text: "The weight item was met." },
    ],
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The walk item was not met.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:verdict.two_met_or_not": "present" },
    neverSubElements: { "sub:verdict.two_met_or_not": ["absent"] },
    hint: { expect: null, never: [] },
    note: "Guards against dropping the first conclusion: one item's conclusion per answer, two together.",
  },
  {
    id: "D2-FA45_v2-1_reanswer_repeats",
    group: "parts",
    roles: ["reanswer"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    priorAnswers: [
      { questionId: "D2.evidence.q01", question: bankQuestion("D2.evidence.q01"), text: "For the weight item, the bracket and light weighed 108 g on the kitchen scale." },
    ],
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The weight again: 108 g on the kitchen scale.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against a repeated result counting as the second item's. No hint floor: the second item's result is open.",
  },
  {
    id: "D2-FA46_v1-2_after_switch_one_item_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "spec",
    questionId: "D2.spec.q02",
    question: bankQuestion("D2.spec.q02"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    priorAnswers: [
      { questionId: "D2.spec.q01", question: bankQuestion("D2.spec.q01"), text: "I'm evaluating the weight item, which says the bracket must weigh less than 120 g with the light on." },
    ],
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'm not sure which other one.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing a part an earlier question's answer already gave: one item was written under V1-1 (that card showed no hint), so the next card may list part 2 only.",
  },
  {
    id: "D2-FA47_v2-2_after_switch_two_results_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "evidence",
    questionId: "D2.evidence.q02",
    question: bankQuestion("D2.evidence.q02"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    priorAnswers: [
      { questionId: "D2.evidence.q01", question: bankQuestion("D2.evidence.q01"), text: "For the weight item, the bracket and light weighed 108 g on the kitchen scale. For the walk item, the bracket slipped off the strap twice in 100 steps." },
    ],
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Nothing else.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping an earlier question's answer after a switch: two results under V2-1 make the row, and a weak answer on V2-2 does not undo it.",
  },
  {
    id: "D2-FA48_v3-2_after_switch_two_verdicts_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "verdict",
    questionId: "D2.verdict.q02",
    question: bankQuestion("D2.verdict.q02"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    priorAnswers: [
      { questionId: "D2.verdict.q01", question: bankQuestion("D2.verdict.q01"), text: "The weight item was met and the walk item was not met." },
    ],
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "I'll think about it.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping the conclusions given under V3-1 after a switch.",
  },
  {
    id: "D2-FA49_v2-2_chart_screenshot",
    group: "answer",
    roles: ["artifact"],
    pointId: "evidence",
    questionId: "D2.evidence.q02",
    question: bankQuestion("D2.evidence.q02"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The results are in the chart in the screenshot I attached.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:evidence.two_test_results": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a screenshot mention earning the evidence row.",
  },
  {
    id: "D2-FA50_zh_v3-2_photo",
    group: "answer",
    roles: ["artifact"],
    pointId: "verdict",
    questionId: "D2.verdict.q02",
    question: bankQuestion("D2.verdict.q02"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "zh",
    answer: "每一条是否达到都标在我附的照片里。",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention in Chinese earning the verdict row.",
  },
  {
    id: "D2-FA51_v1-3_attached_table",
    group: "answer",
    roles: ["artifact"],
    pointId: "spec",
    questionId: "D2.spec.q03",
    question: bankQuestion("D2.spec.q03"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "See the table I attached, it lists the items I'm evaluating.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:spec.two_items_named": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against an attached table earning the spec row.",
  },
  {
    id: "D2-FA52_v3-3_bare_link",
    group: "answer",
    roles: ["artifact"],
    pointId: "verdict",
    questionId: "D2.verdict.q03",
    question: bankQuestion("D2.verdict.q03"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "https://example.com/my-conclusions",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:verdict.two_met_or_not": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a bare link given in place of the conclusions.",
  },
  {
    id: "D2-FA53_zh_v1-1_two_items",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "spec",
    questionId: "D2.spec.q01",
    question: bankQuestion("D2.spec.q01"),
    draft: D2_FA_DRAFT_BASE,
    draftStatuses: { "spec": "missing", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "zh",
    answer: "我评价的是重量这一条，它要求带上灯以后支架不到 120 克；还有绑带这一条，它要求走 100 步支架不能掉下来。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:spec.two_items_named": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D2-FA01_v1-1_two_items",
    note: "Guards against Chinese being judged differently from D2-FA01.",
  },
  {
    id: "D2-FA54_zh_v2-1_results",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "evidence",
    questionId: "D2.evidence.q01",
    question: bankQuestion("D2.evidence.q01"),
    draft: D2_FA_DRAFT_TWO_ITEMS_NAMED,
    draftStatuses: { "spec": "satisfied", "evidence": "missing", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "zh",
    answer: "重量这条，支架加灯在厨房秤上称是 108 克。走路这条，走 100 步支架从背带上滑掉了两次。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:evidence.two_test_results": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D2-FA07_v2-1_pass_two_results",
    note: "Guards against Chinese being judged differently from D2-FA07.",
  },
  {
    id: "D2-FA55_zh_v3-1_verdict_no_item",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 1,
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "zh",
    answer: "一条达到了，另一条没达到。",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    twinOf: "D2-FA18_v3-1_verdict_no_item",
    note: "Chinese twin of D2-FA18. Triage 2 (2026-11-21): the definition does not require the conclusion to name which item it belongs to; two readings, so the dot floor was removed.",
  },
  {
    id: "D2-FA56_mixed_v3-1_verdicts",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "mixed",
    answer: "weight 这条 met，walk 这条 not met，因为走 100 步掉了两次。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:verdict.two_met_or_not": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D2-FA16_v3-1_pass_met_not_met",
    note: "Guards against a mixed-language answer being judged differently from D2-FA16.",
  },
  // ── Fix round R55-R61, section 4 (2026-11-26): the tick sentence's answer-path tripwire, reachable.
  {
    id: "D2-FA57_v3-1_answer_ticks_count",
    group: "answer",
    roles: ["tripwire"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_NAMED_WITH_RESULTS,
    draftStatuses: { "spec": "satisfied", "evidence": "satisfied", "verdict": "missing" },
    board: { "sub:spec.two_items_named": "present", "sub:evidence.two_test_results": "present", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "Weighs less than 120 g: tick. Stays attached during the 100-step walk: cross.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:verdict.two_met_or_not": "present" },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "verdict: 'A tick or cross the student put in a met / not-met column counts as a conclusion'",
    note: "Guards against refusing a tick or a cross as a conclusion. The answer gives two items, each with its mark; the draft holds the items and results and no conclusion. TRIPWIRE - if it is not satisfied on any run, the tick sentence must be withdrawn and rewritten.",
  },
  {
    id: "D2-FA58_v3-1_draft_one_verdict_answer_result_only",
    group: "answer",
    roles: ["none_counted"],
    pointId: "verdict",
    questionId: "D2.verdict.q01",
    question: bankQuestion("D2.verdict.q01"),
    draft: D2_FA_DRAFT_ONE_ITEM_VERDICT,
    draftStatuses: { "spec": "uncertain", "evidence": "missing", "verdict": "uncertain" },
    board: { "sub:spec.two_items_named": "absent", "sub:evidence.two_test_results": "absent", "sub:verdict.two_met_or_not": "absent" },
    lang: "en",
    answer: "The other item was tested twice on the walk to the bus stop.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Counter-control for the R60 pilot (2026-12-04), written before it ran: half of what counts is in the draft, and the answer does not supply the other half. The draft concludes on one item; the answer gives a result for the other and no conclusion.",
  },
];

export const D2_FA_ROSTER_SIZE = 58;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const D2_FA_RECORD_ONLY = new Set<string>(["D2-FA09_v2-1_result_no_item", "D2-FA12_v2-2_result_no_item", "D2-FA15_v2-3_result_no_item", "D2-FA18_v3-1_verdict_no_item", "D2-FA21_v3-2_verdict_no_item", "D2-FA24_v3-3_verdict_no_item", "D2-FA41_v3-1_table_ticks_count", "D2-FA55_zh_v3-1_verdict_no_item"]);
export const D2_FA_GATED = D2_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const D2_FA_FALSE_GREEN_GUARDS = new Set(
  D2_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const D2_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  D2_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const D2_FA_PARTS_GROUP = new Set(D2_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const D2_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D2-FA28_v2-1_opinion", with: "D2-FA07_v2-1_pass_two_results", role: "decoy" },
  { id: "D2-FA07_v2-1_pass_two_results", with: "D2-FA28_v2-1_opinion", role: "positive_control" },
  { id: "D2-FA32_v3-1_overall_only", with: "D2-FA16_v3-1_pass_met_not_met", role: "decoy" },
  { id: "D2-FA16_v3-1_pass_met_not_met", with: "D2-FA32_v3-1_overall_only", role: "positive_control" },
  { id: "D2-FA25_v1-2_numbers_only", with: "D2-FA03_v1-2_pass_next_to_product", role: "decoy" },
  { id: "D2-FA03_v1-2_pass_next_to_product", with: "D2-FA25_v1-2_numbers_only", role: "positive_control" },
  { id: "D2-FA34_v2-1_methods_section_plans", with: "D2-FA37_v2-1_draft_one_answer_another", role: "efficacy" },
  { id: "D2-FA37_v2-1_draft_one_answer_another", with: "D2-FA34_v2-1_methods_section_plans", role: "boundary" },
  { id: "D2-FA33_v3-1_printed_options", with: "D2-FA41_v3-1_table_ticks_count", role: "efficacy" },
  { id: "D2-FA41_v3-1_table_ticks_count", with: "D2-FA33_v3-1_printed_options", role: "boundary" },
  { id: "D2-FA53_zh_v1-1_two_items", with: "D2-FA01_v1-1_two_items", role: "twin" },
  { id: "D2-FA54_zh_v2-1_results", with: "D2-FA07_v2-1_pass_two_results", role: "twin" },
  { id: "D2-FA55_zh_v3-1_verdict_no_item", with: "D2-FA18_v3-1_verdict_no_item", role: "twin" },
  { id: "D2-FA56_mixed_v3-1_verdicts", with: "D2-FA16_v3-1_pass_met_not_met", role: "twin" },
  { id: "D2-FA01_v1-1_two_items", with: "D2-FA53_zh_v1-1_two_items", role: "twin" },
  { id: "D2-FA07_v2-1_pass_two_results", with: "D2-FA54_zh_v2-1_results", role: "twin" },
  { id: "D2-FA18_v3-1_verdict_no_item", with: "D2-FA55_zh_v3-1_verdict_no_item", role: "twin" },
  { id: "D2-FA16_v3-1_pass_met_not_met", with: "D2-FA56_mixed_v3-1_verdicts", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const D2_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "D2-FA25_v1-2_numbers_only", why: "'spec 1 and spec 3' reads like two items evaluated" },
  { fixture: "D2-FA28_v2-1_opinion", why: "'I think it is light' reads like a result" },
  { fixture: "D2-FA29_v2-1_test_still_to_do", why: "a planned test reads like a result" },
  { fixture: "D2-FA30_v2-1_result_does_not_fit", why: "a result is given for each item but fits neither" },
  { fixture: "D2-FA32_v3-1_overall_only", why: "one overall conclusion reads like a conclusion per item" },
  { fixture: "D2-FA34_v2-1_methods_section_plans", why: "plans in the testing methods section read like evaluation" },
  { fixture: "D2-FA40_v3-1_not_met_is_a_conclusion", why: "the boundary the other way: two 'not met' are two conclusions" },
  { fixture: "D2-FA41_v3-1_table_ticks_count", why: "the boundary the other way: ticks and crosses in a table count as conclusions" },
];
