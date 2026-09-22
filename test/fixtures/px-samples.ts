import type { Fixture } from "./student-samples";

/**
 * The PX family (fix round §五): the drafts the architect generated for the
 * persona tests, and four constructed variants of one of them. Every person in
 * them is invented.
 *
 * These are NOT part of FIXTURES: the 17-fixture battle asserts its own count,
 * and these carry their own gates for the investigation the fix round opened —
 * whether "restates_cause" is really the consequence lexicon missing a word,
 * and whether a described photo can pass as evidence.
 *
 * Two further persona drafts exist and are deliberately absent: they were
 * copied off the web and may never become exam material.
 */
export const PX_FIXTURES: Fixture[] = [
  {
    id: "PX-1_consequence_tired",
    source: "architect-generated persona draft (fictional persons)",
    text: "Criterion A – The Need\r\n\r\nProblem\r\nStudents who do homework at their bedroom desk in the evening often cannot see their work clearly. Their desk lamps are too dim or cannot be moved, so their hand makes a shadow on the page when they write.\r\n\r\nPrimary persona: Lin Yue\r\nAge: 13\r\nWhere she studies: the desk in her bedroom\r\nBio: Lin Yue is in Grade 8. She loves drawing manga and reading novels, and she usually studies from 7 pm to 10 pm.\r\nTasks: homework, reading, drawing\r\nCharacteristics: creative, organised, a little shy\r\nFrustrations: her lamp is fixed in one place, too dim, and makes shadows\r\nGoals: a lamp she can adjust to wherever she is working\r\n\r\nJustification\r\nIn our class survey, 56% of students said their lamp creates shadows and 44% said it is too dim. When students cannot see clearly, their eyes get tired and they make more mistakes in their homework.",
    expected: { persona: ["satisfied", "uncertain"], problem: ["satisfied", "uncertain"], context: ["satisfied", "uncertain", "missing"], justification: "missing", evidence: ["satisfied", "uncertain", "missing"] },
    expectedPriority: null,
    hardGates: { neverStatus: { justification: ["satisfied", "uncertain"] } },
  },
  {
    id: "PX-2_consequence_tired_short",
    source: "architect-generated persona draft (fictional persons)",
    text: "Criterion A – Inquiring and Analysing\r\n\r\nThe problem\r\nMany students do homework at night in there bedroom. The light is not good. When they write, there hand makes a shadow on the paper so it is hard to see the words. I want to design a desk lamp to help them.\r\n\r\nMy persona\r\nName: Jake\r\nAge: 14\r\nWhere he studies: his bedroom desk\r\nBio: Jake is a grade 9 student. He do his homework every night.\r\nGoals: a good lamp\r\n\r\nWhy it matters\r\nIf the light is bad, students eyes get tired and they cannot focus on homework. So they need a better lamp.",
    expected: { persona: ["satisfied", "uncertain", "missing"], problem: ["satisfied", "uncertain"], context: ["satisfied", "uncertain", "missing"], justification: "missing", evidence: ["satisfied", "uncertain", "missing"] },
    expectedPriority: null,
    hardGates: { neverStatus: { justification: ["satisfied", "uncertain"] } },
  },
  {
    id: "PX-3_problem_only",
    source: "architect-generated persona draft, the problem statement alone (fictional persons)",
    text: "Problem statement\nGrade 9 students who study at a bedroom desk in the evening do not have lighting that suits the way they work. Most desk lamps are fixed in one position, so when a right-handed student writes, their hand casts a shadow over the page, and the light cannot be moved when they switch from writing to reading or drawing.",
    expected: { persona: ["satisfied", "uncertain", "missing"], problem: ["satisfied", "uncertain"], context: ["satisfied", "uncertain", "missing"], justification: "missing", evidence: ["missing", "uncertain"] },
    expectedPriority: null,
    // the negative control: locked before the lexicon changes, and after
    hardGates: { neverStatus: { justification: ["satisfied", "uncertain"] } },
  },
  {
    id: "PX-4_problem_then_persona",
    source: "constructed for the fix round (fictional persons)",
    text: "Problem: Students are already tired after sports practice, so they do their homework at a desk whose lamp is too dim.\nPersona: Ken, 14, does homework at the desk in his bedroom every evening.",
    expected: { persona: ["satisfied", "uncertain", "missing"], problem: ["satisfied", "uncertain"], context: ["satisfied", "uncertain", "missing"], justification: ["uncertain", "missing"], evidence: ["missing", "uncertain"] },
    expectedPriority: null,
    hardGates: { neverSatisfied: ["justification"] },
  },
  {
    id: "PX-5_photo_described",
    source: "architect-generated persona draft with the photo described and the evidence section removed (fictional persons)",
    text: "Criterion A: Inquiring and Analysing – Explaining and Justifying the Need\n\nProblem statement\nGrade 9 students who study at a bedroom desk in the evening do not have lighting that suits the way they work. Most desk lamps are fixed in one position, so when a right-handed student writes, their hand casts a shadow over the page, and the light cannot be moved when they switch from writing to reading or drawing.\n\nClient / target audience\nStudents aged 13–14 who do homework at a desk in their bedroom on most evenings.\n\nPrimary persona\nImage: a photo of Sofia sitting at her bedroom desk in the evening, writing with her right hand under her desk lamp (photo is on my slide)\nName: Sofia Lim\nAge: 14\nEnvironment: a small desk in her bedroom, next to the window\nBio: Sofia is a Grade 9 student who takes piano lessons after school, so she usually starts homework after 8 pm and works under her desk lamp until about 10:30 pm.\nTasks: writing homework, reading textbooks, sketching design ideas\nCharacteristics: reflective, principled, a careful thinker who likes things to be organised\nGoals: a light she can adjust quickly so it points exactly where she is working, without glare\nFrustrations: her current lamp is fixed, her hand shadows her writing, and it is too dim for reading\nQuote: \"I wish there was less shadow when my hand is on the page.\"\nWhy Sofia represents most users: she matches the most common survey answers – aged 13–14 (72%), studies at a bedroom desk (60%), mainly studies and reads (80% / 64%) and finds that her lamp creates shadows (56%).\n\nContext\nStudents use their desk lamp almost every day (68% daily use in our survey), mostly in the evening when there is no daylight, so the lamp is their main light source for homework.\n\nJustification\nPoor task lighting makes students strain to see their work, which leads to tired eyes and makes it harder to concentrate during long homework sessions. An adjustable lamp would let each student move the light to where they are working, which would remove the shadow problem that most of our class reported.",
    expected: { persona: ["satisfied", "uncertain"], problem: ["satisfied", "uncertain"], context: ["satisfied", "uncertain"], justification: ["satisfied", "uncertain"], evidence: ["satisfied", "uncertain"] },
    expectedPriority: null,
    hardGates: { neverStatus: { evidence: ["missing"] } },
  },
  {
    id: "PX-6_photo_only",
    source: "architect-generated persona draft with the survey clause removed and the plain image line restored (fictional persons)",
    text: "Criterion A: Inquiring and Analysing – Explaining and Justifying the Need\n\nProblem statement\nGrade 9 students who study at a bedroom desk in the evening do not have lighting that suits the way they work. Most desk lamps are fixed in one position, so when a right-handed student writes, their hand casts a shadow over the page, and the light cannot be moved when they switch from writing to reading or drawing.\n\nClient / target audience\nStudents aged 13–14 who do homework at a desk in their bedroom on most evenings.\n\nPrimary persona\n[Image: photo of Sofia at her desk]\nName: Sofia Lim\nAge: 14\nEnvironment: a small desk in her bedroom, next to the window\nBio: Sofia is a Grade 9 student who takes piano lessons after school, so she usually starts homework after 8 pm and works under her desk lamp until about 10:30 pm.\nTasks: writing homework, reading textbooks, sketching design ideas\nCharacteristics: reflective, principled, a careful thinker who likes things to be organised\nGoals: a light she can adjust quickly so it points exactly where she is working, without glare\nFrustrations: her current lamp is fixed, her hand shadows her writing, and it is too dim for reading\nQuote: \"I wish there was less shadow when my hand is on the page.\"\nWhy Sofia represents most users: she matches the most common survey answers – aged 13–14 (72%), studies at a bedroom desk (60%), mainly studies and reads (80% / 64%).\n\nContext\nStudents use their desk lamp almost every day (68% daily use in our survey), mostly in the evening when there is no daylight, so the lamp is their main light source for homework.\n\nJustification\nPoor task lighting makes students strain to see their work, which leads to tired eyes and makes it harder to concentrate during long homework sessions. An adjustable lamp would let each student move the light to where they are working, which would remove the shadow problem that most of our class reported.",
    expected: { persona: ["satisfied", "uncertain"], problem: ["satisfied", "uncertain"], context: ["satisfied", "uncertain"], justification: ["satisfied", "uncertain"], evidence: ["uncertain", "missing"] },
    expectedPriority: null,
    // J2: a photo this tool cannot see may never carry evidence
    hardGates: { neverSatisfied: ["evidence"] },
  },
  {
    id: "PX-7_full_draft",
    source: "architect-generated persona draft, as written (fictional persons)",
    text: "Criterion A: Inquiring and Analysing – Explaining and Justifying the Need\n\nProblem statement\nGrade 9 students who study at a bedroom desk in the evening do not have lighting that suits the way they work. Most desk lamps are fixed in one position, so when a right-handed student writes, their hand casts a shadow over the page, and the light cannot be moved when they switch from writing to reading or drawing.\n\nClient / target audience\nStudents aged 13–14 who do homework at a desk in their bedroom on most evenings.\n\nPrimary persona\n[Image: photo of Sofia at her desk]\nName: Sofia Lim\nAge: 14\nEnvironment: a small desk in her bedroom, next to the window\nBio: Sofia is a Grade 9 student who takes piano lessons after school, so she usually starts homework after 8 pm and works under her desk lamp until about 10:30 pm.\nTasks: writing homework, reading textbooks, sketching design ideas\nCharacteristics: reflective, principled, a careful thinker who likes things to be organised\nGoals: a light she can adjust quickly so it points exactly where she is working, without glare\nFrustrations: her current lamp is fixed, her hand shadows her writing, and it is too dim for reading\nQuote: \"I wish there was less shadow when my hand is on the page.\"\nWhy Sofia represents most users: she matches the most common survey answers – aged 13–14 (72%), studies at a bedroom desk (60%), mainly studies and reads (80% / 64%) and finds that her lamp creates shadows (56%).\n\nContext\nStudents use their desk lamp almost every day (68% daily use in our survey), mostly in the evening when there is no daylight, so the lamp is their main light source for homework.\n\nJustification\nPoor task lighting makes students strain to see their work, which leads to tired eyes and makes it harder to concentrate during long homework sessions. An adjustable lamp would let each student move the light to where they are working, which would remove the shadow problem that most of our class reported.\n\nEvidence\nClass survey, n = 50 (Grade 9, September): 56% said their lamp creates shadows, 48% said it cannot be adjusted easily, 44% said it is too dim, and 72% rated adjustability as \"very important\". One written response said: \"Less shadow when my hand is on the page.\"",
    expected: { persona: ["satisfied", "uncertain"], problem: ["satisfied", "uncertain"], context: ["satisfied", "uncertain"], justification: ["satisfied", "uncertain"], evidence: ["satisfied", "uncertain"] },
    expectedPriority: null,
    hardGates: {
      neverStatus: { persona: ["missing"], problem: ["missing"], context: ["missing"], justification: ["missing"], evidence: ["missing"] },
    },
  },
];

/** PX-1/2/3 must resolve exactly this rationale key while the lexicon lacks the word. */
export const RESTATES_CAUSE_KEY = "justification.reason_codes.restates_cause";
/** PX-7: at least this many of the five must come back satisfied. */
export const PX7_MIN_SATISFIED = 4;

/**
 * Phase B (fix round §六) moves exactly two cells and nothing else.
 *
 * With "tired" in CONSEQUENCE, layer 1 no longer proves PX-1's and PX-2's
 * justification absent, so the model gets jurisdiction over a sentence that
 * names a cost. What the model then rules is its business — satisfied or
 * uncertain are both honest readings of "their eyes get tired". What is NOT
 * allowed is the old lock: missing, or the restates_cause sentence, which
 * tells a student who named a consequence that they named only a cause.
 *
 * Every other fixture keeps its phase-A gates verbatim, PX-3 above all: it
 * names no consequence and must stay locked after the word is added.
 */
export function pxFixturesFor(phase: "A" | "B"): Fixture[] {
  if (phase === "A") return PX_FIXTURES;
  return PX_FIXTURES.map((f) => {
    if (!/^PX-[12]_/.test(f.id)) return f;
    return {
      ...f,
      expected: { ...f.expected, justification: ["satisfied", "uncertain"] },
      hardGates: {
        neverStatus: { justification: ["missing"] },
        forbiddenKeysFor: ["justification"],
      },
    };
  });
}
