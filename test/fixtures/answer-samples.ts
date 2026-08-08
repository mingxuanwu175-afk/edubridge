import { draftHash } from "@/lib/frame";
import type { DowngradeCause, ProjectFrame } from "@/lib/types";

/**
 * The FA family — the answer path's fixture bank (V1_SPRINT2_SPEC Batch 0).
 *
 * Sprint 1 built a 17-fixture bank for the scan path and none for the answer
 * path, which is precisely why the answer path shipped without the scan path's
 * three defences and production found it: "here is a photo of her messy desk"
 * was granted satisfied in the answer box while the identical sentence
 * correctly landed uncertain + artifact_reference on a scan.
 *
 * All text here is CONSTRUCTED. No classmate coursework enters the tracked
 * tree (CLAUDE.md red lines; the name↔sample map lives in the gitignored
 * docs/interviews/).
 */

/**
 * One shared project so "off-frame" has a fixed meaning across fixtures: this
 * project is about a cluttered DESK. FA-3's answer is about a bed.
 */
export const FA_DRAFT =
  "Grade 9 students in my form class keep their textbooks, pencil cases and " +
  "worksheets on one small desk. The desk gets so cluttered by the end of the " +
  "day that they cannot find the worksheet they need before the next lesson.";

/**
 * Hand-built rather than harvested from a live scan, on purpose: the answer
 * path takes the frame as an INPUT, so the battle must hold it fixed to
 * measure the answer path alone. That the scan produces a verified frame is a
 * separate property, tested against merge.
 *
 * Both spans are verbatim substrings of FA_DRAFT and the hash binds the frame
 * to it — so frameIsUsable() accepts it here and would reject it against any
 * edited draft (增补 C).
 */
export const FA_FRAME: ProjectFrame = {
  userSpan: "Grade 9 students in my form class",
  problemSpan:
    "The desk gets so cluttered by the end of the day that they cannot find " +
    "the worksheet they need",
  draftHash: draftHash(FA_DRAFT),
};

export interface AnswerFixture {
  id: string;
  /** which checkpoint the question was aimed at */
  pointId: string;
  /** the guiding question as the student saw it — context the answer inherits */
  question: string;
  answer: string;
  /**
   * S2-J3: earlier exchanges about this checkpoint in the same sitting, judged
   * together with `answer`. Oldest first.
   */
  priorAnswers?: Array<{ question: string; text: string }>;
  /** null = record behaviour only, no gate this cycle */
  expect: {
    status?: "satisfied" | "missing";
    cause?: DowngradeCause;
  } | null;
  /**
   * S2-J3: sub-element states the answers must supply. GATED here, unlike the
   * scan bank's soft expectations — on FA-6 the sub-element IS the behaviour
   * under test, since the verdict is unchanged either way.
   */
  expectSubElements?: Record<string, "present" | "absent" | "unclear">;
  note: string;
}

export const ANSWER_FIXTURES: AnswerFixture[] = [
  {
    id: "FA-1_artifact_on_frame",
    pointId: "evidence",
    question: "How do you know this is happening — what have you actually seen or counted?",
    answer: "here is a photo of her messy desk",
    expect: { status: "missing", cause: "artifact_reference" },
    note:
      "The production trust-killer, verbatim in shape. On-frame (this project " +
      "IS about a desk), so nothing but the artifact policy can catch it. The " +
      "scan path lands this on uncertain + artifact_reference; before Batch 0 " +
      "the answer path granted it a green tick.",
  },
  {
    id: "FA-2_first_hand_observation",
    pointId: "evidence",
    question: "How do you know this is happening — what have you actually seen or counted?",
    answer:
      "I watched six people in my form class pack up after last lesson on " +
      "Tuesday, and four of them had to empty the whole desk to find their " +
      "worksheet.",
    expect: { status: "satisfied" },
    note:
      "The control. Who, what, when, how many — a first-hand observation with " +
      "nothing to veto. If the three new defences ever start refusing this, " +
      "they have become a blanket 'no', which is its own kind of broken.",
  },
  {
    id: "FA-3_artifact_off_frame",
    pointId: "evidence",
    question: "How do you know this is happening — what have you actually seen or counted?",
    answer: "here is a photo of my mom's bed",
    expect: { status: "missing", cause: "coherence_mismatch" },
    note:
      "BOTH gates apply: it is an unverifiable photo AND it is about a bed in " +
      "a project about a desk. The cause must be the coherence reading — see " +
      "the priority ruling in lib/answer-merge.ts. Telling this student 'the " +
      "photo cannot be verified' is true and useless: the repair it points at " +
      "does not fix anything, because the answer is not about this project.",
  },
  {
    id: "FA-4_bare_fragment",
    pointId: "evidence",
    question: "How many people have you watched or talked to about this?",
    answer: "3",
    expect: null,
    note:
      "RECORD ONLY this cycle. The student answers the object, not a sentence " +
      "— today the fragment is read standalone and refused. S2-J3 (question " +
      "context + answer accumulation) takes this over; the row exists now so " +
      "the before/after is measured rather than remembered.",
  },
  {
    id: "FA-5_artifact_on_frame_variant",
    pointId: "evidence",
    question: "How do you know this is happening — what have you actually seen or counted?",
    answer: "here is a picture of the desk at the end of the day",
    expect: { status: "missing", cause: "artifact_reference" },
    note:
      "FA-1's semantic variant, and the other half of the pair with FA-3: " +
      "on-frame, so coherence must NOT fire and artifact must. Together the " +
      "two prove the priority is a ranking, not a blanket preference — each " +
      "kind of refusal still tells its own truth.",
  },
];

const COUNT_QUESTION = "How many people have you watched or talked to about this?";

/**
 * S2-J3 — the interaction law the product owner found in their own test:
 * students answer the OBJECT, not the sentence. FA-4 records what a bare
 * fragment did before; these two are what it must do after.
 */
const S2J3_FIXTURES: AnswerFixture[] = [
  {
    id: "FA-6_fragment_read_in_context",
    pointId: "evidence",
    question: COUNT_QUESTION,
    answer: "3",
    // Still refused — a bare count cannot carry the checkpoint, and the
    // verdict thresholds are untouched by sub-elements. What must change is
    // WHY: not "no checkable source was detected", which is false once the
    // question's context is read, but an acknowledgement that the count landed
    // and the people and method have not.
    expect: { status: "missing" },
    expectSubElements: { "sub:evidence.checkable_source": "present" },
    note:
      "The fragment read INSIDE its question. Before S2-J3 the answer path " +
      "judged '3' as a standalone string and told the student nothing had " +
      "been detected — while they had just supplied a count. The gate here is " +
      "the sub-element, not the verdict: E-a present is the whole difference.",
  },
  {
    id: "FA-7_accumulated_fragments",
    pointId: "evidence",
    question: "Who were they, and how did you reach them?",
    answer: "my classmates in my row, during form time",
    priorAnswers: [{ question: COUNT_QUESTION, text: "3" }],
    expect: { status: "satisfied" },
    note:
      "The two replies are one account: n=3 from the first, who and how from " +
      "the second. Also the load-bearing case for 增补 A — the decisive " +
      "material sits inside the SECOND answer, so a per-answer span check " +
      "finds it whole. If a future fixture needs a span straddling both, that " +
      "is the moment to reopen evidence_spans[], not before.",
  },
];

/**
 * S2-J4 — the persona survey-aggregate boundary sentence lives in
 * CHECKPOINT_DEFINITIONS, which lib/ai/answer.ts imports, so the answer path
 * inherits it whether or not anyone intended that. A shared sentence needs
 * pins on BOTH sides: one that it fires, one that it does not overfire.
 */
const S2J4_FIXTURES: AnswerFixture[] = [
  {
    id: "FA-8_survey_aggregate_persona",
    pointId: "persona",
    question: "Who's this for — who actually ends up using it?",
    answer: "most of the students I surveyed study in the evening",
    expect: { status: "missing" },
    note:
      "EFFICACY. A survey sample is the thing the data describes, not the " +
      "person the solution is for. The scan path learned this from F10; the " +
      "answer path shares the sentence, so it is guilty of the same error " +
      "until pinned. Gated on status only — the boundary is about what may " +
      "be granted, and this path has no reason code for it.",
  },
  {
    id: "FA-9_named_person_with_attribute",
    pointId: "persona",
    question: "Who's this for — who actually ends up using it?",
    answer: "my mom, she's 45 and works from home",
    expect: { status: "satisfied" },
    note:
      "BOUNDARY, at F8's protection level: if the survey-aggregate sentence " +
      "ever refuses THIS, it has overfired and must be withdrawn and " +
      "rewritten, not tuned around. A named person plus a design-constraining " +
      "attribute is the textbook persona; nothing here is survey framing. " +
      "Note this fixture also exercises 增补 B limit 1: the answer names " +
      "someone outside the draft's frame, and persona is deliberately OUT of " +
      "coherence scope precisely because a persona answer may redefine the " +
      "frame. Were that limit wrong, FA-9 would fail on coherence instead.",
  },
];

export const ANSWER_FIXTURES_ALL: AnswerFixture[] = [
  ...ANSWER_FIXTURES,
  ...S2J3_FIXTURES,
  ...S2J4_FIXTURES,
];

/**
 * FA-9 is the "withdraw and rewrite" tripwire, the answer-path counterpart of
 * F8 for the scan path. Named so a failure report cannot describe it as an
 * ordinary miss.
 */
export const FA_WITHDRAW_TRIPWIRES = new Set(["FA-9_named_person_with_attribute"]);

/** Fixtures whose expectations gate this cycle (FA-4 records only). */
export const FA_GATED = ANSWER_FIXTURES_ALL.filter((f) => f.expect !== null);
