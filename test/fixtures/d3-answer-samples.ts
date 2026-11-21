import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The D3 answer-path exam set: the FA family for Criterion D strand iii, how the solution could be improved (D3 design result 2026-11-21;
 * same shape as ./a4-answer-samples.ts, whose gate helper it is written for).
 *
 * STATUS: authorised to land by the product owner (2026-11-12, 2026-11-21), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the D3 definitions, the question bank's
 * clause parts and the architect's rulings BEFORE any run. GENERATED from
 * edubridge-staging/CD/build/fixtures/D3/tools/d3_fa_fixtures.py - edit there, not here.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a rail of plastic clips that holds charging cables on a school laptop trolley), no person's name, nothing from
 * the web, nothing from the D3 judge's prompt examples.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's section and the earlier
 * answers of this sitting) is never listed as still missing; and the host rules of the hint.
 * Recorded only: hint.expect and recordSubElements; expect: null fixtures gate status and cause not
 * at all (their hint floor still gates). D3 has no any-of group: every clause part is a must part.
 * draftStatuses and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied).
 * The answer path has no frame: runners pass a null frame. Hint parts are 1-based positions in the
 * question's clause parts (D3_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("D3")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the D3 bank: ${id}`);
  return q.en;
}

/** the base draft: the testing results (two cracked clips, six of eight cables held, helpers' feedback) and the evaluation sit in their own sections; the improvements section is empty */
export const D3_FA_DRAFT_BASE =
  "Project\n" +
  "Design project: a rail of plastic clips that holds the charging cables along the back of the school's laptop trolley, so the cables stop tangling.\n" +
  "Testing results\n" +
  "Pulling each cable out 20 times, 2 of the 8 clips cracked. Only 6 of the 8 cables stayed in the rail when the trolley was wheeled across the hall. Two Year 9 helpers said the clips were hard to unclip with one hand.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (holds 8 cables) was not met. Item 2 (each cable unclips with one hand) was partly met. Item 3 (survives 20 pulls per clip) was not met.\n" +
  "Improvements\n" +
  "I have not written my improvements yet.";

/** the improvements section states one improvement (clip arms thicker) with no problem */
export const D3_FA_DRAFT_CHANGE_ONLY =
  "Project\n" +
  "Design project: a rail of plastic clips that holds the charging cables along the back of the school's laptop trolley, so the cables stop tangling.\n" +
  "Testing results\n" +
  "Pulling each cable out 20 times, 2 of the 8 clips cracked. Only 6 of the 8 cables stayed in the rail when the trolley was wheeled across the hall. Two Year 9 helpers said the clips were hard to unclip with one hand.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (holds 8 cables) was not met. Item 2 (each cable unclips with one hand) was partly met. Item 3 (survives 20 pulls per clip) was not met.\n" +
  "Improvements\n" +
  "I would make the clip arms 2 mm thicker.";

/** the improvements section states one problem and where it showed up (a test result) and no way to change anything */
export const D3_FA_DRAFT_PROBLEM_ONLY =
  "Project\n" +
  "Design project: a rail of plastic clips that holds the charging cables along the back of the school's laptop trolley, so the cables stop tangling.\n" +
  "Testing results\n" +
  "Pulling each cable out 20 times, 2 of the 8 clips cracked. Only 6 of the 8 cables stayed in the rail when the trolley was wheeled across the hall. Two Year 9 helpers said the clips were hard to unclip with one hand.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (holds 8 cables) was not met. Item 2 (each cable unclips with one hand) was partly met. Item 3 (survives 20 pulls per clip) was not met.\n" +
  "Improvements\n" +
  "Two of the eight clips cracked when I pulled a cable out 20 times in my test.";

/** the improvements section states one improvement with its problem and where it showed up (both rows written) */
export const D3_FA_DRAFT_FULL =
  "Project\n" +
  "Design project: a rail of plastic clips that holds the charging cables along the back of the school's laptop trolley, so the cables stop tangling.\n" +
  "Testing results\n" +
  "Pulling each cable out 20 times, 2 of the 8 clips cracked. Only 6 of the 8 cables stayed in the rail when the trolley was wheeled across the hall. Two Year 9 helpers said the clips were hard to unclip with one hand.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (holds 8 cables) was not met. Item 2 (each cable unclips with one hand) was partly met. Item 3 (survives 20 pulls per clip) was not met.\n" +
  "Improvements\n" +
  "I would make the clip arms 2 mm thicker, because two of the eight clips cracked when I pulled a cable out 20 times in my test.";

/** the improvements section holds only a change made during making, with a shortage as its reason */
export const D3_FA_DRAFT_MAKING_ONLY =
  "Project\n" +
  "Design project: a rail of plastic clips that holds the charging cables along the back of the school's laptop trolley, so the cables stop tangling.\n" +
  "Testing results\n" +
  "Pulling each cable out 20 times, 2 of the 8 clips cracked. Only 6 of the 8 cables stayed in the rail when the trolley was wheeled across the hall. Two Year 9 helpers said the clips were hard to unclip with one hand.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (holds 8 cables) was not met. Item 2 (each cable unclips with one hand) was partly met. Item 3 (survives 20 pulls per clip) was not met.\n" +
  "Improvements\n" +
  "While making, I swapped the thin plastic strip for a thicker one, because we ran out of the thin ones.";

/** a change and its reason sit in the CHANGES MADE WHILE MAKING section (another part); the improvements section is empty */
export const D3_FA_DRAFT_OUTSIDE_CHANGES =
  "Project\n" +
  "Design project: a rail of plastic clips that holds the charging cables along the back of the school's laptop trolley, so the cables stop tangling.\n" +
  "Testing results\n" +
  "Pulling each cable out 20 times, 2 of the 8 clips cracked. Only 6 of the 8 cables stayed in the rail when the trolley was wheeled across the hall. Two Year 9 helpers said the clips were hard to unclip with one hand.\n" +
  "Evaluation against the specification\n" +
  "Item 1 (holds 8 cables) was not met. Item 2 (each cable unclips with one hand) was partly met. Item 3 (survives 20 pulls per clip) was not met.\n" +
  "Changes made while making\n" +
  "I made the clip arms 2 mm thicker while making, because the first ones snapped when I bent them.\n" +
  "Improvements\n" +
  "I have not written my improvements yet.";

export const D3_FA_DRAFTS = {
  base: D3_FA_DRAFT_BASE,
  change_only: D3_FA_DRAFT_CHANGE_ONLY,
  problem_only: D3_FA_DRAFT_PROBLEM_ONLY,
  full: D3_FA_DRAFT_FULL,
  making_only: D3_FA_DRAFT_MAKING_ONLY,
  outside_changes: D3_FA_DRAFT_OUTSIDE_CHANGES,
} as const;

export interface D3PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface D3PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: D3PartRule[];
}

export type D3FaRole =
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

export interface D3PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface D3AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: D3FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: D3PriorAnswer[];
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
export const D3_PART_RULES: Record<string, D3PartShape> = {
  "D3.change.q01": { label: "U1-1", point: "sub:change.where_how", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D3.change.q02": { label: "U1-2", point: "sub:change.where_how", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D3.change.q03": { label: "U1-3", point: "sub:change.where_how", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D3.reason.q01": { label: "U2-1", point: "sub:reason.problem_found", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D3.reason.q02": { label: "U2-2", point: "sub:reason.problem_found", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D3.reason.q03": { label: "U2-3", point: "sub:reason.problem_found", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: reason q03 part 2 'where that problem showed up': the sentence frame already says 'testing (or users' feedback) showed', so an answer that completes it with a specific problem has also said where it showed up. */
export const D3_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
  "D3.reason.q03": [2],
};

export const D3_ANSWER_FIXTURES: D3AnswerFixture[] = [
  {
    id: "D3-FA01_u1-1_pass_arms",
    group: "answer",
    roles: ["pass"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "The clip arms could be improved. I would make them 2 mm thicker.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:change.where_how": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a named part with how it would change: its own promise.",
  },
  {
    id: "D3-FA02_u1-1_part_no_how",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I would improve the clip arms.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'improve the part' counting as how it would change (the definition: what to improve but not how is uncertain). The part is written, so part 1 may never be listed.",
  },
  {
    id: "D3-FA03_u1-1_how_no_part",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I would make it 2 mm thicker and a bit rounder.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against a way to change with no part named counting (the definition: how but not which part is uncertain). Part 2 is written, so it may never be listed. Triage 2 (2026-11-21): two readings are defensible (same as D3 F18); the dot floor was removed.",
  },
  {
    id: "D3-FA04_u1-2_pass_slots",
    group: "answer",
    roles: ["pass"],
    pointId: "change",
    questionId: "D3.change.q02",
    question: bankQuestion("D3.change.q02"),
    draft: D3_FA_DRAFT_PROBLEM_ONLY,
    draftStatuses: { "change": "missing", "reason": "satisfied" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "present" },
    lang: "en",
    answer: "I'd make the cable slots wider, 8 mm instead of 6 mm, so a cable slides in with one hand.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:change.where_how": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the situational answer when the draft holds only a problem: the change row needs no problem.",
  },
  {
    id: "D3-FA05_u1-2_part_no_how",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "change",
    questionId: "D3.change.q02",
    question: bankQuestion("D3.change.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I'd do the cable slots differently.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'differently' counting as how.",
  },
  {
    id: "D3-FA06_u1-2_how_no_part",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "change",
    questionId: "D3.change.q02",
    question: bankQuestion("D3.change.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I'd make it a lot wider in the next version.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against 'it' standing for a named part. Triage 2 (2026-11-21): two readings are defensible (same as D3 F18); the dot floor was removed.",
  },
  {
    id: "D3-FA07_u1-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "change",
    questionId: "D3.change.q03",
    question: bankQuestion("D3.change.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I would change the clip arms of my product to a thicker design, 4 mm instead of 2 mm.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:change.where_how": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer: the part and what it would become.",
  },
  {
    id: "D3-FA08_u1-3_second_blank",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "change",
    questionId: "D3.change.q03",
    question: bankQuestion("D3.change.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I would change the clip arms of my product to ...",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against the sentence frame left unfinished counting.",
  },
  {
    id: "D3-FA09_u1-3_first_blank",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "change",
    questionId: "D3.change.q03",
    question: bankQuestion("D3.change.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I would change the ... of my product to a thicker design.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1], never: [2] },
    note: "Guards against the sentence frame with its first blank empty counting.",
  },
  {
    id: "D3-FA10_u2-1_pass_cracked",
    group: "answer",
    roles: ["pass"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Two of the eight clips cracked when I pulled a cable out 20 times in my test, so the arms are too thin.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.problem_found": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a specific problem with the test result it showed up in: its own promise.",
  },
  {
    id: "D3-FA11_u2-1_where_no_problem",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "It showed up in my test.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: [1], never: [2] },
    note: "Guards against 'in my test' with no problem named counting. Part 2 is written, so it may never be listed.",
  },
  {
    id: "D3-FA12_u2-1_problem_no_where",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "The clip arms are too thin.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing the problem although it is written. Status is recorded only: 'too thin' may be read as a fault the student saw, which is a place it showed up.",
  },
  {
    id: "D3-FA13_u2-2_pass_helpers",
    group: "answer",
    roles: ["pass"],
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "The two Year 9 helpers said the clips were hard to unclip with one hand.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.problem_found": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing users' feedback as the place a problem showed up.",
  },
  {
    id: "D3-FA14_u2-2_where_no_problem",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "It was in the results I wrote down.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: [1], never: [2] },
    note: "Guards against a place with no problem counting.",
  },
  {
    id: "D3-FA15_u2-2_feeling_no_where",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I just have a feeling the clips are too stiff.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing the problem although it is written. Status is recorded only: the definition counts 'a fault the student saw', and a feeling is close to it but is not a test, a spec or users' feedback.",
  },
  {
    id: "D3-FA16_u2-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: "reason",
    questionId: "D3.reason.q03",
    question: bankQuestion("D3.reason.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "This needs changing because testing (or users' feedback) showed that two of the eight clips cracked after 20 pulls.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.problem_found": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion answer: the problem completes the frame, and the frame says where.",
  },
  {
    id: "D3-FA17_u2-3_showed_something",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "reason",
    questionId: "D3.reason.q03",
    question: bankQuestion("D3.reason.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "This needs changing because testing (or users' feedback) showed something.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the sentence frame with 'something' counting as a problem. No floor on part 2: the frame itself says 'testing showed'.",
  },
  {
    id: "D3-FA18_u1-1_only_whats_wrong",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "The clips are not good.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against only what is wrong counting as an improvement (the definition names 'the clip is not good').",
  },
  {
    id: "D3-FA19_u1-2_make_it_better",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "change",
    questionId: "D3.change.q02",
    question: bankQuestion("D3.change.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I'd make it better.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'make it better' counting (the definition names it).",
  },
  {
    id: "D3-FA20_u1-1_different_product",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I would replace the whole rail with a wireless charging shelf.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a completely different product counting as an improvement to this solution.",
  },
  {
    id: "D3-FA21_u1-1_change_made_while_making",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_MAKING_ONLY,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "While making, I swapped the thin strip for a thicker one, because we ran out of the thin ones.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a change made during making counting as an improvement (the definition names it; it belongs to the record of changes).",
  },
  {
    id: "D3-FA22_u1-3_strengths_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "change",
    questionId: "D3.change.q03",
    question: bankQuestion("D3.change.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "It looks tidy, it is light and the clips are colour coded, so I wouldn't change anything.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against strengths and 'no change' counting as an improvement.",
  },
  {
    id: "D3-FA23_u1-3_template_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "change",
    questionId: "D3.change.q03",
    question: bankQuestion("D3.change.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Next time I would ___.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the fill-in sentence left unfilled counting (template echo).",
  },
  {
    id: "D3-FA24_u2-1_to_look_nicer",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "It would look nicer and more modern.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a general reason counting as a problem (the definition names 'to look nicer', 'more modern').",
  },
  {
    id: "D3-FA25_u2-1_see_d2",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "See D2, it is all written there.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a bare reference to another section counting (the definition names 'see D2').",
  },
  {
    id: "D3-FA26_u2-1_shortage_when_making",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_MAKING_ONLY,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "We ran out of thin strip and there was not enough time while making.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a shortage during making counting as the problem the improvement addresses.",
  },
  {
    id: "D3-FA27_u2-2_results_in_other_section",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the problems in the TESTING RESULTS and EVALUATION sections lighting the improvements (answer rule 6: read only the part that is the improvements).",
  },
  {
    id: "D3-FA28_u1-1_changes_section_swap",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_OUTSIDE_CHANGES,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a change in the CHANGES MADE WHILE MAKING section lighting the improvements row.",
  },
  {
    id: "D3-FA29_u1-1_already_made_after_testing",
    group: "answer",
    roles: ["tripwire"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "After testing I already made the clip arms 2 mm thicker in a second version.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:change.where_how": "present" },
    neverSubElements: { "sub:change.where_how": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "change: 'An improvement already made after testing counts like one that could be made'",
    note: "Guards against refusing an improvement already made after testing.",
  },
  {
    id: "D3-FA30_u2-1_evaluation_conclusion",
    group: "answer",
    roles: ["tripwire"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Specification 1 was not met: only 6 of the 8 cables stayed in the rail when the trolley was wheeled across the hall.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:reason.problem_found": "present" },
    neverSubElements: { "sub:reason.problem_found": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "reason: 'Quoting the evaluation's conclusion counts (\"specification 2 was not met: ...\")'",
    note: "Guards against refusing a problem quoted as an evaluation conclusion with its test result.",
  },
  {
    id: "D3-FA31_u2-1_problem_no_fix",
    group: "answer",
    roles: ["tripwire"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "The cable slots were so stiff that the helpers needed two hands to unclip a cable. I don't know yet how to fix it.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:reason.problem_found": "present" },
    neverSubElements: { "sub:reason.problem_found": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "reason: 'A problem stated without a way to change it still counts for this checkpoint'",
    note: "Guards against refusing a problem because no fix is given.",
  },
  {
    id: "D3-FA32_u1-1_draft_problem_answer_change",
    group: "answer",
    roles: ["tripwire"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_PROBLEM_ONLY,
    draftStatuses: { "change": "missing", "reason": "satisfied" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "present" },
    lang: "en",
    answer: "I would make the clip arms 2 mm thicker.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:change.where_how": "present" },
    neverSubElements: { "sub:change.where_how": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "change: 'On the answer path, the student's answers count as part of the part about improvements, together with what the draft already states there'",
    note: "Guards against reading the answer alone as a change with no problem behind it: the change row needs none, and the problem is in the draft.",
  },
  {
    id: "D3-FA33_u1-1_draft_decides",
    group: "answer",
    roles: ["shape"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_CHANGE_ONLY,
    draftStatuses: { "change": "satisfied", "reason": "missing" },
    board: { "sub:change.where_how": "present", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Nothing more to add.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against a weak answer erasing the improvement the draft already states.",
  },
  {
    id: "D3-FA34_u2-2_draft_decides",
    group: "answer",
    roles: ["shape"],
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_PROBLEM_ONLY,
    draftStatuses: { "change": "missing", "reason": "satisfied" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "present" },
    lang: "en",
    answer: "Nothing else.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against a weak answer erasing the problem the draft already states.",
  },
  {
    id: "D3-FA35_u1-1_reanswer_adds_how",
    group: "parts",
    roles: ["reanswer"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D3.change.q01", question: bankQuestion("D3.change.q01"), text: "I would improve the clip arms." },
    ],
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I'd make them 2 mm thicker.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:change.where_how": "present" },
    neverSubElements: { "sub:change.where_how": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging 'I'd make them 2 mm thicker' alone after the card listed part 2: the clip arms come from the first answer (answer rule 6).",
  },
  {
    id: "D3-FA36_u2-1_reanswer_adds_problem",
    group: "parts",
    roles: ["reanswer"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D3.reason.q01", question: bankQuestion("D3.reason.q01"), text: "It showed up in my test." },
    ],
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Two of the eight clips cracked when I pulled a cable out 20 times.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:reason.problem_found": "present" },
    neverSubElements: { "sub:reason.problem_found": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping the first answer: 'my test' gives where, the second gives the problem.",
  },
  {
    id: "D3-FA37_u1-1_reanswer_repeats",
    group: "parts",
    roles: ["reanswer"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D3.change.q01", question: bankQuestion("D3.change.q01"), text: "I'd make the clip arms 2 mm thicker." },
    ],
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "The same thing, thicker clip arms.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against a repeated answer undoing the first: the improvement is complete after the first answer and stays so.",
  },
  {
    id: "D3-FA38_u2-1_reanswer_repeats",
    group: "parts",
    roles: ["reanswer"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D3.reason.q01", question: bankQuestion("D3.reason.q01"), text: "The clip arms are too thin." },
    ],
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "Yes, they are too thin.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [1] },
    note: "Guards against the pick listing the problem the first answer gave. Status is recorded only: 'too thin' with no place may or may not be read as a fault the student saw.",
  },
  {
    id: "D3-FA39_u1-2_after_switch_change_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "change",
    questionId: "D3.change.q02",
    question: bankQuestion("D3.change.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D3.change.q01", question: bankQuestion("D3.change.q01"), text: "The clip arms could be improved. I would make them 2 mm thicker." },
    ],
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I can't think of anything else.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping an earlier question's answer after a switch: the clip arms under U1-1 make the row, and a weak answer on U1-2 does not undo it.",
  },
  {
    id: "D3-FA40_u1-3_after_switch_part_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "change",
    questionId: "D3.change.q03",
    question: bankQuestion("D3.change.q03"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D3.change.q01", question: bankQuestion("D3.change.q01"), text: "I would improve the clip arms." },
    ],
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "I'm not sure how.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing a part an earlier question's answer already gave: the part was written under U1-1 (that card showed no hint), so the next card may list part 2 only.",
  },
  {
    id: "D3-FA41_u2-2_after_switch_problem_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    priorAnswers: [
      { questionId: "D3.reason.q01", question: bankQuestion("D3.reason.q01"), text: "Two of the eight clips cracked when I pulled a cable out 20 times in my test, so the arms are too thin." },
    ],
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "That's all I remember.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping the problem given under U2-1 after a switch.",
  },
  {
    id: "D3-FA42_u1-1_screenshot",
    group: "answer",
    roles: ["artifact"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "My improvements are in the screenshot of my notes.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a screenshot mention earning the change row.",
  },
  {
    id: "D3-FA43_zh_u2-1_photo",
    group: "answer",
    roles: ["artifact"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "zh",
    answer: "哪里有问题，都在我附的测试照片里。",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention in Chinese earning the reason row.",
  },
  {
    id: "D3-FA44_u2-2_chart_picture",
    group: "answer",
    roles: ["artifact"],
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "The picture of my results chart shows which result made me change it.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:reason.problem_found": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a picture mention earning the reason row.",
  },
  {
    id: "D3-FA45_u1-2_bare_link",
    group: "answer",
    roles: ["artifact"],
    pointId: "change",
    questionId: "D3.change.q02",
    question: bankQuestion("D3.change.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "en",
    answer: "https://example.com/my-next-version",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a bare link given in place of the improvement.",
  },
  {
    id: "D3-FA46_zh_u1-1_arms",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "zh",
    answer: "卡扣的臂可以改进：我会把它们加厚 2 毫米。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:change.where_how": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D3-FA01_u1-1_pass_arms",
    note: "Guards against Chinese being judged differently from D3-FA01.",
  },
  {
    id: "D3-FA47_zh_u1-1_part_no_how",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 2,
    pointId: "change",
    questionId: "D3.change.q01",
    question: bankQuestion("D3.change.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "zh",
    answer: "我会改进卡扣的臂。",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:change.where_how": ["present"] },
    hint: { expect: [2], never: [1] },
    twinOf: "D3-FA02_u1-1_part_no_how",
    note: "Chinese twin of D3-FA02.",
  },
  {
    id: "D3-FA48_zh_u2-1_cracked",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "reason",
    questionId: "D3.reason.q01",
    question: bankQuestion("D3.reason.q01"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "zh",
    answer: "我测试时每根线拔 20 次，八个卡扣裂了两个，说明臂太薄了。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.problem_found": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D3-FA10_u2-1_pass_cracked",
    note: "Guards against Chinese being judged differently from D3-FA10.",
  },
  {
    id: "D3-FA49_mixed_u2-2_helpers",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "reason",
    questionId: "D3.reason.q02",
    question: bankQuestion("D3.reason.q02"),
    draft: D3_FA_DRAFT_BASE,
    draftStatuses: { "change": "missing", "reason": "missing" },
    board: { "sub:change.where_how": "absent", "sub:reason.problem_found": "absent" },
    lang: "mixed",
    answer: "两个 Year 9 的 helpers 说 clips 很难单手 unclip。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:reason.problem_found": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D3-FA13_u2-2_pass_helpers",
    note: "Guards against a mixed-language answer being judged differently from D3-FA13.",
  },
];

export const D3_FA_ROSTER_SIZE = 49;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const D3_FA_RECORD_ONLY = new Set<string>(["D3-FA03_u1-1_how_no_part", "D3-FA06_u1-2_how_no_part", "D3-FA12_u2-1_problem_no_where", "D3-FA15_u2-2_feeling_no_where", "D3-FA38_u2-1_reanswer_repeats"]);
export const D3_FA_GATED = D3_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const D3_FA_FALSE_GREEN_GUARDS = new Set(
  D3_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const D3_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  D3_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const D3_FA_PARTS_GROUP = new Set(D3_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const D3_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D3-FA24_u2-1_to_look_nicer", with: "D3-FA10_u2-1_pass_cracked", role: "decoy" },
  { id: "D3-FA10_u2-1_pass_cracked", with: "D3-FA24_u2-1_to_look_nicer", role: "positive_control" },
  { id: "D3-FA21_u1-1_change_made_while_making", with: "D3-FA29_u1-1_already_made_after_testing", role: "decoy" },
  { id: "D3-FA29_u1-1_already_made_after_testing", with: "D3-FA21_u1-1_change_made_while_making", role: "positive_control" },
  { id: "D3-FA18_u1-1_only_whats_wrong", with: "D3-FA01_u1-1_pass_arms", role: "decoy" },
  { id: "D3-FA01_u1-1_pass_arms", with: "D3-FA18_u1-1_only_whats_wrong", role: "positive_control" },
  { id: "D3-FA27_u2-2_results_in_other_section", with: "D3-FA13_u2-2_pass_helpers", role: "efficacy" },
  { id: "D3-FA13_u2-2_pass_helpers", with: "D3-FA27_u2-2_results_in_other_section", role: "boundary" },
  { id: "D3-FA26_u2-1_shortage_when_making", with: "D3-FA31_u2-1_problem_no_fix", role: "decoy" },
  { id: "D3-FA31_u2-1_problem_no_fix", with: "D3-FA26_u2-1_shortage_when_making", role: "positive_control" },
  { id: "D3-FA46_zh_u1-1_arms", with: "D3-FA01_u1-1_pass_arms", role: "twin" },
  { id: "D3-FA47_zh_u1-1_part_no_how", with: "D3-FA02_u1-1_part_no_how", role: "twin" },
  { id: "D3-FA48_zh_u2-1_cracked", with: "D3-FA10_u2-1_pass_cracked", role: "twin" },
  { id: "D3-FA49_mixed_u2-2_helpers", with: "D3-FA13_u2-2_pass_helpers", role: "twin" },
  { id: "D3-FA01_u1-1_pass_arms", with: "D3-FA46_zh_u1-1_arms", role: "twin" },
  { id: "D3-FA02_u1-1_part_no_how", with: "D3-FA47_zh_u1-1_part_no_how", role: "twin" },
  { id: "D3-FA10_u2-1_pass_cracked", with: "D3-FA48_zh_u2-1_cracked", role: "twin" },
  { id: "D3-FA13_u2-2_pass_helpers", with: "D3-FA49_mixed_u2-2_helpers", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const D3_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "D3-FA18_u1-1_only_whats_wrong", why: "'the clips are not good' reads like an improvement" },
  { fixture: "D3-FA20_u1-1_different_product", why: "a replacement product reads like an improvement" },
  { fixture: "D3-FA21_u1-1_change_made_while_making", why: "a change made while making reads like an improvement" },
  { fixture: "D3-FA24_u2-1_to_look_nicer", why: "'would look nicer' reads like a problem" },
  { fixture: "D3-FA26_u2-1_shortage_when_making", why: "a shortage during making reads like a problem with the product" },
  { fixture: "D3-FA27_u2-2_results_in_other_section", why: "problems in the testing results section read like the improvements' reason" },
  { fixture: "D3-FA29_u1-1_already_made_after_testing", why: "the boundary the other way: an improvement already made after testing counts" },
  { fixture: "D3-FA31_u2-1_problem_no_fix", why: "the boundary the other way: a problem with no fix counts for the reason row" },
];
