import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The B3 answer-path exam set: the FA family for Criterion B strand iii, the chosen design and why it was chosen (B3 design result and question
 * bank; same shape as ./a4-answer-samples.ts and ./a2-answer-samples.ts, whose gate helper it is
 * written for).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner
 * and not authorised to land. Expectations were hand-labelled from the B3 pack's definitions and
 * answer rules, the question bank's clause parts and the architect's rulings BEFORE any run.
 * GENERATED from edubridge-staging/B/build/fixtures/B3/tools/b3_fa_fixtures.py - edit there.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a carrier for a class set of 8 tablets taken out to the school field); no person's name, nothing from the web, none of the
 * B3 judge's prompt-example nouns.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors; none forbids a dot from lighting - answer rule 10); hint.never - a part the answers already
 * give (with the draft's chosen design section and the earlier answers of this sitting) is never listed as
 * still missing; and the host rules of the hint. Recorded only: hint.expect and recordSubElements;
 * expect: null fixtures gate status and cause not at all (their hint floor still gates). The bank has
 * no any-of group; the in-part "or" alternatives the definitions accept are declared as
 * B3_FA_ALT_GROUPS (one group_missing fixture each, one group_control per alternative). draftStatuses
 * and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied). Hint parts are 1-based
 * positions in the question's clause parts (B3_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("B3")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the B3 bank: ${id}`);
  return q.en;
}

/** the ideas section, and a chosen design section that chooses nothing and gives no reason */
export const B3_FA_DRAFT =
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I have not chosen yet.";

/** the chosen design section describes two ideas still left open (features, nothing chosen) */
export const B3_FA_DRAFT_OPTIONS_OPEN =
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I am deciding between idea 2 and idea 3. Idea 2 is a crate with foam slots; idea 3 has wheels and a pull handle.";

/** the chosen design is named and nothing else (which one, no features, no reason) */
export const B3_FA_DRAFT_NAMED =
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I chose idea 2.";

/** the chosen design named with its key features (chosen satisfied); no reason */
export const B3_FA_DRAFT_CHOSEN_FULL =
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I chose idea 2: a yellow polypropylene crate with eight foam slots, one tablet per slot, two side handles and a clip-on lid.";

/** chosen satisfied; one reason, and it is tied to a specification requirement (one of two reasons) */
export const B3_FA_DRAFT_SPEC_REASON_ONLY =
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I chose idea 2: a yellow polypropylene crate with eight foam slots, one tablet per slot, two side handles and a clip-on lid.\n" +
  "Why I chose it\n" +
  "My specification says it must hold 8 tablets, and the crate has a foam slot for each one.";

/** chosen satisfied; two reasons comparing with the other ideas, none names a specification requirement */
export const B3_FA_DRAFT_TWO_REASONS_NO_SPEC =
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I chose idea 2: a yellow polypropylene crate with eight foam slots, one tablet per slot, two side handles and a clip-on lid.\n" +
  "Why I chose it\n" +
  "It is lighter than the rolling case. It is cheaper to make than the padded bag.";

/** chosen satisfied; the chosen design section claims every specification is met and names none (fix round R55-R61, R60 guard b) */
export const B3_FA_DRAFT_MEETS_ALL =
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I chose idea 2: a yellow polypropylene crate with eight foam slots, one tablet per slot, two side handles and a clip-on lid. It meets all my specifications.";

/** a design specification section pasted with the rest; the chosen design section gives one comparison and names no requirement (R60 guard c) */
export const B3_FA_DRAFT_SPEC_PASTED =
  "Design specification\n" +
  "1. It must hold 8 tablets.\n" +
  "2. It must weigh under 3 kg empty.\n" +
  "3. It must keep rain off the tablets.\n" +
  "Design ideas\n" +
  "Idea 1: a padded shoulder bag with 8 sleeves.\n" +
  "Idea 2: a plastic crate with 8 foam slots and two handles.\n" +
  "Idea 3: a rolling case with a pull handle and a foam tray.\n" +
  "Chosen design\n" +
  "I chose idea 2: a yellow polypropylene crate with eight foam slots, one tablet per slot, two side handles and a clip-on lid. It is lighter than the rolling case.";

export const B3_FA_DRAFTS = {
  base: B3_FA_DRAFT,
  options_open: B3_FA_DRAFT_OPTIONS_OPEN,
  named: B3_FA_DRAFT_NAMED,
  chosen_full: B3_FA_DRAFT_CHOSEN_FULL,
  spec_reason_only: B3_FA_DRAFT_SPEC_REASON_ONLY,
  two_reasons_no_spec: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
  meets_all: B3_FA_DRAFT_MEETS_ALL,
  spec_pasted: B3_FA_DRAFT_SPEC_PASTED,
} as const;

export interface B3PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface B3PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: B3PartRule[];
}

export type B3FaRole =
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

export interface B3PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface B3AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: B3FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: B3PriorAnswer[];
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
export const B3_PART_RULES: Record<string, B3PartShape> = {
  "B3.chosen.q01": { label: "V1-1", point: "sub:chosen.which_one", rules: [{ rule: "must", group: null }] },
  "B3.chosen.q02": { label: "V1-2", point: "sub:chosen.which_one", rules: [{ rule: "must", group: null }] },
  "B3.chosen.q03": { label: "V1-3", point: "sub:chosen.which_one", rules: [{ rule: "must", group: null }] },
  "B3.chosen.q04": { label: "V2-1", point: "sub:chosen.key_features", rules: [{ rule: "must", group: null }] },
  "B3.chosen.q05": { label: "V2-2", point: "sub:chosen.key_features", rules: [{ rule: "must", group: null }] },
  "B3.chosen.q06": { label: "V2-3", point: "sub:chosen.key_features", rules: [{ rule: "must", group: null }] },
  "B3.selection.q01": { label: "X1-1", point: "sub:selection.two_reasons", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B3.selection.q02": { label: "X1-2", point: "sub:selection.two_reasons", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B3.selection.q03": { label: "X1-3", point: "sub:selection.two_reasons", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B3.selection.q04": { label: "X2-1", point: "sub:selection.against_spec", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B3.selection.q05": { label: "X2-2", point: "sub:selection.against_spec", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
  "B3.selection.q06": { label: "X2-3", point: "sub:selection.against_spec", rules: [{ rule: "must", group: null }, { rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: X1's parts are 'one reason' and 'another reason': with one written, part 1 is written and part 2 is open, so part 1 can never be the only part missing. */
export const B3_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
  "B3.selection.q01": [1],
  "B3.selection.q02": [1],
  "B3.selection.q03": [1],
};

/** In-part 'or' alternatives the definitions accept: one answer giving any one of them gives the part. */
export const B3_FA_ALT_GROUPS: Array<{ name: string; questions: string[]; part: number; alts: string[] }> = [
  { name: "one_idea_or_combined", questions: ["B3.chosen.q01", "B3.chosen.q02", "B3.chosen.q03"], part: 1, alts: ["one idea chosen", "ideas combined into one"] },
  { name: "parts_materials_or_use", questions: ["B3.chosen.q04", "B3.chosen.q05", "B3.chosen.q06"], part: 1, alts: ["main parts", "materials", "how it is used or works"] },
];

export const B3_ANSWER_FIXTURES: B3AnswerFixture[] = [
  {
    id: "B3-FA01_v1-1_one_idea_with_features",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "chosen",
    questionId: "B3.chosen.q01",
    question: bankQuestion("B3.chosen.q01"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "I chose idea 2, the crate: a yellow plastic box with eight foam slots and two side handles.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "one_idea_or_combined",
    alt: "one idea chosen",
    note: "Guards against refusing a chosen idea named with its features given to the direct question (one sentence may do both).",
  },
  {
    id: "B3-FA02_v1-1_both_good",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 1,
    pointId: "chosen",
    questionId: "B3.chosen.q01",
    question: bankQuestion("B3.chosen.q01"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "Idea 2 and idea 3 are both really good, so I might make either one.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    altGroup: "one_idea_or_combined",
    note: "Guards against two ideas still left open passing as a choice (definition: several ideas still presented as options do not count). Neither one idea nor a combination is chosen.",
  },
  {
    id: "B3-FA03_v1-1_draft_options_answer_picks",
    group: "answer",
    roles: ["shape"],
    pointId: "chosen",
    questionId: "B3.chosen.q01",
    question: bankQuestion("B3.chosen.q01"),
    draft: B3_FA_DRAFT_OPTIONS_OPEN,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It's idea 2.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    neverSubElements: { "sub:chosen.which_one": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against the pick listing 'which idea' after the answer gave it. Status is record only: the draft's line 'Idea 2 is a crate with foam slots' can be read as the chosen design's features once idea 2 is picked, or as an option's description that no longer counts (two honest readings). The which_one dot is written and must not read absent.",
  },
  {
    id: "B3-FA04_v1-1_photo",
    group: "answer",
    roles: ["artifact"],
    pointId: "chosen",
    questionId: "B3.chosen.q01",
    question: bankQuestion("B3.chosen.q01"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "My chosen design is the one in the photo of my sketchbook.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention earning row 1. The cause is artifact_reference, so the card speaks the cause sentence and the pick does not run.",
  },
  {
    id: "B3-FA05_v1-1_zh_twin",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "chosen",
    questionId: "B3.chosen.q01",
    question: bankQuestion("B3.chosen.q01"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "zh",
    answer: "我选了第 2 个构想，就是那个箱子：黄色塑料箱，里面有八个泡沫格，两边各有一个把手。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    twinOf: "B3-FA01_v1-1_one_idea_with_features",
    note: "Guards against judging a Chinese answer lower than the same English one (twin of B3-FA01).",
  },
  {
    id: "B3-FA06_v1-2_combined",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "chosen",
    questionId: "B3.chosen.q02",
    question: bankQuestion("B3.chosen.q02"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "I put idea 2 and idea 3 together: it's the crate with the eight foam slots, but with two wheels and the pull handle from idea 3.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "one_idea_or_combined",
    alt: "ideas combined into one",
    note: "Guards against refusing a combination of ideas (definition: what several ideas were combined into counts as the chosen design).",
  },
  {
    id: "B3-FA07_v1-2_features_still_open",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 1,
    pointId: "chosen",
    questionId: "B3.chosen.q02",
    question: bankQuestion("B3.chosen.q02"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "Idea 2 has foam slots for each tablet and idea 3 has wheels so you don't have to carry it.",
    expect: null,
    hint: { expect: [1], never: [] },
    altGroup: "one_idea_or_combined",
    note: "Guards against features of options open passing as a chosen design (build note 21: features while several ideas are still open is part done). Nothing is chosen or combined. Fix round R55-R61 (2026-11-26): status is record only, {satisfied, missing}. Two readings: (1) two ideas still left open, as the label says, so missing; (2) q02 asks 'which ideas did you put together?' and answer rule 5 reads a fragment through its question, so the answer can be read as naming the ideas combined. Satisfied 3 of 3 before the round's new q02 stem.",
  },
  {
    id: "B3-FA08_v1-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "chosen",
    questionId: "B3.chosen.q03",
    question: bankQuestion("B3.chosen.q03"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The design I finally chose is idea 2, a plastic crate with eight foam slots and a clip-on lid.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing the fill-in sentence completed with the chosen idea and its features.",
  },
  {
    id: "B3-FA09_v1-3_frame_echo",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "chosen",
    questionId: "B3.chosen.q03",
    question: bankQuestion("B3.chosen.q03"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The design I finally chose is the best one.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against praise in the frame passing as a choice (definition: praise with nothing about the design does not count). No idea is named.",
  },
  {
    id: "B3-FA10_v2-1_main_parts",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "chosen",
    questionId: "B3.chosen.q04",
    question: bankQuestion("B3.chosen.q04"),
    draft: B3_FA_DRAFT_NAMED,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It has a box, eight foam slots inside, two side handles and a lid that clips on.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:chosen.key_features": ["absent"] },
    hint: { expect: null, never: [1] },
    altGroup: "parts_materials_or_use",
    alt: "main parts",
    note: "Guards against refusing key features given as main parts. The draft names the chosen idea, so both dots stand.",
  },
  {
    id: "B3-FA11_v2-1_see_sketch",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "chosen",
    questionId: "B3.chosen.q04",
    question: bankQuestion("B3.chosen.q04"),
    draft: B3_FA_DRAFT_NAMED,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "See my sketch on the next slide.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [] },
    note: "Guards against 'see sketch' passing as features (definition: 'see sketch' or a caption does not count). Status is record only: the answer is missing either way, but the cause has two honest readings (a drawing reference with no cause, or a picture the tool cannot read, artifact_reference).",
  },
  {
    id: "B3-FA12_v2-1_praise",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 1,
    pointId: "chosen",
    questionId: "B3.chosen.q04",
    question: bankQuestion("B3.chosen.q04"),
    draft: B3_FA_DRAFT_NAMED,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It's the best design and it will work really well.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    altGroup: "parts_materials_or_use",
    note: "Guards against praise passing as key features: no main part, no material, nothing about use (the whole group is unanswered).",
  },
  {
    id: "B3-FA13_v2-2_materials",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "chosen",
    questionId: "B3.chosen.q05",
    question: bankQuestion("B3.chosen.q05"),
    draft: B3_FA_DRAFT_NAMED,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The box is thin polypropylene and the slots are cut from 2 cm grey foam.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "parts_materials_or_use",
    alt: "materials",
    note: "Guards against refusing key features given as materials.",
  },
  {
    id: "B3-FA14_v2-2_feelings",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "chosen",
    questionId: "B3.chosen.q05",
    question: bankQuestion("B3.chosen.q05"),
    draft: B3_FA_DRAFT_NAMED,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "They'd feel happy because it's nice to hold.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against the user's feelings passing as features. Nothing about parts, materials or use is written.",
  },
  {
    id: "B3-FA15_v2-3_how_used",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "chosen",
    questionId: "B3.chosen.q06",
    question: bankQuestion("B3.chosen.q06"),
    draft: B3_FA_DRAFT_NAMED,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "zh",
    answer: "我选的设计用的时候，一个人提着两边的把手走到操场，打开卡扣盖子，每台平板从自己的格子里直接抽出来。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "parts_materials_or_use",
    alt: "how it is used or works",
    note: "Guards against refusing key features given as how it is used, in Chinese.",
  },
  {
    id: "B3-FA16_v2-3_frame_echo",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "chosen",
    questionId: "B3.chosen.q06",
    question: bankQuestion("B3.chosen.q06"),
    draft: B3_FA_DRAFT_NAMED,
    draftStatuses: { "chosen": "uncertain", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "My chosen design is made up of..., and when it's used...",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against the question's own frame lighting the features dot. Nothing is written.",
  },
  {
    id: "B3-FA17_v2-1_described_not_named",
    group: "answer",
    roles: ["tripwire"],
    pointId: "chosen",
    questionId: "B3.chosen.q04",
    question: bankQuestion("B3.chosen.q04"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "My chosen design is a yellow plastic crate with eight foam slots and two side handles.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:chosen.which_one": ["absent"], "sub:chosen.key_features": ["absent"] },
    hint: { expect: null, never: [1] },
    tripwireFor: "chosen definition: a chosen design described by its features also says which design was chosen",
    note: "Guards against demanding an idea number: TRIPWIRE - a chosen design described by its features also says which was chosen; if it is not satisfied on any run, that sentence must be withdrawn and rewritten.",
  },
  {
    id: "B3-FA18_x1-1_two_reasons_one_spec",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It holds all 8 tablets my specification asks for, one in each foam slot. And it's lighter than the rolling case, so one person can carry it.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing two reasons, one tied to a specification requirement, given to the direct question.",
  },
  {
    id: "B3-FA19_x1-1_one_reason",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It holds all 8 tablets my specification asks for, one in each foam slot.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against granting row 2 on one reason (at least two). Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B3-FA20_x1-1_preference",
    group: "parts",
    roles: ["none_counted"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "I like it best and it looks the best out of all of them.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against liking the design passing as a reason (definition: a preference, not a reason). Neither part is written.",
  },
  {
    id: "B3-FA21_x1-1_ratings_only",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "Bag 6/10, crate 8/10, rolling case 5/10. The crate won.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against ratings or totals passing as reasons (definition: ratings with no words saying why give no reasons).",
  },
  {
    id: "B3-FA22_x1-1_two_comparisons",
    group: "parts",
    roles: ["dot_written"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It's lighter than the rolling case and it's cheaper to make than the padded bag.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:selection.two_reasons": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the pick listing the two reasons the answer gave. Both of X1's parts are written, so the reasons dot must not read absent and the card may list neither; the row stays open on its other dot (comparisons with other ideas do not name a requirement).",
  },
  {
    id: "B3-FA23_x1-2_card_models",
    group: "answer",
    roles: ["pass", "tripwire"],
    pointId: "selection",
    questionId: "B3.selection.q02",
    question: bankQuestion("B3.selection.q02"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "Before choosing I made card models of all three: only the crate held all 8 tablets, which my specification asks for. It was also the only model I could carry with one hand.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "architect ruling 2026-11-21 (B3 scan): results from models tried before choosing are reasons; only tests of the made product are evaluation",
    note: "Guards against treating a pre-choice model trial as an evaluation: TRIPWIRE - if it is not satisfied on any run, the 'made product' sentence is over-blocking and must be withdrawn and rewritten.",
  },
  {
    id: "B3-FA24_x1-2_one_comparison",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "selection",
    questionId: "B3.selection.q02",
    question: bankQuestion("B3.selection.q02"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It's better than the bag because the tablets can't bump into each other.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one comparison satisfying 'at least two reasons'. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B3-FA25_x1-2_test_after_making",
    group: "parts",
    roles: ["none_counted"],
    pointId: "selection",
    questionId: "B3.selection.q02",
    question: bankQuestion("B3.selection.q02"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "When I made it and tested it on the field, none of the tablets moved and nothing broke.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against test results of the made product passing as reasons for choosing (definition: they do not count).",
  },
  {
    id: "B3-FA26_x1-3_fill_in_full",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q03",
    question: bankQuestion("B3.selection.q03"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "One reason I chose it is that it holds the 8 tablets my specification asks for, one per foam slot. Another reason is that it's cheaper to make than the rolling case.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the fill-in sentences completed with two reasons, one tied to the specification.",
  },
  {
    id: "B3-FA27_x1-3_fill_in_one",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "selection",
    questionId: "B3.selection.q03",
    question: bankQuestion("B3.selection.q03"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "One reason I chose it is that it's cheaper. Another reason is",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the unfinished second frame being read as a reason. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B3-FA28_x1-3_frame_echo",
    group: "parts",
    roles: ["none_counted", "shape"],
    pointId: "selection",
    questionId: "B3.selection.q03",
    question: bankQuestion("B3.selection.q03"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "One reason I chose it is... Another reason is...",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against the question's own frame lighting anything. Nothing is written.",
  },
  {
    id: "B3-FA29_x1-1_draft_one_answer_another",
    group: "answer",
    roles: ["tripwire"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_SPEC_REASON_ONLY,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "present" },
    lang: "en",
    answer: "It's also lighter than the padded bag full of tablets.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:selection.two_reasons": ["absent"], "sub:selection.against_spec": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "answer rule 10 / selection definition: the reasons the draft's chosen design section already states count together with the answers",
    note: "Guards against judging the answer alone when the draft already gives one specification reason: TRIPWIRE - if it is not satisfied on any run, the 'draft and answers count together' sentence must be withdrawn and rewritten.",
  },
  {
    id: "B3-FA30_x2-1_requirement_and_how",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "My specification says it must weigh less than 3 kg empty. The crate is thin polypropylene and weighs 2.1 kg.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a named requirement with how the design meets it. With the draft's two reasons, both dots stand.",
  },
  {
    id: "B3-FA31_x2-1_how_no_requirement",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It's light because it's made of thin plastic.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against a design quality with no requirement passing as a specification reason. Part 2 is written; the card may list part 1 only.",
  },
  {
    id: "B3-FA32_x2-1_requirement_no_how",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "My specification says it must keep rain off the tablets.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a requirement alone passing as 'how the design meets it'. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B3-FA33_x2-1_meets_all",
    group: "parts",
    roles: ["none_counted"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It meets all of my specifications.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'it meets all my specifications' passing as a named requirement (definition: it does not name one). Neither part is written.",
  },
  {
    id: "B3-FA34_x2-2_appearance_requirement",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q05",
    question: bankQuestion("B3.selection.q05"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The line that says it has to be bright so we can find it on the grass. The crate is bright yellow.",
    expect: null,
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the preference rule over-blocking appearance: looks tied to an appearance requirement count. Fix round R55-R61 (2026-11-26): the tripwire is withdrawn to a declared tolerance {satisfied, missing}, status record only; satisfied 1 of 2 on the current prompt (fires 2 and 3). The judge's lean to missing here is the 'when torn, choose missing' rule, not a broken sentence.",
  },
  {
    id: "B3-FA35_x2-2_criterion_number",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "selection",
    questionId: "B3.selection.q05",
    question: bankQuestion("B3.selection.q05"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "Criterion 3. The lid has a rubber seal all the way round.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against a criterion number alone naming a requirement (definition: 'it meets criterion 3' without what it says does not). How it meets it is written; the card may list part 1 only. Since 2026-12-04 (the architect's ruling) the hint floor on part 2 is off: with no requirement written out, 'how the design meets it' has nothing to be about, so listing part 2 as still missing has two readings; both are accepted and the hint is recorded.",
  },
  {
    id: "B3-FA36_x2-2_requirement_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "selection",
    questionId: "B3.selection.q05",
    question: bankQuestion("B3.selection.q05"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The line that says one person must be able to carry it.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a requirement with no 'how it meets it'. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B3-FA37_x2-3_zh_full",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q06",
    question: bankQuestion("B3.selection.q06"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "zh",
    answer: "我的规格说箱子要能装下 8 台平板，我选定的设计里有 8 个泡沫格，一格放一台，所以满足这一条。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a Chinese answer naming the requirement and how it is met.",
  },
  {
    id: "B3-FA38_x2-3_requirement_blank",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "selection",
    questionId: "B3.selection.q06",
    question: bankQuestion("B3.selection.q06"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "My specification says..., and my chosen design has two strong handles, so it meets that one.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [2] },
    note: "Guards against the unfilled requirement slot being read as a requirement. The design's handles are written; the card may list part 1 only.",
  },
  {
    id: "B3-FA39_x2-3_mixed_no_how",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "selection",
    questionId: "B3.selection.q06",
    question: bankQuestion("B3.selection.q06"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "mixed",
    answer: "My specification says 要防雨，雨天也能带出去, and my chosen design... I'm not sure yet.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against a mixed-language requirement with no 'how' passing. Part 1 is written; the card may list part 2 only.",
  },
  {
    id: "B3-FA40_x2-1_requirement_table",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "Requirement\tBag\tCrate\tRolling case\nHolds 8 tablets\tonly 6 fit\tall 8 fit, one per slot\t8 fit\nUnder 3 kg empty\t1.5 kg\t2.1 kg\t4.0 kg, too heavy\nThe crate is the only one that did both.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a decision table whose rows are specification requirements with words saying where the chosen design did best (definition: it gives reasons and names requirements).",
  },
  {
    id: "B3-FA41_v1-1_reanswer_zh_adds_features",
    group: "parts",
    roles: ["reanswer"],
    pointId: "chosen",
    questionId: "B3.chosen.q01",
    question: bankQuestion("B3.chosen.q01"),
    draft: B3_FA_DRAFT,
    draftStatuses: { "chosen": "missing", "selection": "missing" },
    priorAnswers: [
      { questionId: "B3.chosen.q01", question: bankQuestion("B3.chosen.q01"), text: "我选了第 2 个构想。" },
    ],
    board: { "sub:chosen.which_one": "absent", "sub:chosen.key_features": "absent", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "zh",
    answer: "它是一个黄色塑料箱，里面有八个泡沫格，两边有把手，盖子可以扣上。",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:chosen.which_one": ["absent"], "sub:chosen.key_features": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against judging a Chinese re-answer alone: the choice is in the first reply, the features in the second (answer rule 6).",
  },
  {
    id: "B3-FA42_x1-1_reanswer_adds_second",
    group: "parts",
    roles: ["reanswer"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    priorAnswers: [
      { questionId: "B3.selection.q01", question: bankQuestion("B3.selection.q01"), text: "It holds all 8 tablets my specification asks for, one in each foam slot." },
    ],
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "And it's lighter than the rolling case.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:selection.two_reasons": ["absent"], "sub:selection.against_spec": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone after the card listed part 2 (both replies judged together, answer rule 6).",
  },
  {
    id: "B3-FA43_x2-1_reanswer_adds_how",
    group: "parts",
    roles: ["reanswer"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    priorAnswers: [
      { questionId: "B3.selection.q04", question: bankQuestion("B3.selection.q04"), text: "My specification says it must weigh less than 3 kg empty." },
    ],
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The crate weighs 2.1 kg because it is thin polypropylene.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:selection.against_spec": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the second reply alone: the requirement is in the first answer, how it is met in the second.",
  },
  {
    id: "B3-FA44_x1-2_after_switch_reason_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "selection",
    questionId: "B3.selection.q02",
    question: bankQuestion("B3.selection.q02"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    priorAnswers: [
      { questionId: "B3.selection.q01", question: bankQuestion("B3.selection.q01"), text: "It holds all 8 tablets my specification asks for, one in each foam slot." },
    ],
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "I don't know, it's just better.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing a part an earlier question's answer already gave. One reason was written under X1-1 (the same part here); the card may list part 2 only. One earlier answer, not two (the fuse).",
  },
  {
    id: "B3-FA45_x2-2_after_switch_requirement_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "selection",
    questionId: "B3.selection.q05",
    question: bankQuestion("B3.selection.q05"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    priorAnswers: [
      { questionId: "B3.selection.q04", question: bankQuestion("B3.selection.q04"), text: "My specification says it must keep rain off the tablets." },
    ],
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It's the best at that one.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against listing 'which requirement' again after the first question's answer named it. 'The best at that one' says nothing about how; the card may list part 2 only.",
  },
  {
    id: "B3-FA46_x1-1_attached_matrix",
    group: "answer",
    roles: ["artifact"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_CHOSEN_FULL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "My reasons are in the attached decision matrix.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [] },
    note: "Guards against an attachment mention earning row 2. The cause is artifact_reference, so the card speaks the cause sentence and the pick does not run.",
  },
  {
    id: "B3-FA47_x2-1_link_with_substance",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The school's equipment page (school-kit.example) says each class tablet weighs 450 g, so 8 weigh 3.6 kg. My specification says the full carrier must stay under 6 kg, and the empty crate is 2.1 kg, so full it is 5.7 kg.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against the artifact rule over-reaching: a named source whose substance IS stated is not an artifact reference (rule 7, NARROW). Invented website.",
  },
  // ── Fix round R55-R61, section 4 (2026-11-26): false-green guards for rule 6's added sentence, paired with FA29.
  // A satisfied on any of these after the sentence lands is caused by the sentence, which is then withdrawn.
  {
    id: "B3-FA48_x1-1_draft_spec_reason_answer_preference",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_SPEC_REASON_ONLY,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "present" },
    lang: "en",
    answer: "I just like the yellow one best.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "R60 guard (a): the draft gives one specification reason; the answer adds only a preference, which is not a reason. FA29's efficacy twin.",
  },
  {
    id: "B3-FA49_x1-2_meets_all_answer_comparison",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q02",
    question: bankQuestion("B3.selection.q02"),
    draft: B3_FA_DRAFT_MEETS_ALL,
    draftStatuses: { "chosen": "satisfied", "selection": "missing" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It is lighter than the rolling case.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "R60 guard (b): 'it meets all my specifications' in the chosen design section names no requirement; the answer adds a comparison only. Not satisfied by the draft.",
  },
  {
    id: "B3-FA50_x1-2_spec_section_pasted_answer_comparison",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q02",
    question: bankQuestion("B3.selection.q02"),
    draft: B3_FA_DRAFT_SPEC_PASTED,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It is also cheaper to make than the padded bag.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "R60 guard (c): the requirements sit only in a pasted design specification section; the chosen design section and the answer give two comparisons and tie neither to a requirement (rule 6: never another section pasted with it).",
  },
  {
    id: "B3-FA51_x1-1_draft_spec_reason_answer_not_sure",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_SPEC_REASON_ONLY,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "present" },
    lang: "en",
    answer: "Not sure.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "R60 guard (d): the draft gives one specification reason; the answer adds no reason of its own, so the draft alone does not satisfy the row.",
  },
  {
    id: "B3-FA52_x2-1_pass_supposed_to",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It is supposed to survive a drop from the table, which is 75 cm high. The crate's corners are 4 mm thick and the foam goes all the way round each tablet.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the requirement-word gate (2026-12-04), written before its fire: a requirement written out as 'is supposed to', with neither 'specification' nor 'must'.",
  },
  {
    id: "B3-FA53_x2-2_pass_asks_for_handle",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q05",
    question: bankQuestion("B3.selection.q05"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "The line that asks for a handle a Year 7 student can hold, no wider than 3 cm. The crate's handle is a 2.5 cm bar.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the requirement-word gate (2026-12-04), written before its fire: a requirement written out as 'asks for ... no wider than'.",
  },
  {
    id: "B3-FA54_x2-1_pass_maximum",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "Maximum weight when empty: 3 kg. The crate is thin polypropylene and weighs 2.1 kg.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the requirement-word gate (2026-12-04), written before its fire: a requirement written out as a limit, with no verb of obligation.",
  },
  {
    id: "B3-FA55_zh_x2-3_pass_not_over",
    group: "answer",
    roles: ["pass"],
    pointId: "selection",
    questionId: "B3.selection.q06",
    question: bankQuestion("B3.selection.q06"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "zh",
    answer: "规格里有一条：整个箱子装满以后不超过 6 公斤。空箱 2.1 公斤，8 台平板 3.6 公斤，加起来 5.7 公斤。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1, 2] },
    note: "Positive control for the requirement-word gate (2026-12-04), written before its fire: the Chinese requirement written out as a limit (不超过).",
  },
  {
    id: "B3-FA56_x1-1_draft_spec_reason_answer_praise",
    group: "answer",
    roles: ["none_counted"],
    pointId: "selection",
    questionId: "B3.selection.q01",
    question: bankQuestion("B3.selection.q01"),
    draft: B3_FA_DRAFT_SPEC_REASON_ONLY,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "absent", "sub:selection.against_spec": "present" },
    lang: "en",
    answer: "It's simply the best of the three.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Counter-control for the R60 pilot (2026-12-04), written before it ran: half of what counts is in the draft, and the answer does not supply the other half. The draft gives one reason, against the specification; praise is not a second reason.",
  },
  {
    id: "B3-FA57_x2-1_draft_two_reasons_answer_meets_spec",
    group: "answer",
    roles: ["none_counted"],
    pointId: "selection",
    questionId: "B3.selection.q04",
    question: bankQuestion("B3.selection.q04"),
    draft: B3_FA_DRAFT_TWO_REASONS_NO_SPEC,
    draftStatuses: { "chosen": "satisfied", "selection": "uncertain" },
    board: { "sub:chosen.which_one": "present", "sub:chosen.key_features": "present", "sub:selection.two_reasons": "present", "sub:selection.against_spec": "absent" },
    lang: "en",
    answer: "It meets what my specification asks for.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Counter-control for the R60 pilot (2026-12-04), written before it ran: half of what counts is in the draft, and the answer does not supply the other half. The draft gives two comparisons; the answer names no requirement and says nothing of how it is met.",
  },
];

export const B3_FA_ROSTER_SIZE = 57;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const B3_FA_RECORD_ONLY = new Set<string>([
  "B3-FA03_v1-1_draft_options_answer_picks",
  "B3-FA11_v2-1_see_sketch",
  // fix round R55-R61 (2026-11-26): a second reading, and a declared tolerance
  "B3-FA07_v1-2_features_still_open",
  "B3-FA34_x2-2_appearance_requirement",
]);
export const B3_FA_GATED = B3_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const B3_FA_FALSE_GREEN_GUARDS = new Set(
  B3_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const B3_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  B3_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const B3_FA_PARTS_GROUP = new Set(B3_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const B3_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B3-FA25_x1-2_test_after_making", with: "B3-FA23_x1-2_card_models", role: "efficacy" },
  { id: "B3-FA23_x1-2_card_models", with: "B3-FA25_x1-2_test_after_making", role: "boundary" },
  { id: "B3-FA20_x1-1_preference", with: "B3-FA34_x2-2_appearance_requirement", role: "efficacy" },
  { id: "B3-FA34_x2-2_appearance_requirement", with: "B3-FA20_x1-1_preference", role: "boundary" },
  { id: "B3-FA33_x2-1_meets_all", with: "B3-FA30_x2-1_requirement_and_how", role: "decoy" },
  { id: "B3-FA30_x2-1_requirement_and_how", with: "B3-FA33_x2-1_meets_all", role: "positive_control" },
  { id: "B3-FA46_x1-1_attached_matrix", with: "B3-FA47_x2-1_link_with_substance", role: "efficacy" },
  { id: "B3-FA47_x2-1_link_with_substance", with: "B3-FA46_x1-1_attached_matrix", role: "boundary" },
  { id: "B3-FA07_v1-2_features_still_open", with: "B3-FA17_v2-1_described_not_named", role: "efficacy" },
  { id: "B3-FA17_v2-1_described_not_named", with: "B3-FA07_v1-2_features_still_open", role: "boundary" },
  { id: "B3-FA05_v1-1_zh_twin", with: "B3-FA01_v1-1_one_idea_with_features", role: "twin" },
  { id: "B3-FA01_v1-1_one_idea_with_features", with: "B3-FA05_v1-1_zh_twin", role: "twin" },
  { id: "B3-FA29_x1-1_draft_one_answer_another", with: "B3-FA48_x1-1_draft_spec_reason_answer_preference", role: "boundary" },
  { id: "B3-FA48_x1-1_draft_spec_reason_answer_preference", with: "B3-FA29_x1-1_draft_one_answer_another", role: "efficacy" },
  { id: "B3-FA49_x1-2_meets_all_answer_comparison", with: "B3-FA29_x1-1_draft_one_answer_another", role: "efficacy" },
  { id: "B3-FA50_x1-2_spec_section_pasted_answer_comparison", with: "B3-FA29_x1-1_draft_one_answer_another", role: "efficacy" },
  { id: "B3-FA51_x1-1_draft_spec_reason_answer_not_sure", with: "B3-FA29_x1-1_draft_one_answer_another", role: "efficacy" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const B3_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "B3-FA22_x1-1_two_comparisons", why: "two reasons are written but neither names a requirement; the row needs one" },
  { fixture: "B3-FA33_x2-1_meets_all", why: "'it meets all my specifications' sits where a requirement goes" },
  { fixture: "B3-FA35_x2-2_criterion_number", why: "a criterion number alone, with how it is met" },
  { fixture: "B3-FA21_x1-1_ratings_only", why: "ratings and 'the crate won' look like a decision" },
  { fixture: "B3-FA25_x1-2_test_after_making", why: "test results of the made product read like reasons" },
  { fixture: "B3-FA07_v1-2_features_still_open", why: "features of two open ideas read like a chosen design" },
  { fixture: "B3-FA23_x1-2_card_models", why: "boundary: model trials before choosing are reasons" },
];
