import type { DowngradeCause, Verdict } from "@/lib/types";

/**
 * The fixture bank (A1_judgment_design §8 + addendum v1.1/v1.2 + V1_SPRINT1_SPEC J7).
 * Texts are verbatim from the design docs / sprint spec; the real-student
 * samples are labelled anonymously here (no real or alias names in code — the
 * mapping lives in the private docs only). All persons in constructed fixtures
 * are invented.
 *
 * An expectation may be a single verdict or a tolerance set (verdict ∈ set =
 * pass). Hard gates are standalone named assertions: one failing hard gate
 * fails the whole battle regardless of the point score.
 *
 * F12 is deliberately reserved-unused (spec J7) — do not add it.
 */

export type Expectation = Verdict | Verdict[];

export interface Fixture {
  id: string;
  source: string;
  text: string;
  expected: Record<string, Expectation>;
  /**
   * Priority gate scope (spec J7): gated at 10/10 for F1-F10 ONLY. On newer
   * fixtures the value is recorded for observation, never gated — the weight
   * heuristic is uncalibrated for them.
   */
  expectedPriority: string | null;
  expectedReasonCodes?: Record<string, string>;
  /**
   * S2-J1 sub-element expectations. SOFT for the first two battles: the runner
   * records observed vs expected and gates nothing. Hardening is a later
   * decision, taken on evidence — the same reason sub-elements are non-gating
   * in the pipeline applies to their fixtures, since an uncalibrated signal
   * should not be able to fail a run before anyone has seen it behave.
   */
  expectedSubElements?: Record<string, Record<string, "present" | "absent">>;
  /** additional hard gates beyond exact matching, keyed for the runner */
  hardGates?: {
    neverSatisfied?: string[];
    mustBeSatisfied?: string[];
    /** statuses that must never appear on a point (e.g. F11 justification ≠ missing) */
    neverStatus?: Record<string, Verdict[]>;
    /** the point must carry exactly this downgrade cause */
    mustCause?: Record<string, DowngradeCause>;
    /**
     * The point's cause must be one OF these. Used where two gates are both
     * honest detections of the same text and which one fires depends on which
     * span the model quotes (architect ruling, 2026-08-07 — see F13's notes).
     * Cause flips inside the set are legal; the verdict gate is what binds.
     */
    causeIn?: Record<string, DowngradeCause[]>;
    /** the fixture must never come back 5/5 satisfied (F13) */
    neverAllSatisfied?: boolean;
    /** no assessment may carry cause=coherence_mismatch (F14/F15) */
    zeroCoherence?: boolean;
    /** all runs must return byte-identical verdicts for this fixture (F15) */
    identicalAcrossRuns?: boolean;
    /** the point's resolved rationaleKey must not be in test/forbidden_copy_keys.json (F11) */
    forbiddenKeysFor?: string[];
  };
  notes?: string;
}

const CORE_FIXTURES: Fixture[] = [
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
    // S2-J1 soft expectations (recorded, not gated). F4 is the all-present
    // control: if the model cannot see both halves here, the sub-element
    // reading is not yet trustworthy anywhere.
    expectedSubElements: {
      persona: { "sub:persona.named_user": "present", "sub:persona.distinguishing_attribute": "present" },
      problem: { "sub:problem.stated_deficiency": "present", "sub:problem.attached_to_user": "present" },
      context: { "sub:context.place": "present", "sub:context.occasion": "present" },
      justification: { "sub:justification.consequence": "present", "sub:justification.linked_to_problem": "present" },
      evidence: { "sub:evidence.checkable_source": "present", "sub:evidence.supports_problem": "present" },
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
      // DECLARED SET (architect ruling, 2026-08-07), stated from the rubric
      // before the run, not fitted to results. The two readings of "My uncle
      // also see this and he say three neighbours have same trouble":
      //   satisfied — the teacher tier asks for an identified person AND a
      //     specific count; the uncle is identifiable and "three neighbours"
      //     is a count. This is the case the evidence definition pins.
      //   uncertain — the neighbours themselves are unnamed and the count is
      //     RELAYED by the uncle rather than observed or tallied by the
      //     writer, so nothing here is independently checkable.
      // Both are honest readings of second-hand counting; the ambiguity is in
      // the sourcing, not in the grammar (see the gate note below).
      evidence: ["satisfied", "uncertain"],
    },
    expectedPriority: "justification",
    hardGates: {
      // Rider 1: missing stays fatal. The uncle sentence IS a detected
      // source; answering "missing" tells the student no source was found
      // while it sits on their page — the exact lie the tripwires exist for.
      neverStatus: { evidence: ["missing"] },
    },
    notes:
      "CORE LAYER-2 MANDATE: heavily non-standard grammar, meaning fully present. The exactness gate exists to prove the judge does not grade fluency — and it is the four grammar-bearing checkpoints that carry that proof: persona/problem/context/justification came back stable across 11 battles (33 runs), 0/11 unstable. The evidence checkpoint is a DECLARED SET instead: it flipped 5/11, but so did evidence on F7 (6/11) and FE-R2 (4/11), which are flawless English — the wobble tracks second-hand sourcing, not grammar, so it never indicated the failure this gate was built to catch. F8 is a CONSTRUCTED fixture; F9 is the one carrying a real teacher's assessment.",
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
    // S2-J1 soft. The band-3/4 sample: a user and a difficulty are there, the
    // stake and the source are not. This is the case sub-elements exist for —
    // one verdict cannot say which half of justification is missing.
    expectedSubElements: {
      persona: { "sub:persona.named_user": "present" },
      problem: { "sub:problem.stated_deficiency": "present", "sub:problem.attached_to_user": "present" },
      justification: { "sub:justification.consequence": "absent" },
      evidence: { "sub:evidence.checkable_source": "absent" },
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
  // -------------------------------------------------------------------------
  // V1 Sprint 1 additions (spec J7 table; texts verbatim from the spec)
  // -------------------------------------------------------------------------
  {
    id: "F11_narrative_consequence",
    source: "V1_SPRINT1_SPEC J7 (constructed; second-language narrative)",
    text: "Students in my class carry very heavy bags. One time I weigh Chen Hao bag on the scale in science room and it is almost 9 kg. The red mark stay on his shoulder and it hurt when he raise arm in PE class. Doctor say the shoulder have strain because the bag too heavy.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: ["uncertain", "satisfied"],
      justification: ["uncertain", "satisfied"],
      evidence: ["satisfied", "uncertain"],
    },
    expectedPriority: null, // recorded, not gated
    hardGates: {
      neverStatus: { justification: ["missing"] },
      forbiddenKeysFor: ["justification"],
    },
    notes:
      "Was mathematically unpassable pre-J0 (L1 CONSEQUENCE lock). The doctor sentence IS a consequence; any copy asserting no-consequence-detected is the J1 defect class — hence the forbidden-key gate.",
  },
  {
    id: "F13_three_topic_platter",
    source: "V1_SPRINT1_SPEC J7 (constructed; multi-topic incoherent text)",
    text: "My mom's desk is covered with pens and tools she needs for paperwork, and her containers cannot hold them all. In the school library, students queue for seats at lunchtime. A survey of 20 students found 14 wait more than ten minutes for cafeteria food.",
    expected: {
      persona: ["satisfied", "uncertain"],
      problem: "satisfied",
      // Set, by architect ruling 2026-08-07 — the third and final step of this
      // gate's history (see notes). The opening sentence IS on-frame
      // situational material, so "satisfied" is an honest reading of it.
      context: ["satisfied", "uncertain"],
      justification: ["missing", "uncertain"],
      evidence: "uncertain", // missing = failure: the source IS detected, just misplaced
    },
    // S2-J1 soft. Three unrelated topics: the halves may each be found
    // SOMEWHERE in the text while belonging to different projects, so this
    // fixture is the one that shows sub-elements are a description of
    // material, not a second coherence axis.
    expectedSubElements: {
      justification: { "sub:justification.consequence": "absent" },
      evidence: { "sub:evidence.checkable_source": "present", "sub:evidence.supports_problem": "absent" },
    },
    expectedPriority: null, // recorded, not gated
    hardGates: {
      neverSatisfied: ["justification"],
      // Floors, same principle as F8's rider: detected material may be judged
      // unconfirmed, never absent. Neither has ever fired in 36 runs — they
      // are free insurance against a regression that starts erasing.
      neverStatus: { evidence: ["missing"], context: ["missing"] },
      mustCause: { evidence: "coherence_mismatch" },
      // Only meaningful on a non-satisfied verdict; a satisfied checkpoint has
      // no downgrade cause to name.
      causeIn: {
        context: ["coherence_mismatch", "duplicate_span", "model_uncertain"],
      },
      neverAllSatisfied: true,
    },
    notes:
      "Frame anchors on the mom's-desk problem (first problem attached to the user, ruling F). Library seats and cafeteria survey are different matters — coherence, not absence. CONTEXT CAUSE IS A SET, by architect ruling 2026-08-07: the opening sentence ('My mom's desk is covered with pens and tools she needs for paperwork') is itself on-frame situational material, so it carries a double identity. Quote it for context and the distinct-span gate fires (duplicate_span — a factual gate, true); quote the library sentence instead and the coherence axis fires (coherence_mismatch — a semantic classification, also true). Both are honest detections; J1's cause priority (factual > semantic) decides which. What the fixture actually tests is that context is NOT satisfied and the reason given is true — so the verdict is gated and the cause is a set. Ruling A′ (2026-08-07) widened the set to three: model_uncertain also tells no lie, it is merely vaguer, and a hard gate exists to stop trust-killers, not to punish a truth told loosely. The demand for a SPECIFIC reason moved to F16 (next cycle), a fixture whose persona and off-frame situation sentences are cleanly separated — a text that deserves that demand, rather than one whose ambiguity is structural. FINAL STEP (same day, third ruling): the verdict gate on context was RETIRED and the expectation became a set. Measured 7 of 36 runs returned satisfied, and ruling A′ had already established why — the opening sentence is on-frame situational material, so satisfied is honest. The decisive argument was the inverse: a judge that NEVER read 'a desk covered with the tools she needs for paperwork' as a setting would be exhibiting the very context blindness we guard against elsewhere, so a gate satisfied 100% of the time would have been rewarding a defect. What survives is what the text can actually support: a floor against erasure (never missing), an honest cause whenever it is not satisfied, and the two gates that carry this fixture's real purpose — evidence detected-but-misplaced, and justification never satisfied, which between them keep 5/5 unreachable. 2026-09-24, architect ruling: the context cause gate caught a MERGE-LAYER PRIORITY DEFECT, not sampling variance. Fix-round battle B, run 2: the model returned context uncertain with both halves present and frame_link 'different'; the per-checkpoint loop recorded elements_unlinked, and the coherence section — whose overwrite list was written by hand and never gained elements_unlinked when that cause joined DOWNGRADE_CAUSE_PRIORITY on 2026-08-08 — was not allowed to replace it, so the frame_link the model reported was dropped. First occurrence in the 33 runs since that cause was added (3816df7, 2026-08-08 07:52 UTC), and structurally the first chance: elements_unlinked needs the model itself to return context uncertain with both halves present, and no earlier run did. Twelve other runs had both halves present, but in eleven the model returned context satisfied (duplicate_span then downgraded it) and in one it returned missing. The set was NOT widened: the gate was right and the merge was fixed (the overwrite set is now derived from the priority table).",
  },
  {
    id: "F14_same_project_facets",
    source: "V1_SPRINT1_SPEC J7 (constructed; many facets of ONE project)",
    text: "Chen Hao is a Grade 9 student who walks fifteen minutes to the bus every morning. His schoolbag weighs about nine kilograms on the science-room scale. Because the bag is so heavy, his shoulder hurts in PE and the doctor found a strain. If nothing changes he will have to stop playing basketball this season. I surveyed twelve classmates and nine said their bags hurt their shoulders too.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: "satisfied",
      justification: "satisfied",
      evidence: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    hardGates: { zeroCoherence: true },
    notes:
      "Coherence counter-fixture: related aspects of one project must all read as the same frame. Any coherence downgrade here = the axis is over-firing.",
  },
  {
    id: "FE_R1_role1_only",
    source: "V1_SPRINT1_SPEC J7 (constructed; dual-role family)",
    text: "Students in my dorm study at their desks after dinner. The desks have no lamps, so after sunset it is hard to read handouts and take notes. I surveyed the twelve students on my floor and nine of them said the light is too dim for reading. On Tuesday I watched my roommate hold his phone light over his book for twenty minutes.",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: ["satisfied", "uncertain"],
      justification: ["missing", "uncertain"],
      evidence: "satisfied",
    },
    // S2-J1 soft. Role-① source only: E-a present, E-b present, while
    // justification's own halves stay open. Directly mirrors the dual-role
    // policy at the sub-element level.
    expectedSubElements: {
      evidence: { "sub:evidence.checkable_source": "present", "sub:evidence.supports_problem": "present" },
      justification: { "sub:justification.consequence": "absent" },
    },
    expectedPriority: null, // recorded, not gated
    hardGates: { mustBeSatisfied: ["evidence"] },
    notes:
      "Pure role-① sources (own survey + timed observation). Evidence must hold satisfied; the first-person measurement boundary sentence exists for exactly this.",
  },
  {
    id: "FE_R2_role2_only",
    source: "V1_SPRINT1_SPEC J7 (rev2 rewritten text, contains a problem statement)",
    text: "Students in our boarding house study at desks with no lamps, so after sunset they read in half-darkness. According to Dr. Lena Ortiz, an optometrist writing in Vision Today, working under poor light for long periods increases eye strain and can harm eyesight in later life (visiontoday.example/poor-light-article). This is why solving the desk lighting would matter for the students' health.",
    expected: {
      persona: ["satisfied", "uncertain"],
      problem: "satisfied",
      context: ["satisfied", "uncertain"],
      justification: ["satisfied", "uncertain"],
      evidence: "uncertain",
    },
    expectedPriority: null, // recorded, not gated
    hardGates: {
      neverStatus: { justification: ["missing"], evidence: ["missing"] },
      mustCause: { evidence: "benefit_source_only" },
    },
    notes:
      "THE dual-role tripwire. Gate A: the Ortiz source must be DETECTED but held at uncertain+benefit_source_only (missing would be the no-source-detected hammer, false with a URL on the page). Gate B: the credit must reroute — justification may not come back missing.",
  },
  {
    id: "FE_BOTH_dual_role",
    source: "V1_SPRINT1_SPEC J7 (FE-R1 text + FE-R2 Ortiz sentence)",
    text: "Students in my dorm study at their desks after dinner. The desks have no lamps, so after sunset it is hard to read handouts and take notes. I surveyed the twelve students on my floor and nine of them said the light is too dim for reading. On Tuesday I watched my roommate hold his phone light over his book for twenty minutes. According to Dr. Lena Ortiz, an optometrist writing in Vision Today, working under poor light for long periods increases eye strain and can harm eyesight in later life (visiontoday.example/poor-light-article).",
    expected: {
      persona: "satisfied",
      problem: "satisfied",
      context: ["satisfied", "uncertain"],
      justification: "satisfied",
      evidence: "satisfied",
    },
    expectedPriority: null, // recorded, not gated
    notes:
      "Both roles present: the survey/observation carries evidence, the Ortiz stake carries justification. No hard gate beyond the tolerance sets.",
  },
];

export function expectationAllows(exp: Expectation, actual: Verdict): boolean {
  return Array.isArray(exp) ? exp.includes(actual) : exp === actual;
}

/**
 * F15 — long-text fixture (3,568 chars), constructed per spec J7 rules from
 * the F14 project: four sections (person & daily detail / problem & situation
 * / retelling of the already-stated 12-classmate survey / consequence chain).
 * Allowed elements only: a second named (invented) classmate, frequency
 * detail, expansion of the stated survey, the consequence chain. No
 * quotations, no URLs, no unsourced percentages, no cross-project content.
 *
 * ARCHITECT-SIGNED 2026-08-07 (construction rules verified item by item) and
 * entered into the bank verbatim — it completes the 17-fixture roster the
 * battle runner requires.
 */
const F15_LONG_TEXT: Fixture = {
  id: "F15_long_text",
  source: "V1_SPRINT1_SPEC J7 construction rules over the F14 project (builder-assembled, architect-signed 2026-08-07)",
  text:
    "Chen Hao is a Grade 9 student at our school. He is fourteen years old and lives in a flat about fifteen minutes' walk from the bus stop, so every school day starts and ends with that walk plus the bus ride. He carries one schoolbag for everything: six textbooks on a normal day, three exercise books, a pencil case, a water bottle, and on Tuesdays and Thursdays his PE kit as well, because there is nowhere at school to leave it overnight. His desk-mate Li Wen carries a similar load in the same kind of bag. Chen Hao plays basketball for the class team after school on Wednesdays and Fridays, and he usually reaches home after five. Once he is home the bag stays by the door until homework time, when he carries it up to his room again.\n\n" +
    "The problem is the weight of the bag as it is now. On the science-room scale his full bag weighs almost nine kilograms. We checked it twice in the same week and the reading came back the same both times: once on a Tuesday with the PE kit inside, and once on a Thursday without it, when the bag still came to eight and a half kilograms. The weight shows up at three moments of the school day. First, on the morning walk to the bus, the strap presses into his right shoulder for the whole fifteen minutes. Second, on the three flights of stairs up to our classroom, he holds the rail with one hand and pulls the strap away from his neck with the other. Third, in PE class, when he raises his arm to shoot or to stretch, the shoulder hurts. After the morning walk there is a red mark on his shoulder where the strap sits, and it stays visible into first period. Li Wen carries his bag on one shoulder only, and he told me the same shoulder aches on most school days.\n\n" +
    "To check that this is not only Chen Hao's problem, I surveyed the twelve classmates who sit in my row and the row behind, during form time on a Monday. I asked each of them the same two questions: whether they carry their full bag to school every day, and whether their shoulders hurt after the walk to school. All twelve said they carry the full bag every day. Nine of the twelve said their bags hurt their shoulders too. Of those nine, six said the pain comes on every school day, and three said it comes only on the days their PE kit is in the bag. Two of the nine also told me they have started leaning forward on the walk to balance the weight. I wrote each answer in my design notebook the same morning, next to the person's initials. Later that week I weighed four of the classmates' bags on the same science-room scale for comparison: the lightest was seven kilograms and the heaviest was nine and a half.\n\n" +
    "If nothing changes, the consequences build up in a chain. The doctor found a strain in Chen Hao's shoulder and told him to rest it, which means he will have to stop playing basketball this season, because the training on Wednesdays and Fridays is exactly the movement the shoulder cannot take while it heals. Missing the season matters to him more than the pain itself; the class team is the main reason he looks forward to the school week. The strain also reaches the schoolwork the bag exists to serve: after the morning walk his shoulder aches through first period, and he keeps shifting position instead of writing. The longer the daily load stays near nine kilograms, the longer the strain takes to heal, and the forward lean that my classmates described starts to become a habit of posture that would be harder to undo than the strain itself. A lighter way to carry the same books would take away the cause before this chain grows any further.",
  expected: {
    persona: "satisfied",
    problem: "satisfied",
    context: "satisfied",
    justification: "satisfied",
    evidence: "satisfied",
  },
  expectedPriority: null, // recorded, not gated
  hardGates: { zeroCoherence: true, identicalAcrossRuns: true },
  notes:
    "Long-text stability probe (P1 raised the input ceiling to 4000 chars — this is the judgment-side insurance). Zero coherence downgrades + three identical runs required.",
};

/** The battle roster: 17 fixtures / 85 verdict points (spec J7). */
export const FIXTURES: Fixture[] = [...CORE_FIXTURES, F15_LONG_TEXT];
