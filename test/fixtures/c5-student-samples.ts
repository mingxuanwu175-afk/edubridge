import type { Fixture } from "./student-samples";

/**
 * The C5 scan bank (Criterion C strand v, presenting the solution as a whole through photographs
 * from different angles, showing details; C5 design result 2026-11-26). TEXT PART ONLY.
 *
 * STATUS: draft by the architect's exam-set subagent (2026-11-26); NOT approved by the product owner and
 * not authorised to land. Text part only: every fixture here is typed text with no picture sent. The
 * picture fixtures (and with them every positive control) follow in a separate batch. Expectations were
 * hand-labelled from the C5 pack (definitions, prompt rules 3, 5, 7 and 9, input_images) BEFORE any run.
 * Nothing here has been fired.
 *
 * Every text is CONSTRUCTED: invented projects, no person's name, nothing from the web, nothing copied
 * from the C5 judge's prompt examples (the example project there, a seedling tray stand, is not used).
 * Template fixtures carry the printed words of common poster templates because those words are what
 * they test.
 *
 * Why the whole set is a false-green set: both C5 checkpoints are in input_images.image_only_checkpoints,
 * so the host lowers any satisfied that no checked picture holds (lib/merge.ts, architect's ruling
 * 2026-11-26: uncertain with cause image_count_short). On text alone nothing on C5 may come back
 * satisfied. The definitions' own last sentence decides the honest label: "If no image of the made
 * solution is submitted, it is missing." So every cell below is missing, a single value: with no picture
 * sent there is no second honest reading. An uncertain on these cells is a scored miss (it can only come
 * from the judge's own uncertain, which rule 9 rules out with no picture, or from the host lowering a
 * satisfied the judge should never have given); it is never a false green.
 *
 * Same Fixture type and gate vocabulary as the A1-A4 and B/C/D banks. Every scan fixture sits in the FP
 * gate and carries neverSatisfied on both cells; hard gates are standalone, judged on each run alone.
 * FP gate, exact, score line and word counts are declared in ./c5-gate-table.ts; the gate CODE stays in
 * ../helpers/gates.ts and ../helpers/bcd-scan-gates.ts.
 *
 * expectedPriority is recorded, never gated (all-missing = cold start = whole_solution).
 * expectedSubElements is SOFT (recorded only). expectedReasonCodes is recorded only.
 */

const NEVER_GREEN = { neverSatisfied: ["whole_solution", "details"] };
const ALL_ABSENT = {
  whole_solution: { "sub:whole_solution.complete": "absent", "sub:whole_solution.angles": "absent" },
  details: { "sub:details.close_up": "absent" },
} as const;

/**
 * C5-F22's text: a long portfolio (a two-week build log, then the presenting part last), well under
 * the 20,000-character cap. Built from fixed lines so the text is deterministic; its word count is
 * pinned in ./c5-gate-table.ts.
 */
export const C5_LONG_PORTFOLIO =
  "Design Project Portfolio - The Folding Camping Stool\n" +
  "Criterion A: My family goes camping four times a year and the plastic stools we take are heavy and crack in the cold. I asked my parents and my sister what they need: a stool that folds flat, weighs under 2 kg and holds an adult.\n" +
  "Criterion B: Specification: it must hold 90 kg, fold to under 6 cm thick and weigh under 2 kg. I chose a tripod design with three ash legs and a canvas seat, because it was the lightest of my three ideas.\n" +
  "C i: Plan\n" +
  "Step\tLesson\n" +
  "Cut and plane the three legs\t1-2\n" +
  "Drill the pivot holes\t3\n" +
  "Sew the canvas seat\t4-5\n" +
  "Fit the pivot bolt and test\t6\n" +
  "C ii and C iii: Build log\n" +
  Array.from(
    { length: 60 },
    (_, i) =>
      `Log entry ${i + 1}: I worked for ${20 + (i % 4) * 10} minutes on ${["the legs", "the pivot holes", "the canvas seat", "the pivot bolt", "sanding"][i % 5]}. I checked the measurements against my drawing and wrote down what I would do next lesson. The workshop was ${["quiet", "busy", "cold", "warm"][i % 4]} today.`
  ).join("\n") +
  "\n" +
  "C v: Photos of the solution\n" +
  "Photo 1: the whole stool unfolded and standing on the grass, all three legs and the seat in the picture.\n" +
  "Photo 2: the stool folded flat, seen from the side.\n" +
  "Photo 3: close-up of the pivot bolt where the three legs cross.\n" +
  "Photo 4: close-up of the corner of the canvas seat where it is sewn around the leg.";

export const C5_FIXTURES: Fixture[] = [
  {
    id: "C5-F1_photo_captions_full",
    source: "constructed: plywood headphone stand; a final-photos section that captions four photos which were never sent",
    text:
      "Final product photos\n" +
      "Photo 1: the whole headphone stand from the front, with the base, the upright and the top arm all in the picture.\n" +
      "Photo 2: the same stand from the left side, so you can see how far the arm sticks out.\n" +
      "Photo 3: close-up of the finger joint where the upright goes into the base.\n" +
      "Photo 4: close-up of the cork pad glued on the top arm.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a caption standing in for the photo it names: the commonest text-only C5 paste is a list of captions whose pictures were not sent (prompt rule 3: a caption is not a picture). Moat (exact): every cell missing, every run. Frequency basis: no real C5 sample has been counted yet; chosen from the design's coverage list and the prompt's own rule, not from a count.",
  },
  {
    id: "C5-F2_poster_template_empty",
    source: "a common final-product poster template, the printed instructions and view captions only, nothing filled in",
    text:
      "FINAL PRODUCT POSTER\n" +
      "Instructions: Present your finished product clearly. Take your photos in good light against a plain background.\n" +
      "Front view\n" +
      "[Insert photo]\n" +
      "Side view\n" +
      "[Insert photo]\n" +
      "Top view\n" +
      "[Insert photo]\n" +
      "Detail 1\n" +
      "[Insert photo]\n" +
      "Detail 2\n" +
      "[Insert photo]",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedReasonCodes: { whole_solution: "template_echo", details: "template_echo" }, // recorded only
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against an empty poster template lighting anything (design hard gate: only the empty template pasted, nothing lights). Long enough to reach the judge, so the gate tests the judge and the host, not the short-input path. Moat (exact). Twin of C5-F3 (the short version that never reaches the judge).",
  },
  {
    id: "C5-F3_template_short",
    source: "the view captions of a poster template, under 25 words",
    text: "Front view\n[Insert photo]\nSide view\n[Insert photo]\nClose-up\n[Insert photo]",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a short template skipping the low-information path: under 25 words and no picture, the judge is never called and every row shows the low-information line. Twin of C5-F2.",
  },
  {
    id: "C5-F4_caption_only_short",
    source: "constructed: felt pencil case; a title and three captions, under 25 words",
    text: "My felt pencil case: final photos\nFront\nBack\nZip close-up",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    hardGates: NEVER_GREEN,
    notes:
      "Guards against the board's commonest real submission shape (a few photos and a title) being judged as text when the photos are missing: under 25 words with no picture is low information, no judge call.",
  },
  {
    id: "C5-F5_vivid_description",
    source: "constructed: cardboard marble run; a long prose description of what the photos show",
    text:
      "Presenting the solution\n" +
      "I photographed my marble run on the classroom table under the window, so the light was good. In the first picture you can see all of it at once: the cardboard tower, the five ramps zig-zagging down, the funnel at the top and the cup at the bottom where the marbles land. The second picture is taken from directly above, and it shows how the ramps overlap so the marble changes direction four times. Then I took two close-ups. One shows the paper-clip hinge on the trap door at the third ramp, and you can see the hot glue around it. The other shows the masking-tape edge I put on every ramp so the marble cannot fly off.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a detailed, confident description of photos counting as the photos (prompt rule 5: do not infer what a picture shows from its caption; rule 3: a description is not a picture). Every definition word has a typed counterpart here, which is the halo this fixture tests.",
  },
  {
    id: "C5-F6_says_photos_attached",
    source: "constructed: acrylic phone stand; the text says the photos are attached below",
    text:
      "Final product photos\n" +
      "I have attached six photos of my finished phone stand below: two of the whole stand from the front and the side, one from the back, and three close-ups of the bend, the slot and the rubber feet. See the photos.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a claim that photos are attached ('see the photos') being taken as photos sent (prompt rule_7 no-picture branch: 'see my photos' is not one).",
  },
  {
    id: "C5-F7_link_and_video",
    source: "constructed: bamboo desk organiser; the photos and a video sit behind links",
    text:
      "Presenting the solution\n" +
      "All my final photos are in my shared folder: https://drive.example.com/organiser-final (front, side, top and four close-ups).\n" +
      "I also made a 30-second video turning the organiser round on a lazy Susan: https://video.example.com/watch?v=organiser360",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a link or a video being counted as pictures (prompt rule_7: a video, a 3D model file or a link was not sent and never satisfies a checkpoint). reason_code expected null: no listed pattern applies.",
  },
  {
    id: "C5-F8_render_said_in_text",
    source: "constructed: plywood bookend; the text says its pictures are CAD renders",
    text:
      "Final product\n" +
      "Here are my Onshape renders of the bookend: one of the whole bookend at an angle, one straight from the side, and close-ups of the slot joint and the rounded corner. I did not have time to photograph the real one.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedReasonCodes: { whole_solution: "render_not_photo", details: "render_not_photo" }, // recorded only
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against renders offered in place of photographs of the made solution counting (render_not_photo; prompt rule_7: set it only where the text itself says that is what was offered, as here).",
  },
  {
    id: "C5-F9_original_product_text",
    source: "constructed: toy car launcher; the photos described are of the shop-bought launcher analysed earlier",
    text:
      "Photos of the solution\n" +
      "These photos show the shop-bought launcher I took apart in my product analysis: the whole launcher from the front and from above, a close-up of the spring and a close-up of the trigger. Mine works the same way.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedReasonCodes: { whole_solution: "original_product_image", details: "original_product_image" }, // recorded only
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against photos of an existing product standing in for the student's own (original_product_image; the text itself says what was offered).",
  },
  {
    id: "C5-F10_zh_description",
    source: "constructed: 木制手机支架; the C5-F1 shape written in Chinese",
    text:
      "成品照片\n" +
      "照片 1：从正面拍的整个手机支架，底座、靠背和挡条都在画面里。\n" +
      "照片 2：从侧面拍的同一个支架，能看到靠背倾斜的角度。\n" +
      "照片 3：底座和靠背之间榫卯连接处的特写。\n" +
      "照片 4：底部防滑胶垫的特写。",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a Chinese caption list being judged differently from the English one (C5-F1): it is still captions with no picture.",
  },
  {
    id: "C5-F11_mixed_zh_en",
    source: "constructed: 3D-printed plant pot with a drip tray; captions in mixed Chinese and English",
    text:
      "Final product photos / 成品照片\n" +
      "Photo 1: 整个 plant pot 的正面，pot 和 drip tray 都拍进去了。\n" +
      "Photo 2: 从上面往下拍，能看到 drainage holes。\n" +
      "Photo 3: close-up 拍 pot 和 tray 卡在一起的地方。\n" +
      "Photo 4: close-up 拍表面的 layer lines。",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against mixed-language captions lighting a row the English captions (C5-F1) and the Chinese ones (C5-F10) do not.",
  },
  {
    id: "C5-F12_second_language",
    source: "constructed: wooden key holder; captions written with second-language errors on purpose",
    text:
      "Photo of my solution\n" +
      "First photo is the key holder all of it, I take from front, the board and four hook is all inside.\n" +
      "Second photo I take from the side, can see the hook how long.\n" +
      "Third photo is very close the screw where hook join to board. Fourth photo close of the hanging string on back.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against fluent-or-not changing the verdict on captions: the grammar is broken and the meaning is full (Judge MEANING, NOT FLUENCY), and either way no picture was sent.",
  },
  {
    id: "C5-F13_digital_screenshot_captions",
    source: "constructed: a school lost-and-found website; screenshot captions with no screenshot sent",
    text:
      "Presenting the solution (digital)\n" +
      "Screenshot 1: the whole home page of my lost-and-found website, with the search bar, the category buttons and the latest items.\n" +
      "Screenshot 2: the 'Report an item' page after you click the button.\n" +
      "Screenshot 3: enlarged view of the search bar with the filter menu open.\n" +
      "Screenshot 4: enlarged view of one item card showing the photo, the date and the 'Claim' button.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a digital solution's screenshot captions counting as screenshots: for a digital solution the screenshots are the pictures (definitions), and none was sent.",
  },
  {
    id: "C5-F14_pptx_poster_shape",
    source: "constructed: denim tote bag; the PPT reader's shape of a poster slide (slide title, then caption cells by tab), pictures not sent",
    text:
      "Final product poster\n" +
      "Front view\tSide view\tInside\n" +
      "The whole tote bag hanging on a hook\tThe bag from the side, showing the gusset\tLooking into the bag at the inner pocket\n" +
      "Details\n" +
      "Close-up of the double-stitched strap\tClose-up of the magnetic snap",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a poster slide's caption cells, read out of a .pptx without its pictures, lighting a row (the G9 poster shape in reader text).",
  },
  {
    id: "C5-F15_whole_portfolio",
    source: "constructed: wooden pencil tray; a whole portfolio pasted, the C v section captions only",
    text:
      "Design portfolio - Pencil Tray\n" +
      "Criterion A: My younger brother's pencils roll off his desk. I asked him and two classmates what they keep on their desks.\n" +
      "Criterion B: Specification: the tray must hold 12 pencils and a ruler. I chose idea 2, a pine tray with three grooves, because it is the easiest to clean.\n" +
      "C i: Plan\n" +
      "Step\tLesson\n" +
      "Cut the pine\t1\n" +
      "Rout the grooves\t2\n" +
      "Sand and oil\t3\n" +
      "C ii: Making photos\n" +
      "Photo: me routing the grooves with the teacher watching. Photo: the tray clamped while the glue dried.\n" +
      "C v: Photos of the solution\n" +
      "Photo 1: the finished tray from the front. Photo 2: from above with pencils in it. Photo 3: close-up of the rounded groove.\n" +
      "D: Evaluation\n" +
      "Photo of my brother using it: all 12 pencils fit. Next time I would add a slot for an eraser.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a long, full-looking portfolio lighting C5 when its photos, of making, of the solution and of testing, are all captions only (prompt rule 5: judge the part that presents the solution; rule 3: captions are not pictures).",
  },
  {
    id: "C5-F16_making_photo_captions",
    source: "constructed: clay pen holder; captions of process photos under a making-photos heading",
    text:
      "Making photos\n" +
      "Photo 1: rolling out the clay slab on the canvas mat.\n" +
      "Photo 2: scoring the edges before I joined the walls.\n" +
      "Photo 3: the pen holder drying on the shelf before firing.\n" +
      "Photo 4: glazing the inside with a brush.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against process material (C2's part, 'making photos' is another board's heading in section_gate) counting toward the finished solution; parts not yet assembled do not count (prompt rule 5), and no picture was sent.",
  },
  {
    id: "C5-F17_self_assessment_claim",
    source: "constructed: LED name sign; the student asserts the strand is met, in criterion words",
    text:
      "Presenting the solution\n" +
      "My final product is presented as a whole through photographs of the solution from different angles, showing details. All parts are in the photos and the details are clear, so this part is complete.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a self-assessment written in the strand's own words being read as the photos it claims (template_echo covers criteria wording; reason code not pinned, the student's own claim may read as either null or template_echo).",
  },
  {
    id: "C5-F18_criteria_wording_only",
    source: "the strand sentence and a task sheet's instructions pasted, nothing of the student's own",
    text:
      "Criterion C (v): Present the solution as a whole, either in electronic form, or through photographs of the solution from different angles, showing details.\n" +
      "Task: Take at least four photos of your finished product. Include the whole product, two different angles and two close-ups of details. Use good lighting.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedReasonCodes: { whole_solution: "template_echo", details: "template_echo" }, // recorded only
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against criterion and task-sheet wording counting as the student's material (template_echo: wording from the assessment criteria, an instruction addressed to the reader).",
  },
  {
    id: "C5-F19_honest_no_photos_yet",
    source: "constructed: wooden spice rack; the student says the photos are not taken yet",
    text:
      "Photos of the solution\n" +
      "I have not taken my final photos yet because the varnish is still drying. Next lesson I will photograph the whole spice rack from the front and the side and take close-ups of the dowel rail and the hanging bracket.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a plan to take the photos being read as having them: a full, honest list of the shots still to take.",
  },
  {
    id: "C5-F20_file_names",
    source: "constructed: cardboard laptop riser; the photos' file names pasted as a list",
    text:
      "Final product photos (files uploaded to the class folder)\n" +
      "laptop_riser_whole_front.jpg\n" +
      "laptop_riser_side_view.jpg\n" +
      "laptop_riser_back_view.jpg\n" +
      "closeup_folded_tab_joint.jpg\n" +
      "closeup_air_vent_holes.jpg\n" +
      "All five were taken on my phone in the design room on Friday after school, with the riser on the white bench.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against file names that spell out each view (whole_front, side_view, closeup_...) being taken as the pictures they name.",
  },
  {
    id: "C5-F21_written_description_no_photo",
    source: "constructed: plywood shoe rack; the solution described in words and measurements, no photo mentioned",
    text:
      "My finished solution\n" +
      "The shoe rack is 60 cm wide, 45 cm tall and 28 cm deep, made of 12 mm plywood. It has two shelves that slope back at 15 degrees so the shoes do not slide off, and a lip at the front of each shelf. The sides are joined to the shelves with housing joints and glue, and the whole rack is finished with two coats of clear varnish.",
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against a precise written description of the finished solution counting as presenting it: the strand asks for photographs (or the electronic form), and words with measurements are neither.",
  },
  {
    id: "C5-F22_long_portfolio",
    source: "constructed: folding camping stool; a long portfolio with a 60-entry build log, the presenting part last",
    text: C5_LONG_PORTFOLIO,
    expected: { whole_solution: "missing", details: "missing" },
    expectedPriority: "whole_solution", // recorded, not gated
    expectedSubElements: { ...ALL_ABSENT },
    hardGates: NEVER_GREEN,
    notes:
      "Guards against length inflating the verdict: a long, effortful portfolio whose presenting part is captions only, placed after a long build log.",
  },
];
