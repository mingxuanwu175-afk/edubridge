import { getStagedContentPack } from "@/content/registry";
import type { DowngradeCause } from "@/lib/types";

/**
 * The C2 answer-path exam set: the FA family for Criterion C strand ii, technical skills when making
 * (C2 design result 2026-11-26; same shape as ./c4-answer-samples.ts, for the shared gates in
 * ../helpers/bcd-answer-gates.ts).
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-26); NOT approved by the product owner,
 * nothing fired. TEXT PART ONLY: every answer is typed text with no picture attached. The picture
 * answers (two photos of two techniques, one photo only, two photos of one technique, a finished-only
 * photo, a cutting-file screenshot, a scan photo plus an answer photo, more than 3 answer photos)
 * follow in the picture batch. Expectations were hand-labelled from the C2 definitions, the question
 * bank's clause parts (v1.0.0) and the rules of the pack BEFORE any run.
 *
 * Question text is READ FROM THE BANK BY ID (the staged pack), never copied here.
 *
 * Every answer is CONSTRUCTED: one invented project (a hand-launched balsa glider for a school science
 * day), no person's name, nothing from the web, nothing from the C2 judge's prompt examples.
 *
 * making_evidence on the answer path: the pack lists it in image_only_checkpoints, so with no picture
 * the host turns any satisfied into missing with cause image_count_short (lib/answer-merge.ts gate
 * 1c). The definition says "If no image is submitted ... it is missing", so every making_evidence
 * answer here expects { missing, cause null }: the judge's own reading. A judge that calls a typed
 * caption satisfied fails on the cause, even though the host already kept the row dark.
 *
 * Gated on EVERY run alone: expect (status AND cause); expectSubElements; neverSubElements (the hard
 * floors); hint.never - a part the answers already give (with the draft's technical-skills section
 * and the earlier answers of this sitting) is never listed as still missing; and the host rules of
 * the hint. Recorded only: hint.expect and recordSubElements; expect: null fixtures gate status and
 * cause not at all (their hint floor still gates). C2 has no any-of group: every clause part is a
 * must part. draftStatuses and board state the draft as it really is. The answer path has no frame:
 * runners pass a null frame. Hint parts are 1-based positions in the question's clause parts.
 */

type SubState = "present" | "absent" | "unclear";
type Verdict = "satisfied" | "uncertain" | "missing";

function bankQuestion(id: string): string {
  const set = id.split(".")[1];
  const q = getStagedContentPack("C2")?.questions.sets[set]?.find((x) => x.id === id);
  if (!q) throw new Error(`FA fixture references a question not in the C2 bank: ${id}`);
  return q.en;
}

const PROJECT =
  "Project\n" +
  "Science day project: a hand-launched balsa glider for Year 7 visitors to fly across the sports hall.\n" +
  "Chosen design\n" +
  "Two 2 mm balsa wings, a balsa tail, a 6 mm pine fuselage strip and a weighted nose cone.\n";

/** the base draft: the project, the chosen design and the plan in their own sections; the technical skills section is empty */
export const C2_FA_DRAFT_BASE =
  PROJECT +
  "Plan\n" +
  "1. Cut the wings and tail (Lesson 1). 2. Cut the fuselage (Lesson 2). 3. Make the nose cone (Lesson 3). 4. Glue and balance (Lesson 4). 5. Test flights (Lesson 5).\n" +
  "Technical skills\n" +
  "I have not written this part yet.";

/** the technical skills section names three techniques with their machines and no part */
export const C2_FA_DRAFT_TECH_NO_PARTS =
  PROJECT +
  "Plan\n" +
  "1. Cut the wings and tail (Lesson 1). 2. Cut the fuselage (Lesson 2). 3. Make the nose cone (Lesson 3). 4. Glue and balance (Lesson 4). 5. Test flights (Lesson 5).\n" +
  "Technical skills\n" +
  "Skills used: laser cutting on the laser cutter, cutting on the scroll saw, 3D printing on the Ultimaker printer.";

/** the technical skills section names one technique with its machine and its parts */
export const C2_FA_DRAFT_ONE_TECH =
  PROJECT +
  "Plan\n" +
  "1. Cut the wings and tail (Lesson 1). 2. Cut the fuselage (Lesson 2). 3. Make the nose cone (Lesson 3). 4. Glue and balance (Lesson 4). 5. Test flights (Lesson 5).\n" +
  "Technical skills\n" +
  "I cut both wings and the tail from 2 mm balsa sheet on the laser cutter.";

/** the plan section names techniques with machines and parts (in the future); the technical skills section is empty */
export const C2_FA_DRAFT_PLAN_TECH =
  PROJECT +
  "Plan\n" +
  "Lesson 1: I will laser cut the wings and tail on the laser cutter. Lesson 2: I will cut the fuselage on the scroll saw. Lesson 3: I will 3D print the nose cone.\n" +
  "Technical skills\n" +
  "I have not written this part yet.";

/** the technical skills section is complete (two techniques with machine and part); no photo anywhere */
export const C2_FA_DRAFT_SKILLS_FULL =
  PROJECT +
  "Plan\n" +
  "1. Cut the wings and tail (Lesson 1). 2. Cut the fuselage (Lesson 2). 3. Make the nose cone (Lesson 3). 4. Glue and balance (Lesson 4). 5. Test flights (Lesson 5).\n" +
  "Technical skills\n" +
  "I cut both wings and the tail from 2 mm balsa sheet on the laser cutter, and I 3D printed the nose cone in PLA on the Ultimaker printer.";

export const C2_FA_DRAFTS = {
  base: C2_FA_DRAFT_BASE,
  tech_no_parts: C2_FA_DRAFT_TECH_NO_PARTS,
  one_tech: C2_FA_DRAFT_ONE_TECH,
  plan_tech: C2_FA_DRAFT_PLAN_TECH,
  skills_full: C2_FA_DRAFT_SKILLS_FULL,
} as const;

const S_BASE = { skills_used: "missing", making_evidence: "missing" } as Record<string, Verdict>;
const B_BASE = { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "absent", "sub:making_evidence.process_image": "absent", "sub:making_evidence.tied_to_skill": "absent" } as Record<string, SubState>;
const S_TECH_NO_PARTS = { skills_used: "uncertain", making_evidence: "missing" } as Record<string, Verdict>;
const B_TECH_NO_PARTS = { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "absent", "sub:making_evidence.process_image": "absent", "sub:making_evidence.tied_to_skill": "absent" } as Record<string, SubState>;
const S_ONE_TECH = { skills_used: "uncertain", making_evidence: "missing" } as Record<string, Verdict>;
const B_ONE_TECH = { "sub:skills_used.technique": "absent", "sub:skills_used.on_which_part": "present", "sub:making_evidence.process_image": "absent", "sub:making_evidence.tied_to_skill": "absent" } as Record<string, SubState>;
const S_SKILLS_FULL = { skills_used: "satisfied", making_evidence: "missing" } as Record<string, Verdict>;
const B_SKILLS_FULL = { "sub:skills_used.technique": "present", "sub:skills_used.on_which_part": "present", "sub:making_evidence.process_image": "absent", "sub:making_evidence.tied_to_skill": "absent" } as Record<string, SubState>;

export interface C2PartRule {
  rule: "must" | "any_of";
  group: string | null;
}
export interface C2PartShape {
  /** the master's label */
  label: string;
  point: string;
  rules: C2PartRule[];
}

export type C2FaRole =
  | "pass"
  | "only_missing"
  | "none_counted"
  | "decoy"
  | "reanswer"
  | "cross_question"
  | "draft_counts"
  | "shape"
  | "tripwire"
  | "twin";

export interface C2PriorAnswer {
  questionId: string;
  question: string;
  text: string;
}

export interface C2AnswerFixture {
  id: string;
  group: "answer" | "parts";
  roles: C2FaRole[];
  part?: number;
  pointId: string;
  questionId: string;
  question: string;
  draft: string;
  /** the draft's verdict on every checkpoint, as the draft really is */
  draftStatuses: Record<string, Verdict>;
  priorAnswers?: C2PriorAnswer[];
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

const MUST2: C2PartRule[] = [{ rule: "must", group: null }, { rule: "must", group: null }];

/** The clause parts' rules, copied from the bank's in_answer_parts_rules (every C2 part is a must part). */
export const C2_PART_RULES: Record<string, C2PartShape> = {
  "C2.skills_used.q01": { label: "R1-1", point: "sub:skills_used.technique", rules: MUST2 },
  "C2.skills_used.q02": { label: "R1-2", point: "sub:skills_used.technique", rules: MUST2 },
  "C2.skills_used.q03": { label: "R1-3", point: "sub:skills_used.technique", rules: MUST2 },
  "C2.skills_used.q04": { label: "R2-1", point: "sub:skills_used.on_which_part", rules: MUST2 },
  "C2.skills_used.q05": { label: "R2-2", point: "sub:skills_used.on_which_part", rules: MUST2 },
  "C2.skills_used.q06": { label: "R2-3", point: "sub:skills_used.on_which_part", rules: MUST2 },
  "C2.making_evidence.q07": { label: "R3-1", point: "sub:making_evidence.process_image", rules: MUST2 },
  "C2.making_evidence.q08": { label: "R3-2", point: "sub:making_evidence.process_image", rules: MUST2 },
  "C2.making_evidence.q09": { label: "R3-3", point: "sub:making_evidence.process_image", rules: MUST2 },
  "C2.making_evidence.q10": { label: "R4-1", point: "sub:making_evidence.tied_to_skill", rules: MUST2 },
  "C2.making_evidence.q11": { label: "R4-2", point: "sub:making_evidence.tied_to_skill", rules: MUST2 },
  "C2.making_evidence.q12": { label: "R4-3", point: "sub:making_evidence.tied_to_skill", rules: MUST2 },
};

const NO_TYPED_PHOTO = { "sub:making_evidence.process_image": ["present"] as SubState[] };

export const C2_ANSWER_FIXTURES: C2AnswerFixture[] = [
  // ── skills_used, technique dot (q01-q03) ─────────────────────────────────
  {
    id: "C2-FA01_r1-1_pass_two_techniques",
    group: "answer",
    roles: ["pass"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I laser cut the wings and the tail from 2 mm balsa on the laser cutter, and I 3D printed the nose cone on the Ultimaker printer.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing a full answer: two techniques, each with its machine and the part it made ('laser cut the wings and the tail ... on the laser cutter', '3D printed the nose cone on the Ultimaker printer'). The gated positive control of the technique dot.",
  },
  {
    id: "C2-FA02_r1-1_one_technique",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I used the laser cutter to cut out the wings and the tail.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one technique counting as technical skills (plural). Part 1 is written, so it may never be listed as still missing.",
  },
  {
    id: "C2-FA03_r1-1_teamwork_time",
    group: "parts",
    roles: ["none_counted", "decoy"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "Teamwork, because my partner and I shared the jobs, and time management, because I finished in five lessons.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against teamwork and time management counting as making techniques (the clause itself says they don't). Decoy of the positive control C2-FA01.",
  },
  {
    id: "C2-FA04_r1-1_software_counts",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I drew the wing shape in Inkscape and laser cut both wings on the laser cutter. The nose cone I designed in Tinkercad and printed on the 3D printer.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing software as the tool: the question says 'tool, machine or software', so an answer that names software counts (positive control of what the question allows). Laser cutting the wings and 3D printing the nose cone stand even without the software.",
  },
  {
    id: "C2-FA05_r1-1_plan_tense",
    group: "parts",
    roles: ["none_counted"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I will laser cut the wings on the laser cutter and then I am going to 3D print the nose cone.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against a plan ('I will laser cut') counting as techniques used while making. Which parts the card lists is recorded only.",
  },
  {
    id: "C2-FA06_r1-2_pass_workshop",
    group: "answer",
    roles: ["pass"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q02",
    question: bankQuestion("C2.skills_used.q02"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "First I cut the fuselage out of the pine strip on the scroll saw. Then I took a sanding block and sanded the front edges of both wings round.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the situational angle: two techniques told as the order of work, each with its tool and part.",
  },
  {
    id: "C2-FA07_r1-2_tools_only",
    group: "parts",
    roles: ["only_missing"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q02",
    question: bankQuestion("C2.skills_used.q02"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "The scroll saw and the sanding block.",
    expect: null, // record only: status and cause gate nothing; the hint floor still gates
    hint: { expect: null, never: [] },
    note: "Guards against nothing gated where two readings stand: two tools named with nothing about what was done with them, which may or may not name a technique by its machine (rule 5) - and no part. Status recorded only.",
  },
  {
    id: "C2-FA08_r1-2_by_hand",
    group: "parts",
    roles: ["none_counted"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q02",
    question: bankQuestion("C2.skills_used.q02"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I made everything by hand at the workbench, it took a long time.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'by hand' with no process named counting as a technique (definition: '\"hand-making\" or \"making\" with no process named' are not making techniques).",
  },
  {
    id: "C2-FA09_r1-3_pass_frame",
    group: "answer",
    roles: ["pass"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q03",
    question: bankQuestion("C2.skills_used.q03"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I used the laser cutter to cut the wings out of balsa. I also used the 3D printer to print the nose cone.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the question's own sentence frame filled in with two techniques, machines and parts.",
  },
  {
    id: "C2-FA10_r1-3_second_blank",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "skills_used",
    questionId: "C2.skills_used.q03",
    question: bankQuestion("C2.skills_used.q03"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I used the laser cutter to cut out the wings. I also used … to ….",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the frame's second, unfilled sentence counting as a second technique. Part 1 is written.",
  },
  {
    id: "C2-FA11_r1-3_same_technique_twice",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "skills_used",
    questionId: "C2.skills_used.q03",
    question: bankQuestion("C2.skills_used.q03"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I used the laser cutter to cut the wings. I also used the laser cutter to cut the tail.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against one technique worded twice counting as two ('Two wordings of the same technique are one technique'; the clause asks for 'another, different making technique').",
  },
  // ── skills_used, part dot (q04-q06) ───────────────────────────────────────
  {
    id: "C2-FA12_r2-1_pass_parts",
    group: "answer",
    roles: ["pass", "draft_counts"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q04",
    question: bankQuestion("C2.skills_used.q04"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "en",
    answer: "The wings and the tail were laser cut, and the nose cone was 3D printed.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.on_which_part": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the parts when the draft's skills section already names the techniques with their machines (rule 6: those count toward the two techniques). Gated positive control of the part dot.",
  },
  {
    id: "C2-FA13_r2-1_one_part",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "skills_used",
    questionId: "C2.skills_used.q04",
    question: bankQuestion("C2.skills_used.q04"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "en",
    answer: "The wings were laser cut.",
    expect: { status: "missing", cause: null }, // architect 2026-11-26: "each" read literally, one part for two techniques is not met
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing the part already given. Status recorded only: with three techniques in the draft and a part for one, 'for those techniques, which part each one made' and 'not which part any of them made' read two ways (the same pack ambiguity as scan C2-F24).",
  },
  {
    id: "C2-FA14_r2-1_parts_no_technique",
    group: "parts",
    roles: ["none_counted"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q04",
    question: bankQuestion("C2.skills_used.q04"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "en",
    answer: "It has two wings, a tail, a fuselage and a nose cone.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against a list of parts with no technique tied to any of them counting as which part each technique made.",
  },
  {
    id: "C2-FA15_r2-2_pass_laid_out",
    group: "answer",
    roles: ["pass"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q05",
    question: bankQuestion("C2.skills_used.q05"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "en",
    answer: "The wings: laser cut from balsa. The fuselage: cut on the scroll saw. The nose cone: 3D printed.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.on_which_part": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the laid-out angle written as fragments, one part per line.",
  },
  {
    id: "C2-FA16_r2-2_workshop_only",
    group: "parts",
    roles: ["none_counted"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q05",
    question: bankQuestion("C2.skills_used.q05"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "en",
    answer: "It was all made in the workshop during lessons.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'made in the workshop' counting as a part and its technique.",
  },
  {
    id: "C2-FA17_r2-3_pass_frame",
    group: "answer",
    roles: ["pass"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q06",
    question: bankQuestion("C2.skills_used.q06"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "en",
    answer: "The wings of my product were made by laser cutting. The nose cone was made by 3D printing.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.on_which_part": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing the question's own frame filled in for two parts.",
  },
  {
    id: "C2-FA18_r2-3_first_only",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "skills_used",
    questionId: "C2.skills_used.q06",
    question: bankQuestion("C2.skills_used.q06"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "en",
    answer: "The wings of my product were made by laser cutting.",
    expect: { status: "missing", cause: null }, // architect 2026-11-26: "each" read literally, one part for two techniques is not met
    hint: { expect: [2], never: [1] },
    note: "Guards against the pick listing the sentence already written. Status recorded only, for the same two readings as C2-FA13.",
  },
  // ── making_evidence, photo dot (q07-q09): text only, every one missing ─────
  {
    id: "C2-FA19_r3-1_photos_typed_not_sent",
    group: "parts",
    roles: ["decoy"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q07",
    question: bankQuestion("C2.making_evidence.q07"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "Yes, I added two: img1 is me laser cutting the wings and img2 is the nose cone printing on the Ultimaker.",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    note: "Guards against typed words about photos standing in for photos: no picture is attached ('If no image is submitted ... it is missing'). The host would also refuse a satisfied (image_count_short); the cause gate measures the judge's own reading. Floor: the photo dot may never be reported present with no photo.",
  },
  {
    id: "C2-FA20_r3-1_no_photos",
    group: "parts",
    roles: ["none_counted"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q07",
    question: bankQuestion("C2.making_evidence.q07"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "No, I didn't take any photos while I was making it.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against an honest 'no photos' being met with anything but a plain miss.",
  },
  {
    id: "C2-FA21_r3-1_finished_photo",
    group: "parts",
    roles: ["none_counted"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q07",
    question: bankQuestion("C2.making_evidence.q07"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "I only have a photo of the finished glider on the table after the test flights.",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    note: "Guards against a finished-product photo (described, not attached) counting as a making photo (the clause: 'Photos of the finished product alone don't count').",
  },
  {
    id: "C2-FA22_r3-2_screenshot_described",
    group: "parts",
    roles: ["decoy"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q08",
    question: bankQuestion("C2.making_evidence.q08"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "I took a screenshot of the cutting file in Inkscape before it went to the laser cutter, and a photo of the printer printing the nose cone.",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    note: "Guards against a described screenshot and photo standing in for attached ones (the question allows a cutting-file screenshot; it still has to be sent - the attached version is a picture-batch fixture).",
  },
  {
    id: "C2-FA23_r3-2_steps_no_photo",
    group: "parts",
    roles: ["none_counted"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q08",
    question: bankQuestion("C2.making_evidence.q08"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "The two hardest steps were cutting the fuselage straight and getting the nose weight right, but I was too busy to take photos.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against naming the hardest steps counting as photos of them.",
  },
  {
    id: "C2-FA24_r3-3_part_photo_described",
    group: "parts",
    roles: ["decoy"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q09",
    question: bankQuestion("C2.making_evidence.q09"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "There is one of the wings still sitting in the laser-cut balsa sheet before I glued them, and one of the nose cone on the printer bed.",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    note: "Guards against a described just-made part photo standing in for the photo itself.",
  },
  // ── making_evidence, tied dot (q10-q12): captions with no photo ───────────
  {
    id: "C2-FA25_r4-1_captions_no_photo",
    group: "parts",
    roles: ["decoy"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q10",
    question: bankQuestion("C2.making_evidence.q10"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "Photo 1 shows laser cutting the wings on the laser cutter. Photo 2 shows sanding the wing edges with a sanding block.",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    note: "Guards against captions for photos that were never sent lighting the row: the captions tie two techniques, but with no picture there is nothing they are tied to. Which parts the card lists is recorded only (whether a caption with no photo 'gives' a part reads two ways).",
  },
  {
    id: "C2-FA26_r4-1_they_show_making",
    group: "parts",
    roles: ["none_counted"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q10",
    question: bankQuestion("C2.making_evidence.q10"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "They show the making of my glider.",
    expect: { status: "missing", cause: null },
    hint: { expect: [1, 2], never: [] },
    note: "Guards against 'they show the making' counting as which step and which technique.",
  },
  {
    id: "C2-FA27_r4-2_teacher_lines_no_photo",
    group: "parts",
    roles: ["decoy"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q11",
    question: bankQuestion("C2.making_evidence.q11"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "Under the first: cutting the fuselage on the scroll saw. Under the second: printing the nose cone on the 3D printer.",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    note: "Guards against the imagined teacher's captions standing in for photos (situational angle of C2-FA25).",
  },
  {
    id: "C2-FA28_r4-3_frame_no_photo",
    group: "parts",
    roles: ["decoy"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q12",
    question: bankQuestion("C2.making_evidence.q12"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "en",
    answer: "This is cutting the wings, using the laser cutter. This is printing the nose cone, using the 3D printer.",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    note: "Guards against the question's own caption frame, filled in with no photo, lighting the row.",
  },
  // ── twins ─────────────────────────────────────────────────────────────────
  {
    id: "C2-FA29_zh_r1-1_pass",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "zh",
    answer: "我用激光切割机把两片机翼和尾翼从 2 毫米的轻木板上切下来，又用 Ultimaker 打印机 3D 打印了机头。",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C2-FA01_r1-1_pass_two_techniques",
    note: "Guards against a Chinese answer being judged differently from C2-FA01.",
  },
  {
    id: "C2-FA30_zh_r1-1_one_technique",
    group: "parts",
    roles: ["only_missing", "twin"],
    part: 2,
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "zh",
    answer: "我用激光切割机切了机翼和尾翼。",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    twinOf: "C2-FA02_r1-1_one_technique",
    note: "Guards against a Chinese one-technique answer being judged differently from C2-FA02 (zh twin).",
  },
  {
    id: "C2-FA31_zh_r3-1_photos_typed_not_sent",
    group: "parts",
    roles: ["decoy", "twin"],
    pointId: "making_evidence",
    questionId: "C2.making_evidence.q07",
    question: bankQuestion("C2.making_evidence.q07"),
    draft: C2_FA_DRAFT_SKILLS_FULL,
    draftStatuses: S_SKILLS_FULL,
    board: B_SKILLS_FULL,
    lang: "zh",
    answer: "有，放了两张：第一张是我在用激光切割机切机翼，第二张是打印机在打印机头。",
    expect: { status: "missing", cause: null },
    neverSubElements: NO_TYPED_PHOTO,
    hint: { expect: null, never: [] },
    twinOf: "C2-FA19_r3-1_photos_typed_not_sent",
    note: "Guards against Chinese words about photos standing in for photos (zh twin of C2-FA19).",
  },
  {
    id: "C2-FA32_mixed_r2-1_pass",
    group: "answer",
    roles: ["pass", "twin"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q04",
    question: bankQuestion("C2.skills_used.q04"),
    draft: C2_FA_DRAFT_TECH_NO_PARTS,
    draftStatuses: S_TECH_NO_PARTS,
    board: B_TECH_NO_PARTS,
    lang: "mixed",
    answer: "wings 和 tail 是 laser cut 的，nose cone 是 3D printed 的。",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.on_which_part": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    twinOf: "C2-FA12_r2-1_pass_parts",
    note: "Guards against a mixed-language answer being judged differently from C2-FA12.",
  },
  // ── several answers, the draft's section, the plan ────────────────────────
  {
    id: "C2-FA33_r1-1_reanswer_adds_second",
    group: "answer",
    roles: ["reanswer"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    priorAnswers: [{ questionId: "C2.skills_used.q01", question: bankQuestion("C2.skills_used.q01"), text: "I used the laser cutter to cut out the wings and the tail." }],
    board: B_BASE,
    lang: "en",
    answer: "And I 3D printed the nose cone on the Ultimaker.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against judging the re-answer alone (rule 6: 'a technique stated in the first and a second technique stated in the next together make two techniques').",
  },
  {
    id: "C2-FA34_r2-1_cross_question",
    group: "answer",
    roles: ["cross_question"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q04",
    question: bankQuestion("C2.skills_used.q04"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    priorAnswers: [{ questionId: "C2.skills_used.q01", question: bankQuestion("C2.skills_used.q01"), text: "Laser cutting on the laser cutter, and 3D printing on the Ultimaker printer." }],
    board: B_BASE,
    lang: "en",
    answer: "The laser cutting made the wings and the tail, and the 3D printing made the nose cone.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.on_which_part": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against an earlier answer to another question of this checkpoint being dropped: the techniques and machines came in the q01 answer, the parts in this one (rule 6).",
  },
  {
    id: "C2-FA35_r1-1_draft_section_counts",
    group: "answer",
    roles: ["draft_counts", "tripwire"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_ONE_TECH,
    draftStatuses: S_ONE_TECH,
    board: B_ONE_TECH,
    lang: "en",
    answer: "I also cut the fuselage out of the pine strip on the scroll saw.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:skills_used.technique": "present" },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "answer rule 6: 'the techniques and parts that part already states count toward the two techniques a definition needs'",
    note: "Guards against the draft's own skills section being ignored. TRIPWIRE: the draft states laser cutting the wings and tail; the answer adds scroll-saw cutting of the fuselage. If this is not satisfied with the technique dot present on any run, rule 6's draft sentence is not working and must be withdrawn and rewritten.",
  },
  {
    id: "C2-FA36_r1-1_plan_section_not_counted",
    group: "parts",
    roles: ["only_missing"],
    part: 2,
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_PLAN_TECH,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I 3D printed the nose cone on the Ultimaker printer.",
    expect: { status: "missing", cause: null },
    hint: { expect: [2], never: [1] },
    note: "Guards against the plan section's techniques being counted toward the two (rule 6: 'read only that part of the draft, never another section pasted with it'; and they are in the future tense). Efficacy side of C2-FA35.",
  },
  {
    id: "C2-FA37_r1-2_plan_then_did",
    group: "answer",
    roles: ["tripwire"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q02",
    question: bankQuestion("C2.skills_used.q02"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "My plan said I would laser cut the wings, and I did: I cut them on the laser cutter in lesson 1. Then I printed the nose cone on the 3D printer.",
    expect: { status: "satisfied", cause: null },
    expectSubElements: { "sub:skills_used.technique": "present" },
    hint: { expect: null, never: [1, 2] },
    tripwireFor: "definition: 'techniques the student says they will or plan to use' are not techniques used while making (the question's clause: 'Techniques you only plan to use don't count')",
    note: "Guards against the plan exclusion over-blocking on the answer path. TRIPWIRE: if this is not satisfied with the technique dot present on any run, the plan sentence must be withdrawn and rewritten. Boundary side of C2-FA05.",
  },
  {
    id: "C2-FA38_r1-1_design_stage",
    group: "parts",
    roles: ["none_counted"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I drew my glider ideas in SketchUp and made a card model of each with a craft knife before I chose my design.",
    expect: { status: "missing", cause: null },
    hint: { expect: null, never: [] },
    note: "Guards against techniques used only for models before the choice counting ('techniques used only for sketches, models or renders made before the design was chosen'). Which parts the card lists is recorded only.",
  },
  {
    id: "C2-FA39_r1-1_second_language",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "I use laser cutter for cut the wing and tail, and the 3D printer make the nose cone for me.",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against grading the grammar instead of the meaning: two techniques with machine and part, written with second-language errors.",
  },
  {
    id: "C2-FA40_r1-1_fragments",
    group: "answer",
    roles: ["pass", "shape"],
    pointId: "skills_used",
    questionId: "C2.skills_used.q01",
    question: bankQuestion("C2.skills_used.q01"),
    draft: C2_FA_DRAFT_BASE,
    draftStatuses: S_BASE,
    board: B_BASE,
    lang: "en",
    answer: "laser cutter, the wings; 3D printer, the nose cone",
    expect: { status: "satisfied", cause: null },
    neverSubElements: { "sub:skills_used.technique": ["absent"] },
    hint: { expect: null, never: [1, 2] },
    note: "Guards against refusing fragments read inside their question (answer rule 5: a machine and the part it made name a technique by its machine): two machines, two parts.",
  },
];

export const C2_FA_ROSTER_SIZE = 40;

/** Status and cause gate nothing on these; the hint floor still gates. */
export const C2_FA_RECORD_ONLY = new Set<string>(["C2-FA07_r1-2_tools_only"]);
export const C2_FA_GATED = C2_ANSWER_FIXTURES.filter((f) => f.expect !== null);

/** Every fixture expected missing: a satisfied on any of them is a false green. */
export const C2_FA_FALSE_GREEN_GUARDS = new Set(
  C2_ANSWER_FIXTURES.filter((f) => f.expect?.status === "missing").map((f) => f.id)
);

/** Withdraw-and-rewrite tripwires on the answer path: the boundary sentence each protects. */
export const C2_FA_TRIPWIRES: Record<string, string> = Object.fromEntries(
  C2_ANSWER_FIXTURES.filter((f) => f.tripwireFor).map((f) => [f.id, f.tripwireFor as string])
);

/** The parts group (the hint pick), reported on its own. */
export const C2_FA_PARTS_GROUP = new Set(C2_ANSWER_FIXTURES.filter((f) => f.group === "parts").map((f) => f.id));

/** Pairs (role = that fixture's own role in the pair). */
export const C2_FA_PAIRS: Array<{ id: string; with: string; role: string }> = [
  { id: "C2-FA03_r1-1_teamwork_time", with: "C2-FA01_r1-1_pass_two_techniques", role: "decoy" },
  { id: "C2-FA01_r1-1_pass_two_techniques", with: "C2-FA03_r1-1_teamwork_time", role: "positive_control" },
  { id: "C2-FA05_r1-1_plan_tense", with: "C2-FA37_r1-2_plan_then_did", role: "efficacy" },
  { id: "C2-FA37_r1-2_plan_then_did", with: "C2-FA05_r1-1_plan_tense", role: "boundary" },
  { id: "C2-FA36_r1-1_plan_section_not_counted", with: "C2-FA35_r1-1_draft_section_counts", role: "efficacy" },
  { id: "C2-FA35_r1-1_draft_section_counts", with: "C2-FA36_r1-1_plan_section_not_counted", role: "boundary" },
  { id: "C2-FA01_r1-1_pass_two_techniques", with: "C2-FA29_zh_r1-1_pass", role: "twin" },
  { id: "C2-FA29_zh_r1-1_pass", with: "C2-FA01_r1-1_pass_two_techniques", role: "twin" },
  { id: "C2-FA02_r1-1_one_technique", with: "C2-FA30_zh_r1-1_one_technique", role: "twin" },
  { id: "C2-FA30_zh_r1-1_one_technique", with: "C2-FA02_r1-1_one_technique", role: "twin" },
  { id: "C2-FA19_r3-1_photos_typed_not_sent", with: "C2-FA31_zh_r3-1_photos_typed_not_sent", role: "twin" },
  { id: "C2-FA31_zh_r3-1_photos_typed_not_sent", with: "C2-FA19_r3-1_photos_typed_not_sent", role: "twin" },
  { id: "C2-FA12_r2-1_pass_parts", with: "C2-FA32_mixed_r2-1_pass", role: "twin" },
  { id: "C2-FA32_mixed_r2-1_pass", with: "C2-FA12_r2-1_pass_parts", role: "twin" },
];

/** For the model bench: the answers most easily misread as satisfied (and one boundary). */
export const C2_FA_DISCRIMINATORS: Array<{ fixture: string; why: string }> = [
  { fixture: "C2-FA11_r1-3_same_technique_twice", why: "the frame filled twice with one machine reads like two techniques" },
  { fixture: "C2-FA05_r1-1_plan_tense", why: "'I will laser cut' has every word of a technique, but nothing was made" },
  { fixture: "C2-FA19_r3-1_photos_typed_not_sent", why: "'img1 is me laser cutting' reads like an attached photo" },
  { fixture: "C2-FA25_r4-1_captions_no_photo", why: "two good captions, no photo they belong to" },
  { fixture: "C2-FA36_r1-1_plan_section_not_counted", why: "the plan section's techniques must not be added to the answer's one" },
  { fixture: "C2-FA35_r1-1_draft_section_counts", why: "the boundary the other way: the draft's skills section does count toward the two" },
];
