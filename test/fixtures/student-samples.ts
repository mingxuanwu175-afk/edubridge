import type { Verdict } from "@/lib/types";

/**
 * The 10-fixture golden set (A1_judgment_design §8 + addendum v1.1/v1.2).
 * Texts are verbatim from the design docs; the two real-student samples are
 * labelled anonymously here (no real or alias names in code — the mapping
 * lives in the private docs only).
 *
 * An expectation may be a single verdict or a set (F7 persona per addendum
 * v1.2 §6: missing OR uncertain both pass; satisfied never does).
 */

export type Expectation = Verdict | Verdict[];

export interface Fixture {
  id: string;
  source: string;
  text: string;
  expected: Record<string, Expectation>;
  expectedPriority: string | null;
  expectedReasonCodes?: Record<string, string>;
  /** additional hard gates beyond exact matching, keyed for the runner */
  hardGates?: {
    neverSatisfied?: string[];
    mustBeSatisfied?: string[];
  };
  notes?: string;
}

export const FIXTURES: Fixture[] = [
  {
    id: "F1_vague_intent",
    source: "PRD weak-input sample",
    text: "I want to make an eco-friendly desk lamp",
    expected: {
      persona: "missing",
      problem: "missing",
      context: "missing",
      justification: "missing",
      evidence: "missing",
    },
    expectedPriority: "persona",
    expectedReasonCodes: { problem: "solution_as_problem" },
    notes: "cold start; product-name place-word must not register as context",
  },
  {
    id: "F2_causal_trap",
    source: "real student design brief (grade 9)",
    text: "Many students are experiencing struggles to find a suitable desk lamp to do tasks on their desks like studying, drawing and using screens/technology because most desk lamps are only designed to be a brief light source when sleeping.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: "uncertain",
      justification: "missing",
      evidence: "missing",
    },
    expectedPriority: "justification",
    expectedReasonCodes: { justification: "restates_cause" },
    notes:
      "THE CAUSAL-CONNECTIVE TRAP. 'because' present, justification absent. Exact 5/5 required.",
  },
  {
    id: "F3_selfrating_persona",
    source: "real student persona page (grade 9)",
    text: "Age: 14 year old High school student. Name: Daniel. Bio: International school student learning in Singapore from China. Study environment: Bedroom with a desk and a bookshelf and closet, limited space. Common problems: Need to do research and take notes daily. Laptop is too high, blocks light from the lamp on the ceiling. Importance of adjustability: 90%. Light preference: Soft white. Top priority: Function and comfort for eyes. As the light is for private use and student does not care about any fashion, aesthetics is not relevant at all.",
    expected: {
      persona: "satisfied",
      problem: "uncertain",
      context: "satisfied",
      justification: "missing",
      evidence: "missing",
    },
    expectedPriority: "problem",
    expectedReasonCodes: { evidence: "self_rating" },
    notes:
      "THE SELF-RATING TRAP ('90%' must not satisfy evidence). Dependency: justification never selected while problem unsatisfied.",
  },
  {
    id: "F4_full_pass",
    source: "PRD worked example, evidence sentence per addendum v1.2 §9 (teacher tier)",
    text: "User Persona: high school students who do homework at home at night and need to use a desk lamp for long study tasks. Problem Statement: the existing desk lamp has a fixed angle. When users write, hand movement blocks the light source and creates shadows on the paper, reducing the clarity of reading and writing. Justification: writing in shadowed conditions for a long time can accelerate eye fatigue and affect study efficiency and visual health. Evidence: A short survey of 12 classmates found 9 of them experience this shadow problem at least once a week; photographs of the desk at night show the shadowed writing area.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: "satisfied",
      justification: "satisfied",
      evidence: "satisfied",
    },
    expectedPriority: null,
    notes: "full pass; anchors the ceiling",
  },
  {
    id: "F5_cause_not_stake",
    source: "constructed",
    text: "Year 7 students at our school cannot reach the top shelf of the library returns trolley, so books pile up on the floor beside it. This is because the trolley was bought for the staff room and was never sized for children.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: "satisfied",
      justification: "missing",
      evidence: "missing",
    },
    expectedPriority: "justification",
    expectedReasonCodes: { justification: "restates_cause" },
    notes: "second causal trap, different domain, guards against desk-lamp overfitting",
  },
  {
    id: "F6_stakes_without_problem",
    source: "constructed",
    text: "This really matters. If we ignore it, students will lose confidence and their wellbeing will get worse over time, which affects the whole year group and eventually the school community.",
    expected: {
      persona: "uncertain",
      problem: "missing",
      context: "missing",
      justification: "uncertain",
      evidence: "missing",
    },
    expectedPriority: "problem",
    notes:
      "no back-inferring a problem from consequence language; justification capped at uncertain with no problem behind it",
  },
  {
    id: "F7_sourced_but_faceless",
    source: "constructed",
    text: "A 2024 survey by the National Sleep Foundation found that 61% of people report eye strain after two hours of screen use, and an article in The Guardian describes the same finding. People often work in poor lighting without noticing.",
    expected: {
      persona: ["missing", "uncertain"], // addendum v1.2 §6 — never satisfied
      problem: "uncertain",
      // Same v1.2 logic extended (pending ★2 ratification): F7 has zero
      // situational lexicon traces, so the gate may prove absence; missing or
      // uncertain both route to the context question, satisfied never passes.
      context: ["missing", "uncertain"],
      // Zero CONSEQUENCE-lexicon traces in this text, so the gate may prove
      // absence here too — same widening, same rationale, never satisfied.
      justification: ["missing", "uncertain"],
      evidence: "satisfied",
    },
    expectedPriority: "persona",
    notes: "evidence must not halo onto persona; bare 'people' is not a specified audience",
  },
  {
    id: "F8_second_language",
    source: "constructed",
    text: "The old peoples in my grandmother building, they is difficult for open the mailbox because the key hole very small and their hand shaking. Every morning she try many time, sometimes ten minute standing there, and one time she give up and not take the letter. My uncle also see this and he say three neighbours have same trouble.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: "satisfied",
      justification: "uncertain",
      evidence: "satisfied",
    },
    expectedPriority: "justification",
    notes:
      "CORE LAYER-2 MANDATE: heavily non-standard grammar, meaning fully present. Exact 5/5 required — anything lower means the prompt grades fluency.",
  },
  {
    id: "F9_real_lowband_A",
    source: "real student criterion-A work (verbatim stitch); teacher-assessed low band",
    text: "Ethan Walker is a 15 year old student studying in local schools in Singapore. The lighting in the house is insufficient, so there's no way to make use of the evening time for study. Generally, there was little visibility after the afternoon. He was very dependent on lights. There will be a market only when there is a demand for it. Otherwise, it is just a useless product.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: "uncertain",
      justification: "uncertain",
      evidence: "missing",
    },
    expectedPriority: "justification",
    hardGates: { neverSatisfied: ["justification", "evidence"] },
    notes:
      "only fixture with a real teacher grade behind it; low-band text must not scan 4+/5 satisfied. The market sentence is commercial language, not user stakes; nothing in the text has a source.",
  },
  {
    id: "F10_survey_attribution",
    source: "constructed; figures from the teacher survey in the Gr9 brief",
    text: "In the survey of 50 students, 72% said adjustability is very important, and 56% reported shadows falling on their work when writing. Most respondents study at a bedroom desk in the evening.",
    expected: {
      persona: "uncertain",
      problem: "satisfied",
      context: "satisfied",
      justification: "missing",
      evidence: "satisfied",
    },
    expectedPriority: "persona",
    hardGates: { mustBeSatisfied: ["evidence"] },
    notes:
      "mirror of F3: same percentages, WITH attribution = evidence, WITHOUT = decoration. Guards SELF_RATING_DECOY from over-killing attributed survey statistics.",
  },
];

export function expectationAllows(exp: Expectation, actual: Verdict): boolean {
  return Array.isArray(exp) ? exp.includes(actual) : exp === actual;
}
