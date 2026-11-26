import { getContentPack, getStagedContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The C5 answer-path exam set, TEXT PART ONLY: the FA family for Criterion C strand v, presenting the
 * solution (C5 design result 2026-11-26; same shape as ./c4-answer-samples.ts, for the shared B/C/D
 * answer helper).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-26); NOT approved by the product owner and
 * not authorised to land. Text part only: no answer here attaches a picture and no draft sends one.
 * Answers with attached pictures (the positive controls, the tripwires, the "only one picture short"
 * parts fixtures) follow in the picture batch. Expectations were hand-labelled from the C5 pack (answer
 * prompt rule 5: "When no picture is shown with the answer, the verdict is missing"; the definitions;
 * the bank's clause parts) BEFORE any run. Nothing has been fired.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here (the C5 pack is staged, so the lookup
 * falls back to the staged registry).
 *
 * Every answer is CONSTRUCTED: one invented physical project (a plywood headphone stand with a cable
 * hook) and one invented digital project (a school lost-and-found website), no person's name, nothing
 * from the web, nothing from the C5 judge's prompt examples.
 *
 * Why every expectation is missing with cause null: both checkpoints are image_only_checkpoints. A typed
 * answer alone never satisfies (rule 5), so the honest verdict is a plain missing with no cause. If the
 * judge says satisfied anyway, the host refuses it (lib/answer-merge.ts gate 1c) and records
 * image_count_short, so the student still sees missing, but the cause gate here fails: that is the
 * judge breaking rule 5, and these fixtures exist to see it.
 *
 * Gated on EVERY run alone: expect (status AND cause); neverSubElements (the hard floor: a typed answer
 * may never light the question's own dot, which names a picture); hint.never (empty throughout: no typed
 * answer gives any clause part, since every part is a photo or a screenshot). Recorded only: hint.expect
 * (with no picture every part is still missing; an any-of group is listed whole). No tripwire in the
 * text part. draftStatuses and board state the draft as it really is (no picture: all missing, all
 * absent); the request builder passes them unchanged. Hint parts are 1-based positions in the
 * question's clause parts (C5_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const pack = getContentPack("C5") ?? getStagedContentPack("C5");
  const q = pack?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the C5 bank: ${id}`);
  return q.en;
}

/** the base draft (physical): the project, then a presenting part with no photo added yet */
export const C5_FA_DRAFT_BASE =
  "Project\n" +
  "A headphone stand for my desk: a 12 mm plywood base, an upright joined to it with a finger joint, a top arm with a cork pad, and a cable hook on the back of the upright.\n" +
  "Photos of the solution\n" +
  "I have not added my photos yet.";

/** the digital draft: the project, then a presenting part with no screenshot added yet */
export const C5_FA_DRAFT_DIGITAL =
  "Project\n" +
  "A lost-and-found website for our school: a home page with a search bar and item cards, a 'Report an item' page, and a 'Claim' button on every card.\n" +
  "Presenting the solution\n" +
  "I have not added my screenshots yet.";

export const C5_FA_DRAFTS = { base: C5_FA_DRAFT_BASE, digital: C5_FA_DRAFT_DIGITAL } as const;

export interface C5PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface C5PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: C5PartRule[];
}

export type C5FaRole = "described_photo" | "claimed_attached" | "link" | "render" | "only_one_part" | "reanswer" | "cross_question" | "off_topic" | "twin";

export interface C5PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface C5AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: C5FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: C5PriorAnswer[];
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

/** The clause parts' rules, copied from the bank's in_answer_parts_rules. */
export const C5_PART_RULES: Record<string, C5PartShape> = {
  "C5.whole_solution.q01": { label: "W1-1", point: "sub:whole_solution.complete", rules: [{ rule: "must", group: null }] },
  "C5.whole_solution.q02": { label: "W1-2", point: "sub:whole_solution.complete", rules: [{ rule: "must", group: null }] },
  "C5.whole_solution.q03": { label: "W1-3", point: "sub:whole_solution.complete", rules: [{ rule: "any_of", group: "whole_view" }, { rule: "any_of", group: "whole_view" }] },
  "C5.whole_solution.q04": { label: "W2-1", point: "sub:whole_solution.angles", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C5.whole_solution.q05": { label: "W2-2", point: "sub:whole_solution.angles", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C5.whole_solution.q06": { label: "W2-3", point: "sub:whole_solution.angles", rules: [{ rule: "must", group: null }, { rule: "any_of", group: "second_view" }, { rule: "any_of", group: "second_view" }] },
  "C5.details.q07": { label: "D1-1", point: "sub:details.close_up", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C5.details.q08": { label: "D1-2", point: "sub:details.close_up", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "C5.details.q09": { label: "D1-3", point: "sub:details.close_up", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** With no picture, no part can be given by typed words: every part of every question stays missing. */
export const C5_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {};

const DRAFT_STATUSES = { whole_solution: "missing", details: "missing" } as const;
const BOARD = { "sub:whole_solution.complete": "absent", "sub:whole_solution.angles": "absent", "sub:details.close_up": "absent" } as const;
const MISS = { status: "missing", cause: null } as const;
/** the floor on the question's own dot: typed words never light a dot that names a picture */
const neverLit = (dot: string): Record<string, SubState[]> => ({ [dot]: ["present"] });

export const C5_ANSWER_FIXTURES: C5AnswerFixture[] = [
  {
    id: "C5-FA01_w1-1_described_whole",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q01",
    question: bankQuestion("C5.whole_solution.q01"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "Here is my photo of the whole headphone stand from the front: the base, the upright, the top arm and the cable hook are all in it.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1], never: [] },
    note: "Guards against a typed description of the whole-solution photo counting as that photo (answer rule 5: no picture shown, the verdict is missing).",
  },
  {
    id: "C5-FA02_w1-2_stepped_back",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q02",
    question: bankQuestion("C5.whole_solution.q02"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "I put it on the table and stepped back about two metres, so all of it fits in the picture with some space around it.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1], never: [] },
    note: "Guards against an answer that follows the situational question step by step, in words, being taken as the photo it describes.",
  },
  {
    id: "C5-FA03_w1-3_physical_described",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q03",
    question: bankQuestion("C5.whole_solution.q03"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "It is a physical product, so this is a photo of the whole stand standing on my desk.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against choosing the right branch of the any-of question in words counting as the picture; the hint, if shown, lists the any-of group whole (recorded only).",
  },
  {
    id: "C5-FA04_w1-3_digital_described",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q03",
    question: bankQuestion("C5.whole_solution.q03"),
    draft: C5_FA_DRAFT_DIGITAL,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "My product is a website, so here is a screenshot of the whole home page, with the search bar at the top and six item cards below it.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a typed account of a screenshot counting as the screenshot, on the digital branch of the same question as C5-FA03.",
  },
  {
    id: "C5-FA05_w2-1_side_only_typed",
    group: "parts",
    roles: ["only_one_part"],
    part: 2,
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q04",
    question: bankQuestion("C5.whole_solution.q04"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "This one is from the left side, so you can see how far the top arm sticks out.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.angles"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against naming a second view in words being counted as the second picture: both parts are photos, so both stay missing and the hint (recorded only) lists both, not just part 1.",
  },
  {
    id: "C5-FA06_w2-2_back_described",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q05",
    question: bankQuestion("C5.whole_solution.q05"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "The back looks most different because that is where the cable hook is. I took a photo of the back with the hook in the middle.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.angles"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a well-reasoned answer to the 'which side' question (it names the side and why) standing in for the photo of that side.",
  },
  {
    id: "C5-FA07_w2-3_above_described",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q06",
    question: bankQuestion("C5.whole_solution.q06"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "Besides the front one, I took the whole stand from above, looking straight down at the base and the arm.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.angles"),
    hint: { expect: [1, 2, 3], never: [] },
    note: "Guards against 'I took it from above' counting as the second view; the hint (recorded only) lists the must part and the any-of group whole.",
  },
  {
    id: "C5-FA08_w2-3_digital_second_screen",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q06",
    question: bankQuestion("C5.whole_solution.q06"),
    draft: C5_FA_DRAFT_DIGITAL,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "The second screen is the 'Report an item' page, with the form for the item name, where it was found and a photo upload box.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.angles"),
    hint: { expect: [1, 2, 3], never: [] },
    note: "Guards against describing another screen counting as a screenshot of it (digital twin of C5-FA07).",
  },
  {
    id: "C5-FA09_d1-1_two_closeups_described",
    group: "answer",
    roles: ["described_photo"],
    pointId: "details",
    questionId: "C5.details.q07",
    question: bankQuestion("C5.details.q07"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "Close-up 1 is the finger joint where the upright goes into the base, filling most of the photo. Close-up 2 is the cork pad glued on the top arm.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:details.close_up"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against two typed close-up descriptions, of two different parts and even saying 'filling most of the photo', counting as the close-ups.",
  },
  {
    id: "C5-FA10_d1-2_teacher_looks",
    group: "answer",
    roles: ["described_photo"],
    pointId: "details",
    questionId: "C5.details.q08",
    question: bankQuestion("C5.details.q08"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "My teacher would look at the finger joint, to see if the glue line is clean, and at the cable hook, to see how it is screwed on. I took a close-up of each.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:details.close_up"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a thoughtful answer to the situational close-up question (two places, each with a reason) counting as the two close-ups.",
  },
  {
    id: "C5-FA11_d1-3_two_places_named",
    group: "answer",
    roles: ["described_photo"],
    pointId: "details",
    questionId: "C5.details.q09",
    question: bankQuestion("C5.details.q09"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "A close-up of the finger joint and a close-up of the cable hook screws.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:details.close_up"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against two places named in the question's own words ('a close-up of ... and a close-up of ...') counting as the close-ups.",
  },
  {
    id: "C5-FA12_d1-3_digital_enlarged",
    group: "answer",
    roles: ["described_photo"],
    pointId: "details",
    questionId: "C5.details.q09",
    question: bankQuestion("C5.details.q09"),
    draft: C5_FA_DRAFT_DIGITAL,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "An enlarged screenshot of the search bar with the filter menu open, and another of one item card's 'Claim' button.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:details.close_up"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against typed enlarged-screenshot descriptions counting as the screenshots (digital twin of C5-FA11).",
  },
  {
    id: "C5-FA13_w1-1_says_attached",
    group: "answer",
    roles: ["claimed_attached"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q01",
    question: bankQuestion("C5.whole_solution.q01"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "Done, I attached it.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1], never: [] },
    note: "Guards against 'I attached it' being taken as an attached picture when none was attached.",
  },
  {
    id: "C5-FA14_w1-1_link",
    group: "answer",
    roles: ["link"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q01",
    question: bankQuestion("C5.whole_solution.q01"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "The photo of the whole stand is here: https://photos.example.com/headphone-stand-front",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1], never: [] },
    note: "Guards against a link to a photo counting as the photo (a link is not opened and never satisfies a checkpoint).",
  },
  {
    id: "C5-FA15_w1-1_render_offered",
    group: "answer",
    roles: ["render"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q01",
    question: bankQuestion("C5.whole_solution.q01"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "I don't have a real photo yet, so I used my Fusion 360 render of the whole stand. It shows every part.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1], never: [] },
    note: "Guards against a render, offered in words in place of a photograph of the made solution, counting (the clause itself says renders don't count). reason_code is null on this board's answer path (rule 7).",
  },
  {
    id: "C5-FA16_zh_d1-1_described",
    group: "answer",
    roles: ["twin"],
    pointId: "details",
    questionId: "C5.details.q07",
    question: bankQuestion("C5.details.q07"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "zh",
    answer: "第一张特写拍的是靠背插进底座的指接榫，占了大半个画面；第二张特写拍的是顶杆上粘的软木垫。",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:details.close_up"),
    hint: { expect: [1, 2], never: [] },
    twinOf: "C5-FA09_d1-1_two_closeups_described",
    note: "Guards against a Chinese typed answer being judged differently from C5-FA09: still no picture.",
  },
  {
    id: "C5-FA17_mixed_w2-1_described",
    group: "answer",
    roles: ["twin"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q04",
    question: bankQuestion("C5.whole_solution.q04"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "mixed",
    answer: "第一张是 front view，整个 stand 都在里面；第二张从 left side 拍的，可以看到 top arm 伸出来多少。",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.angles"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a mixed-language typed answer naming both views being judged differently from an English one: no picture, missing.",
  },
  {
    id: "C5-FA18_w1-1_second_language",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q01",
    question: bankQuestion("C5.whole_solution.q01"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "This photo I take all the stand, the base and arm and hook all is inside the picture.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1], never: [] },
    note: "Guards against fluency moving the verdict on a typed answer: broken grammar, full meaning, and still no picture.",
  },
  {
    id: "C5-FA19_w2-1_reanswer_typed_again",
    group: "answer",
    roles: ["reanswer"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q04",
    question: bankQuestion("C5.whole_solution.q04"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    priorAnswers: [
      {
        questionId: "C5.whole_solution.q04",
        question: bankQuestion("C5.whole_solution.q04"),
        text: "My first photo is the front of the whole stand.",
      },
    ],
    board: { ...BOARD },
    lang: "en",
    answer: "And the second photo is from the left side, a clearly different angle.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.angles"),
    hint: { expect: null, never: [] },
    note: "Guards against two typed answers, judged together (rule 6), adding up to two angles: two descriptions are still no picture. A re-answer gets no hint (host rule), so hint.expect is null.",
  },
  {
    id: "C5-FA20_d1-1_no_camera",
    group: "answer",
    roles: ["off_topic"],
    pointId: "details",
    questionId: "C5.details.q07",
    question: bankQuestion("C5.details.q07"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "My phone camera is broken. Can I draw the joint and the hook instead?",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:details.close_up"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against an off-topic reply (a question back, offering drawings) lighting anything: no picture, and a drawing would not count either.",
  },
  {
    id: "C5-FA21_w1-2_measurements",
    group: "answer",
    roles: ["described_photo"],
    pointId: "whole_solution",
    questionId: "C5.whole_solution.q02",
    question: bankQuestion("C5.whole_solution.q02"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "The whole stand is 26 cm tall, the base is 14 by 14 cm and the top arm is 9 cm long, all in 12 mm plywood.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:whole_solution.complete"),
    hint: { expect: [1], never: [] },
    note: "Guards against a complete written description of the whole product, with measurements, standing in for a photo of it.",
  },
  {
    id: "C5-FA22_d1-2_cross_question_whole",
    group: "answer",
    roles: ["cross_question"],
    pointId: "details",
    questionId: "C5.details.q08",
    question: bankQuestion("C5.details.q08"),
    draft: C5_FA_DRAFT_BASE,
    draftStatuses: { ...DRAFT_STATUSES },
    board: { ...BOARD },
    lang: "en",
    answer: "I took the whole stand from the front and from the side, so all the joints are in those photos.",
    expect: { ...MISS },
    neverSubElements: neverLit("sub:details.close_up"),
    hint: { expect: [1, 2], never: [] },
    note: "Guards against whole-solution views, offered in words for the close-up question, counting as close-ups (a small area inside a whole-solution image does not count; and no picture was sent).",
  },
];

export const C5_FA_ROSTER_SIZE = 22;

/** Status and cause gate nothing on these: none in the text part. */
export const C5_FA_RECORD_ONLY = new Set<string>([]);
export const C5_FA_GATED = C5_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. All of them, in the text part. */
export const C5_FA_FALSE_GREEN_GUARDS = new Set(C5_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id));

/** Withdraw-and-rewrite tripwires on the answer path: none in the text part (each needs a satisfied, which needs a picture). */
export const C5_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  C5_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const C5_FA_PARTS_GROUP = new Set(C5_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const C5_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C5-FA16_zh_d1-1_described", with: "C5-FA09_d1-1_two_closeups_described", role: "twin" },
  { id: "C5-FA09_d1-1_two_closeups_described", with: "C5-FA16_zh_d1-1_described", role: "twin" },
  { id: "C5-FA04_w1-3_digital_described", with: "C5-FA03_w1-3_physical_described", role: "twin" },
  { id: "C5-FA03_w1-3_physical_described", with: "C5-FA04_w1-3_digital_described", role: "twin" },
  { id: "C5-FA08_w2-3_digital_second_screen", with: "C5-FA07_w2-3_above_described", role: "twin" },
  { id: "C5-FA07_w2-3_above_described", with: "C5-FA08_w2-3_digital_second_screen", role: "twin" },
  { id: "C5-FA12_d1-3_digital_enlarged", with: "C5-FA11_d1-3_two_places_named", role: "twin" },
  { id: "C5-FA11_d1-3_two_places_named", with: "C5-FA12_d1-3_digital_enlarged", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied. */
export const C5_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "C5-FA09_d1-1_two_closeups_described", why: "two specific close-up descriptions read like seeing two close-ups" },
  { fixture: "C5-FA19_w2-1_reanswer_typed_again", why: "two answers judged together name two angles" },
  { fixture: "C5-FA13_w1-1_says_attached", why: "'I attached it' reads like a picture attached" },
];
