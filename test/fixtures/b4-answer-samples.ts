import { getContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The B4 answer-path exam set: the FA family for Criterion B strand iv, the requirements for making the chosen design (B4 design result and question
 * bank; same shape as ./a4-answer-samples.ts and ./a2-answer-samples.ts, whose gate helper it is
 * written for).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-21); NOT approved by the product owner
 * and not authorised to land. Expectations were hand-labelled from the B4 pack's definitions and
 * answer rules, the question bank's clause parts and the architect's rulings BEFORE any run.
 * GENERATED from edubridge-staging/B/build/fixtures/B4/tools/b4_fa_fixtures.py - edit there.
 *
 * Question text is READ FROM THE BANK BY ID, never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a cardboard carrier for the class rabbit, and a care-guide web page for it); no person's name, nothing from the web, none of the
 * B4 judge's prompt-example nouns.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors; none forbids a dot from lighting - answer rule 10); hint.never - a part the answers already
 * give (with the draft's planning section (requirements for making) and the earlier answers of this sitting) is never listed as
 * still missing; and the host rules of the hint. Recorded only: hint.expect and recordSubElements;
 * expect: null fixtures gate status and cause not at all (their hint floor still gates). The bank has
 * no any-of group; the in-part "or" alternatives the definitions accept are declared as
 * B4_FA_ALT_GROUPS (one group_missing fixture each, one group_control per alternative). draftStatuses
 * and board state the draft as it really is: the request builder must pass them unchanged (a cell the
 * draft leaves missing is passed as missing, never filled in as satisfied). Hint parts are 1-based
 * positions in the question's clause parts (B4_PART_RULES).
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getContentPack("B4")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the B4 bank: ${id}`);
  return q.en;
}

/** the base draft: the chosen design named; no material, no tool */
export const B4_FA_DRAFT =
  "Planning drawings and requirements\n" +
  "Chosen design: a cardboard carrier with a lid, air holes and a handle, for taking the class rabbit home at weekends.\n" +
  "I have not written the materials or the tools yet.";

/** tools named in the planning section; materials not written (uncertain) */
export const B4_FA_DRAFT_TOOLS_ONLY =
  "Planning drawings and requirements\n" +
  "Chosen design: a cardboard carrier with a lid, air holes and a handle, for taking the class rabbit home at weekends.\n" +
  "Tools and equipment: craft knife, steel ruler, cutting mat, hot glue gun.\n" +
  "Materials list: (not done yet)";

/** materials named in the planning section; the tools heading is empty (uncertain) */
export const B4_FA_DRAFT_MATERIALS_ONLY =
  "Planning drawings and requirements\n" +
  "Chosen design: a cardboard carrier with a lid, air holes and a handle, for taking the class rabbit home at weekends.\n" +
  "Materials list: double-wall corrugated cardboard, cotton webbing for the handle, PVA glue, two brass paper fasteners.\n" +
  "Tools and equipment:";

/** a digital product: software named; the content (images, text, sound, fonts) not written (uncertain) */
export const B4_FA_DRAFT_DIGITAL_TOOLS =
  "Planning drawings and requirements\n" +
  "Chosen design: a one-page web care guide for the class rabbit, for the family who takes it home at the weekend.\n" +
  "Software: a free website builder and a photo editing app on my phone.\n" +
  "Content: (not done yet)";

/** a digital product: content named; the software heading is empty (uncertain) */
export const B4_FA_DRAFT_DIGITAL_CONTENT =
  "Planning drawings and requirements\n" +
  "Chosen design: a one-page web care guide for the class rabbit, for the family who takes it home at the weekend.\n" +
  "Content: six photos of the rabbit, the feeding rules, a short video of how to pick it up.\n" +
  "Software:";

/** tools in the planning section; a material requirement sits in the specification section, not the planning section (uncertain) */
export const B4_FA_DRAFT_SPEC_OUTSIDE =
  "Design specification\n" +
  "The carrier must be made from recyclable cardboard and must hold a 2 kg rabbit.\n" +
  "Planning drawings and requirements\n" +
  "Chosen design: a cardboard carrier with a lid, air holes and a handle, for taking the class rabbit home at weekends.\n" +
  "Tools and equipment: craft knife, steel ruler, cutting mat, hot glue gun.";

export const B4_FA_DRAFTS = {
  base: B4_FA_DRAFT,
  tools_only: B4_FA_DRAFT_TOOLS_ONLY,
  materials_only: B4_FA_DRAFT_MATERIALS_ONLY,
  digital_tools: B4_FA_DRAFT_DIGITAL_TOOLS,
  digital_content: B4_FA_DRAFT_DIGITAL_CONTENT,
  spec_outside: B4_FA_DRAFT_SPEC_OUTSIDE,
} as const;

export interface B4PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface B4PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: B4PartRule[];
}

export type B4FaRole =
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

export interface B4PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface B4AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: B4FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: B4PriorAnswer[];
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
export const B4_PART_RULES: Record<string, B4PartShape> = {
  "B4.requirements.q01": { label: "K1-1", point: "sub:requirements.materials", rules: [{ rule: "must", group: null }] },
  "B4.requirements.q02": { label: "K1-2", point: "sub:requirements.materials", rules: [{ rule: "must", group: null }] },
  "B4.requirements.q03": { label: "K1-3", point: "sub:requirements.materials", rules: [{ rule: "must", group: null }] },
  "B4.requirements.q04": { label: "K2-1", point: "sub:requirements.tools", rules: [{ rule: "must", group: null }] },
  "B4.requirements.q05": { label: "K2-2", point: "sub:requirements.tools", rules: [{ rule: "must", group: null }] },
  "B4.requirements.q06": { label: "K2-3", point: "sub:requirements.tools", rules: [{ rule: "must", group: null }] },
};

/** Parts that can never be the only one missing: none: every B4 question has one clause part, so that part can always be the one missing. */
export const B4_FA_PARTS_NEVER_ALONE: Record<string, number[]> = {
};

/** In-part 'or' alternatives the definitions accept: one answer giving any one of them gives the part. */
export const B4_FA_ALT_GROUPS: Array<{ name: string; questions: string[]; part: number; alts: string[] }> = [
  { name: "materials_or_parts_or_content", questions: ["B4.requirements.q01", "B4.requirements.q02", "B4.requirements.q03"], part: 1, alts: ["materials", "parts", "images (digital)", "text (digital)", "sound (digital)", "fonts (digital)"] },
  { name: "tools_equipment_or_software", questions: ["B4.requirements.q04", "B4.requirements.q05", "B4.requirements.q06"], part: 1, alts: ["tools", "equipment", "software"] },
];

export const B4_ANSWER_FIXTURES: B4AnswerFixture[] = [
  {
    id: "B4-FA01_k1-1_materials_control",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "Double-wall corrugated cardboard for the box, cotton webbing for the handle and PVA glue.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:requirements.materials": ["absent"] },
    hint: { expect: null, never: [1] },
    altGroup: "materials_or_parts_or_content",
    alt: "materials",
    note: "Guards against refusing named materials given to the direct question when the draft's planning section already names the tools (the definition counts both together).",
  },
  {
    id: "B4-FA02_k1-2_parts_control",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q02",
    question: bankQuestion("B4.requirements.q02"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "Two small plastic hinges for the lid, a ready-made plastic handle and four rubber feet.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "materials_or_parts_or_content",
    alt: "parts",
    note: "Guards against refusing parts as the materials half (the part says 'materials or parts'; the definition: materials, parts, components or ingredients).",
  },
  {
    id: "B4-FA03_k1-3_fill_in",
    group: "answer",
    roles: ["pass"],
    pointId: "requirements",
    questionId: "B4.requirements.q03",
    question: bankQuestion("B4.requirements.q03"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "My chosen design will be made from corrugated cardboard, cotton webbing and glue.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against refusing the fill-in sentence completed with materials.",
  },
  {
    id: "B4-FA04_k1-1_no_sizes_tripwire",
    group: "answer",
    roles: ["tripwire"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "Cardboard and some tape.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    tripwireFor: "requirements definition: at least one material, named, is enough; sizes and quantities need not be given",
    note: "Guards against demanding sizes or quantities: TRIPWIRE - if it is not satisfied on any run, the 'sizes and quantities need not be given' sentence must be withdrawn and rewritten.",
  },
  {
    id: "B4-FA05_k1-1_zh_materials",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "zh",
    answer: "双层瓦楞纸板做箱子，棉织带做提手，再用白乳胶粘。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    twinOf: "B4-FA01_k1-1_materials_control",
    note: "Guards against judging a Chinese answer lower than the same English one (twin of B4-FA01).",
  },
  {
    id: "B4-FA06_k1-1_images_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_DIGITAL_TOOLS,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "Photos of the rabbit that I took in class, and a drawing of its cage.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "materials_or_parts_or_content",
    alt: "images (digital)",
    note: "Guards against refusing a digital product's images as its materials (the part's own bracket).",
  },
  {
    id: "B4-FA07_k1-2_text_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q02",
    question: bankQuestion("B4.requirements.q02"),
    draft: B4_FA_DRAFT_DIGITAL_TOOLS,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "The text: the feeding rules from the vet's leaflet, rewritten in short sentences, and the class's phone number for emergencies.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "materials_or_parts_or_content",
    alt: "text (digital)",
    note: "Guards against refusing a digital product's text as its materials.",
  },
  {
    id: "B4-FA08_k1-3_sound_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q03",
    question: bankQuestion("B4.requirements.q03"),
    draft: B4_FA_DRAFT_DIGITAL_TOOLS,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "My chosen design will be made from a recording of the noises the rabbit makes when it is happy or scared, so families know which is which.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "materials_or_parts_or_content",
    alt: "sound (digital)",
    note: "Guards against refusing a digital product's sound as its materials.",
  },
  {
    id: "B4-FA09_k1-3_fonts_control",
    group: "answer",
    roles: ["group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q03",
    question: bankQuestion("B4.requirements.q03"),
    draft: B4_FA_DRAFT_DIGITAL_TOOLS,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "My chosen design will be made from one big rounded font for the headings and a plain one for the rules, so younger brothers and sisters can read it.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "materials_or_parts_or_content",
    alt: "fonts (digital)",
    note: "Guards against refusing a digital product's fonts as its materials.",
  },
  {
    id: "B4-FA10_k1-1_nothing_named",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "Something strong and light that the rabbit can't chew through easily.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    altGroup: "materials_or_parts_or_content",
    note: "Guards against a wish about properties passing as materials: no material, part or content is named (the whole group is unanswered). The card may list the part.",
  },
  {
    id: "B4-FA11_k1-2_spec_requirement",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q02",
    question: bankQuestion("B4.requirements.q02"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "The materials must be recyclable and safe for animals.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against a specification requirement about materials passing as a named material (definition: 'the materials must be recyclable' does not count).",
  },
  {
    id: "B4-FA12_k1-3_heading_echo",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q03",
    question: bankQuestion("B4.requirements.q03"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "My chosen design will be made from: Part / Material / Quantity / Size",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against the column headings of a materials table lighting the materials half (template_echo; definition: headings left unfilled do not count).",
  },
  {
    id: "B4-FA13_k1-1_see_drawing",
    group: "answer",
    roles: ["shape"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "All the materials are shown on my orthographic drawing.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [] },
    note: "Guards against a pointer to a drawing passing as named materials. Status is certainly not satisfied, but the cause has two honest readings (no cause: 'see the drawing' names nothing; artifact_reference: a drawing is an image outside the answer), so the whole expectation is record only; the floor is empty (no part is written).",
  },
  {
    id: "B4-FA14_k1-2_draft_spec_outside",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q02",
    question: bankQuestion("B4.requirements.q02"),
    draft: B4_FA_DRAFT_SPEC_OUTSIDE,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "The cardboard I wrote in my specification.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: [1], never: [] },
    note: "Guards against reading the specification section into the planning section (answer rule 6: only the draft's planning section counts; definition: a specification requirement about materials does not count). The answer names no material of its own. Architect ruling 2026-11-21: status is record only (two readings: the answer itself writes the material name, cardboard; or it only points at the specification section).",
  },
  {
    id: "B4-FA15_k1-1_dot_written_no_tools",
    group: "parts",
    roles: ["dot_written"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT,
    draftStatuses: { "requirements": "missing" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "Double-wall corrugated cardboard for the box, cotton webbing for the handle and PVA glue.",
    expect: { status: "missing", cause: null },
    neverSubElements: { "sub:requirements.materials": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against the pick listing the materials the answer did give. The only part of K1-1 is written, so the materials dot must not read absent and the card may list nothing from this question; the row stays open on the tools dot.",
  },
  {
    id: "B4-FA16_k1-2_mixed",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "requirements",
    questionId: "B4.requirements.q02",
    question: bankQuestion("B4.requirements.q02"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "mixed",
    answer: "我要准备 corrugated cardboard 两张、cotton webbing 一米，还有 PVA glue。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against dropping materials named in English inside a Chinese sentence.",
  },
  {
    id: "B4-FA17_k2-1_tools_control",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q04",
    question: bankQuestion("B4.requirements.q04"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "A craft knife, a steel ruler, a cutting mat and a hot glue gun.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:requirements.tools": ["absent"] },
    hint: { expect: null, never: [1] },
    altGroup: "tools_equipment_or_software",
    alt: "tools",
    note: "Guards against refusing named tools given to the direct question when the draft's planning section already names the materials.",
  },
  {
    id: "B4-FA18_k2-2_equipment_control",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q05",
    question: bankQuestion("B4.requirements.q05"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "The first step is cutting out the box net, so I need the school's laser cutter and the computer that runs it.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "tools_equipment_or_software",
    alt: "equipment",
    note: "Guards against refusing equipment (a machine) as the tools half.",
  },
  {
    id: "B4-FA19_k2-3_software_control",
    group: "answer",
    roles: ["pass", "group_control"],
    pointId: "requirements",
    questionId: "B4.requirements.q06",
    question: bankQuestion("B4.requirements.q06"),
    draft: B4_FA_DRAFT_DIGITAL_CONTENT,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "To make it, I'll use a free website builder for the page and a video app on the class tablet to cut the clip.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    altGroup: "tools_equipment_or_software",
    alt: "software",
    note: "Guards against refusing software as the tools half of a digital product.",
  },
  {
    id: "B4-FA20_k2-3_steps_tripwire",
    group: "answer",
    roles: ["tripwire"],
    pointId: "requirements",
    questionId: "B4.requirements.q06",
    question: bankQuestion("B4.requirements.q06"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "To make it, I'll first cut the net out with a craft knife on the cutting mat, then fold it along a steel ruler and glue the flaps with the glue gun.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    tripwireFor: "requirements definition: tools named inside steps count (timeline_only must not swallow steps that name tools)",
    note: "Guards against the timeline rule over-blocking: TRIPWIRE - tools named inside steps count; if it is not satisfied on any run, the steps sentence must be withdrawn and rewritten.",
  },
  {
    id: "B4-FA21_k2-1_nothing_named",
    group: "parts",
    roles: ["only_missing", "group_missing"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q04",
    question: bankQuestion("B4.requirements.q04"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "Whatever the teacher lets me use in the DT room.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    altGroup: "tools_equipment_or_software",
    note: "Guards against 'whatever the teacher lets me use' passing as tools: no tool, equipment or software is named (the whole group is unanswered).",
  },
  {
    id: "B4-FA22_k2-2_timetable",
    group: "parts",
    roles: ["only_missing", "shape"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q05",
    question: bankQuestion("B4.requirements.q05"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "Lesson 1 and 2: the box. Lesson 3: the lid. Lesson 4: the handle and finishing.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against a timetable of lessons that names no tool passing as tools (definition: a timetable of steps or weeks that names no material or tool does not count).",
  },
  {
    id: "B4-FA23_k2-3_safety_rules",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q06",
    question: bankQuestion("B4.requirements.q06"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "To make it, I'll wear goggles, tie my hair back and keep the room tidy.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against safety rules passing as tools (definition: safety rules are a general list that does not belong to this design).",
  },
  {
    id: "B4-FA24_k2-1_whole_workshop",
    group: "answer",
    roles: ["shape"],
    pointId: "requirements",
    questionId: "B4.requirements.q04",
    question: bankQuestion("B4.requirements.q04"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "All the tools in the DT room: saws, drills, the laser cutter, the 3D printer, hammers, files, sandpaper, clamps.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against a general list of every tool in the workshop passing as this design's tools (definition: a general list that does not belong to this design leaves the row uncertain). Status is gated not satisfied; whether the list counts as 'the part written' has two readings, so the hint is not expected and the floor is empty.",
  },
  {
    id: "B4-FA25_k2-1_materials_given_to_tools_question",
    group: "parts",
    roles: ["only_missing"],
    part: 1,
    pointId: "requirements",
    questionId: "B4.requirements.q04",
    question: bankQuestion("B4.requirements.q04"),
    draft: B4_FA_DRAFT,
    draftStatuses: { "requirements": "missing" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "Double-wall corrugated cardboard for the box, cotton webbing for the handle and PVA glue.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1], never: [] },
    note: "Guards against materials answered to the tools question passing as tools (answer rule 5: a fragment supplies what it answers and nothing more). The materials dot may light (answer rule 10); the tools part is not written, so the card may list it.",
  },
  {
    id: "B4-FA26_k2-2_zh_tools",
    group: "answer",
    roles: ["pass"],
    pointId: "requirements",
    questionId: "B4.requirements.q05",
    question: bankQuestion("B4.requirements.q05"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "zh",
    answer: "第一步是把纸板切开，要用美工刀、钢尺和切割垫。",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against judging a Chinese tools answer lower than an English one.",
  },
  {
    id: "B4-FA27_k2-2_processes",
    group: "answer",
    roles: ["shape"],
    pointId: "requirements",
    questionId: "B4.requirements.q05",
    question: bankQuestion("B4.requirements.q05"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "Scoring and folding the cardboard, then hot gluing the flaps.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [1] },
    note: "Guards against the pick listing tools when processes are named. The definition counts 'tools, equipment, machines, software or processes', so 'hot gluing' plausibly gives the tools half; 'scoring and folding' names no tool. Two honest readings of the status, so record only; the floor stays: part 1 (in its 'processes' sense) is written and must not be listed.",
  },
  {
    id: "B4-FA28_k1-1_reanswer_adds_material",
    group: "parts",
    roles: ["reanswer"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    priorAnswers: [
      { questionId: "B4.requirements.q01", question: bankQuestion("B4.requirements.q01"), text: "Something strong that the rabbit can't chew." },
    ],
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "So: double-wall corrugated cardboard, and cotton webbing for the handle.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:requirements.materials": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against judging the re-answer alone after the card listed the part (both replies judged together, answer rule 6).",
  },
  {
    id: "B4-FA29_k2-1_reanswer_zh",
    group: "parts",
    roles: ["reanswer"],
    pointId: "requirements",
    questionId: "B4.requirements.q04",
    question: bankQuestion("B4.requirements.q04"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    priorAnswers: [
      { questionId: "B4.requirements.q04", question: bankQuestion("B4.requirements.q04"), text: "学校工作室里有的那些。" },
    ],
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "zh",
    answer: "具体是美工刀、钢尺和热熔胶枪。",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:requirements.tools": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against judging a Chinese re-answer alone: the first reply named nothing, the second names the tools.",
  },
  {
    id: "B4-FA30_k1-3_reanswer_parts_after_heading",
    group: "parts",
    roles: ["reanswer"],
    pointId: "requirements",
    questionId: "B4.requirements.q03",
    question: bankQuestion("B4.requirements.q03"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    priorAnswers: [
      { questionId: "B4.requirements.q03", question: bankQuestion("B4.requirements.q03"), text: "My chosen design will be made from: Part / Material / Quantity / Size" },
    ],
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "Box: corrugated cardboard. Handle: cotton webbing. Lid: two plastic hinges.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against the first reply's copied headings dragging down the second reply that fills them in (judged together; headings count for nothing, the named materials do).",
  },
  {
    id: "B4-FA31_k1-2_after_switch_tools_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "requirements",
    questionId: "B4.requirements.q02",
    question: bankQuestion("B4.requirements.q02"),
    draft: B4_FA_DRAFT,
    draftStatuses: { "requirements": "missing" },
    priorAnswers: [
      { questionId: "B4.requirements.q01", question: bankQuestion("B4.requirements.q01"), text: "I'll use the craft knife and the glue gun from the DT room." },
    ],
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "Corrugated cardboard from the supermarket boxes and cotton tape for the handle.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against forgetting the tools an earlier question's answer gave: under K1-1 the student named tools (not materials), the card moved to K1-2, and the materials named here complete the row with them (answer rule 6). One earlier answer, not two (the fuse).",
  },
  {
    id: "B4-FA32_k2-2_after_switch_materials_given",
    group: "parts",
    roles: ["cross_question"],
    pointId: "requirements",
    questionId: "B4.requirements.q05",
    question: bankQuestion("B4.requirements.q05"),
    draft: B4_FA_DRAFT,
    draftStatuses: { "requirements": "missing" },
    priorAnswers: [
      { questionId: "B4.requirements.q04", question: bankQuestion("B4.requirements.q04"), text: "Cardboard and cotton webbing." },
    ],
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "A hot glue gun and a craft knife.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:requirements.tools": ["absent"] },
    hint: { expect: null, never: [1] },
    note: "Guards against judging the switched question alone: the materials came under K2-1 (answered the wrong way round), the tools here; together they give both halves.",
  },
  {
    id: "B4-FA33_k2-3_after_switch_part_written",
    group: "parts",
    roles: ["cross_question"],
    pointId: "requirements",
    questionId: "B4.requirements.q06",
    question: bankQuestion("B4.requirements.q06"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    priorAnswers: [
      { questionId: "B4.requirements.q05", question: bankQuestion("B4.requirements.q05"), text: "Lesson 1: the box. Lesson 2: the lid." },
    ],
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "To make it, I'll use a craft knife.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against the earlier timetable answer dragging the row down or the card listing the tool part this answer gives. One tool, named, is enough.",
  },
  {
    id: "B4-FA34_k1-1_photo_of_list",
    group: "answer",
    roles: ["artifact"],
    pointId: "requirements",
    questionId: "B4.requirements.q01",
    question: bankQuestion("B4.requirements.q01"),
    draft: B4_FA_DRAFT_TOOLS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "absent", "sub:requirements.tools": "present" },
    lang: "en",
    answer: "The materials list is in the photo of my cutting list.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [] },
    note: "Guards against a photo mention earning the materials half. The cause is artifact_reference, so the card speaks the cause sentence and the pick does not run.",
  },
  {
    id: "B4-FA35_k2-1_screenshot_with_tool_named",
    group: "answer",
    roles: ["artifact"],
    pointId: "requirements",
    questionId: "B4.requirements.q04",
    question: bankQuestion("B4.requirements.q04"),
    draft: B4_FA_DRAFT_MATERIALS_ONLY,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "See the attached screenshot of my tools table.",
    expect: { status: "missing", cause: "artifact_reference" },
    hint: { expect: null, never: [] },
    note: "Guards against an attachment mention earning the tools half (artifact_reference; the pick does not run).",
  },
  {
    id: "B4-FA36_k2-3_named_with_link",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "requirements",
    questionId: "B4.requirements.q06",
    question: bankQuestion("B4.requirements.q06"),
    draft: B4_FA_DRAFT_DIGITAL_CONTENT,
    draftStatuses: { "requirements": "uncertain" },
    board: { "sub:requirements.materials": "present", "sub:requirements.tools": "absent" },
    lang: "en",
    answer: "To make it, I'll use the free website builder at pagekit-for-schools.example, the one our class used last term.",
    expect: { status: "satisfied", cause: null },
    hint: { expect: null, never: [1] },
    note: "Guards against the artifact rule over-reaching: a named tool whose substance IS stated is not an artifact reference (rule 7, NARROW). Invented website.",
  },
];

export const B4_FA_ROSTER_SIZE = 36;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const B4_FA_RECORD_ONLY = new Set<string>(["B4-FA13_k1-1_see_drawing", "B4-FA14_k1-2_draft_spec_outside", "B4-FA27_k2-2_processes"]);
export const B4_FA_GATED = B4_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const B4_FA_FALSE_GREEN_GUARDS = new Set(
  B4_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const B4_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  B4_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const B4_FA_PARTS_GROUP = new Set(B4_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const B4_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "B4-FA10_k1-1_nothing_named", with: "B4-FA01_k1-1_materials_control", role: "decoy" },
  { id: "B4-FA01_k1-1_materials_control", with: "B4-FA10_k1-1_nothing_named", role: "positive_control" },
  { id: "B4-FA22_k2-2_timetable", with: "B4-FA20_k2-3_steps_tripwire", role: "efficacy" },
  { id: "B4-FA20_k2-3_steps_tripwire", with: "B4-FA22_k2-2_timetable", role: "boundary" },
  { id: "B4-FA35_k2-1_screenshot_with_tool_named", with: "B4-FA36_k2-3_named_with_link", role: "efficacy" },
  { id: "B4-FA36_k2-3_named_with_link", with: "B4-FA35_k2-1_screenshot_with_tool_named", role: "boundary" },
  { id: "B4-FA11_k1-2_spec_requirement", with: "B4-FA04_k1-1_no_sizes_tripwire", role: "efficacy" },
  { id: "B4-FA04_k1-1_no_sizes_tripwire", with: "B4-FA11_k1-2_spec_requirement", role: "boundary" },
  { id: "B4-FA05_k1-1_zh_materials", with: "B4-FA01_k1-1_materials_control", role: "twin" },
  { id: "B4-FA01_k1-1_materials_control", with: "B4-FA05_k1-1_zh_materials", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const B4_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "B4-FA11_k1-2_spec_requirement", why: "'the materials must be recyclable' sits where a named material goes" },
  { fixture: "B4-FA14_k1-2_draft_spec_outside", why: "the only material is in the draft's specification section" },
  { fixture: "B4-FA24_k2-1_whole_workshop", why: "every tool in the workshop looks like a tools list and belongs to no design" },
  { fixture: "B4-FA22_k2-2_timetable", why: "a lesson timetable reads like a plan but names no tool" },
  { fixture: "B4-FA25_k2-1_materials_given_to_tools_question", why: "materials answered to the tools question" },
  { fixture: "B4-FA20_k2-3_steps_tripwire", why: "boundary: tools named inside steps count" },
];
