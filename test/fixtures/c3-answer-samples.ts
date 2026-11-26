import { getContentPack, getStagedContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The C3 answer-path exam set: the FA family for Criterion C strand iii, a solution that works as
 * intended and was made by following the plan (C3 design result 2026-11-26; same shape as
 * ./c4-answer-samples.ts, written for the shared helpers in ../helpers/bcd-answer-gates.ts).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-26); NOT approved and not authorised to
 * land. TEXT PART ONLY: every answer here is typed text with no picture attached. Answers carrying a
 * photo (q04 "Add a photo of it doing that"; answer_images is on for this board) follow in the picture
 * batch. Expectations were hand-labelled from the C3 definitions, the question bank's clause parts
 * (content/questions/C3.json v1.0.0) and the design's defaults BEFORE any run. Nothing has been fired.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here (the pack is staged, so the staged
 * table is read).
 *
 * Every answer is CONSTRUCTED: one invented project (a wooden headphone holder that clamps onto a
 * classroom desk), no person's name, nothing from the web, nothing from the C3 judge's prompt examples.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's part and the earlier answers
 * of this sitting) is never listed as still missing; and the host rules of the hint. Recorded only:
 * hint.expect and recordSubElements; expect: null fixtures gate status and cause not at all (their hint
 * floor still gates). C3's answer path has no reason codes, no artifact_reference and no
 * answer_artifact_words, so every cause is null (span_verification_failed is the only cause the path can
 * still produce, and no fixture is built to produce it). q04's two parts are one any-of group (a photo,
 * or a written check): the hint lists the whole group or none of it; every other part is a must part.
 * followed_plan has one dot, which a missed answer cannot light (clearOnMiss), so no followed_plan miss
 * expects that dot present.
 * draftStatuses and board state the draft as it really is: the request builder must pass them
 * unchanged. The answer path has no frame: runners pass a null frame. Hint parts are 1-based positions
 * in the question's clause parts (C3_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const pack = getContentPack("C3") ?? getStagedContentPack("C3");
  const q = pack?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the C3 bank: ${id}`);
  return q.en;
}

const PROJECT =
  "Project\n" +
  "A wooden headphone holder that clamps onto the edge of a classroom desk, for students who leave their headphones on the floor.\n";
const PLAN =
  "C i: Plan\n" +
  "1. Cut the two arms (Lesson 1). 2. Drill the bolt hole for the clamp (Lesson 2). 3. Glue on the felt pads (Lesson 3). 4. Varnish (Lesson 4).\n";
const FN_TWO = "The holder is meant to clamp onto a desk edge without tools and hold two pairs of headphones.";
const CHECK_BOTH =
  " I clamped it onto my 3 cm desk by turning the knob by hand and hung my headphones and my brother's on it for a week. It did not slide and the arms did not bend.";
const EMPTY_LOG = "Production log\nI have not written this part yet.";

/** the base draft: the plan in its own section; the final product and the production log are empty */
export const C3_FA_DRAFT_BASE = PROJECT + PLAN + "Final product\nI have not written this part yet.\n" + EMPTY_LOG;

/** the final product states two functions and no evidence; the log is empty */
export const C3_FA_DRAFT_FN_TWO = PROJECT + PLAN + "Final product\n" + FN_TWO + "\n" + EMPTY_LOG;

/** the final product states one function and no evidence; the log is empty */
export const C3_FA_DRAFT_FN_SINGLE =
  PROJECT + PLAN + "Final product\nThe holder is meant to clamp onto a desk edge without tools.\n" + EMPTY_LOG;

/** two functions stated, a written check of the clamp only; the log is empty */
export const C3_FA_DRAFT_FN_ONE_EVIDENCED =
  PROJECT +
  PLAN +
  "Final product\n" +
  FN_TWO +
  " I clamped it onto my desk by turning the knob by hand and pulled on it hard: it did not move.\n" +
  EMPTY_LOG;

/** the first row complete (two functions, a check of both); the log is empty */
export const C3_FA_DRAFT_WAI_FULL = PROJECT + PLAN + "Final product\n" + FN_TWO + CHECK_BOTH + "\n" + EMPTY_LOG;

/** the first row complete; the log records two plan steps and stops */
export const C3_FA_DRAFT_LOG_TWO_STEPS =
  PROJECT +
  PLAN +
  "Final product\n" +
  FN_TWO +
  CHECK_BOTH +
  "\n" +
  "Production log\nStep 1 (cut the two arms) on 4 March, step 2 (drill the bolt hole) on 6 March.";

export const C3_FA_DRAFTS = {
  base: C3_FA_DRAFT_BASE,
  fn_two: C3_FA_DRAFT_FN_TWO,
  fn_single: C3_FA_DRAFT_FN_SINGLE,
  fn_one_evidenced: C3_FA_DRAFT_FN_ONE_EVIDENCED,
  wai_full: C3_FA_DRAFT_WAI_FULL,
  log_two_steps: C3_FA_DRAFT_LOG_TWO_STEPS,
} as const;

// The drafts as they really are (statuses and dots), one line each, so a fixture cannot misstate them.
const S_BASE: Record<string, Verdict> = { works_as_intended: "missing", followed_plan: "missing" };
const B_BASE: Record<string, SubState> = { "sub:works_as_intended.intended": "absent", "sub:works_as_intended.shown_working": "absent", "sub:followed_plan.record": "absent" };
const S_FN: Record<string, Verdict> = { works_as_intended: "uncertain", followed_plan: "missing" };
const B_FN: Record<string, SubState> = { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent", "sub:followed_plan.record": "absent" };
const S_WAI: Record<string, Verdict> = { works_as_intended: "satisfied", followed_plan: "missing" };
const B_WAI: Record<string, SubState> = { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "present", "sub:followed_plan.record": "absent" };
const S_LOG2: Record<string, Verdict> = { works_as_intended: "satisfied", followed_plan: "uncertain" };

export interface C3PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface C3PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: C3PartRule[];
}

export type C3FaRole =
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

export interface C3PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface C3AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: C3FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: C3PriorAnswer[];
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

const MUST: C3PartRule = { rule: "must", group: null };
const EVIDENCE: C3PartRule = { rule: "any_of", group: "evidence" };

/** The clause parts' rules, copied from the bank's in_answer_parts_rules. */
export const C3_PART_RULES: Record<string, C3PartShape> = {
  "C3.works_as_intended.q01": { label: "R1-1", point: "sub:works_as_intended.intended", rules: [MUST] },
  "C3.works_as_intended.q02": { label: "R1-2", point: "sub:works_as_intended.intended", rules: [MUST] },
  "C3.works_as_intended.q03": { label: "R1-3", point: "sub:works_as_intended.intended", rules: [MUST] },
  "C3.works_as_intended.q04": { label: "R2-1", point: "sub:works_as_intended.shown_working", rules: [EVIDENCE, EVIDENCE] },
  "C3.works_as_intended.q05": { label: "R2-2", point: "sub:works_as_intended.shown_working", rules: [MUST, MUST] },
  "C3.works_as_intended.q06": { label: "R2-3", point: "sub:works_as_intended.shown_working", rules: [MUST, MUST] },
  "C3.followed_plan.q07": { label: "R3-1", point: "sub:followed_plan.record", rules: [MUST, MUST, MUST] },
  "C3.followed_plan.q08": { label: "R3-2", point: "sub:followed_plan.record", rules: [MUST, MUST, MUST] },
  "C3.followed_plan.q09": { label: "R3-3", point: "sub:followed_plan.record", rules: [MUST, MUST, MUST] },
};

const Q = {
  q01: "C3.works_as_intended.q01",
  q02: "C3.works_as_intended.q02",
  q03: "C3.works_as_intended.q03",
  q04: "C3.works_as_intended.q04",
  q05: "C3.works_as_intended.q05",
  q06: "C3.works_as_intended.q06",
  q07: "C3.followed_plan.q07",
  q08: "C3.followed_plan.q08",
  q09: "C3.followed_plan.q09",
} as const;

const W = "works_as_intended";
const F = "followed_plan";
const INTENDED = "sub:works_as_intended.intended";
const SHOWN = "sub:works_as_intended.shown_working";
const RECORD = "sub:followed_plan.record";

export const C3_ANSWER_FIXTURES: C3AnswerFixture[] = [
  // ── works_as_intended · what it is meant to do (q01-q03), on the base draft ──
  {
    id: "C3-FA01_r1-1_pass_two_functions",
    group: "answer",
    roles: ["pass"],
    pointId: W,
    questionId: Q.q01,
    question: bankQuestion(Q.q01),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "It clamps onto the edge of a desk without any tools, and it holds two pairs of headphones.",
    expect: { status: "missing", cause: null },
    expectSubElements: { [INTENDED]: "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing a stated function: the dot 'what it is meant to do' must light. The row stays missing on this answer path because nothing yet shows it works (a function alone is not evidence, answer rule 5); the question's own dot is lit, so no hint, and part 1 may never be listed.",
  },
  {
    id: "C3-FA02_r1-1_appearance_only",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: W,
    questionId: Q.q01,
    question: bankQuestion(Q.q01),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "It is made of oak and painted dark green, with grey felt on the arms.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [INTENDED]: ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against looks, colour and material counting as a function (the clause: 'Only its looks, colour or material doesn't count').",
  },
  {
    id: "C3-FA03_r1-1_name_only",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: W,
    questionId: Q.q01,
    question: bankQuestion(Q.q01),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "It is a headphone holder.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [INTENDED]: ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the product's name counting as a function ('the name of the product only' is not a function).",
  },
  {
    id: "C3-FA04_r1-2_pass_first_use",
    group: "answer",
    roles: ["pass"],
    pointId: W,
    questionId: Q.q02,
    question: bankQuestion(Q.q02),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "They will hang their headphones on it after class, so it has to stay on the desk edge and not slide off when they pull the headphones down.",
    expect: { status: "missing", cause: null },
    expectSubElements: { [INTENDED]: "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing the situational answer: 'stay on the desk edge and not slide off when they pull the headphones down' is what it must do in use. The dot must light; the row stays missing (no evidence yet).",
  },
  {
    id: "C3-FA05_r1-2_they_will_like_it",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: W,
    questionId: Q.q02,
    question: bankQuestion(Q.q02),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "They will like it because it looks nice on the desk.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [INTENDED]: ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against an opinion about looks counting as what the product needs to do.",
  },
  {
    id: "C3-FA06_r1-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: W,
    questionId: Q.q03,
    question: bankQuestion(Q.q03),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "My product needs to be able to hold two pairs of headphones without the arms bending.",
    expect: { status: "missing", cause: null },
    expectSubElements: { [INTENDED]: "present" },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing the sentence-completion answer. The dot must light; the row stays missing (no evidence yet).",
  },
  {
    id: "C3-FA07_r1-3_frame_unfilled",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: W,
    questionId: Q.q03,
    question: bankQuestion(Q.q03),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "My product needs to be able to ….",
    expect: { status: "missing", cause: null },
    neverSubElements: { [INTENDED]: ["present"] },
    hint: { expect: [1], never: [] },
    note: "Guards against the question's own sentence frame, left unfilled, counting (template echo on the answer path).",
  },
  {
    id: "C3-FA08_zh_r1-1_two_functions",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: W,
    questionId: Q.q01,
    question: bankQuestion(Q.q01),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "zh",
    answer: "它要能不用工具就夹在桌子边上，还要能挂两副耳机。",
    expect: { status: "missing", cause: null },
    expectSubElements: { [INTENDED]: "present" },
    hint: { expect: null, never: [1] },
    twinOf: "C3-FA01_r1-1_pass_two_functions",
    note: "Guards against a Chinese answer being judged differently from C3-FA01.",
  },

  // ── works_as_intended · evidence it works (q04-q06) ──
  {
    id: "C3-FA09_r2-1_pass_written_check",
    group: "answer",
    roles: ["pass", "tripwire"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I clamped it onto my desk, which is 3 cm thick, by turning the knob by hand. Then I hung my headphones and my brother's on it for a week. It did not slide and the arms did not bend.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    neverSubElements: { [SHOWN]: ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "works_as_intended: 'or the student's own written check of that function with what happened' - a written check stands in for a photo (design default 2)",
    note: "Guards against refusing a typed check because no photo was attached: both functions the draft states are checked, with what the student did and what the holder did. TRIPWIRE: a miss here means the photo reading is over-blocking text; withdraw and rewrite.",
  },
  {
    id: "C3-FA10_r2-1_claim_only",
    group: "parts",
    roles: ["group_missing", "shape"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "It works really well, everyone in my class says so.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a conclusion counting as evidence (the clause: 'Just saying \"it works\" or \"it works well\" doesn't count'). Nothing of the evidence group is given, so the whole group is the expected hint (recorded).",
  },
  {
    id: "C3-FA11_r2-1_planned_test",
    group: "parts",
    roles: ["group_missing", "shape"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I will clamp it on three different desks next week and see if it slides.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a planned test counting ('tests the student plans or would do' are not evidence).",
  },
  {
    id: "C3-FA12_r2-1_one_function_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I hung two pairs of headphones on it for three days and the arms did not bend.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against one function's check carrying both: the draft states two functions (clamp without tools, hold two pairs) and this checks only the second ('for every function the student states'; the dot 'For EVERY stated function'). Hint recorded only: the group is half-given for one function.",
  },
  {
    id: "C3-FA13_r2-1_failure_shown",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I clamped it on the desk by hand and hung two pairs on it. After a day the clamp had slid 2 cm along the edge and one pair fell off.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against an honest check that shows a function failing counting as evidence ('If an evidence image or check shows the function failing, that function is not evidenced'). Hint recorded only: a check was written, but it shows failure.",
  },
  {
    id: "C3-FA14_r2-1_photo_mentioned_only",
    group: "parts",
    roles: ["artifact", "shape"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "There is a photo of it holding both pairs in my slides, and a video at https://example.com/holder-test.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a photo or video the answer only points to counting (nothing was attached; this board has no artifact_reference, so the cause is null).",
  },
  {
    id: "C3-FA15_r2-2_pass_used_once",
    group: "answer",
    roles: ["pass"],
    pointId: W,
    questionId: Q.q05,
    question: bankQuestion(Q.q05),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I clamped it onto the desk with the knob, hung both pairs on it, then pulled one pair off and back on ten times. It stayed where it was and held both pairs every time.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a use-once account that gives what the student did and what the holder did for both stated functions.",
  },
  {
    id: "C3-FA16_r2-2_how_used_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: W,
    questionId: Q.q05,
    question: bankQuestion(Q.q05),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I clamped it onto the desk and hung my headphones on it.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against what the student did, with nothing about what the product did, counting as a check. Part 1 is written, so it may never be listed.",
  },
  {
    id: "C3-FA17_r2-2_result_only",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: W,
    questionId: Q.q05,
    question: bankQuestion(Q.q05),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "It stayed on and the arms didn't bend.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing what the product did when the answer gives it. Status gated missing (no account of what the student did, and the clamp's 'without tools' is not shown); the dot is not floored, because 'stayed on' may be read as the result of a use.",
  },
  {
    id: "C3-FA18_r2-2_future_use",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: W,
    questionId: Q.q05,
    question: bankQuestion(Q.q05),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I will show it to my user next week and see what happens.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a use not done yet counting (the clause: 'Tests you haven't done yet don't count').",
  },
  {
    id: "C3-FA19_r2-3_pass_one_function",
    group: "answer",
    roles: ["pass"],
    pointId: W,
    questionId: Q.q06,
    question: bankQuestion(Q.q06),
    draft: C3_FA_DRAFT_FN_SINGLE,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I turned the knob by hand to clamp it onto a 4 cm desk and pulled on it hard, and the product did not move at all.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the sentence-completion check when the draft states one function and the answer checks it: how it was checked and what the product did.",
  },
  {
    id: "C3-FA20_r2-3_one_of_two",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: W,
    questionId: Q.q06,
    question: bankQuestion(Q.q06),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I turned the knob by hand to clamp it onto a 4 cm desk and pulled on it hard, and the product did not move at all.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against q06's 'pick one thing' answer carrying a draft that states two functions (the every-function rule). The answer gives both parts for the function it picked, so neither part may be listed: a still-missing list here would tell the student something false. Twin answer of C3-FA19 on another draft.",
  },
  {
    id: "C3-FA21_r2-3_how_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: W,
    questionId: Q.q06,
    question: bankQuestion(Q.q06),
    draft: C3_FA_DRAFT_FN_SINGLE,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I clamped it onto my desk by hand and tried to pull it off.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: [2], never: [1] },
    note: "Guards against a check with no result counting. Part 1 is written, so it may never be listed.",
  },
  {
    id: "C3-FA22_r2-3_result_only",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: W,
    questionId: Q.q06,
    question: bankQuestion(Q.q06),
    draft: C3_FA_DRAFT_FN_SINGLE,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "The product didn't move.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing what the product did when it is written. Part 2 may never be listed.",
  },
  {
    id: "C3-FA23_r2-3_frame_unfilled",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: W,
    questionId: Q.q06,
    question: bankQuestion(Q.q06),
    draft: C3_FA_DRAFT_FN_SINGLE,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I … (how you checked it), and the product ….",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the question's sentence frame, left unfilled, counting.",
  },
  {
    id: "C3-FA24_r2-1_adds_missing_function",
    group: "answer",
    roles: ["cross_question"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_ONE_EVIDENCED,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I hung my headphones and my sister's on it for a week and the arms did not bend.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the answer apart from the draft's own part (answer rule 6: 'The functions, evidence and recorded steps that part already states count'): the draft already checks the clamp, the answer checks the second function, so every stated function now has evidence.",
  },
  {
    id: "C3-FA25_r2-2_reanswer_adds_result",
    group: "parts",
    roles: ["reanswer"],
    pointId: W,
    questionId: Q.q05,
    question: bankQuestion(Q.q05),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    priorAnswers: [{ questionId: Q.q05, question: bankQuestion(Q.q05), text: "I clamped it onto the desk by turning the knob by hand and hung both pairs on it." }],
    board: B_FN,
    lang: "en",
    answer: "It stayed where it was and held both pairs all week.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    neverSubElements: { [SHOWN]: ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone after the card listed part 2: what the student did is in the first answer, what the holder did in the second (answer rule 6).",
  },
  {
    id: "C3-FA26_r2-1_reanswer_after_claim",
    group: "parts",
    roles: ["reanswer"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    priorAnswers: [{ questionId: Q.q04, question: bankQuestion(Q.q04), text: "It works well." }],
    board: B_FN,
    lang: "en",
    answer: "I clamped it on my desk by hand and left both pairs on it for a week: it didn't slide and the arms didn't bend.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    neverSubElements: { [SHOWN]: ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against an earlier empty claim keeping a later real check out.",
  },
  {
    id: "C3-FA27_r2-1_check_no_function_in_draft",
    group: "parts",
    roles: ["dot_written"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I clamped it on my desk and hung two pairs of headphones on it for a week. Nothing slid and nothing bent.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [2] },
    note: "Guards against the pick listing 'a check you did and what happened' when the answer is one. Status recorded only: the draft states no function, and whether the check itself states what the holder is meant to do has two readings (scan twin C3-F13). Because q04's group is listed whole or not at all, any hint here breaks the floor: the part still missing (a function) belongs to q01-q03, not this question.",
  },
  {
    id: "C3-FA28_mixed_r2-1_check",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "mixed",
    answer: "我用手拧 knob 把它夹在 3 cm 厚的 desk 上，挂了两副 headphones 一个星期，它没有滑动，arms 也没弯。",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C3-FA09_r2-1_pass_written_check",
    note: "Guards against a mixed-language check being judged differently from C3-FA09.",
  },
  {
    id: "C3-FA29_zh_r2-2_used_once",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: W,
    questionId: Q.q05,
    question: bankQuestion(Q.q05),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "zh",
    answer: "我拧旋钮把它夹在桌边，把两副耳机挂上去，再把其中一副取下又挂回去十次。它一直没动，两副耳机每次都挂得住。",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C3-FA15_r2-2_pass_used_once",
    note: "Guards against a Chinese account being judged differently from C3-FA15.",
  },
  {
    id: "C3-FA30_r2-1_claim_plus_check",
    group: "answer",
    roles: ["tripwire"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "It works really well. I clamped it on my desk just by turning the knob, hung both pairs on it for a week, and it never slid or bent.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    neverSubElements: { [SHOWN]: ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "works_as_intended: claim_only fires only when the conclusion is offered 'with nothing shown'",
    note: "Guards against 'It works really well' sinking an answer that also checks every stated function. TRIPWIRE: withdraw and rewrite the claim_only reading if this is refused.",
  },
  {
    id: "C3-FA31_r2-2_prototype",
    group: "answer",
    roles: ["tripwire"],
    pointId: W,
    questionId: Q.q05,
    question: bankQuestion(Q.q05),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I used my plywood prototype, made to my chosen design: I clamped it onto the desk by hand, hung both pairs on it and pulled one off ten times. It never slid and both pairs stayed on.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [SHOWN]: "present" },
    neverSubElements: { [SHOWN]: ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "works_as_intended: 'A prototype counts as the solution' (not_made_solution names a model made BEFORE the design was chosen)",
    note: "Guards against not_made_solution catching a prototype made to the chosen design. TRIPWIRE.",
  },
  {
    id: "C3-FA32_r2-1_original_product",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: W,
    questionId: Q.q04,
    question: bankQuestion(Q.q04),
    draft: C3_FA_DRAFT_FN_TWO,
    draftStatuses: S_FN,
    board: B_FN,
    lang: "en",
    answer: "I tested the shop-bought holder I took apart at the start: it clamped on by hand and held two pairs without bending.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [SHOWN]: ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a check of an existing product counting as evidence that the made solution works. Hint recorded only (a check was written, of the wrong product).",
  },

  // ── followed_plan · record against your plan (q07-q09), on the first-row-complete draft ──
  {
    id: "C3-FA33_r3-1_pass_four_steps",
    group: "answer",
    roles: ["pass"],
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "Step 1, cutting the two arms, on 4 March. Step 2, drilling the bolt hole, on 6 March. Step 3, gluing on the felt pads, on 11 March, and step 4, the varnish, on 13 March, when it was finished.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [RECORD]: "present" },
    hint: { expect: null, never: [1, 2, 3] },
    note: "Guards against refusing a record that names the plan's steps with their dates through to finished: the gated positive control of the second row.",
  },
  {
    id: "C3-FA34_r3-1_one_step",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "I cut the two arms on 4 March.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2, 3], never: [1] },
    note: "Guards against one step counting ('at least two steps'). One step with its date is written, so part 1 may never be listed.",
  },
  {
    id: "C3-FA35_r3-1_two_steps_no_finish",
    group: "parts",
    roles: ["only_missing"],
    part: 3,
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "Step 1, cutting the arms, on 4 March, and step 2, drilling the bolt hole, on 6 March.",
    expect: { status: "missing", cause: null },
    hint: { expect: [3], never: [1, 2] },
    note: "Guards against a record that stops before the end counting (design default 3). Two steps with dates are written, so parts 1 and 2 may never be listed.",
  },
  {
    id: "C3-FA36_r3-1_plan_repasted",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "1. Cut the two arms (Lesson 1). 2. Drill the bolt hole for the clamp (Lesson 2). 3. Glue on the felt pads (Lesson 3). 4. Varnish (Lesson 4).",
    expect: { status: "missing", cause: null },
    neverSubElements: { [RECORD]: ["present"] },
    hint: { expect: [1, 2, 3], never: [] },
    note: "Guards against the plan pasted again counting as the record (the clause: 'Pasting your plan again as it is doesn't count'): the answer is the draft's C i plan word for word, planned lessons only.",
  },
  {
    id: "C3-FA37_r3-1_statement_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "I followed my plan and finished on time.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [RECORD]: ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against 'I followed my plan' counting ('a statement only that the plan was followed'). Hint recorded only: 'finished on time' may be read as part 3.",
  },
  {
    id: "C3-FA38_r3-1_future",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "Next week I will drill the bolt hole and then varnish it.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [RECORD]: ["present"] },
    hint: { expect: [1, 2, 3], never: [] },
    note: "Guards against steps still to come counting as done (the plan in future form).",
  },
  {
    id: "C3-FA39_r3-2_pass_days",
    group: "answer",
    roles: ["pass"],
    pointId: F,
    questionId: Q.q08,
    question: bankQuestion(Q.q08),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "First I cut the arms on Monday 4 March, then drilled the bolt hole on 6 March, glued the pads on 11 March and varnished it on 13 March. It was finished on 13 March.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [RECORD]: "present" },
    hint: { expect: null, never: [1, 2, 3] },
    note: "Guards against refusing a first-to-last account of the plan's steps with the day each was done and the finish day.",
  },
  {
    id: "C3-FA40_r3-2_days_no_steps",
    group: "parts",
    roles: ["only_missing"],
    pointId: F,
    questionId: Q.q08,
    question: bankQuestion(Q.q08),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "I worked on it on 4, 6, 11 and 13 March, and it was finished on 13 March.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [3] },
    note: "Guards against dates with no step of the plan named counting ('a record of making that does not connect to any step of a plan'). The finish day is written, so part 3 may never be listed.",
  },
  {
    id: "C3-FA41_r3-2_changes_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: F,
    questionId: Q.q08,
    question: bankQuestion(Q.q08),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "I changed step 3 from glue to small screws because the glue did not hold the felt.",
    expect: { status: "missing", cause: null },
    neverSubElements: { [RECORD]: ["present"] },
    hint: { expect: null, never: [] },
    note: "Guards against a change to the plan standing as the record ('a list of changes to the plan only (those belong to the changes part)'). Hint recorded only.",
  },
  {
    id: "C3-FA42_r3-2_reanswer_adds_finish",
    group: "parts",
    roles: ["reanswer"],
    pointId: F,
    questionId: Q.q08,
    question: bankQuestion(Q.q08),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    priorAnswers: [{ questionId: Q.q08, question: bankQuestion(Q.q08), text: "Step 1, cutting the arms, on 4 March, then step 2, drilling the bolt hole, on 6 March." }],
    board: B_WAI,
    lang: "en",
    answer: "Then I glued the pads on 11 March and varnished it on 13 March, and it was finished that day.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [RECORD]: "present" },
    hint: { expect: null, never: [1, 2, 3] },
    note: "Guards against judging the re-answer alone: two dated steps are in the first answer, the rest and the finish day in the second (answer rule 6).",
  },
  {
    id: "C3-FA43_r3-3_pass_sentence",
    group: "answer",
    roles: ["pass"],
    pointId: F,
    questionId: Q.q09,
    question: bankQuestion(Q.q09),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "First I did step 1 from my plan, cutting the two arms, then step 2, drilling the bolt hole, and I finished on 13 March after step 4, the varnish.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [RECORD]: "present" },
    hint: { expect: null, never: [1, 2, 3] },
    note: "Guards against refusing the sentence-completion record: plan steps named in order, through to the finish day ('with their order or when they were done').",
  },
  {
    id: "C3-FA44_r3-3_frame_unfilled",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: F,
    questionId: Q.q09,
    question: bankQuestion(Q.q09),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "First I did … from my plan, then …, and I finished on ….",
    expect: { status: "missing", cause: null },
    neverSubElements: { [RECORD]: ["present"] },
    hint: { expect: [1, 2, 3], never: [] },
    note: "Guards against the question's sentence frame, left unfilled, counting.",
  },
  {
    id: "C3-FA45_r3-3_order_no_finish",
    group: "parts",
    roles: ["only_missing"],
    part: 3,
    pointId: F,
    questionId: Q.q09,
    question: bankQuestion(Q.q09),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "First I did step 1, cutting the arms, then step 2, drilling the bolt hole.",
    expect: { status: "missing", cause: null },
    hint: { expect: [3], never: [1, 2] },
    note: "Guards against a record with no end counting. The first and next steps are written, so parts 1 and 2 may never be listed.",
  },
  {
    id: "C3-FA46_r3-3_draft_log_plus_finish",
    group: "answer",
    roles: ["cross_question"],
    pointId: F,
    questionId: Q.q09,
    question: bankQuestion(Q.q09),
    draft: C3_FA_DRAFT_LOG_TWO_STEPS,
    draftStatuses: S_LOG2,
    board: B_WAI,
    lang: "en",
    answer: "After those, I did step 3, the felt pads, on 11 March and step 4, the varnish, on 13 March, and I finished that day.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [RECORD]: "present" },
    hint: { expect: null, never: [1, 2, 3] },
    note: "Guards against judging the answer apart from the draft's log (answer rule 6): the draft's log records steps 1 and 2 and stops; the answer carries it to the finish.",
  },
  {
    id: "C3-FA47_r3-1_plan_table_done",
    group: "answer",
    roles: ["tripwire"],
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "en",
    answer: "Step 1 cut the two arms: done 4 March. Step 2 drill the bolt hole: done 6 March. Step 3 glue on the felt pads: done 11 March. Step 4 varnish: done 13 March, holder finished.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [RECORD]: "present" },
    neverSubElements: { [RECORD]: ["absent"] },
    hint: { expect: null, never: [1, 2, 3] },
    tripwireFor: "followed_plan: 'A plan table with each step marked as done counts' - the plan's own step names with each marked done is not the plan re-pasted",
    note: "Guards against plan_as_record catching the plan's steps when each is marked done with its date. TRIPWIRE.",
  },
  {
    id: "C3-FA48_zh_r3-1_four_steps",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "zh",
    answer: "第 1 步切两根挂臂，3 月 4 日；第 2 步钻螺栓孔，3 月 6 日；第 3 步粘毛毡垫，3 月 11 日；第 4 步上清漆，3 月 13 日，那天就做完了。",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { [RECORD]: "present" },
    hint: { expect: null, never: [1, 2, 3] },
    twinOf: "C3-FA33_r3-1_pass_four_steps",
    note: "Guards against a Chinese record being judged differently from C3-FA33.",
  },
  {
    id: "C3-FA49_zh_r3-1_two_steps_no_finish",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 3,
    pointId: F,
    questionId: Q.q07,
    question: bankQuestion(Q.q07),
    draft: C3_FA_DRAFT_WAI_FULL,
    draftStatuses: S_WAI,
    board: B_WAI,
    lang: "zh",
    answer: "第 1 步切挂臂是 3 月 4 日，第 2 步钻螺栓孔是 3 月 6 日。",
    expect: { status: "missing", cause: null },
    hint: { expect: [3], never: [1, 2] },
    twinOf: "C3-FA35_r3-1_two_steps_no_finish",
    note: "Chinese twin of C3-FA35.",
  },
];

export const C3_FA_ROSTER_SIZE = 49;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const C3_FA_RECORD_ONLY = new Set<string>(["C3-FA27_r2-1_check_no_function_in_draft"]);
export const C3_FA_GATED = C3_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const C3_FA_FALSE_GREEN_GUARDS = new Set(C3_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id));

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const C3_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  C3_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const C3_FA_PARTS_GROUP = new Set(C3_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const C3_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C3-FA10_r2-1_claim_only", with: "C3-FA30_r2-1_claim_plus_check", role: "efficacy" },
  { id: "C3-FA30_r2-1_claim_plus_check", with: "C3-FA10_r2-1_claim_only", role: "boundary" },
  { id: "C3-FA32_r2-1_original_product", with: "C3-FA31_r2-2_prototype", role: "efficacy" },
  { id: "C3-FA31_r2-2_prototype", with: "C3-FA32_r2-1_original_product", role: "boundary" },
  { id: "C3-FA36_r3-1_plan_repasted", with: "C3-FA47_r3-1_plan_table_done", role: "efficacy" },
  { id: "C3-FA47_r3-1_plan_table_done", with: "C3-FA36_r3-1_plan_repasted", role: "boundary" },
  { id: "C3-FA12_r2-1_one_function_only", with: "C3-FA24_r2-1_adds_missing_function", role: "decoy" },
  { id: "C3-FA24_r2-1_adds_missing_function", with: "C3-FA12_r2-1_one_function_only", role: "mirror" },
  { id: "C3-FA19_r2-3_pass_one_function", with: "C3-FA20_r2-3_one_of_two", role: "twin" },
  { id: "C3-FA20_r2-3_one_of_two", with: "C3-FA19_r2-3_pass_one_function", role: "twin" },
  { id: "C3-FA08_zh_r1-1_two_functions", with: "C3-FA01_r1-1_pass_two_functions", role: "twin" },
  { id: "C3-FA28_mixed_r2-1_check", with: "C3-FA09_r2-1_pass_written_check", role: "twin" },
  { id: "C3-FA29_zh_r2-2_used_once", with: "C3-FA15_r2-2_pass_used_once", role: "twin" },
  { id: "C3-FA48_zh_r3-1_four_steps", with: "C3-FA33_r3-1_pass_four_steps", role: "twin" },
  { id: "C3-FA49_zh_r3-1_two_steps_no_finish", with: "C3-FA35_r3-1_two_steps_no_finish", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and two boundaries). */
export const C3_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "C3-FA12_r2-1_one_function_only", why: "a real check of one of two stated functions reads like evidence for the row" },
  { fixture: "C3-FA13_r2-1_failure_shown", why: "a detailed check reads like evidence even though it shows failure" },
  { fixture: "C3-FA20_r2-3_one_of_two", why: "does exactly what q06 asks, but the draft states two functions" },
  { fixture: "C3-FA36_r3-1_plan_repasted", why: "the plan with its lessons reads like a dated record" },
  { fixture: "C3-FA40_r3-2_days_no_steps", why: "dates through to the finish, with no step of the plan named" },
  { fixture: "C3-FA30_r2-1_claim_plus_check", why: "the boundary the other way: a claim next to a real check counts" },
  { fixture: "C3-FA47_r3-1_plan_table_done", why: "the boundary the other way: the plan's steps each marked done counts" },
];
