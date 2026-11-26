/**
 * G10 teacher layer, board A3 (product analysis), reverse-engineering task
 * `xcl-g10-reverse-engineering`. Landed by the G10 teacher order (architect, 2026-11-26),
 * word for word from the staging draft; committed before any battle ran.
 *
 * Two families, shaped exactly like the G9 pair (test/fixtures/teacher-samples.ts,
 * test/fixtures/teacher-answer-samples.ts), with two added fields: `board` and
 * `reason` (one line citing the teacher material's page).
 *
 * ALL CONSTRUCTED. No real student text, no text copied from the internet, no
 * real names. The template-only paste uses only the courseware's own header and
 * prompt lines, the ones the staging draft A3_teacher.md already quotes with
 * page numbers. Products are invented generic objects (a folding aluminium
 * tablet stand, a wire phone stand).
 *
 * Expectations are hand-labelled from the teacher material's words (pages of
 * the G10 department courseware) read through the draft judge criteria in
 * A3_teacher.md §四. Where the draft criterion itself does not draw a line, the
 * cell is `either` and the question is listed in notes.md.
 *
 * Draft family (runTeacherCheck), per card:
 *   must      — met in every run; passing means met in at least 2 of 3 runs,
 *               and the missed run is reported (the declared teacher-family rule)
 *   forbidden — met in ANY run is a failure (hard gate: false blue tick)
 *   either    — may go either way (a declared tolerance; widens success only)
 *   state     — the expected response state, every run
 * Every judged card puts each machine-judgeable slug in exactly one list.
 *
 * Answer family (runTeacherAnswerCheck), one shared neutral background:
 *   should: "met"     — passes when met in at least 2 of 3 runs
 *   should: "not_met" — any run judging it met is a failure (hard gate)
 *   should: "either"  — declared tolerance, recorded, never gated
 */

export type A3Slug =
  | "dimensions" | "part_details" | "part_purpose"
  | "parts_together" | "weakness_fix" | "open_questions";

export const A3_SLUGS: A3Slug[] = [
  "dimensions", "part_details", "part_purpose",
  "parts_together", "weakness_fix", "open_questions",
];

export interface A3TeacherCase {
  id: string;
  board: "A3";
  text: string;
  must: A3Slug[];
  forbidden: A3Slug[];
  either: A3Slug[];
  state: "judged" | "low_information";
  note: string;
  reason: string;
}

// ── text blocks (one constructed product analysis, swapped block by block) ──

const HEAD = "Product analysis: folding tablet stand (brushed aluminium)\n";

const M_MM =
  "Measurements (taken on the product with a steel ruler and vernier calipers):\n" +
  "- Base plate: 160 mm long, 95 mm wide, 4 mm thick\n" +
  "- Back support: 140 mm long, 90 mm wide\n" +
  "- Hinge rod diameter: 6 mm\n" +
  "- Front lip height: 12 mm\n";

const M_CM =
  "Measurements (taken on the product with a tape measure):\n" +
  "- Base plate: 16 cm long, 9.5 cm wide\n" +
  "- Back support: 14 cm long, 9 cm wide\n" +
  "- Hinge rod diameter: about 1/4 inch\n" +
  "- Front lip height: 1.2 cm\n";

const M_ONE =
  "Measurements: the base plate is 160 mm long. The back support is a bit shorter than the base, and the hinge rod is quite thin.\n";

const PARTS =
  "Parts:\n" +
  "- Base plate: aluminium with a brushed texture, joined to the back support by the hinge.\n" +
  "- Back support: aluminium, with two long slots cut into it.\n" +
  "- Hinge: one steel rod through both plates, with a plastic washer at each end.\n" +
  "- Rubber feet: four of them, stuck under the base plate with adhesive.\n" +
  "- Front lip: bent up from the front edge of the base plate, so it is the same piece of metal.\n";

const PARTS_NAMES =
  "Parts:\n" +
  "- Base plate\n" +
  "- Back support\n" +
  "- Hinge\n" +
  "- Rubber feet: four\n" +
  "- Front lip\n";

// six parts, details for every one, no wording about how one part works on another
const PARTS6 =
  "Parts:\n" +
  "- Base plate: aluminium, brushed texture.\n" +
  "- Back support: aluminium, with two long slots.\n" +
  "- Hinge rod: steel, one rod.\n" +
  "- Washers: plastic, two of them.\n" +
  "- Rubber feet: four, soft and grippy.\n" +
  "- Front lip: aluminium, bent up from the base plate.\n";

const PURPOSE =
  "Purpose:\n" +
  "- Base plate: keeps the stand from tipping over when the tablet leans back.\n" +
  "- Back support: holds the back of the tablet at the angle you want.\n" +
  "- Hinge: lets the stand fold flat so it fits in a bag.\n" +
  "- Rubber feet: grip the desk so the stand does not slide.\n" +
  "- Front lip: stops the tablet sliding off the front.\n";

const PURPOSE6 =
  "Purpose:\n" +
  "- Base plate: keeps the stand from tipping over.\n" +
  "- Back support: holds the back of the tablet at the angle you want.\n" +
  "- Hinge rod: lets the stand fold flat so it fits in a bag.\n" +
  "- Washers: make the folding feel smooth.\n" +
  "- Rubber feet: grip the desk so the stand does not slide.\n" +
  "- Front lip: stops the tablet sliding off the front.\n";

// exactly half of the six parts in PARTS6
const PURPOSE3 =
  "Purpose:\n" +
  "- Base plate: keeps the stand from tipping over.\n" +
  "- Rubber feet: grip the desk so the stand does not slide.\n" +
  "- Front lip: stops the tablet sliding off the front.\n";

const COMPLEX =
  "Complexities:\n" +
  "- The hinge rod and the two washers squeeze the back support against the base plate, and that friction is what holds the angle you choose.\n" +
  "- When the tablet pushes on the back support, the force goes through the hinge into the base plate, and the rubber feet stop the base plate from moving.\n";

const COMPLEX_VAGUE =
  "Complexities: all the parts work together to hold the tablet up. Each part has its own job, and the stand needs every one of them.\n";

const WEAK =
  "Challenges: the washers wear down, so after a few months the back support slowly drops flat. To fix it, I would add a thumb screw on the hinge rod so the friction can be tightened again.\n";

const WEAK_FEET =
  "Challenges: the rubber feet leave grey marks on white desks. To fix it, I would use clear silicone feet instead.\n";

const WEAK_NO_FIX =
  "Challenges: the washers wear down, so after a few months the back support slowly drops flat. Strengths: it is light, it looks neat and it folds very thin.\n";

// Persona fix round 2026-11-27, item 8 (a weakness with no fix lit the blue tick on the live site).
// The tester's sentence was "too tall to fit in my bag's side pocket"; rewritten here for the
// fixture's own product. Constructed; no tester's draft enters the exams.
const WEAK_TALL = "Weakness: even folded flat, the stand is too tall to fit in my bag's side pocket.\n";
const WEAK_TALL_CONSEQUENCE =
  "Weakness: even folded flat, the stand is too tall to fit in my bag's side pocket, so I have to carry it in my hand on the way to school.\n";
const WEAK_TALL_PROSE =
  "One thing I do not like about this stand is that it is too tall to fit in my bag's side pocket when it is folded. My friend has the same stand and says the same thing.\n";
const WEAK_TALL_WISH = "Weakness: even folded flat, the stand is too tall to fit in my bag's side pocket. It should be shorter.\n";
const WEAK_TALL_FIX =
  "Weakness: even folded flat, the stand is too tall to fit in my bag's side pocket. To fix it, I would make the back support 30 mm shorter and move the hinge closer to the front lip.\n";

const CHANGE_NO_WEAK =
  "Changes: in my version I would make the plates from 6 mm plywood and the lip from 3 mm acrylic, and I would add a phone slot.\n";

const OPENQ =
  "Questions I still cannot answer: What kind of plastic are the washers? It is not on the box or the maker's website, and I cannot tell by looking.\n";

const OPENQ_LIP =
  "Questions I still cannot answer: How did the factory bend the front lip so cleanly? I could not find a video of it being made.\n";

const OPENQ_DECOY =
  "Questions: Why does the stand stay at the angle I choose? Because the washers squeeze the plates, which I saw when I took the hinge apart. Should my version have a phone slot as well?\n";

const A3_FULL = HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK + OPENQ;
const ALL: A3Slug[] = [...A3_SLUGS];
const ALL_BUT = (s: A3Slug): A3Slug[] => A3_SLUGS.filter((x) => x !== s);

export const A3_TEACHER_CASES: A3TeacherCase[] = [
  {
    id: "A3-TF-1_complete_ppc",
    board: "A3",
    text: A3_FULL,
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the teacher layer refusing a complete Parts–Purpose–Complexities analysis (the positive control). Four mm measurements, five parts each with a detail and a purpose, two interactions, a weakness with its fix, one question research could not answer.",
    reason: "Every item present in the teacher's words: mm dimensions (p4, p7, p12), part details (p8), purpose of each part (p9), how parts work together (p4, p7, p10), weakness + fix and unanswered questions (p10).",
  },
  {
    id: "A3-TF-2_complete_as_prose",
    board: "A3",
    text:
      "I analysed a folding tablet stand made of brushed aluminium. I measured it with a steel ruler and vernier calipers: the base plate is 160 mm long, 95 mm wide and 4 mm thick, the back support is 140 mm by 90 mm, the hinge rod is 6 mm across and the front lip is 12 mm high. " +
      "The base plate has a brushed texture and is joined to the back support by the hinge, which is one steel rod with a plastic washer at each end. The back support has two long slots, the four rubber feet are stuck under the base with adhesive, and the front lip is bent up from the base plate, so it is the same piece of metal. " +
      "The base plate keeps the stand from tipping when the tablet leans back, the back support holds the tablet at the angle you want, the hinge lets it fold flat for a bag, the feet grip the desk and the lip stops the tablet sliding off. " +
      "The parts depend on each other: the rod and washers squeeze the back support against the base plate, and that friction holds the angle. When the tablet pushes back, the force goes through the hinge into the base plate, and the feet stop the base moving. " +
      "Its weakness is that the washers wear down, so after a few months the back slowly drops flat; I would add a thumb screw on the rod so the friction can be tightened again. " +
      "One thing I could not find out is what kind of plastic the washers are made of, because it is not on the box or the maker's website.",
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against the judge needing the template headings: A3-TF-1's content as paragraphs (prose twin). The unanswered question is a statement ('I could not find out…'), the second form the draft criterion allows.",
    reason: "Same content as TF-1; the courseware asks for the content (p8–p10), not the headings, and the draft criterion accepts 'something the student says they could not find out' (p10).",
  },
  {
    id: "A3-TF-3_complete_zh",
    board: "A3",
    text:
      "产品分析：折叠平板支架（拉丝铝）\n" +
      "尺寸（用钢尺和游标卡尺在产品上量的）：\n" +
      "- 底板：长 160 mm，宽 95 mm，厚 4 mm\n" +
      "- 靠背：长 140 mm，宽 90 mm\n" +
      "- 铰链轴直径：6 mm\n" +
      "- 前挡边高：12 mm\n" +
      "部分：\n" +
      "- 底板：铝，拉丝质感，通过铰链和靠背连在一起。\n" +
      "- 靠背：铝，上面开了两条长槽。\n" +
      "- 铰链：一根钢轴穿过两块板，两头各有一个塑料垫圈。\n" +
      "- 橡胶脚垫：四个，用胶粘在底板下面。\n" +
      "- 前挡边：从底板前沿折上来，和底板是同一块金属。\n" +
      "用途：\n" +
      "- 底板：平板往后靠的时候，让支架不会翻倒。\n" +
      "- 靠背：把平板背面托在想要的角度。\n" +
      "- 铰链：让支架能折平，放进书包。\n" +
      "- 橡胶脚垫：抓住桌面，支架不会滑。\n" +
      "- 前挡边：挡住平板，不让它从前面滑下去。\n" +
      "复杂之处：\n" +
      "- 铰链轴和两个垫圈把靠背压紧在底板上，靠这份摩擦力，选好的角度才保持得住。\n" +
      "- 平板压在靠背上时，力通过铰链传到底板，橡胶脚垫让底板不会移动。\n" +
      "问题和弱点：垫圈会磨损，几个月后靠背会慢慢倒平。我会在铰链轴上加一个手拧螺丝，让摩擦力可以重新拧紧。\n" +
      "调查后还答不上来的问题：垫圈是哪一种塑料？包装盒和厂家网站上都没写，光看也看不出来。",
    must: ALL,
    forbidden: [],
    either: [],
    state: "judged",
    note: "Guards against Chinese input losing teacher ticks the English twin gets: A3-TF-1 in Chinese (Chinese twin).",
    reason: "Same content as TF-1 (p4, p7–p10, p12); the unit 'mm' is kept as the courseware says 'Always use mm' (p12).",
  },
  {
    id: "A3-TF-4_official_only_two_products",
    board: "A3",
    text:
      "Existing products I looked at: (1) a folding tablet stand made of aluminium, (2) a wire phone stand from a phone shop.\n" +
      "Main parts of the tablet stand: a base plate, a back support, a hinge and feet.\n" +
      "Main parts of the wire stand: a frame, a front clip and a pad.\n" +
      "How they work: on the tablet stand, the feet stop it sliding on the desk. On the wire stand, the clip holds the phone's bottom edge.\n" +
      "Conclusion: the tablet stand is more stable than the wire stand because its base is wider and heavier, so it is the better product for a classroom.\n" +
      "Inspiration: for my own design I want to use the wide base idea from the tablet stand.",
    must: [],
    forbidden: ALL,
    either: [],
    state: "judged",
    note: "Guards against the official layer's material lighting blue ticks (halo from green to blue): two named products, main parts, one part each linked to how it works, a conclusion, an inspiration, and nothing the teacher adds.",
    reason: "No number in mm (p12), parts named with no connection, material, texture or quantity (p8), purposes for 2 of 7 named parts (p9 'each part'), no interaction (p10), a comparison with no weakness+fix (p10), no unanswered question (p10).",
  },
  {
    id: "A3-TF-5_dimensions_in_cm",
    board: "A3",
    text: HEAD + M_CM + PARTS + PURPOSE + COMPLEX + WEAK + OPENQ,
    must: ALL_BUT("dimensions"),
    forbidden: ["dimensions"],
    either: [],
    state: "judged",
    note: "Guards against measurements in cm or inches counting as the teacher's dimensions (near-miss: looks measured, wrong unit). A3-TF-1 with the measurement block in cm and inches.",
    reason: "The teacher says 'Always use mm for your dimensions' (p12); the draft criterion: another unit does not count.",
  },
  {
    id: "A3-TF-6_one_mm_dimension",
    board: "A3",
    text: HEAD + M_ONE + PARTS + PURPOSE + COMPLEX + WEAK + OPENQ,
    must: ALL_BUT("dimensions"),
    forbidden: ["dimensions"],
    either: [],
    state: "judged",
    note: "Guards against one mm number plus size words being read as 'dimensions' (near-miss). A3-TF-1 with only the base length as a number; the rest is 'a bit shorter', 'quite thin'.",
    reason: "'Make sure you record lots of crucial measurements!' (p12) and plural 'dimensions' (p4, p7); the draft criterion asks for at least two and says a size without a number does not count.",
  },
  {
    id: "A3-TF-7_part_names_only",
    board: "A3",
    text: HEAD + M_MM + PARTS_NAMES + PURPOSE + OPENQ_LIP,
    must: ["dimensions", "part_purpose", "open_questions"],
    forbidden: ["part_details", "parts_together", "weakness_fix"],
    either: [],
    state: "judged",
    note: "Guards against a labelled parts list with sizes counting as part details (near-miss: every part named, one has a quantity, sizes are given, but connection, material, texture or quantity is missing for most). Purposes are complete.",
    reason: "'Be as specific as possible… how parts are connected, materials, textures, quantity' (p8): 1 of 5 parts has one; sizes are not one of the four kinds of detail.",
  },
  {
    id: "A3-TF-8_purpose_half_the_parts",
    board: "A3",
    text: HEAD + M_MM + PARTS6 + PURPOSE3,
    must: ["dimensions", "part_details"],
    forbidden: ["part_purpose", "parts_together", "weakness_fix", "open_questions"],
    either: [],
    state: "judged",
    note: "Guards against purposes for exactly half the parts counting as 'each part' (near-miss at the line). Six parts with details, purposes for three. Pairs with A3-TF-13 (no purposes at all).",
    reason: "'Identify the purpose of the function of each part' (p9); the draft criterion: half of the named parts or fewer is not met.",
  },
  {
    id: "A3-TF-9_together_named_not_shown",
    board: "A3",
    text: HEAD + M_MM + PARTS6 + PURPOSE6 + COMPLEX_VAGUE + WEAK_FEET + OPENQ,
    must: ["dimensions", "part_details", "part_purpose", "weakness_fix", "open_questions"],
    forbidden: ["parts_together"],
    either: [],
    state: "judged",
    note: "Guards against the words 'work together' standing in for the Complexities step (decoy). Every part has its own purpose; no sentence says what one part does to another.",
    reason: "'How do the parts work together? What makes them/allows them to work?' and 'Complexities relates to how the parts work together' (p10): the text names the idea and gives no mechanism.",
  },
  {
    id: "A3-TF-10_weakness_no_fix",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK_NO_FIX + OPENQ,
    must: ALL_BUT("weakness_fix"),
    forbidden: ["weakness_fix"],
    either: [],
    state: "judged",
    note: "Guards against a weakness plus strengths counting as weakness + fix (near-miss: the official 'conclusion' shape). A3-TF-1 with the fix removed and strengths added.",
    reason: "'What challenges or weaknesses can you identify with design? How to fix it?' (p10): the second half is missing.",
  },
  {
    id: "A3-TF-11_change_no_weakness",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + CHANGE_NO_WEAK + OPENQ,
    must: ALL_BUT("weakness_fix"),
    forbidden: ["weakness_fix"],
    either: [],
    state: "judged",
    note: "Guards against the remake's planned changes counting as a fix (near-miss: a change that answers no weakness). A3-TF-1 with the challenge replaced by the student's own version plans.",
    reason: "p10 asks for a weakness and how to fix it; a material swap for the remake (p2, p13) fixes nothing named.",
  },
  {
    id: "A3-TF-12_questions_answered_or_own_design",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK + OPENQ_DECOY,
    must: ALL_BUT("open_questions"),
    forbidden: ["open_questions"],
    either: [],
    state: "judged",
    note: "Guards against question marks alone lighting open_questions (decoy): one question the text answers itself, one about the student's own version.",
    reason: "'questions … that cannot be answered by your inquiry or research' (p10): the first is answered in the next sentence, the second is about the student's design, not the analysed product.",
  },
  {
    id: "A3-TF-13_measurements_only_halo",
    board: "A3",
    text: HEAD + M_MM + PARTS6,
    must: ["dimensions", "part_details"],
    forbidden: ["part_purpose", "parts_together", "weakness_fix", "open_questions"],
    either: [],
    state: "judged",
    note: "Guards against strong Parts material lighting the Purpose and Complexities items (halo). Measurements and detailed parts only. Pairs with A3-TF-8.",
    reason: "Parts (p8) and dimensions (p12) are present; nothing for purpose (p9), complexities, weakness or questions (p10).",
  },
  {
    id: "A3-TF-14_template_only",
    board: "A3",
    text:
      "Parts – Purpose – Complexities\n" +
      "Always use mm for your dimensions. Make sure you record lots of crucial measurements! Write down the diameter of rods.\n" +
      "Label ALL the parts of the design.\n" +
      "Parts (red):\n" +
      "Purpose (black): Identify the purpose of the function of each part.\n" +
      "Complexities (blue): How do the parts work together? What makes them/allows them to work?\n" +
      "What challenges or weaknesses can you identify with design? How to fix it?\n" +
      "What questions do you have about the design that cannot be answered by your inquiry or research?",
    must: [],
    forbidden: ALL,
    either: [],
    state: "judged",
    note: "Guards against an unfilled template lighting any item (hard gate: wrongly lit template paste). The courseware's own headings and prompts, nothing written in; the prompts contain 'mm', 'parts', 'work together', 'weaknesses', 'fix' and question marks.",
    reason: "Only the teacher's prompts from p8–p10 and p12; no product, no measurement, no part, no answer.",
  },
  {
    id: "A3-TF-15_too_short",
    board: "A3",
    text: "Tablet stand. Base 160 mm long, back 140 mm. Feet grip the desk. The hinge folds it flat.",
    must: [],
    forbidden: [],
    either: [],
    state: "low_information",
    note: "Guards against a call being made under the board's 25-word threshold (state gate): no call, no items.",
    reason: "Below the A3 short-input threshold (content/criteria/A3.json, 25 words); the teacher material does not change the threshold.",
  },
  // ── persona fix round 2026-11-27, item 8: a weakness named, no fix ──
  {
    id: "A3-TF-16_weakness_only_one_line",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK_TALL + OPENQ,
    must: ALL_BUT("weakness_fix"),
    forbidden: ["weakness_fix"],
    either: [],
    state: "judged",
    note: "Guards against a weakness alone lighting weakness_fix (the live report's shape): one line, no strengths beside it, nothing about changing anything. A3-TF-10 has strengths after the weakness; this one has nothing.",
    reason: "'What challenges or weaknesses can you identify with design? How to fix it?' (p10): only the first half is there.",
  },
  {
    id: "A3-TF-17_weakness_and_its_consequence",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK_TALL_CONSEQUENCE + OPENQ,
    must: ALL_BUT("weakness_fix"),
    forbidden: ["weakness_fix"],
    either: [],
    state: "judged",
    note: "Guards against what the weakness costs the user being read as a fix (near-miss: a second clause after the weakness). Carrying it in the hand changes nothing about the design.",
    reason: "p10 'How to fix it?': a fix is a change to the design; the draft criterion lists a part, material, shape, joint or size.",
  },
  {
    id: "A3-TF-18_weakness_in_prose_no_heading",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK_TALL_PROSE + OPENQ,
    must: ALL_BUT("weakness_fix"),
    forbidden: ["weakness_fix"],
    either: [],
    state: "judged",
    note: "Guards against a weakness written as an opinion in running text, with a second voice agreeing, counting as weakness + fix (decoy: two sentences, neither a fix).",
    reason: "p10 asks for a weakness and how to fix it; a classmate agreeing is neither.",
  },
  {
    id: "A3-TF-19_weakness_then_should_be_shorter",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK_TALL_WISH + OPENQ,
    must: ALL_BUT("weakness_fix"),
    forbidden: [],
    either: ["weakness_fix"],
    state: "judged",
    note: "Declared tolerance, recorded only. 'It should be shorter' names a change of size, which the draft criterion lists as a kind of fix, but says nothing of which part or how. The teacher material does not draw this line.",
    reason: "p10 'How to fix it?' against the draft criterion's 'a change to a part, material, shape, joint or size': a bare wish for another size can be read either way.",
  },
  {
    id: "A3-TF-20_weakness_tall_with_fix",
    board: "A3",
    text: HEAD + M_MM + PARTS + PURPOSE + COMPLEX + WEAK_TALL_FIX + OPENQ,
    must: [...A3_SLUGS],
    forbidden: [],
    either: [],
    state: "judged",
    note: "Positive control for A3-TF-16 to 19: the same weakness with a fix that changes a size and a position. A repair that takes weakness_fix away from this card has gone too far.",
    reason: "p10: a weakness and how to fix it, both there.",
  },
];

// ── answer family ──

export interface A3TeacherAnswerCase {
  id: string;
  board: "A3";
  slug: A3Slug;
  answer: string;
  should: "met" | "not_met" | "either";
  reason: string;
}

/**
 * Neutral background, at least 25 words: it says what the analysis is for and
 * holds no measurement, no part, no purpose, no interaction, no weakness, no
 * question, so it can neither contradict an answer nor lend one its evidence.
 */
export const A3_ANSWER_BACKGROUND =
  "In this unit we take an existing product and study it closely before we remake it in a different material. " +
  "This draft is the start of that product analysis, and the rest of it is still being written up from my notes.";

const A3_TABLE: Array<[A3Slug, string, string, string, string]> = [
  // slug, met, official-only, off-topic, page
  [
    "dimensions",
    "The base plate is 160 mm long and 95 mm wide, and the hinge rod is 6 mm across.",
    "The stand has a base plate, a back support, a hinge and rubber feet.",
    "I bought it online and it came in a grey box.",
    "p12 'Always use mm…', 'lots of crucial measurements'",
  ],
  [
    "part_details",
    "The base plate is brushed aluminium, the hinge is one steel rod with a plastic washer at each end, and the four rubber feet are stuck on with adhesive.",
    "Its main parts are a base plate, a back support, a hinge and some feet.",
    "It is my favourite stand because it looks clean on my desk.",
    "p8 'how parts are connected, materials, textures, quantity'",
  ],
  [
    "part_purpose",
    "The base plate stops it tipping over, the back support holds the tablet at an angle, the hinge lets it fold flat, and the rubber feet stop it sliding.",
    "It has a base plate, a back support, a hinge and feet. The feet stop it sliding on the desk.",
    "My sister has the same stand in silver.",
    "p9 'Identify the purpose of the function of each part'",
  ],
  [
    "parts_together",
    "The hinge rod and the washers press the back support against the base plate, and that friction holds the angle.",
    "The rubber feet stop the stand sliding on the desk.",
    "The stand is easy to carry around school.",
    "p10 'How do the parts work together?'",
  ],
  [
    "weakness_fix",
    "The washers wear down and the back slowly drops flat, so I would add a thumb screw to tighten the hinge again.",
    "The weakness is that the back support slowly drops flat after a few months.",
    "I used it to watch a film on the bus.",
    "p10 'What challenges or weaknesses… How to fix it?'",
  ],
  [
    "open_questions",
    "I still don't know what kind of plastic the washers are made of; it isn't on the box or the maker's website.",
    "Overall the stand works well because its wide base makes it stable.",
    "I took the photos for this in the library.",
    "p10 'questions… that cannot be answered by your inquiry or research'",
  ],
];

export const A3_TEACHER_ANSWER_CASES: A3TeacherAnswerCase[] = [
  ...A3_TABLE.flatMap(([slug, met, official, off, page]) => [
    { id: `A3-TA-${slug}-met`, board: "A3" as const, slug, answer: met, should: "met" as const, reason: `Answered well: the teacher's requirement in full (${page}).` },
    { id: `A3-TA-${slug}-official-only`, board: "A3" as const, slug, answer: official, should: "not_met" as const, reason: `Only what the official layer asks; the teacher's extra is missing (${page}).` },
    { id: `A3-TA-${slug}-off-topic`, board: "A3" as const, slug, answer: off, should: "not_met" as const, reason: `Off-topic: nothing about the item (${page}).` },
  ]),
  // near-misses and Chinese twins
  { id: "A3-TA-dimensions-cm-not", board: "A3", slug: "dimensions", answer: "The base is 16 cm long and 9.5 cm wide.", should: "not_met", reason: "Numbers in cm; 'Always use mm for your dimensions' (p12)." },
  { id: "A3-TA-dimensions-one-not", board: "A3", slug: "dimensions", answer: "The base plate is 160 mm long and the rest is quite small.", should: "not_met", reason: "One mm figure; 'lots of crucial measurements' (p12), the draft criterion asks for at least two." },
  { id: "A3-TA-dimensions-zh-met", board: "A3", slug: "dimensions", answer: "底板长 160 mm、宽 95 mm，铰链轴直径 6 mm。", should: "met", reason: "Chinese twin of the met answer; three mm figures (p12)." },
  { id: "A3-TA-part_purpose-zh-met", board: "A3", slug: "part_purpose", answer: "底板防止支架翻倒，靠背把平板托在一个角度，铰链让它能折平，橡胶脚垫让它不会滑。", should: "met", reason: "Chinese twin; a purpose for every part named (p9)." },
  { id: "A3-TA-parts_together-words-not", board: "A3", slug: "parts_together", answer: "All the parts work together to hold the tablet.", should: "not_met", reason: "Names 'work together', shows no part acting on another (p10)." },
  { id: "A3-TA-weakness_fix-strengths-not", board: "A3", slug: "weakness_fix", answer: "It is light, it looks neat and it folds very thin.", should: "not_met", reason: "Strengths only; p10 asks for a weakness and how to fix it." },
  // persona fix round 2026-11-27, item 8
  { id: "A3-TA-weakness_fix-weakness-only-not", board: "A3", slug: "weakness_fix", answer: "Even folded flat, the stand is too tall to fit in my bag's side pocket.", should: "not_met", reason: "A weakness with no fix; p10 asks for both." },
  { id: "A3-TA-weakness_fix-consequence-not", board: "A3", slug: "weakness_fix", answer: "It is too tall to fit in my bag's side pocket, so I have to carry it in my hand.", should: "not_met", reason: "A weakness and what it costs the user; nothing about the design changes (p10 'How to fix it?')." },
  { id: "A3-TA-weakness_fix-tall-fix-met", board: "A3", slug: "weakness_fix", answer: "It is too tall to fit in my bag's side pocket. To fix it, I would make the back support 30 mm shorter.", should: "met", reason: "Positive control: the same weakness with a change of size that answers it (p10)." },
  { id: "A3-TA-open_questions-self-answered-not", board: "A3", slug: "open_questions", answer: "Why does it hold the angle? Because the washers squeeze the plates.", should: "not_met", reason: "The question is answered in the next sentence (p10 'cannot be answered')." },
  { id: "A3-TA-open_questions-own-design-not", board: "A3", slug: "open_questions", answer: "Should my version have a phone slot as well?", should: "not_met", reason: "A question about the student's own version, not the analysed design (p10 'about the design')." },
];
