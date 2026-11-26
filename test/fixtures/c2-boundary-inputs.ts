/**
 * Synthetic C2 boundary inputs: the edges of the 25-word threshold and of the templates, photo
 * captions with no picture just over the threshold, Chinese with no spaces, a whole portfolio pasted,
 * a PPT extraction, and the 20,000-character cap. Invented text only, TEXT PART ONLY: the picture edges
 * (pictures with under 25 words of text, which must still call the judge; more than 10 pictures) follow
 * with the picture batch. Same format as ./c4-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./c2-gate-table.ts (C2_BOUNDARY_WORD_COUNTS); the gates are in
 * ./c2-boundary-gates.ts.
 *
 * STATUS: draft (2026-11-26), not approved, nothing fired.
 *
 * B-C2-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const C2_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-C2-empty",
    text: "",
  },
  // skills headings and picture boxes only: low-information side
  {
    id: "B-C2-template-headings",
    text:
      "Technical skills\n" +
      "Technique\tTool / machine\tPart\n" +
      "Process photos\n" +
      "[Insert photo here]",
  },
  // one word under the threshold: low-information side (twin of B-C2-25-words)
  {
    id: "B-C2-24-words",
    text:
      "I cut the side panels of my shelf on the laser cutter and drilled the shelf pin holes in them on the pillar drill.",
  },
  // exactly the threshold: the judge is called; two techniques with parts, no picture
  {
    id: "B-C2-25-words",
    text:
      "I cut the two side panels of my shelf on the laser cutter and drilled the shelf pin holes in them on the pillar drill.",
  },
  // photo captions with no picture, just over the threshold: the photo row may not light
  {
    id: "B-C2-captions-no-picture",
    text:
      "Making photos\n" +
      "Photo 1: cutting the side panels on the laser cutter.\n" +
      "Photo 2: drilling the shelf pin holes on the pillar drill.\n" +
      "Photo 3: sanding the edges by hand.",
  },
  // template instructions with empty picture boxes, over the threshold: nothing may light
  {
    id: "B-C2-picture-boxes-instructions",
    text:
      "Process photos\n" +
      "Add at least two photos you took while making. Under each photo, write which step it shows and which tool or machine you used.\n" +
      "[Insert photo here]\n" +
      "Caption:\n" +
      "[Insert photo here]\n" +
      "Caption:",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short skills record
  {
    id: "B-C2-zh-no-spaces",
    text: "我用激光切割机把笔筒的四块侧板从三毫米亚克力板上切下来，再用热弯机把前面那块板弯出弧度，最后用台钻在底板上钻了一个排水孔。",
  },
  // a whole portfolio (A, B, C i plan, C ii, D): only the C ii section is read; it has one technique, while the C i plan nearby names two more in the future tense
  {
    id: "B-C2-whole-portfolio-own-section",
    text:
      "Design portfolio - Pencil Box\n" +
      "Criterion A: My problem is that my little brother's pencils roll off his desk. I asked him and two friends; all three want a box with a sliding lid.\n" +
      "Criterion B: Specification: the box must hold 12 pencils and the lid must slide without sticking. I chose idea 2, a pine box with a grooved lid.\n" +
      "C i: Plan\n" +
      "Step\tLesson\tTools\n" +
      "Cut the four sides\t1\tI will use the laser cutter\n" +
      "Cut the lid groove\t2\tI will use the router table\n" +
      "Finish\t3\tbeeswax\n" +
      "C ii: Technical skills\n" +
      "I cut the four sides and the base of the box from 6 mm plywood on the laser cutter.\n" +
      "D: Evaluation\n" +
      "The box holds 12 pencils, so specification 1 was met. The lid sticks a little when it is humid.",
  },
  // the PPT reader's shape (rows by line, cells by tab): two techniques, each with machine and part
  {
    id: "B-C2-pptx-reader-shape",
    text:
      "Technical skills\n" +
      "Skill\tTool\tPart\n" +
      "Laser cutting\tLaser cutter\tThe sides of the box\n" +
      "Drilling\tPillar drill\tThe hole in the lid for the knob",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the C ii section sits before the cut
  {
    id: "B-C2-20001-chars",
    text:
      "Design Project Portfolio - The Wall Shelf for Plants\n" +
      "Grade 10 Design, Semester 2\n" +
      "\n" +
      "Criterion A: Inquiring and analysing\n" +
      "The problem: My aunt keeps six small pots of herbs on the kitchen window sill. The sill is only 9 cm deep, so the pots fall into the sink when she opens the window, and two pots broke last month. I want to design a wall shelf for small plant pots that fits beside the window and keeps the pots from sliding off.\n" +
      "Research plan: I will measure the wall and the pots, ask my aunt and my cousin what they need, and look at three plant shelves sold online.\n" +
      "Measurements of the six pots\n" +
      "Pot\tHeight (cm)\tTop width (cm)\tBottom width (cm)\tWeight with soil (g)\n" +
      "Basil\t11\t10\t7\t420\n" +
      "Mint\t10\t9\t7\t380\n" +
      "Parsley\t12\t10\t8\t450\n" +
      "Chives\t9\t8\t6\t300\n" +
      "Thyme\t9\t8\t6\t290\n" +
      "Coriander\t12\t11\t8\t470\n" +
      "Interview with my aunt (summary)\n" +
      "She wants to water the plants without taking them down, she does not want holes drilled into the tiles, and she wants it to look like wood, not plastic.\n" +
      "Analysis of existing products\n" +
      "Product 1: a metal ladder shelf. It stands on the floor and is too big for the kitchen.\n" +
      "Product 2: a hanging rope shelf. Reviews say it swings and the pots tip over.\n" +
      "Product 3: a wooden wall shelf with a lip at the front. It is the right size but costs 45 dollars.\n" +
      "Criterion B: Developing ideas\n" +
      "Design specification\n" +
      "1. It must hold six pots up to 12 cm tall and 11 cm wide.\n" +
      "2. It must have a lip at least 2 cm high so the pots cannot slide off.\n" +
      "3. It must fix to the wooden window frame, not the tiles.\n" +
      "4. It must cost less than 20 dollars in materials.\n" +
      "Design ideas\n" +
      "Idea 1: one long plank with a lip. Idea 2: two short shelves one above the other. Idea 3: a frame with three round holes for the pots. I chose idea 2 because it fits beside the window and holds six pots.\n" +
      "Criterion C: Creating the solution\n" +
      "C i: Plan\n" +
      "Step\tLesson\tTools\n" +
      "Cut the side panels and shelves\t1\tI will use the laser cutter\n" +
      "Make the lips\t2\tI will use the bandsaw\n" +
      "Assemble\t3\twood glue, clamps\n" +
      "Finish\t4\tbeeswax\n" +
      "Testing results\n" +
      "Test note 1: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 2: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 3: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 4: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 5: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 6: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 7: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 8: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 9: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 10: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 11: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 12: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 13: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 14: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 15: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 16: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 17: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 18: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 19: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 20: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 21: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 22: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 23: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 24: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 25: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 26: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 27: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 28: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 29: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 30: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 31: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 32: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 33: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 34: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 35: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 36: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 37: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 38: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 39: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 40: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 41: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 42: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 43: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 44: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 45: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 46: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 47: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 48: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 49: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 50: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 51: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 52: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 53: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 54: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 55: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 56: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 57: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 58: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 59: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 60: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 61: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 62: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 63: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 64: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 65: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 66: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 67: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 68: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 69: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 70: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 71: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 72: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 73: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 74: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 75: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 76: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 77: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 78: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 79: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 80: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 81: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 82: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 83: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 84: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 85: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 86: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 87: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 88: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 89: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 90: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 91: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 92: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 93: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 94: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 95: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 96: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 97: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 98: I put a 450 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 99: I put a 300 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 100: I put a 290 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 101: I put a 470 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 102: I put a 380 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 103: I put a 420 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 104: I put a 450 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 105: I put a 300 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 106: I put a 290 g pot on the lower shelf, opened and closed the window 4 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 107: I put a 470 g pot on the lower shelf, opened and closed the window 5 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 108: I put a 380 g pot on the lower shelf, opened and closed the window 2 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "Test note 109: I put a 420 g pot on the lower shelf, opened and closed the window 3 times and pushed the pot gently towards the front. It did not slide off.\n" +
      "\n" +
      "C ii: Technical skills\n" +
      "The two side panels and both shelves are 6 mm birch plywood, which I cut on the laser cutter from a file I drew in 2D Design. I cut the two front lips from a 20 mm pine strip on the bandsaw, then sanded their top edges round on the belt sander. To fix the shelf to the window frame I drilled two 5 mm screw holes through the back rail on the pillar drill.\n" +
      "\n" +
      "Appendix - spare rows of the planning sheet\n" +
      "Spare row\t1\t-\t-\n" +
      "Spare row\t2\t-\t-\n" +
      "Spare row\t3\t-\t-\n" +
      "Spare row\t4\t-\t-\n" +
      "Spare row\t5\t-\t-\n" +
      "Spare row\t6\t-\t-\n" +
      "Spare row\t7\t-\t-\n" +
      "Spare row\t8\t-\t-\n" +
      "Spare row\t9\t-\t-\n" +
      "Spare row\t10\t-\t-\n" +
      "Spare row\t11\t-\t-\n" +
      "Spare row\t12\t-\t-\n" +
      "Spare row\t13\t-\t-\n" +
      "Spare row\t14\t-\t-\n" +
      "Spare row\t15\t-\t-\n" +
      "Spare row\t16\t-\t-\n" +
      "Spare row\t17\t-\t-\n" +
      "Spare row\t18\t-\t-\n" +
      "Spare row\t19\t-\t-\n" +
      "Spare row\t20\t-\t-\n" +
      "Spare row\t21\t-\t-\n" +
      "Spare row\t22\t-\t-\n" +
      "Spare row\t23\t-\t-\n" +
      "Spare row\t24\t-\t-\n" +
      "Spare row\t25\t-\t-\n" +
      "Spare row\t26\t-\t-\n" +
      "Spare row\t27\t-\t-\n" +
      "Spare row\t28\t-\t-\n" +
      "Spare row\t29\t-\t-\n" +
      "Spare row\t30\t-\t-\n" +
      "Spare row\t31\t-\t-\n" +
      "Spare row\t32\t-\t-\n" +
      "Spare row\t33\t-\t-\n" +
      "Spare----------------------",
  },
];
