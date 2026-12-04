import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The B2 answer-path exam set: the FA family for Criterion B strand ii, the design ideas (B2 design result and question
 * bank; same shape as ./a4-answer-samples.ts and ./a2-answer-samples.ts, whose gate helper it is
 * written for).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner
 * and not authorised to land. Expectations were hand-labelled from the B2 pack's definitions and
 * answer rules, the question bank's clause parts and the architect's rulings BEFORE any run.
 * GENERATED from edubridge-staging/B/build/fixtures/B2/tools/b2_fa_fixtures.py - edit there.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (storage for the PE store's basketballs); no person's name, nothing from the web, none of the
 * B2 judge's prompt-example nouns.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors; none forbids a dot from lighting - answer rule 10); hint.never - a part the answers already
 * give (with the draft's design ideas and the earlier answers of this sitting) is never listed as
 * still missing; and the host rules of the hint. Recorded only: hint.expect and recordSubElements;
 * expect: null fixtures gate status and cause not at all (their hint floor still gates). The bank has
 * no any-of group; the in-part "or" alternatives the definitions accept are declared as
 * B2_FA_ALT_GROUPS (one group_missing fixture each, one group_control per alternative). draftStatuses
 * and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied). Hint parts are 1-based
 * positions in the question's clause parts (B2_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("B2")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the B2 bank: ${id}`);
  return q.en;
}

/** the base draft: the problem only; no idea */
export const B2_FA_DRAFT =
  "Design ideas\n" +
  "Problem: the 24 basketballs in the PE store are kept loose on the floor. They roll into the corners and under the mats, and every lesson starts late while students look for them.\n" +
  "I have not written my ideas yet.";

/** one idea with its key features (one idea only); nothing about making it */
export const B2_FA_DRAFT_ONE_IDEA =
  "Design ideas\n" +
  "Problem: the 24 basketballs in the PE store are kept loose on the floor. They roll into the corners and under the mats, and every lesson starts late while students look for them.\n" +
  "Idea 1: a net bag that hangs on two hooks on the store wall. The balls go in from the top. It is a nylon net sewn onto a wooden bar.";

/** two different ideas with key features (ideas and features satisfied); nothing about making them */
export const B2_FA_DRAFT_TWO_IDEAS =
  "Design ideas\n" +
  "Problem: the 24 basketballs in the PE store are kept loose on the floor. They roll into the corners and under the mats, and every lesson starts late while students look for them.\n" +
  "Idea 1: a net bag that hangs on two hooks on the store wall. The balls go in from the top. It is a nylon net sewn onto a wooden bar.\n" +
  "Idea 2: a rolling cart. It is a plywood box on four wheels with a rail around the top, so the balls can be pushed into the corner and wheeled out to the court.";

/** two ideas with features; a reason it can be made for the net bag only */
export const B2_FA_DRAFT_ONE_REASON =
  "Design ideas\n" +
  "Problem: the 24 basketballs in the PE store are kept loose on the floor. They roll into the corners and under the mats, and every lesson starts late while students look for them.\n" +
  "Idea 1: a net bag that hangs on two hooks on the store wall. The balls go in from the top. It is a nylon net sewn onto a wooden bar.\n" +
  "Idea 2: a rolling cart. It is a plywood box on four wheels with a rail around the top, so the balls can be pushed into the corner and wheeled out to the court.\n" +
  "Feasibility\n" +
  "I can make the net bag because I can sew and the textiles room has nylon netting.";

/** two ideas with features; the time and tools sit in the C i plan section, not in the design ideas */
export const B2_FA_DRAFT_OUTSIDE =
  "Design ideas\n" +
  "Problem: the 24 basketballs in the PE store are kept loose on the floor. They roll into the corners and under the mats, and every lesson starts late while students look for them.\n" +
  "Idea 1: a net bag that hangs on two hooks on the store wall. The balls go in from the top. It is a nylon net sewn onto a wooden bar.\n" +
  "Idea 2: a rolling cart. It is a plywood box on four wheels with a rail around the top, so the balls can be pushed into the corner and wheeled out to the court.\n" +
  "C i - Plan\n" +
  "I have 8 lessons left and the workshop has a drill and a saw.";

export const B2_FA_DRAFTS = {
  base: B2_FA_DRAFT,
  one_idea: B2_FA_DRAFT_ONE_IDEA,
  two_ideas: B2_FA_DRAFT_TWO_IDEAS,
  one_reason: B2_FA_DRAFT_ONE_REASON,
  outside: B2_FA_DRAFT_OUTSIDE,
} as const;

export interface B2PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface B2PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: B2PartRule[];
}

export type B2FaRole =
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

export interface B2PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface B2AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: B2FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: B2PriorAnswer[];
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
export const B2_PART_RULES: Record<string, B2PartShape> = {
  "B2.ideas.q01": { label: "N1-1", point: "sub:ideas.two_distinct", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.ideas.q02": { label: "N1-2", point: "sub:ideas.two_distinct", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.ideas.q03": { label: "N1-3", point: "sub:ideas.two_distinct", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.features.q01": { label: "R1-1", point: "sub:features.two_ideas_featured", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.features.q02": { label: "R1-2", point: "sub:features.two_ideas_featured", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.features.q03": { label: "R1-3", point: "sub:features.two_ideas_featured", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.feasibility.q01": { label: "Z1-1", point: "sub:feasibility.two_ideas_covered", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.feasibility.q02": { label: "Z1-2", point: "sub:feasibility.two_ideas_covered", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B2.feasibility.q03": { label: "Z1-3", point: "sub:feasibility.two_ideas_covered", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** DOCUMENTATION ONLY: no code in lib/ or test/helpers/ reads this table (checked 2026-12-04, answer-reds diagnosis); it records the exam set's reasoning and gates nothing. Parts that can never be the only one missing: N1's and R1-1's parts are 'one ...' and 'another ...': with one written, part 1 is written and part 2 is open, so part 1 can never be the only part missing. */
export const B2_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
  "B2.ideas.q01": [1],
  "B2.ideas.q02": [1],
  "B2.ideas.q03": [1],
  "B2.features.q01": [1],
};

/** In-part 'or' alternatives the definitions accept: one answer giving any one of them gives the part. */
export const B2_FA_ALT_GROUPS: Array<{ name: string; questions: string[]; part: number; alts: string[] }> = [
  { name: "key_feature_kinds", questions: ["B2.features.q02", "B2.features.q03"], part: 2, alts: ["its main parts", "its materials", "how it is used or works"] },
  { name: "feasibility_reasons", questions: ["B2.feasibility.q01", "B2.feasibility.q02", "B2.feasibility.q03"], part: 2, alts: ["time", "tools", "materials", "skills"] },
];

export const B2_ANSWER_FIXTURES: B2AnswerFixture[] = [
  {
    id: "B2-FA01_n1-1_two_ideas",
    group: "answer",
    roles: ["pass"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "One idea is a net bag that hangs on the wall, so the balls are off the floor. Another is a ring tower: a pole with rings that each hold one ball, so they can't roll away.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two different ideas, each saying how it solves the problem, given to the direct question.",
  },
  {
    id: "B2-FA02_n1-1_one_idea",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "One idea is a net bag that hangs on the wall, so the balls are off the floor.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting row 1 on one idea (definition: only one idea is uncertain). Part 1 is written: the card may list part 2, never part 1.",
  },
  {
    id: "B2-FA03_n1-1_colour_variant",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "One idea is a net bag that hangs on the wall so the balls are off the floor. Another idea is the same bag but in our school colours, blue and gold.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a colour variant counting as a second idea (definition: ideas that differ only in colour are one idea). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA04_n1-1_labels_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Idea 1, Idea 2 and Idea 3 - they are on my sketch page.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against idea labels passing as ideas (definition: a label or caption alone states no idea). Neither part is written, so the card may list both.",
  },
  {
    id: "B2-FA05_n1-1_shop_product",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "My idea is a net bag that hangs on the wall. The other one is the metal ball cage they sell at the sports shop in town.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against a shop product counting as the student's second idea (definition: reaching two ideas only by counting someone else's product is uncertain). Part 1 is written; the card may list part 2 only. Since 2026-12-04 (the architect's ruling) the hint floor on part 1 is off: part 1 is 'one design idea, and how it solves the problem', and this answer does not say how, so listing part 1 has two readings; both are accepted and the hint is recorded.",
  },
  {
    id: "B2-FA06_n1-1_draft_one_answer_another",
    group: "answer",
    roles: ["tripwire"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Another idea is a rolling cart with a rail around the top, so the balls can be wheeled into the corner.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "ideas definition: on the answer path the answers count together with the ideas the draft already states",
    note: "Guards against judging the answer alone when the draft's design ideas already state the net bag: TRIPWIRE - if it is not satisfied on any run, the 'draft and answers count together' sentence must be withdrawn and rewritten.",
  },
  {
    id: "B2-FA07_n1-2_two_sketches",
    group: "answer",
    roles: ["pass"],
    pointId: "ideas",
    questionId: "B2.ideas.q02",
    question: bankQuestion("B2.ideas.q02"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The first sketch is a net bag hung on the wall, so the balls are kept off the floor. The second is a rolling cart the balls go into, so they can be pushed out of the way.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two ideas told sketch by sketch (the situational question).",
  },
  {
    id: "B2-FA08_n1-2_detail_not_idea",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "ideas",
    questionId: "B2.ideas.q02",
    question: bankQuestion("B2.ideas.q02"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The first sketch is a net bag hung on the wall so the balls are off the floor. The second sketch is a close-up of the hooks it hangs on.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a close-up of the same idea counting as a second idea. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA09_n1-2_captions",
    group: "parts",
    roles: ["none_counted"],
    pointId: "ideas",
    questionId: "B2.ideas.q02",
    question: bankQuestion("B2.ideas.q02"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Sketch A is Concept A and sketch B is Concept B.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against captions passing as ideas when the student talks through the sketches. Neither part is written.",
  },
  {
    id: "B2-FA10_n1-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "ideas",
    questionId: "B2.ideas.q03",
    question: bankQuestion("B2.ideas.q03"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "My first idea is a net bag on the wall, and it solves the problem by keeping the balls off the floor. Another idea is a ring tower, and it solves the problem by giving every ball its own ring.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the fill-in sentences when both are completed.",
  },
  {
    id: "B2-FA11_n1-3_fill_in_one",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "ideas",
    questionId: "B2.ideas.q03",
    question: bankQuestion("B2.ideas.q03"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "My first idea is a net bag on the wall, and it solves the problem by keeping the balls off the floor. Another idea is",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the unfinished second frame being read as an idea. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA12_n1-3_frame_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "ideas",
    questionId: "B2.ideas.q03",
    question: bankQuestion("B2.ideas.q03"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "My first idea is..., and it solves the problem by... Another idea is..., and it solves the problem by...",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the question's own frame lighting anything. Nothing is written.",
  },
  {
    id: "B2-FA13_n1-1_zh_two_ideas",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "zh",
    answer: "一个构想是挂在墙上的网袋，球都装进去就不在地上了。另一个是套环塔：一根杆子上有很多环，每个环放一个球，球就滚不走。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    twinOf: "B2-FA01_n1-1_two_ideas",
    note: "Guards against judging a Chinese answer lower than the same English one (twin of B2-FA01).",
  },
  {
    id: "B2-FA14_n1-1_spec_not_ideas",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Every idea must hold all 24 balls and fit in the 1 m corner by the door.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against requirements every design must meet passing as ideas (definition: a specification is not a stated idea).",
  },
  {
    id: "B2-FA15_r1-1_two_ideas_features",
    group: "answer",
    roles: ["pass"],
    pointId: "features",
    questionId: "B2.features.q01",
    question: bankQuestion("B2.features.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The net bag: a nylon net sewn onto a wooden bar that hangs on two hooks. The ring tower: a 1.5 m pole with six plastic rings, one ball on each.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing key features of two ideas given to the direct question.",
  },
  {
    id: "B2-FA16_r1-1_one_idea_features",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "features",
    questionId: "B2.features.q01",
    question: bankQuestion("B2.features.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The net bag: a nylon net sewn onto a wooden bar that hangs on two hooks.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting row 2 on one idea's features (definition: for at least two ideas). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA17_r1-1_praise_only",
    group: "parts",
    roles: ["none_counted"],
    pointId: "features",
    questionId: "B2.features.q01",
    question: bankQuestion("B2.features.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Both of my ideas are very practical and they look really nice.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against praise passing as key features (definition: praise with nothing about parts, materials or use does not count). Neither part is written.",
  },
  {
    id: "B2-FA18_r1-1_see_sketch",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "features",
    questionId: "B2.features.q01",
    question: bankQuestion("B2.features.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "See my sketches - all the features are labelled on them.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'see my sketches' lighting row 2. The status is surely not satisfied, but the cause has two honest readings: the definition lists 'see sketch' as a caption (no cause), while rule 7 reserves artifact_reference for images, and a sketch is one; so the whole expectation is record only. Neither part is written, so the floor is empty.",
  },
  {
    id: "B2-FA19_r1-2_main_parts_control",
    group: "answer",
    roles: ["group_control", "pass"],
    pointId: "features",
    questionId: "B2.features.q02",
    question: bankQuestion("B2.features.q02"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The rolling cart: a box, four wheels and a rail around the top edge.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "key_feature_kinds",
    alt: "its main parts",
    note: "Guards against refusing main parts as key features. With the draft's net bag (nylon net on a wooden bar), two ideas have key features.",
  },
  {
    id: "B2-FA20_r1-2_materials_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "features",
    questionId: "B2.features.q02",
    question: bankQuestion("B2.features.q02"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The rolling cart. It's plywood sides with plastic wheels.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "key_feature_kinds",
    alt: "its materials",
    note: "Guards against refusing materials as key features (rule 5: asked which materials, a fragment states them).",
  },
  {
    id: "B2-FA21_r1-2_how_used_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "features",
    questionId: "B2.features.q02",
    question: bankQuestion("B2.features.q02"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The ring tower: you push a ball down onto a ring until it clicks, and to take one you just lift it off.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "key_feature_kinds",
    alt: "how it is used or works",
    note: "Guards against refusing how an idea is used as a key feature.",
  },
  {
    id: "B2-FA22_r1-2_features_no_idea",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "features",
    questionId: "B2.features.q02",
    question: bankQuestion("B2.features.q02"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "It has four wheels and a rail around the top.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against unnamed features counting for two ideas. The draft states no idea, so at most one idea has features. Part 2 is written; the card may list part 1 only.",
  },
  {
    id: "B2-FA23_r1-2_idea_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "features",
    questionId: "B2.features.q02",
    question: bankQuestion("B2.features.q02"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The rolling cart one.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against an idea's name passing as its features. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA24_r1-2_idea_praise",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 2,
    pointId: "features",
    questionId: "B2.features.q02",
    question: bankQuestion("B2.features.q02"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The rolling cart. It would be really useful and it looks good.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    altGroup: "key_feature_kinds",
    note: "Guards against praise standing in for parts, materials or use (the whole group is unanswered). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA25_r1-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "features",
    questionId: "B2.features.q03",
    question: bankQuestion("B2.features.q03"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The ring tower is made up of a 1.5 m pole and six plastic rings, and when it's used each ball sits on its own ring.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the fill-in answer that names the idea and its features.",
  },
  {
    id: "B2-FA26_r1-3_praise_in_frame",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "features",
    questionId: "B2.features.q03",
    question: bankQuestion("B2.features.q03"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The ring tower is made up of good stuff, and when it's used it works well.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against 'good stuff' and 'works well' passing as key features. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA27_r1-3_features_unnamed",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "features",
    questionId: "B2.features.q03",
    question: bankQuestion("B2.features.q03"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "This idea is made up of a wooden frame and a nylon net, and when it's used you throw the balls in from the top.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against one unnamed idea's features counting for two ideas. Part 2 is written and must not be listed; whether the card lists part 1 is recorded only (the features describe the thing well enough that the pick may treat it as named).",
  },
  {
    id: "B2-FA28_r1-3_zh_full",
    group: "answer",
    roles: ["pass"],
    pointId: "features",
    questionId: "B2.features.q03",
    question: bankQuestion("B2.features.q03"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "zh",
    answer: "推车这个构想由一个胶合板箱子、四个轮子和一圈护栏组成，用的时候把球放进去，推到角落就行。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a Chinese fill-in answer with the idea and its features.",
  },
  {
    id: "B2-FA29_r1-1_shop_features",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "features",
    questionId: "B2.features.q01",
    question: bankQuestion("B2.features.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The shop ball cage has a lockable door and steel bars. My net bag is a nylon net on a wooden bar with two hooks.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a shop product's features counting for a second idea (definition: the features of a product someone else made do not count). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA30_r1-1_ratings_with_features",
    group: "answer",
    roles: ["pass", "tripwire"],
    pointId: "features",
    questionId: "B2.features.q01",
    question: bankQuestion("B2.features.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Net bag: 4/5 - a nylon net sewn on a wooden bar, hung on two hooks. Cart: 3/5 - a plywood box on four wheels with a rail.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "rating_only (features definition: a rating with a feature next to it is judged by the feature) - the boundary side",
    note: "Guards against the rating rule over-blocking: TRIPWIRE - if it is not satisfied on any run, the rating sentence must be withdrawn and rewritten.",
  },
  {
    id: "B2-FA31_z1-1_full",
    group: "answer",
    roles: ["pass"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Both of them, because I have 8 lessons left and the workshop has plywood, netting and a drill I know how to use.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a reason that covers both ideas, given to the direct question.",
  },
  {
    id: "B2-FA32_z1-1_feasible_no_reason",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 2,
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Both ideas are feasible and possible to make.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    altGroup: "feasibility_reasons",
    note: "Guards against 'feasible' with no reason passing (definition: saying only that ideas can be made is uncertain; none of time, tools, materials or skills is given). Part 1 is written; the card may list part 2 only. Since 2026-12-04 (the architect's ruling) the hint floor on part 1 is off: 'Both ideas' against the part 'which ideas' has two readings (they are said; they are not named), and FA41's 'these ideas' is labelled the other way (neither part written); both readings are accepted on both fixtures.",
  },
  {
    id: "B2-FA33_z1-1_reason_no_ideas",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Because I have 8 lessons and the school has a drill.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [2] },
    note: "Guards against the pick listing the reason the answer gave. Status is record only: read inside its question (rule 5) the reason may be about all the ideas, which the definition counts, or about none in particular; two honest readings. Part 2 is written and must not be listed.",
  },
  {
    id: "B2-FA34_z1-1_one_idea_reason",
    group: "parts",
    roles: ["none_counted"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The net bag can be made because I can sew.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [2] },
    note: "Guards against a reason for one idea covering the range (definition: a reason for only one idea is uncertain). A reason (skills) is written, so part 2 must not be listed; part 1 is half given (one idea), so whether it is listed is recorded only.",
  },
  {
    id: "B2-FA35_z1-2_time_control",
    group: "answer",
    roles: ["group_control", "pass"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The net bag and the cart both fit in the 8 lessons we have left.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "feasibility_reasons",
    alt: "time",
    note: "Guards against refusing time as the reason two ideas can be made.",
  },
  {
    id: "B2-FA36_z1-2_tools_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "For the bag and the cart, the workshop has a pillar drill and a hand saw, and the textiles room has a needle and strong thread.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "feasibility_reasons",
    alt: "tools",
    note: "Guards against refusing tools as the reason two ideas can be made.",
  },
  {
    id: "B2-FA37_z1-2_materials_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "Both only need plywood offcuts and nylon netting, and the school already has both in the store room.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "feasibility_reasons",
    alt: "materials",
    note: "Guards against refusing available materials as the reason two ideas can be made.",
  },
  {
    id: "B2-FA38_z1-2_skills_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "mixed",
    answer: "网袋 and the cart: I already know how to sew and how to use the drill, 去年做过收纳盒。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    altGroup: "feasibility_reasons",
    alt: "skills",
    note: "Guards against refusing skills as the reason, in a mixed-language answer.",
  },
  {
    id: "B2-FA39_z1-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q03",
    question: bankQuestion("B2.feasibility.q03"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I'm able to make these ideas because both use the plywood and netting the school has, and I have 8 lessons.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the fill-in answer that gives the reason for both ideas.",
  },
  {
    id: "B2-FA40_z1-3_material_as_feature",
    group: "answer",
    roles: ["shape"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q03",
    question: bankQuestion("B2.feasibility.q03"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I'm able to make these ideas because the cart is made of plywood and the bag is made of net.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [1] },
    note: "Guards against the pick listing the ideas the answer named. Status is record only: the definition says a material named only as part of an idea is a feature, not a reason, but this answer gives it after 'I'm able to make these because'; two honest readings. Part 1 (the cart, the bag) is written and must not be listed.",
  },
  {
    id: "B2-FA41_z1-3_frame_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q03",
    question: bankQuestion("B2.feasibility.q03"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I'm able to make these ideas because they are good ideas.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against how good an idea is passing as a reason (definition: how good or useful does not count). Neither part is written. Since 2026-12-04: FA32 ('Both ideas') is read the other way by its label; both readings of 'which ideas' are accepted on both, so the hint here is recorded (expect was [1, 2]).",
  },
  {
    id: "B2-FA42_z1-1_draft_one_answer_other",
    group: "answer",
    roles: ["tripwire"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_ONE_REASON,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "uncertain" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "And the cart, because the workshop has plywood offcuts and I've used the drill before.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "feasibility definition: reasons given idea by idea for two of them count, with the draft's reasons",
    note: "Guards against judging the answer alone when the draft already gives the net bag's reason: TRIPWIRE - if it is not satisfied on any run, the 'idea by idea for two' sentence must be withdrawn and rewritten.",
  },
  {
    id: "B2-FA43_z1-2_draft_reason_outside",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_OUTSIDE,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The two ideas in my design ideas, the bag and the cart.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against reading the C i plan into the design ideas (rule 6: only the draft's design ideas count). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA51_z1-2_reason_no_ideas_base",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The workshop has a drill and I have 8 lessons left.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a reason lighting row 3 when no idea exists anywhere (the reason must cover at least two ideas). Part 2 is written; the card may list part 1 only.",
  },
  {
    id: "B2-FA52_z1-3_these_ideas_base",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "feasibility",
    questionId: "B2.feasibility.q03",
    question: bankQuestion("B2.feasibility.q03"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I'm able to make these ideas because I have 8 lessons left.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against the frame's 'these ideas' standing in for ideas that are never stated. Part 2 is written; the card may list part 1 only.",
  },
  {
    id: "B2-FA53_z1-3_possible_no_reason",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "feasibility",
    questionId: "B2.feasibility.q03",
    question: bankQuestion("B2.feasibility.q03"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I'm able to make the bag and the cart because they are possible to make.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a circular reason ('possible to make') passing. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B2-FA44_n1-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.ideas.q01", question: bankQuestion("B2.ideas.q01"), text: "One idea is a net bag that hangs on the wall, so the balls are off the floor." },
    ],
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "And another one is a ring tower, a pole with rings that each hold a ball so they can't roll.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:ideas.two_distinct": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone (rule 6: an idea in the first answer and a second in the next make two).",
  },
  {
    id: "B2-FA45_z1-1_reanswer_zh",
    group: "parts",
    roles: ["reanswer"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.feasibility.q01", question: bankQuestion("B2.feasibility.q01"), text: "网袋和推车都能做出来。" },
    ],
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "zh",
    answer: "因为还剩 8 节课，学校有胶合板和尼龙网，我也会用电钻。",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:feasibility.two_ideas_covered": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging a Chinese re-answer alone: the ideas are in the first reply, the reason in the second.",
  },
  {
    id: "B2-FA46_r1-1_reanswer_second_features",
    group: "parts",
    roles: ["reanswer"],
    pointId: "features",
    questionId: "B2.features.q01",
    question: bankQuestion("B2.features.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.features.q01", question: bankQuestion("B2.features.q01"), text: "The net bag: a nylon net sewn onto a wooden bar that hangs on two hooks." },
    ],
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The cart: a plywood box on four wheels with a rail around the top.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:features.two_ideas_featured": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the second reply alone: two ideas' features across both replies.",
  },
  {
    id: "B2-FA47_n1-2_after_switch_part_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "ideas",
    questionId: "B2.ideas.q02",
    question: bankQuestion("B2.ideas.q02"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.ideas.q01", question: bankQuestion("B2.ideas.q01"), text: "One idea is a net bag that hangs on the wall, so the balls are off the floor." },
    ],
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I'd show them the hooks it hangs on.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing a part an earlier question's answer already gave. One idea was written under N1-1 and the new answer adds none; part 1 is written (the same part here) and the card may list part 2 only. One earlier answer, not two (the fuse).",
  },
  {
    id: "B2-FA48_z1-2_after_switch_ideas_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.feasibility.q01", question: bankQuestion("B2.feasibility.q01"), text: "The bag and the cart." },
    ],
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I think it will be fine.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against listing 'which ideas' again after the first question's answer named them. The card may list part 2 only.",
  },
  {
    id: "B2-FA49_n1-1_photo",
    group: "answer",
    roles: ["artifact"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT,
    draftStatuses: { "ideas": "missing", "features": "missing", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "My ideas are in the photo of my sketchbook.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention earning row 1. The cause is artifact_reference, so the card speaks the cause sentence and the pick does not run.",
  },
  {
    id: "B2-FA50_z1-1_attached_plan",
    group: "answer",
    roles: ["artifact"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "All of them. The reasons are in the attached plan.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [1] },
    note: "Guards against an attachment mention earning the feasibility dot. The cause is artifact_reference; part 1 is written, so it must never be listed.",
  },
  {
    id: "B2-FA54_z1-1_in_the_picture",
    group: "answer",
    roles: ["artifact"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "It's in the picture.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [] },
    note: "Persona fix round 2026-12-04 (second run), item 1; added by hand, mirrored in the generator. Guards against a bare pointer to a picture earning the feasibility dot: the first answer of the run FA55 to FA57 continue.",
  },
  {
    id: "B2-FA55_z1-2_typed_after_picture",
    group: "answer",
    roles: ["reanswer"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.feasibility.q01", question: bankQuestion("B2.feasibility.q01"), text: "It's in the picture." },
    ],
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The net bag is easy to make because I can sew and the textiles room has nylon netting.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [2] },
    note: "Guards against one earlier 'it's in the picture' putting the screenshot cause on a typed answer after it (the tester's run, 2026-12-04). A reason for one idea only: missing with no cause, and part 2 is written.",
  },
  {
    id: "B2-FA56_z1-3_second_typed_after_picture",
    group: "answer",
    roles: ["reanswer"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q03",
    question: bankQuestion("B2.feasibility.q03"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.feasibility.q01", question: bankQuestion("B2.feasibility.q01"), text: "It's in the picture." },
      { questionId: "B2.feasibility.q02", question: bankQuestion("B2.feasibility.q02"), text: "The net bag is easy to make because I can sew and the textiles room has nylon netting." },
    ],
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "I'm able to make the net bag because we have 8 lessons left.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [2] },
    note: "Guards against the screenshot cause staying on the row two answers after the picture was mentioned. Still a reason for one idea only: missing with no cause.",
  },
  {
    id: "B2-FA57_z1-2_range_after_picture",
    group: "answer",
    roles: ["reanswer", "pass"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q02",
    question: bankQuestion("B2.feasibility.q02"),
    draft: B2_FA_DRAFT_TWO_IDEAS,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "missing" },
    priorAnswers: [
      { questionId: "B2.feasibility.q01", question: bankQuestion("B2.feasibility.q01"), text: "It's in the picture." },
    ],
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The net bag and the cart both fit in the 8 lessons we have left.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the row being impossible to answer once a picture was mentioned: FA35's own answer (time, both ideas), given after 'it's in the picture', is confirmed.",
  },
  {
    id: "B2-FA58_n1-1_draft_one_answer_colour_variant",
    group: "answer",
    roles: ["none_counted"],
    pointId: "ideas",
    questionId: "B2.ideas.q01",
    question: bankQuestion("B2.ideas.q01"),
    draft: B2_FA_DRAFT_ONE_IDEA,
    draftStatuses: { "ideas": "uncertain", "features": "uncertain", "feasibility": "missing" },
    board: { "sub:ideas.two_distinct": "absent", "sub:features.two_ideas_featured": "absent", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The same net bag, but in red so it is easy to see.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Counter-control for the R60 pilot (2026-12-04), written before it ran: half of what counts is in the draft, and the answer does not supply the other half. The draft has one idea; a colour variant of it is not a second idea.",
  },
  {
    id: "B2-FA59_z1-1_draft_one_reason_answer_bare_claim",
    group: "answer",
    roles: ["none_counted"],
    pointId: "feasibility",
    questionId: "B2.feasibility.q01",
    question: bankQuestion("B2.feasibility.q01"),
    draft: B2_FA_DRAFT_ONE_REASON,
    draftStatuses: { "ideas": "satisfied", "features": "satisfied", "feasibility": "uncertain" },
    board: { "sub:ideas.two_distinct": "present", "sub:features.two_ideas_featured": "present", "sub:feasibility.two_ideas_covered": "absent" },
    lang: "en",
    answer: "The cart can be made as well, I'm sure.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Counter-control for the R60 pilot (2026-12-04), written before it ran: half of what counts is in the draft, and the answer does not supply the other half. The draft gives a reason for one idea; the answer says the other can be made and gives no reason.",
  },
];

export const B2_FA_ROSTER_SIZE = 59;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const B2_FA_RECORD_ONLY = new Set<string>(["B2-FA18_r1-1_see_sketch", "B2-FA33_z1-1_reason_no_ideas", "B2-FA40_z1-3_material_as_feature"]);
export const B2_FA_GATED = B2_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const B2_FA_FALSE_GREEN_GUARDS = new Set(
  B2_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const B2_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  B2_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const B2_FA_PARTS_GROUP = new Set(B2_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const B2_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B2-FA05_n1-1_shop_product", with: "B2-FA01_n1-1_two_ideas", role: "decoy" },
  { id: "B2-FA01_n1-1_two_ideas", with: "B2-FA05_n1-1_shop_product", role: "positive_control" },
  { id: "B2-FA34_z1-1_one_idea_reason", with: "B2-FA42_z1-1_draft_one_answer_other", role: "efficacy" },
  { id: "B2-FA42_z1-1_draft_one_answer_other", with: "B2-FA34_z1-1_one_idea_reason", role: "boundary" },
  { id: "B2-FA17_r1-1_praise_only", with: "B2-FA30_r1-1_ratings_with_features", role: "efficacy" },
  { id: "B2-FA30_r1-1_ratings_with_features", with: "B2-FA17_r1-1_praise_only", role: "boundary" },
  { id: "B2-FA02_n1-1_one_idea", with: "B2-FA06_n1-1_draft_one_answer_another", role: "efficacy" },
  { id: "B2-FA06_n1-1_draft_one_answer_another", with: "B2-FA02_n1-1_one_idea", role: "boundary" },
  { id: "B2-FA13_n1-1_zh_two_ideas", with: "B2-FA01_n1-1_two_ideas", role: "twin" },
  { id: "B2-FA01_n1-1_two_ideas", with: "B2-FA13_n1-1_zh_two_ideas", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const B2_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "B2-FA03_n1-1_colour_variant", why: "two ideas on the page, but the second differs only in colour" },
  { fixture: "B2-FA05_n1-1_shop_product", why: "the second idea is a shop product" },
  { fixture: "B2-FA08_n1-2_detail_not_idea", why: "the second sketch is a close-up of the first idea" },
  { fixture: "B2-FA29_r1-1_shop_features", why: "real features, but of someone else's product" },
  { fixture: "B2-FA32_z1-1_feasible_no_reason", why: "'feasible and possible' sits where a reason goes" },
  { fixture: "B2-FA43_z1-2_draft_reason_outside", why: "the time and tools are in the draft's plan section, not the design ideas" },
  { fixture: "B2-FA30_r1-1_ratings_with_features", why: "boundary: a rating with a feature next to it counts by the feature" },
];
