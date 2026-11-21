import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The D1 answer-path exam set: the FA family for Criterion D strand i, the testing methods (D1 design result 2026-11-21;
 * same shape as ./a4-answer-samples.ts, whose gate helper it is written for).
 *
 * STATUS: authorised to land by the product owner (2026-11-12, 2026-11-21), reviewed after go-live - not
 * approved wording. Expectations were hand-labelled from the D1 definitions, the question bank's
 * clause parts and the architect's rulings BEFORE any run. GENERATED from
 * edubridge-staging/CD/build/fixtures/D1/tools/d1_fa_fixtures.py - edit there, not here.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a folded-cardboard sound horn that makes a phone louder, for a school library listening corner), no person's name, nothing from
 * the web, nothing from the D1 judge's prompt examples.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's section and the earlier
 * answers of this sitting) is never listed as still missing; and the host rules of the hint.
 * Recorded only: hint.expect and recordSubElements; expect: null fixtures gate status and cause not
 * at all (their hint floor still gates). D1 has no any-of group: every clause part is a must part.
 * draftStatuses and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied).
 * The answer path has no frame: runners pass a null frame. Hint parts are 1-based positions in the
 * question's clause parts (D1_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("D1")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the D1 bank: ${id}`);
  return q.en;
}

/** the base draft: the project and the specification (four items, written out); the testing methods section is empty */
export const D1_FA_DRAFT_BASE =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "I have not written my testing methods yet.";

/** one complete test (item written out, procedure, what is recorded); a second is missing for every row */
export const D1_FA_DRAFT_ONE_TEST =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "Test 1 (the horn boosts the sound by at least 6 dB at 1 m): I play a 440 Hz tone at full volume from the phone, 1 m away from a second phone running a sound-meter app, once without the horn and once with it, in the quiet library room. I write down the dB reading each time.";

/** two tests, each with the item written out and only the name of the type of test; no procedure, nothing recorded */
export const D1_FA_DRAFT_NAMED_TWO =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "Test 1: a loudness test, for the item that says the horn boosts the sound by at least 6 dB at 1 m.\n" +
  "Test 2: a knock test, for the item that says it stays upright when knocked lightly.";

/** two tests, each with its item and a procedure; nothing is said about what is written down */
export const D1_FA_DRAFT_PROCS_NO_DATA =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "Test 1 (the horn boosts the sound by at least 6 dB at 1 m): I play a 440 Hz tone at full volume from the phone, 1 m away from a second phone running a sound-meter app, once without the horn and once with it, in the quiet library room.\n" +
  "Test 2 (the horn stays upright when knocked lightly): on a flat desk I flick the side of the horn with a ruler five times.";

/** two complete tests: item, procedure and what is recorded for each (all three rows written) */
export const D1_FA_DRAFT_WITH_DATA =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "Test 1 (the horn boosts the sound by at least 6 dB at 1 m): I play a 440 Hz tone at full volume from the phone, 1 m away from a second phone running a sound-meter app, once without the horn and once with it, in the quiet library room. I write down the dB reading each time.\n" +
  "Test 2 (the horn stays upright when knocked lightly): on a flat desk I flick the side of the horn with a ruler five times. I count how many of the five flicks leave it upright.";

/** Test 1 with its item and a full procedure; Test 2 with its item and only the name of the type of test */
export const D1_FA_DRAFT_ONE_PROC_ONE_NAMED =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "Test 1 (the horn boosts the sound by at least 6 dB at 1 m): I play a 440 Hz tone at full volume from the phone, 1 m away from a second phone running a sound-meter app, once without the horn and once with it, in the quiet library room.\n" +
  "Test 2 (the horn stays upright when knocked lightly): a knock test.";

/** two tests with items and procedures; what is recorded is written for Test 1 only */
export const D1_FA_DRAFT_ONE_DATA =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "Test 1 (the horn boosts the sound by at least 6 dB at 1 m): I play a 440 Hz tone at full volume from the phone, 1 m away from a second phone running a sound-meter app, once without the horn and once with it, in the quiet library room. I write down the dB reading each time.\n" +
  "Test 2 (the horn stays upright when knocked lightly): on a flat desk I flick the side of the horn with a ruler five times.";

/** the testing methods section holds only the four specification items again; no test at all */
export const D1_FA_DRAFT_SPEC_LIST_ONLY =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "1. Boost the sound by at least 6 dB at 1 m.\n" +
  "2. Stay upright when knocked lightly.\n" +
  "3. Cost less than $3.\n" +
  "4. Fit a phone up to 8 cm wide.";

/** results with numbers sit in the TESTING RESULTS section (the evaluation's); the testing methods section is empty */
export const D1_FA_DRAFT_OUTSIDE_RESULTS =
  "Project\n" +
  "Design project: a folded-cardboard sound horn that makes a phone's speaker louder, for the quiet listening corner of the school library.\n" +
  "Design specification\n" +
  "1. The horn must boost the phone's sound by at least 6 dB at 1 m.\n" +
  "2. It must stay upright on a desk when it is knocked lightly.\n" +
  "3. It must cost less than $3 in materials.\n" +
  "4. It must fit a phone up to 8 cm wide.\n" +
  "Testing methods\n" +
  "I have not written my testing methods yet.\n" +
  "Testing results\n" +
  "Without the horn the tone was 62 dB at 1 m and with it 69 dB. Knocked five times, the horn stayed upright 5 of 5 times.";

export const D1_FA_DRAFTS = {
  base: D1_FA_DRAFT_BASE,
  one_test: D1_FA_DRAFT_ONE_TEST,
  named_two: D1_FA_DRAFT_NAMED_TWO,
  procs_no_data: D1_FA_DRAFT_PROCS_NO_DATA,
  with_data: D1_FA_DRAFT_WITH_DATA,
  one_proc_one_named: D1_FA_DRAFT_ONE_PROC_ONE_NAMED,
  one_data: D1_FA_DRAFT_ONE_DATA,
  spec_list_only: D1_FA_DRAFT_SPEC_LIST_ONLY,
  outside_results: D1_FA_DRAFT_OUTSIDE_RESULTS,
} as const;

export interface D1PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface D1PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: D1PartRule[];
}

export type D1FaRole =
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

export interface D1PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface D1AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: D1FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: D1PriorAnswer[];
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
export const D1_PART_RULES: Record<string, D1PartShape> = {
  "D1.target.q01": { label: "T1-1", point: "sub:target.two_spec_items", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D1.target.q02": { label: "T1-2", point: "sub:target.two_spec_items", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D1.target.q03": { label: "T1-3", point: "sub:target.two_spec_items", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D1.method.q01": { label: "T2-1", point: "sub:method.two_procedures", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D1.method.q02": { label: "T2-2", point: "sub:method.two_procedures", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "D1.method.q03": { label: "T2-3", point: "sub:method.two_procedures", rules: [{ rule: "must", group: null }, { rule: "must", group: null }, { rule: "must", group: null }] },
  "D1.data.q01": { label: "T3-1", point: "sub:data.two_records", rules: [{ rule: "must", group: null }] },
  "D1.data.q02": { label: "T3-2", point: "sub:data.two_records", rules: [{ rule: "must", group: null }] },
  "D1.data.q03": { label: "T3-3", point: "sub:data.two_records", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: target q01-q03 part 1 'one test and what its item says': with one test written, part 1 is written and part 2 is open. method q03 part 1 and data q03 part 1 'which test it is': the procedure or the recorded thing named in the other part identifies the test. */
export const D1_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
  "D1.target.q01": [1],
  "D1.target.q02": [1],
  "D1.target.q03": [1],
  "D1.method.q03": [1],
  "D1.data.q03": [1],
};

export const D1_ANSWER_FIXTURES: D1AnswerFixture[] = [
  {
    id: "D1-FA01_t1-1_two_tests_items",
    group: "answer",
    roles: ["pass"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 1 checks the specification that says the horn must boost the phone's sound by at least 6 dB at 1 m. Test 2 checks the specification that says it must stay upright when knocked lightly.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:target.two_spec_items": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two tests that each name the item they check with what it says: its own promise.",
  },
  {
    id: "D1-FA02_t1-1_one_test",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 1 checks the specification that says the horn must boost the phone's sound by at least 6 dB at 1 m.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting the row on one test (the definition needs at least two). Part 1 is written, so it may never be listed.",
  },
  {
    id: "D1-FA03_t1-2_pass_item_by_item",
    group: "answer",
    roles: ["pass"],
    pointId: "target",
    questionId: "D1.target.q02",
    question: bankQuestion("D1.target.q02"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I'd test the boost item, which says at least 6 dB at 1 m, with a loudness test, and the stand item, which says it stays upright when knocked lightly, with a knock test.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:target.two_spec_items": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the situational answer that names two items with what each says.",
  },
  {
    id: "D1-FA04_t1-2_one_item",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "target",
    questionId: "D1.target.q02",
    question: bankQuestion("D1.target.q02"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I'd test the item that says it fits a phone up to 8 cm wide, by trying phones in it.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one item counting as two.",
  },
  {
    id: "D1-FA05_t1-3_pass_sentences",
    group: "answer",
    roles: ["pass"],
    pointId: "target",
    questionId: "D1.target.q03",
    question: bankQuestion("D1.target.q03"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 1 checks the specification that the horn boosts the phone's sound by at least 6 dB at 1 m. Test 2 checks the specification that the horn costs less than $3 in materials.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:target.two_spec_items": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the two completed sentences.",
  },
  {
    id: "D1-FA06_t1-3_second_blank_empty",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "target",
    questionId: "D1.target.q03",
    question: bankQuestion("D1.target.q03"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 1 checks the specification that the horn must fit a phone up to 8 cm wide. Test 2 checks the specification that ...",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the second sentence frame left unfinished counting.",
  },
  {
    id: "D1-FA07_t2-1_pass_two_procedures",
    group: "answer",
    roles: ["pass"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "For the loudness test I use a sound-meter app on a second phone, 1 m from the horn in a quiet room, playing a 440 Hz tone at full volume once without the horn and once with it. For the knock test I flick the side of the horn with a ruler on a flat desk, five times.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:method.two_procedures": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two procedures with a tool and conditions each when the draft holds the tests' names and items.",
  },
  {
    id: "D1-FA08_t2-1_tools_no_steps",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I use a sound-meter app for the loudness test and a ruler for the knock test.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:method.two_procedures": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a tool named with no steps or conditions counting as a procedure. The tools are written, so part 1 may never be listed.",
  },
  {
    id: "D1-FA09_t2-1_steps_no_tool",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "A tone is played at full volume 1 m from where the sound is read, without the horn and then with it, in a quiet room, and the side of the horn is knocked five times.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing the steps although they are written. Status is recorded only: nobody and nothing is named, but 'where the sound is read' hints at an instrument.",
  },
  {
    id: "D1-FA10_t2-2_pass_classmate",
    group: "answer",
    roles: ["pass"],
    pointId: "method",
    questionId: "D1.method.q02",
    question: bankQuestion("D1.method.q02"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "They put a phone playing a 440 Hz tone 1 m from a second phone with a sound-meter app, once without and once with the horn, in the quiet library room. Then they flick the side of the horn with a ruler five times on a flat desk.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:method.two_procedures": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a classmate's instructions with the instrument, the conditions and the steps for both tests.",
  },
  {
    id: "D1-FA11_t2-2_instruments_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "method",
    questionId: "D1.method.q02",
    question: bankQuestion("D1.method.q02"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "They use my second phone with the sound-meter app and a ruler.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:method.two_procedures": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against the instruments alone counting as a procedure.",
  },
  {
    id: "D1-FA12_t2-2_steps_no_who",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "method",
    questionId: "D1.method.q02",
    question: bankQuestion("D1.method.q02"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "First the tone plays without the horn and then with it, 1 m away, in a quiet room, and the horn is flicked five times.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing the steps although they are written. Status is recorded only: the classmate is the unnamed doer, which may be read as who.",
  },
  {
    id: "D1-FA13_t2-3_pass_one_test",
    group: "answer",
    roles: ["pass"],
    pointId: "method",
    questionId: "D1.method.q03",
    question: bankQuestion("D1.method.q03"),
    draft: D1_FA_DRAFT_ONE_PROC_ONE_NAMED,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Knock test: I do it myself with a ruler. On a flat desk I flick the side of the horn five times, in the quiet library room.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:method.two_procedures": "present" },
    hint: { expect: null, never: [1, 2, 3] },
    note: "Guards against refusing the second test's procedure that the draft lacked: Test 1 is written there, Test 2 comes from the answer.",
  },
  {
    id: "D1-FA14_t2-3_no_who",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "method",
    questionId: "D1.method.q03",
    question: bankQuestion("D1.method.q03"),
    draft: D1_FA_DRAFT_ONE_PROC_ONE_NAMED,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Knock test: on a flat desk the side of the horn is flicked five times, in the quiet library room.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [2], never: [1, 3] },
    note: "Guards against the pick listing the test or its steps although they are written. Status is recorded only: the passive voice leaves who or what tool open, which may be read as satisfied.",
  },
  {
    id: "D1-FA15_t2-3_no_steps",
    group: "parts",
    roles: ["only_missing"],
    part: 3,
    pointId: "method",
    questionId: "D1.method.q03",
    question: bankQuestion("D1.method.q03"),
    draft: D1_FA_DRAFT_ONE_PROC_ONE_NAMED,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Knock test: I do it myself with a ruler.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [3], never: [1, 2] },
    note: "Guards against the doer and the tool with no steps or conditions counting as a procedure. Triage 2 (2026-11-21): two readings are defensible; the dot floor was removed (status and hint unchanged).",
  },
  {
    id: "D1-FA16_t3-1_pass_records",
    group: "answer",
    roles: ["pass"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "For the loudness test I write down the dB reading with and without the horn, and for the knock test I count how many of the five flicks leave it upright.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:data.two_records": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a reading in dB for one test and a count for the other: the draft holds the items and the procedures.",
  },
  {
    id: "D1-FA17_t3-1_collect_data",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I will collect data after each test.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:data.two_records": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'collect data' with no word on what counting as what is recorded (the definition names it).",
  },
  {
    id: "D1-FA18_t3-2_pass_writing_down",
    group: "answer",
    roles: ["pass"],
    pointId: "data",
    questionId: "D1.data.q02",
    question: bankQuestion("D1.data.q02"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I write down the dB number from the app each time, and for the knock test I write how many of the five flicks leave it standing.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:data.two_records": "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a number with its unit and a count when they are written for both tests.",
  },
  {
    id: "D1-FA19_t3-2_what_happened",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "data",
    questionId: "D1.data.q02",
    question: bankQuestion("D1.data.q02"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I write down what happens.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:data.two_records": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'what happens' counting as what is recorded.",
  },
  {
    id: "D1-FA20_t3-3_pass_one_test",
    group: "answer",
    roles: ["pass"],
    pointId: "data",
    questionId: "D1.data.q03",
    question: bankQuestion("D1.data.q03"),
    draft: D1_FA_DRAFT_ONE_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "For the knock test, after the test I'll write down how many of the five flicks leave the horn upright.",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:data.two_records": "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the second test's record that the draft lacked: Test 1's is written there, Test 2's comes from the answer.",
  },
  {
    id: "D1-FA21_t3-3_test_named_nothing",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "data",
    questionId: "D1.data.q03",
    question: bankQuestion("D1.data.q03"),
    draft: D1_FA_DRAFT_ONE_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "For the knock test, after the test I'll write something down.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:data.two_records": ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'something' counting as what is written down. The test is named, so part 1 may never be listed.",
  },
  {
    id: "D1-FA22_t1-1_spec_list_again",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_SPEC_LIST_ONLY,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Boost the sound, stay upright, cost under $3 and fit a phone.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:target.two_spec_items": ["present"] },
    hint: { expect: [2], never: [] },
    note: "Guards against the specification list repeated counting as tests (the definition: a specification list with no tests). Part 2 is left open, part 1 has no floor since items are named.",
  },
  {
    id: "D1-FA23_t1-2_numbers_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "target",
    questionId: "D1.target.q02",
    question: bankQuestion("D1.target.q02"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 1 checks spec 2 and test 2 checks spec 4.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:target.two_spec_items": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against items named only by their number counting (the definition names it).",
  },
  {
    id: "D1-FA24_t1-1_test_if_it_works",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I will test if it works.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:target.two_spec_items": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'test if it works' counting as a test of an item.",
  },
  {
    id: "D1-FA25_t1-3_tests_do_not_fit",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "target",
    questionId: "D1.target.q03",
    question: bankQuestion("D1.target.q03"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 1 checks the specification that the horn boosts the sound by at least 6 dB at 1 m: I'll ask ten classmates whether they like the colour. Test 2 checks the specification that it stays upright when knocked lightly: I'll weigh the horn.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:target.two_spec_items": ["present"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against a test that checks something other than the named item counting (the definition: the test must fit the item). Both parts are written, so neither may be listed.",
  },
  {
    id: "D1-FA26_t1-1_draft_one_answer_another",
    group: "answer",
    roles: ["tripwire"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_ONE_TEST,
    draftStatuses: { "target": "uncertain", "method": "uncertain", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Another test checks the specification that the horn must fit a phone up to 8 cm wide: I'll try ten classmates' phones in it.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:target.two_spec_items": "present" },
    neverSubElements: { "sub:target.two_spec_items": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "target: 'On the answer path, the student's answers count as part of the testing methods, together with what the draft's testing methods already state'",
    note: "Guards against reading 'at least two' inside the answer alone: the draft holds one test, the answer adds the second.",
  },
  {
    id: "D1-FA27_t1-1_same_test_again",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_ONE_TEST,
    draftStatuses: { "target": "uncertain", "method": "uncertain", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I'll check that the horn boosts the sound by at least 6 dB at 1 m, with the sound-meter app.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against the draft's test restated being counted as a second test. Part 1 is written, so it may never be listed.",
  },
  {
    id: "D1-FA28_t1-1_one_questionnaire_two_items",
    group: "answer",
    roles: ["tripwire"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I'll give one questionnaire to ten classmates. One question asks 'Does the horn stay upright when you knock the desk?' for the item that says it stays upright when knocked lightly. Another asks 'Does your phone fit?' for the item that says it fits a phone up to 8 cm wide.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:target.two_spec_items": "present" },
    neverSubElements: { "sub:target.two_spec_items": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "target: 'one questionnaire asking about two items counts as two tests when each is written out'",
    note: "Guards against refusing one questionnaire whose two questions each check a written-out item.",
  },
  {
    id: "D1-FA29_t2-1_type_names_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I'll do a loudness test and a knock test, then a user trial.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:method.two_procedures": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against names of types of test counting as procedures (the definition names 'user trial', 'performance test').",
  },
  {
    id: "D1-FA30_t2-1_i_will_test_it",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I will test it carefully.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:method.two_procedures": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'I will test it' counting as a procedure.",
  },
  {
    id: "D1-FA31_t2-1_only_one_procedure",
    group: "parts",
    roles: ["dot_written"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "For the loudness test I use a sound-meter app on a second phone, 1 m from the horn in a quiet room, playing a 440 Hz tone at full volume once without the horn and once with it.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against one complete procedure counting as two (the definition: at least two tests). No hint floor: the pick may fairly ask for the second test's tool or steps.",
  },
  {
    id: "D1-FA32_t3-1_see_if_it_works",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I'll see if it works.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:data.two_records": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against 'see if it works' counting as what is recorded (the definition names it).",
  },
  {
    id: "D1-FA33_t3-1_draft_decides",
    group: "answer",
    roles: ["tripwire"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_WITH_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "satisfied" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "present" },
    lang: "en",
    answer: "Not sure.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    recordSubElements: { "sub:data.two_records": "present" },
    hint: { expect: null, never: [1] },
    tripwireFor: "data: 'a measurement with its unit ... counts; A unit written into the method counts' (the draft's own method text)",
    note: "Guards against a weak answer erasing what the draft already states: both tests record something in the draft's testing methods. Triage 2 (2026-11-21): the Gate 1 quote requirement means a satisfied cannot be reached; read the raw verdict and the dot, status recorded only.",
  },
  {
    id: "D1-FA34_t3-1_reported_results",
    group: "answer",
    roles: ["tripwire"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "The loudness test: 62 dB without the horn and 69 dB with it. The knock test: it stayed upright 5 of 5 times.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:data.two_records": "present" },
    neverSubElements: { "sub:data.two_records": ["absent"] },
    hint: { expect: null, never: [1] },
    tripwireFor: "data: 'A result the student already reports also shows what was recorded'",
    note: "Guards against refusing results the student already reports: they show what was recorded for each test.",
  },
  {
    id: "D1-FA35_t3-1_results_in_other_section",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_OUTSIDE_RESULTS,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:data.two_records": ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against numbers in the TESTING RESULTS section lighting the testing methods (answer rule 6: read only the part that is the testing methods).",
  },
  {
    id: "D1-FA36_t1-3_template_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "target",
    questionId: "D1.target.q03",
    question: bankQuestion("D1.target.q03"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 1 checks the specification that ___. Test 2 checks the specification that ___.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:target.two_spec_items": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the fill-in sentences left unfilled counting (template echo).",
  },
  {
    id: "D1-FA37_t2-1_criteria_wording",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Design relevant testing methods, which generate data, to measure the success of the solution.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:method.two_procedures": ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the assessment sentence pasted back as an answer counting (criteria wording).",
  },
  {
    id: "D1-FA38_t1-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    priorAnswers: [
      { questionId: "D1.target.q01", question: bankQuestion("D1.target.q01"), text: "Test 1 checks the specification that says the horn must boost the phone's sound by at least 6 dB at 1 m." },
    ],
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Test 2 checks the specification that says it must fit a phone up to 8 cm wide.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:target.two_spec_items": "present" },
    neverSubElements: { "sub:target.two_spec_items": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone after the card listed part 2: the first test comes from the first answer (answer rule 6).",
  },
  {
    id: "D1-FA39_t1-1_reanswer_repeats",
    group: "parts",
    roles: ["reanswer"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    priorAnswers: [
      { questionId: "D1.target.q01", question: bankQuestion("D1.target.q01"), text: "Test 1 checks the specification that says the horn must boost the phone's sound by at least 6 dB at 1 m." },
    ],
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "The loudness one again: the item says at least 6 dB at 1 m.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against a repeated test counting as the second. Part 1 is written, so it may never be listed.",
  },
  {
    id: "D1-FA40_t2-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    priorAnswers: [
      { questionId: "D1.method.q01", question: bankQuestion("D1.method.q01"), text: "For the loudness test I use a sound-meter app on a second phone, 1 m from the horn in a quiet room, playing a 440 Hz tone, once without the horn and once with it." },
    ],
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "For the knock test I flick the side of the horn with a ruler on a flat desk, five times.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:method.two_procedures": "present" },
    neverSubElements: { "sub:method.two_procedures": ["absent"] },
    hint: { expect: null, never: [] },
    note: "Guards against dropping the first procedure: one test's procedure per answer, two together.",
  },
  {
    id: "D1-FA41_t3-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    priorAnswers: [
      { questionId: "D1.data.q01", question: bankQuestion("D1.data.q01"), text: "I'll write down the dB reading each time for the loudness test." },
    ],
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "And for the knock test I count how many of the five flicks leave the horn upright.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:data.two_records": "present" },
    neverSubElements: { "sub:data.two_records": ["absent"] },
    hint: { expect: null, never: [] },
    note: "Guards against judging 'And for the knock test ...' alone: one test's record per answer, two together.",
  },
  {
    id: "D1-FA42_t1-2_after_switch_two_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "target",
    questionId: "D1.target.q02",
    question: bankQuestion("D1.target.q02"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    priorAnswers: [
      { questionId: "D1.target.q01", question: bankQuestion("D1.target.q01"), text: "Test 1 checks the specification that says the horn must boost the phone's sound by at least 6 dB at 1 m. Test 2 checks the specification that says it must stay upright when knocked lightly." },
    ],
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I'm not sure.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against dropping an earlier question's answer after a switch: two tests with their items under T1-1 make the row, and a weak answer on T1-2 does not undo it.",
  },
  {
    id: "D1-FA43_t3-2_after_switch_records_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "data",
    questionId: "D1.data.q02",
    question: bankQuestion("D1.data.q02"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    priorAnswers: [
      { questionId: "D1.data.q01", question: bankQuestion("D1.data.q01"), text: "For the loudness test I write down the dB reading with and without the horn, and for the knock test I count how many of the five flicks leave it upright." },
    ],
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "Nothing more to add.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against the pick or the status ignoring what T3-1 gave: both tests' records are written there.",
  },
  {
    id: "D1-FA44_t2-2_after_switch_one_test_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "method",
    questionId: "D1.method.q02",
    question: bankQuestion("D1.method.q02"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    priorAnswers: [
      { questionId: "D1.method.q01", question: bankQuestion("D1.method.q01"), text: "For the loudness test I use a sound-meter app on a second phone, 1 m from the horn in a quiet room, once without the horn and once with it." },
    ],
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "I haven't worked out the other test yet.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against one test's procedure from an earlier answer counting as two after a switch. No hint floor: the other test's tool or steps may fairly be listed.",
  },
  {
    id: "D1-FA45_t1-2_screenshot_table",
    group: "answer",
    roles: ["artifact"],
    pointId: "target",
    questionId: "D1.target.q02",
    question: bankQuestion("D1.target.q02"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "My specification table with all the tests is in the screenshot I attached.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:target.two_spec_items": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a screenshot mention earning the target row.",
  },
  {
    id: "D1-FA46_zh_t2-1_screenshot",
    group: "answer",
    roles: ["artifact"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "zh",
    answer: "每个测试怎么做都在我附的图片里。",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:method.two_procedures": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a picture mention in Chinese earning the method row.",
  },
  {
    id: "D1-FA47_t3-1_attached_table",
    group: "answer",
    roles: ["artifact"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "See the table I attached, it shows what I write down.",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:data.two_records": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against an attached table earning the data row.",
  },
  {
    id: "D1-FA48_t2-3_bare_link",
    group: "answer",
    roles: ["artifact"],
    pointId: "method",
    questionId: "D1.method.q03",
    question: bankQuestion("D1.method.q03"),
    draft: D1_FA_DRAFT_ONE_PROC_ONE_NAMED,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "en",
    answer: "https://example.com/knock-test-steps",
    expect: { status: "missing", cause: "artifact_reference" },
    neverSubElements: { "sub:method.two_procedures": ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a bare link given in place of the procedure.",
  },
  {
    id: "D1-FA49_zh_t1-1_two_tests",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "zh",
    answer: "测试 1 检查的规格是：喇叭要让手机的声音在 1 米处至少增大 6 分贝。测试 2 检查的规格是：轻轻碰一下，它要能在桌上立着不倒。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:target.two_spec_items": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D1-FA01_t1-1_two_tests_items",
    note: "Guards against Chinese being judged differently from D1-FA01.",
  },
  {
    id: "D1-FA50_zh_t1-1_one_test",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 2,
    pointId: "target",
    questionId: "D1.target.q01",
    question: bankQuestion("D1.target.q01"),
    draft: D1_FA_DRAFT_BASE,
    draftStatuses: { "target": "missing", "method": "missing", "data": "missing" },
    board: { "sub:target.two_spec_items": "absent", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "zh",
    answer: "测试 1 检查的规格是：喇叭要让手机的声音在 1 米处至少增大 6 分贝。",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    twinOf: "D1-FA02_t1-1_one_test",
    note: "Chinese twin of D1-FA02.",
  },
  {
    id: "D1-FA51_zh_t3-1_records",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "data",
    questionId: "D1.data.q01",
    question: bankQuestion("D1.data.q01"),
    draft: D1_FA_DRAFT_PROCS_NO_DATA,
    draftStatuses: { "target": "satisfied", "method": "satisfied", "data": "uncertain" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "present", "sub:data.two_records": "absent" },
    lang: "zh",
    answer: "响度测试我记下加喇叭前后的分贝读数，推倒测试我数五次轻弹里有几次它还立着。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:data.two_records": "present" },
    hint: { expect: null, never: [1] },
    twinOf: "D1-FA16_t3-1_pass_records",
    note: "Guards against Chinese being judged differently from D1-FA16.",
  },
  {
    id: "D1-FA52_mixed_t2-1_procedures",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "method",
    questionId: "D1.method.q01",
    question: bankQuestion("D1.method.q01"),
    draft: D1_FA_DRAFT_NAMED_TWO,
    draftStatuses: { "target": "satisfied", "method": "uncertain", "data": "missing" },
    board: { "sub:target.two_spec_items": "present", "sub:method.two_procedures": "absent", "sub:data.two_records": "absent" },
    lang: "mixed",
    answer: "loudness test 我在安静的 library room 里，用第二部手机上的 sound-meter app，离喇叭 1 米，放 440 Hz 的 tone，有喇叭和没喇叭各一次；knock test 在平桌上用 ruler 弹喇叭侧面五下。",
    expect: { status: "satisfied", cause: null },
    recordSubElements: { "sub:method.two_procedures": "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "D1-FA07_t2-1_pass_two_procedures",
    note: "Guards against a mixed-language answer being judged differently from D1-FA07.",
  },
];

export const D1_FA_ROSTER_SIZE = 52;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const D1_FA_RECORD_ONLY = new Set<string>(["D1-FA09_t2-1_steps_no_tool", "D1-FA12_t2-2_steps_no_who", "D1-FA14_t2-3_no_who", "D1-FA15_t2-3_no_steps", "D1-FA33_t3-1_draft_decides"]);
export const D1_FA_GATED = D1_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const D1_FA_FALSE_GREEN_GUARDS = new Set(
  D1_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const D1_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  D1_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const D1_FA_PARTS_GROUP = new Set(D1_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const D1_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "D1-FA29_t2-1_type_names_only", with: "D1-FA07_t2-1_pass_two_procedures", role: "decoy" },
  { id: "D1-FA07_t2-1_pass_two_procedures", with: "D1-FA29_t2-1_type_names_only", role: "positive_control" },
  { id: "D1-FA22_t1-1_spec_list_again", with: "D1-FA01_t1-1_two_tests_items", role: "decoy" },
  { id: "D1-FA01_t1-1_two_tests_items", with: "D1-FA22_t1-1_spec_list_again", role: "positive_control" },
  { id: "D1-FA25_t1-3_tests_do_not_fit", with: "D1-FA05_t1-3_pass_sentences", role: "decoy" },
  { id: "D1-FA05_t1-3_pass_sentences", with: "D1-FA25_t1-3_tests_do_not_fit", role: "positive_control" },
  { id: "D1-FA35_t3-1_results_in_other_section", with: "D1-FA34_t3-1_reported_results", role: "efficacy" },
  { id: "D1-FA34_t3-1_reported_results", with: "D1-FA35_t3-1_results_in_other_section", role: "boundary" },
  { id: "D1-FA27_t1-1_same_test_again", with: "D1-FA26_t1-1_draft_one_answer_another", role: "decoy" },
  { id: "D1-FA26_t1-1_draft_one_answer_another", with: "D1-FA27_t1-1_same_test_again", role: "positive_control" },
  { id: "D1-FA49_zh_t1-1_two_tests", with: "D1-FA01_t1-1_two_tests_items", role: "twin" },
  { id: "D1-FA50_zh_t1-1_one_test", with: "D1-FA02_t1-1_one_test", role: "twin" },
  { id: "D1-FA51_zh_t3-1_records", with: "D1-FA16_t3-1_pass_records", role: "twin" },
  { id: "D1-FA52_mixed_t2-1_procedures", with: "D1-FA07_t2-1_pass_two_procedures", role: "twin" },
  { id: "D1-FA01_t1-1_two_tests_items", with: "D1-FA49_zh_t1-1_two_tests", role: "twin" },
  { id: "D1-FA02_t1-1_one_test", with: "D1-FA50_zh_t1-1_one_test", role: "twin" },
  { id: "D1-FA16_t3-1_pass_records", with: "D1-FA51_zh_t3-1_records", role: "twin" },
  { id: "D1-FA07_t2-1_pass_two_procedures", with: "D1-FA52_mixed_t2-1_procedures", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const D1_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "D1-FA22_t1-1_spec_list_again", why: "a specification list sits where tests go" },
  { fixture: "D1-FA23_t1-2_numbers_only", why: "'checks spec 2' reads like a test of an item" },
  { fixture: "D1-FA25_t1-3_tests_do_not_fit", why: "a test is written for each item but does not fit it" },
  { fixture: "D1-FA29_t2-1_type_names_only", why: "names of types of test read like procedures" },
  { fixture: "D1-FA17_t3-1_collect_data", why: "'collect data' reads like what is recorded" },
  { fixture: "D1-FA27_t1-1_same_test_again", why: "the draft's one test restated reads like a second test" },
  { fixture: "D1-FA28_t1-1_one_questionnaire_two_items", why: "the boundary the other way: one questionnaire with two written-out items is two tests" },
  { fixture: "D1-FA34_t3-1_reported_results", why: "the boundary the other way: reported results show what was recorded" },
];
