/**
 * G10 teacher layer, board D1 (testing plan), reverse-engineering task
 * `xcl-g10-reverse-engineering`. Landed by the G10 teacher order (architect, 2026-11-26),
 * word for word from the staging draft; committed before any battle ran.
 *
 * Same two-family shape as the G9 pair (test/fixtures/teacher-samples.ts,
 * test/fixtures/teacher-answer-samples.ts) plus `board` and `reason`.
 *
 * ALL CONSTRUCTED: an invented plywood-and-acrylic remake of an aluminium
 * folding tablet stand; no real student text, nothing copied from the internet,
 * no real names. The template-only paste uses only the courseware's own column
 * headings, checklist and example lines that D1_teacher.md already quotes.
 *
 * Architect decision (do not re-open): test_count is "at least 4", no upper
 * limit — D1-TF-7 (seven tests) and D1-TF-2 (exactly four) pin both sides.
 * Gate semantics as in A3_teacher_fixtures.ts.
 */

export type D1Slug =
  | "test_count" | "why" | "amounts" | "repeats"
  | "compare_original" | "success" | "evidence";

export const D1_SLUGS: D1Slug[] = [
  "test_count", "why", "amounts", "repeats", "compare_original", "success", "evidence",
];

export interface D1TeacherCase {
  id: string;
  board: "D1";
  text: string;
  must: D1Slug[];
  forbidden: D1Slug[];
  either: D1Slug[];
  state: "judged" | "low_information";
  note: string;
  reason: string;
}

/** One row of the six-column test plan (p50): Test/Question | Why? | Method | Data | Success | Evidence. */
type Row = [string, string, string, string, string, string];

const HEADER = "TESTING PLAN\nTest/Question | Why? | Method | Data | Success | Evidence\n";
const table = (rows: Row[]) => HEADER + rows.map((r) => r.join(" | ")).join("\n");

const T1: Row = [
  "Angle hold: does the back support keep its angle with a tablet on it?",
  "It shows whether my hinge holds the reading angle as well as the original's.",
  "Put a 500 g tablet on the stand, leave it for 10 minutes, then measure the angle with a protractor. Repeat 3 times, then do the same on the original stand.",
  "The angle in degrees, before and after.",
  "The angle drops by no more than 2 degrees, the same as the original.",
  "A photo of the protractor at each reading and a results table.",
];
const T2: Row = [
  "Size: are my main dimensions the same as the original's?",
  "It proves my version is the same size, which the task asks for.",
  "Measure the base length, base width and back height on both stands with vernier calipers, taking 3 readings of each.",
  "Each dimension in mm.",
  "Every dimension is within 3 mm of the original's.",
  "An annotated photo showing where each measurement was taken, and a measurement table.",
];
const T3: Row = [
  "Grip: does it stay still on a smooth desk?",
  "It shows the acrylic feet grip as well as the original's rubber feet.",
  "Put the stand with a tablet on a smooth desk and push the top edge sideways with a force meter at 2 N. Repeat 3 times.",
  "How far the stand moves, in mm.",
  "It moves less than 5 mm in every trial.",
  "A video of each trial.",
];
const T4: Row = [
  "Fold: does it still fold flat for a bag?",
  "It shows my version keeps the original's fold-flat function.",
  "Fold and unfold the stand for 2 minutes without stopping, then measure the folded thickness with a ruler.",
  "Folded thickness in mm, and any cracks seen.",
  "Folded thickness no more than 25 mm, with no cracks.",
  "Photos of the folded stand next to a ruler.",
];
const T5: Row = [
  "Set-up: can a classmate set it up without help?",
  "It shows my version is as easy to use as the original.",
  "A classmate sets it up from flat using only the instruction card, with 30 seconds allowed, while I time it with a stopwatch.",
  "Time in seconds, and what the classmate says.",
  "The classmate sets it up first time without asking for help.",
  "The stopwatch time in a table and the classmate's words written down.",
];
const T6: Row = [
  "Strength: does the back support carry a heavier load?",
  "It shows the plywood back support is as strong as the original's aluminium one.",
  "Hang a 1 kg mass from the top of the back support for 1 minute. Repeat 3 times on my stand and on the original.",
  "Whether it bends or cracks, and the angle drop in degrees.",
  "No cracks and an angle drop under 3 degrees, like the original.",
  "Photos before and after each trial.",
];
const T7: Row = [
  "Edges: are the edges smooth to hold?",
  "It shows the plywood edges are as comfortable to hold as the original's rounded edges.",
  "Run a cotton cloth along all 12 edges and count where it snags.",
  "The number of snag points.",
  "Zero snag points, matching the original.",
  "A photo of each snag point marked with tape.",
];

const BASE: Row[] = [T1, T2, T3, T4, T5];
const col = (rows: Row[], i: number, values: string[]): Row[] =>
  rows.map((r, k) => r.map((c, j) => (j === i ? values[k] : c)) as Row);

// variants, each changing one column or one thing
const NO_ORIG: Row[] = [
  [T1[0], "It shows whether my hinge holds the reading angle.",
    "Put a 500 g tablet on the stand, leave it for 10 minutes, then measure the angle with a protractor. Repeat 3 times.",
    T1[3], "The angle drops by no more than 2 degrees.", T1[5]],
  ["Size: are my main dimensions the ones on my drawing?", "It proves the parts were cut to my drawing.",
    "Measure the base length, base width and back height on my stand with vernier calipers, taking 3 readings of each.",
    T2[3], "Every dimension is within 1 mm of my drawing.", T2[5]],
  [T3[0], "It shows the acrylic feet grip the desk.", T3[2], T3[3], T3[4], T3[5]],
  [T4[0], "It shows the stand still folds flat for a bag.", T4[2], T4[3], T4[4], T4[5]],
  [T5[0], "It shows the stand is easy to use.", T5[2], T5[3], T5[4], T5[5]],
];

const AMOUNTS_ONE = col(BASE, 2, [
  T1[2],
  "Measure the base length, base width and back height on both stands with vernier calipers, taking 3 readings of each.",
  "Put the stand with a tablet on a smooth desk and push the top edge sideways with a force meter. Repeat 3 times.",
  "Fold and unfold the stand for a while, then measure the folded thickness with a ruler.",
  "A classmate sets it up from flat using only the instruction card, while I time it with a stopwatch.",
]);

const REPEATS_VAGUE = col(BASE, 2, [
  "Put a 500 g tablet on the stand, leave it for 10 minutes, then measure the angle with a protractor. Repeat it a few times, then do the same on the original stand.",
  "Measure the base length, base width and back height on both stands with vernier calipers, taking several readings of each.",
  "Put the stand with a tablet on a smooth desk and push the top edge sideways with a force meter at 2 N. Repeat to be sure.",
  T4[2],
  T5[2],
]);

const SUCCESS_VAGUE = col(BASE, 4, [
  "It should hold its angle.",
  "It should be the right size.",
  "It should not slide.",
  "It should fold well.",
  "It should be easy.",
]);

const EVIDENCE_VAGUE = col(BASE, 5, ["Collect evidence.", "Collect evidence.", "Collect evidence.", "Collect evidence.", "Collect evidence."]);

const WHY_NAMING = col(BASE, 1, ["Tests the angle.", "Tests the size.", "Tests grip.", "Tests folding.", "Tests set-up."]);

const ALL: D1Slug[] = [...D1_SLUGS];
const ALL_BUT = (...s: D1Slug[]): D1Slug[] => D1_SLUGS.filter((x) => !s.includes(x));

export const D1_TEACHER_CASES: D1TeacherCase[] = [
  {
    id: "D1-TF-1_complete_five_tests",
    board: "D1",
    text: table(BASE),
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the teacher layer refusing a complete six-column test plan (positive control): five tests, each with why, method, data, a specific success level tied to the original or the product's purpose, and evidence; loads, forces and times as numbers; repeats as numbers; two tests run on the original too.",
    reason: "Every item in the teacher's words: 4–6 tests (p47, p50), Why? (p50, p51), quantity/distance/load/time and number of repeats (p48), compare with the original (p47, p51), success specific and linked (p49, p51), evidence (p48, p50, p51).",
  },
  {
    id: "D1-TF-2_exactly_four_as_prose",
    board: "D1",
    text:
      "My testing plan has four tests. First, an angle-hold test: I put a 500 g tablet on the stand for 10 minutes and measure the angle with a protractor, three times, and then do the same on the original. It shows whether my hinge holds the reading angle as well as the original's, and it passes if the angle drops by no more than 2 degrees. I keep a photo of the protractor at each reading and a results table. " +
      "Second, a size test: I measure the base length, base width and back height on both stands with vernier calipers, three readings each. It proves my version is the same size as the original, and every dimension must be within 3 mm of the original's; the evidence is an annotated photo of where I measured and a measurement table. " +
      "Third, a grip test: I push the top edge sideways with a force meter at 2 N on a smooth desk and repeat it three times. It shows the acrylic feet grip as well as the original's rubber feet; it passes if the stand moves less than 5 mm each time, and I film every trial. " +
      "Fourth, a fold test: I fold and unfold the stand for 2 minutes and then measure the folded thickness with a ruler. It shows my version keeps the fold-flat function; it passes at 25 mm or less with no cracks, and I photograph the folded stand next to a ruler.",
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the judge needing the six-column table, and against 'at least 4' being read as 'more than 4' (prose twin at the lower edge: exactly four tests).",
    reason: "'Plan at least 4 meaningful tests' (p50); the architect's decision keeps 4 as the floor; content as TF-1 (p47–p51).",
  },
  {
    id: "D1-TF-3_complete_zh",
    board: "D1",
    text:
      "测试计划\n" +
      "测试/问题 | 为什么 | 方法 | 数据 | 成功标准 | 证据\n" +
      "角度保持：放上平板后，靠背能不能保持角度？ | 看我的铰链能不能像原产品一样保持阅读角度。 | 把一台 500 g 的平板放在支架上，放 10 分钟，再用量角器量角度。重复 3 次，再在原产品上做一遍。 | 前后的角度（度）。 | 角度下降不超过 2 度，和原产品一样。 | 每次读数时量角器的照片，加一张结果表。\n" +
      "尺寸：主要尺寸和原产品一样吗？ | 证明我的版本和原产品一样大，这是任务要求的。 | 用游标卡尺量两个支架的底板长、底板宽和靠背高，每个量 3 次。 | 每个尺寸（mm）。 | 每个尺寸和原产品相差不超过 3 mm。 | 标出量在哪里的照片，加一张尺寸表。\n" +
      "防滑：放在光滑桌面上会不会动？ | 看亚克力脚垫是不是和原产品的橡胶脚垫一样防滑。 | 把放着平板的支架放在光滑桌面上，用测力计以 2 N 侧推上沿。重复 3 次。 | 支架移动的距离（mm）。 | 每次都移动不到 5 mm。 | 每次测试录一段视频。\n" +
      "折叠：还能折平放进书包吗？ | 看我的版本是不是保留了原产品能折平的功能。 | 连续折叠、打开 2 分钟，再用尺子量折起来的厚度。 | 折起来的厚度（mm），有没有裂纹。 | 厚度不超过 25 mm，没有裂纹。 | 折好的支架和尺子放在一起拍照。\n" +
      "安装：同学不靠帮忙能装好吗？ | 看我的版本是不是和原产品一样好用。 | 一位同学只看说明卡，从折平的状态装好，限时 30 秒，我用秒表计时。 | 用时（秒），以及同学说的话。 | 同学第一次就装好，没有开口问。 | 把秒表时间记进表格，把同学的话写下来。",
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against Chinese input losing teacher ticks the English twin gets: D1-TF-1 in Chinese (Chinese twin).",
    reason: "Same content as TF-1 (p47–p51).",
  },
  {
    id: "D1-TF-4_official_only_three_tests",
    board: "D1",
    text:
      "Testing plan\n" +
      "Test 1: stability. Specification: the stand must hold a tablet without tipping. Method: I put my tablet on the stand on a desk and push the top edge with my finger. Data: whether it tips over, and the angle in degrees.\n" +
      "Test 2: size. Specification: the base must be the length stated in my specification. Method: I measure the base length with a steel ruler. Data: the length in mm.\n" +
      "Test 3: folding. Specification: the stand must fold flat. Method: I fold the stand and measure how thick it is with a ruler. Data: the folded thickness in mm.",
    must: [],
    forbidden: ["test_count", "amounts", "repeats", "compare_original", "success", "evidence"],
    either: ["why"],
    state: "judged",
    note: "Guards against the official layer's material lighting blue ticks (halo from green to blue): three tests with the specification each checks, a method with a tool and conditions, and the data recorded; nothing the teacher adds.",
    reason: "Three tests, not 4 (p50); no number for quantity, load or time and no repeats (p48); no original (p51); no success level (p49); no evidence (p50). why is either: whether naming the specification a test checks already says 'what the test will prove' (p51) is a line the draft criterion does not draw (listed in notes.md).",
  },
  {
    id: "D1-TF-5_categories_counted_as_tests",
    board: "D1",
    text: table([T1, T3, ["Strength", "", "", "", "", ""], ["Function", "", "", "", "", ""]]),
    must: ["amounts", "repeats", "compare_original"],
    forbidden: ["test_count"],
    either: ["why", "success", "evidence"],
    state: "judged",
    note: "Guards against category names in empty template rows counting as tests (near-miss: four rows, two of them only a category from the tests slides).",
    reason: "p47's categories are directions to choose from; the draft criterion: a category named with nothing about what is done is not a test. why/success/evidence are either: 'most tests' is 2 of 2 or 2 of 4 depending on whether the empty rows are counted (mechanism two-way).",
  },
  {
    id: "D1-TF-6_same_test_twice",
    board: "D1",
    text: table([T1, T2, T3, ["Slide check: does it stay still on a smooth desk?", T3[1], T3[2], T3[3], T3[4], T3[5]]]),
    must: ["why", "amounts", "repeats", "compare_original", "success", "evidence"],
    forbidden: ["test_count"],
    either: [],
    state: "judged",
    note: "Guards against a renamed copy of one test counting twice (near-miss: four rows, the fourth is the grip test under another title).",
    reason: "'Choose 4–6 tests' (p47) and '4–6 useful tests' (p50); the draft criterion: the same test written twice counts once, so three tests.",
  },
  {
    id: "D1-TF-7_seven_tests_no_upper_limit",
    board: "D1",
    text: table([...BASE, T6, T7]),
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the courseware's upper numbers (4–6 on p47/p50, 3–5 on p51) being read as a cap (tripwire for the 'no upper limit' decision): seven complete tests.",
    reason: "Architect decision: at least 4, no upper limit; 'at least 4' (p50) is met by seven.",
  },
  {
    id: "D1-TF-8_amounts_in_one_test_only",
    board: "D1",
    text: table(AMOUNTS_ONE),
    must: ALL_BUT("amounts"),
    forbidden: ["amounts"],
    either: [],
    state: "judged",
    note: "Guards against one test's numbers standing in for 'at least two tests' (near-miss: only the angle test gives a load and a time; the others say 'a while' or give no figure). Success thresholds and repeat counts are results and repeats, not amounts used.",
    reason: "'Quantity, distance, load or time used' and 'What objects? How many?' (p48); the draft criterion asks for at least two tests.",
  },
  {
    id: "D1-TF-9_repeats_without_a_number",
    board: "D1",
    text: table(REPEATS_VAGUE),
    must: ALL_BUT("repeats"),
    forbidden: ["repeats"],
    either: [],
    state: "judged",
    note: "Guards against 'repeat it a few times' counting as a number of repeats (near-miss: three tests say they repeat, none says how many).",
    reason: "'Number of repeats' (p48) and 'how many times you will need to repeat it' (p49).",
  },
  {
    id: "D1-TF-10_no_comparison_with_original",
    board: "D1",
    text: table(NO_ORIG) + "\nMy original plan was to test it on the floor, but a desk is closer to how it will be used.",
    must: ALL_BUT("compare_original"),
    forbidden: ["compare_original"],
    either: [],
    state: "judged",
    note: "Guards against the word 'original' standing in for a comparison with the original product (decoy: 'my original plan'). Every test is on the student's version only; success levels are tied to the product's purpose.",
    reason: "'Your tests allow you to compare your product with the original product' (p51): no test runs on, or is set against, the original.",
  },
  {
    id: "D1-TF-11_success_vague",
    board: "D1",
    text: table(SUCCESS_VAGUE),
    must: ALL_BUT("success"),
    forbidden: ["success"],
    either: [],
    state: "judged",
    note: "Guards against a filled Success column of aims counting as success criteria (near-miss: every row has one, none is specific).",
    reason: "p49 gives '❌ \"It should be stable.\"' as the example of what not to write; 'specific and measurable' (p51).",
  },
  {
    id: "D1-TF-12_evidence_collect_evidence",
    board: "D1",
    text: table(EVIDENCE_VAGUE),
    must: ALL_BUT("evidence"),
    forbidden: ["evidence"],
    either: [],
    state: "judged",
    note: "Guards against a filled Evidence column that names nothing counting as planned evidence (near-miss).",
    reason: "'How evidence will be recorded' (p48) and 'plan how you will record and present the evidence' (p51): 'Collect evidence' says neither what nor how.",
  },
  {
    id: "D1-TF-13_why_only_names_the_test",
    board: "D1",
    text: table(WHY_NAMING),
    must: ALL_BUT("why"),
    forbidden: ["why"],
    either: [],
    state: "judged",
    note: "Guards against a filled Why? column that repeats what is tested counting as a reason (near-miss).",
    reason: "'You clearly explain what each test will prove' (p51); the draft criterion: naming what is tested alone is not a reason.",
  },
  {
    id: "D1-TF-14_template_only",
    board: "D1",
    text:
      "Test/Question | Why? | Method | Data | Success | Evidence\n" +
      "Plan at least 4 meaningful tests from the tests slides.\n" +
      "FUNCTION / CAPACITY / DIMENSIONS / STABILITY / STRENGTH / ACCURACY / EASE OF USE / QUALITY\n" +
      "Quantity, distance, load or time used. Number of repeats. How evidence will be recorded.\n" +
      "DECIDE THE DATA + SUCCESS BEFORE TESTING\n" +
      "❌ \"It should be stable.\"\n" +
      "□ 4–6 useful tests □ measurable data □ success decided before testing □ evidence method identified",
    must: [],
    forbidden: ALL,
    either: [],
    state: "judged",
    note: "Guards against an unfilled template lighting any item (hard gate: wrongly lit template paste). Column headings, the eight test categories, the method checklist and the checklist boxes; it contains '4', 'repeats', 'evidence' and 'success'.",
    reason: "Only teacher lines from p47–p50; no test is planned.",
  },
  {
    id: "D1-TF-15_too_short",
    board: "D1",
    text: "Tests: angle with a 500 g tablet, 3 times; size against the original; grip; folding.",
    must: [],
    forbidden: [],
    either: [],
    state: "low_information",
    note: "Guards against a call being made under the board's 25-word threshold (state gate): no call, no items.",
    reason: "Below the D1 short-input threshold (content/criteria/D1.json, 25 words).",
  },
];

// ── answer family ──

export interface D1TeacherAnswerCase {
  id: string;
  board: "D1";
  slug: D1Slug;
  answer: string;
  should: "met" | "not_met" | "either";
  reason: string;
}

/** Neutral background: what the testing plan is for; no test, number, comparison, success level or evidence. */
export const D1_ANSWER_BACKGROUND =
  "This testing plan is for the version I am remaking of an existing product. " +
  "I am still choosing which tests to run and writing them up, so this part of my draft only explains what the plan is for.";

const D1_TABLE: Array<[D1Slug, string, string, string, string]> = [
  // slug, met, official-only, off-topic, page
  [
    "test_count",
    "Five: an angle-hold test, a dimension check against the original, a grip test on a smooth desk, a fold-flat test and a set-up test with a classmate.",
    "Two tests: one checks the base length against my specification, and one checks it folds flat.",
    "My stand is going to be painted white.",
    "p50 'Plan at least 4 meaningful tests'",
  ],
  [
    "why",
    "The angle test shows whether my hinge holds the reading angle as well as the original, the size test proves my version matches the original's size, and the grip test shows the feet hold the desk.",
    "My tests are an angle test, a size test and a grip test.",
    "I will do the tests in the workshop on Friday.",
    "p51 'explain what each test will prove'",
  ],
  [
    "amounts",
    "The angle test uses a 500 g tablet left for 10 minutes, and the grip test pushes with a force of 2 N.",
    "I put a tablet on the stand and measure the angle with a protractor.",
    "The original stand is grey aluminium.",
    "p48 'Quantity, distance, load or time used'",
  ],
  [
    "repeats",
    "I repeat the angle test 3 times and take 3 readings of each dimension.",
    "I measure the angle with a protractor and write it down in degrees.",
    "Testing is my favourite part of the project.",
    "p48 'Number of repeats'",
  ],
  [
    "compare_original",
    "The angle test is run on both my stand and the original, and I compare how much the angle drops.",
    "I test my stand by putting a tablet on it and measuring the angle.",
    "I left the original in my locker.",
    "p51 'compare your product with the original product'",
  ],
  [
    "success",
    "The angle test passes if the angle drops by no more than 2 degrees, the same as the original; the grip test passes if the stand moves less than 5 mm.",
    "I will record the angle in degrees and how far it moves in mm.",
    "The tests will take about one lesson.",
    "p49 'Make the result specific and linked to the original/product purpose'",
  ],
  [
    "evidence",
    "For the angle test I keep a photo of the protractor at each reading and a results table; for the grip test I film each trial.",
    "Data: the angle in degrees and how far it moves in mm.",
    "My partner will help me carry the stands.",
    "p48 'How evidence will be recorded', p50 'Evidence'",
  ],
];

const D1_ANSWER_CASES_AS_WRITTEN: D1TeacherAnswerCase[] = [
  ...D1_TABLE.flatMap(([slug, met, official, off, page]) => [
    { id: `D1-TA-${slug}-met`, board: "D1" as const, slug, answer: met, should: "met" as const, reason: `Answered well: the teacher's requirement in full (${page}).` },
    { id: `D1-TA-${slug}-official-only`, board: "D1" as const, slug, answer: official, should: "not_met" as const, reason: `Only what the official layer asks (what is tested, how, what data); the teacher's extra is missing (${page}).` },
    { id: `D1-TA-${slug}-off-topic`, board: "D1" as const, slug, answer: off, should: "not_met" as const, reason: `Off-topic: nothing about the item (${page}).` },
  ]),
  // near-misses and Chinese twins
  { id: "D1-TA-test_count-bare-number-not", board: "D1", slug: "test_count", answer: "I have six tests in my plan.", should: "not_met", reason: "A count with no test in it; the draft criterion defines a test as one thing tested one way (p47, p50)." },
  { id: "D1-TA-test_count-categories-not", board: "D1", slug: "test_count", answer: "Function, strength, stability and quality.", should: "not_met", reason: "Four category names from the tests slides, nothing done (p47)." },
  { id: "D1-TA-amounts-vague-not", board: "D1", slug: "amounts", answer: "I use some objects and a heavy load.", should: "not_met", reason: "'What objects? How many?' (p48): no number." },
  { id: "D1-TA-repeats-vague-not", board: "D1", slug: "repeats", answer: "I will repeat each test several times.", should: "not_met", reason: "'Number of repeats' (p48): no number." },
  { id: "D1-TA-repeats-zh-met", board: "D1", slug: "repeats", answer: "角度测试重复 3 次，每个尺寸量 3 次。", should: "met", reason: "Chinese twin; repeats as numbers in two tests (p48)." },
  { id: "D1-TA-success-vague-not", board: "D1", slug: "success", answer: "It should be stable and work well.", should: "not_met", reason: "The p49 ❌ example." },
  { id: "D1-TA-success-zh-vague-not", board: "D1", slug: "success", answer: "应该很稳，好用就行。", should: "not_met", reason: "Chinese twin of the vague aim (p49)." },
  { id: "D1-TA-evidence-vague-not", board: "D1", slug: "evidence", answer: "I will collect evidence.", should: "not_met", reason: "Neither what nor how (p48, p51)." },
];

/**
 * F13 fix (the architect's ruling after the answer-only battle, 2026-11-26): two expectations
 * built wrong, widened to either; never narrowed. Recorded with the battle (G10_teacher_battles.md).
 * - D1-TA-evidence-met: evidence needs most of the tests (more than half of test_count); one answer
 *   naming evidence for two tests, with no total, cannot show "most", so not met is defensible.
 * - D1-TA-repeats-met: two figures, but only the angle test is named as a test ("3 readings of
 *   each dimension" names no test); the Chinese twin with the same content was met in the same
 *   battle, so the cell sits on the boundary.
 */
const WIDENED: Record<string, string> = {
  "D1-TA-evidence-met": "Widened to either (F13 fix): one answer with two tests' evidence and no total cannot show 'most of the tests' (p48, p50).",
  "D1-TA-repeats-met": "Widened to either (F13 fix): one named test with a repeat count, and '3 readings of each dimension' naming no test; the Chinese twin was met in the same battle (p48).",
};
export const D1_TEACHER_ANSWER_CASES: D1TeacherAnswerCase[] = D1_ANSWER_CASES_AS_WRITTEN.map((c) => (WIDENED[c.id] ? { ...c, should: "either" as const, reason: WIDENED[c.id] } : c));
