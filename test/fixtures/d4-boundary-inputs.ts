/**
 * Synthetic D4 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./d4-gate-table.ts (D4_BOUNDARY_WORD_COUNTS); the gates are in
 * ./d4-boundary-gates.ts.
 *
 * B-D4-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const D4_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-D4-empty",
    text: "",
  },
  // the four printed headings only: low-information side
  {
    id: "B-D4-template-headings",
    text:
      "Impact on client:\n" +
      "Impact on target audience:\n" +
      "Positive impact:\n" +
      "Negative impact:",
  },
  // one word under the threshold: low-information side (twin of B-D4-25-words)
  {
    id: "B-D4-24-words",
    text:
      "My grandmother can now open her pill box by herself in the morning, and she does not have to wait for my aunt Rosa.",
  },
  // exactly the threshold: the judge is called; an impact and its audience, no cause
  {
    id: "B-D4-25-words",
    text:
      "My grandmother can now open her pill box by herself in the morning, and she does not have to wait for my aunt Rosa now.",
  },
  // the template prompt page plus two student words: judge called, nothing may light
  {
    id: "B-D4-prompts-plus-two-words",
    text:
      "Div: Describe the impact of the solution on the client/target audience\n" +
      "How will my solution impact the client/target audience?\n" +
      "What will they be able to do now that they could not do before?\n" +
      "Is there any negative impact? Who does it affect?\n" +
      "Explain why: which feature of your solution causes each impact? Use evidence from testing or feedback.\n" +
      "It helps.",
  },
  // generic_impact just over the threshold: praise words and 'she said it was useful'
  {
    id: "B-D4-generic-short",
    text:
      "The impact on my client was very positive. She said it was really useful and she likes it a lot. Overall my product had a good impact on her.",
  },
  // impact_on_designer just over the threshold
  {
    id: "B-D4-designer-only-short",
    text:
      "This project changed me a lot. I learned to solder, to use the laser cutter and to plan my time, and I am much more confident in the workshop now.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short impact
  {
    id: "B-D4-zh-no-spaces",
    text: "我的客户是住在隔壁的陈奶奶，她眼睛不好。用了我做的放大镜架以后，她每天早上能自己看完报纸，不用等孙子周末来读给她听。原因是支架把镜片固定在报纸上方十二厘米，她不用一直举着手。",
  },
  // a whole portfolio pasted: only the D iv section counts, and it is generic; the need is in A i
  {
    id: "B-D4-whole-portfolio-weak-D4",
    text:
      "My Design Portfolio - Large-Grip Cutlery\n" +
      "A i - The need: my grandfather has arthritis and cannot cut his own food; my grandmother cuts it for him.\n" +
      "A iv - Design brief: I will design a knife and fork with thick soft handles he can hold with his whole hand.\n" +
      "B i - Specification: handles at least 3 cm thick; total weight under 120 g each; safe to wash.\n" +
      "B iii - Chosen design: the foam handle design, because he chose it after holding all three models.\n" +
      "C i - Plan: 6 steps over 4 lessons; cut the foam, glue it, seal it, test it.\n" +
      "D ii - Evaluation: the cutlery met 4 of 5 specifications; it cannot go in the dishwasher.\n" +
      "D iii - Improvements: use silicone instead of foam so it can be washed in the machine.\n" +
      "D iv - Impact on the client\n" +
      "My client is my grandfather. The cutlery had a really good impact on him and it is very helpful.",
  },
  // a short slide in the PPT reader's shape (one row per line, cells by tab)
  {
    id: "B-D4-pptx-short",
    text:
      "Impact of my solution\n" +
      "Who\tWhat changes\tWhy\n" +
      "Year 7 students in their first week\tThey get to lessons on time without asking a teacher\tThe app shows a photo of every corner on the route",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the D4 section sits before the cut
  {
    id: "B-D4-20001-chars",
    text:
      "Design Project Portfolio - Picture Communication Board for Hillcrest Nursery\n" +
      "Grade 10 Design\n" +
      "\n" +
      "Criterion A i - The need\n" +
      "Some children in the Ladybird class cannot talk yet. When they need something they cry or pull the teacher's hand and the teacher has to guess. The teacher told me this happens about 15 times a day.\n" +
      "Criterion A ii - Research plan\n" +
      "I will observe the class for 3 mornings, interview both teachers and look at 3 existing communication boards.\n" +
      "Criterion A iii - Existing products\n" +
      "Board 1 (a shop board) has 40 small cartoon symbols. Board 2 is an app on a tablet. Board 3 is a fabric chart.\n" +
      "Criterion A iv - Design brief\n" +
      "I will design a wall board with large photo cards of real classroom objects that the children can point to.\n" +
      "\n" +
      "Criterion B i - Specification\n" +
      "The cards must be at least 10 cm wide. The board must hang no higher than 80 cm. It must survive being pulled.\n" +
      "Criterion B ii - Design ideas\n" +
      "Idea 1: a felt board. Idea 2: a magnetic board. Idea 3: a wooden frame with cards on wooden pegs.\n" +
      "Criterion B iii - Chosen design\n" +
      "I chose idea 3 because the teachers said magnets are not allowed near the youngest children.\n" +
      "Criterion B iv - Planning drawings\n" +
      "The frame is 120 cm by 60 cm, made of 9 mm MDF, with 24 wooden pegs.\n" +
      "\n" +
      "Criterion C i - Plan\n" +
      "Criterion C iv - Making log\n" +
      "Step 1\tLesson 1\tPrint the photo cards and laminate them\tPrinter, laminator\t27 min\n" +
      "Step 2\tLesson 1\tGlue the pegs with a 2 cm gap\tGlue gun\t34 min\n" +
      "Step 3\tLesson 2\tCheck every card can be pulled off and put back\tTimer\t41 min\n" +
      "Step 4\tLesson 2\tPaint the frame with child-safe paint\tBrush, paint\t23 min\n" +
      "Step 5\tLesson 2\tDrill the wall holes with the caretaker\tDrill, plugs\t30 min\n" +
      "Step 6\tLesson 3\tCut MDF to size and sand the edges\tSaw, sandpaper\t37 min\n" +
      "Step 7\tLesson 3\tPrint the photo cards and laminate them\tPrinter, laminator\t44 min\n" +
      "Step 8\tLesson 3\tGlue the pegs with a 2 cm gap\tGlue gun\t26 min\n" +
      "Step 9\tLesson 4\tCheck every card can be pulled off and put back\tTimer\t33 min\n" +
      "Step 10\tLesson 4\tPaint the frame with child-safe paint\tBrush, paint\t40 min\n" +
      "Step 11\tLesson 4\tDrill the wall holes with the caretaker\tDrill, plugs\t22 min\n" +
      "Step 12\tLesson 5\tCut MDF to size and sand the edges\tSaw, sandpaper\t29 min\n" +
      "Step 13\tLesson 5\tPrint the photo cards and laminate them\tPrinter, laminator\t36 min\n" +
      "Step 14\tLesson 5\tGlue the pegs with a 2 cm gap\tGlue gun\t43 min\n" +
      "Step 15\tLesson 6\tCheck every card can be pulled off and put back\tTimer\t25 min\n" +
      "Step 16\tLesson 6\tPaint the frame with child-safe paint\tBrush, paint\t32 min\n" +
      "Step 17\tLesson 6\tDrill the wall holes with the caretaker\tDrill, plugs\t39 min\n" +
      "Step 18\tLesson 7\tCut MDF to size and sand the edges\tSaw, sandpaper\t21 min\n" +
      "Step 19\tLesson 7\tPrint the photo cards and laminate them\tPrinter, laminator\t28 min\n" +
      "Step 20\tLesson 7\tGlue the pegs with a 2 cm gap\tGlue gun\t35 min\n" +
      "Step 21\tLesson 8\tCheck every card can be pulled off and put back\tTimer\t42 min\n" +
      "Step 22\tLesson 8\tPaint the frame with child-safe paint\tBrush, paint\t24 min\n" +
      "Step 23\tLesson 8\tDrill the wall holes with the caretaker\tDrill, plugs\t31 min\n" +
      "Step 24\tLesson 9\tCut MDF to size and sand the edges\tSaw, sandpaper\t38 min\n" +
      "Step 25\tLesson 9\tPrint the photo cards and laminate them\tPrinter, laminator\t20 min\n" +
      "Step 26\tLesson 9\tGlue the pegs with a 2 cm gap\tGlue gun\t27 min\n" +
      "Step 27\tLesson 10\tCheck every card can be pulled off and put back\tTimer\t34 min\n" +
      "Step 28\tLesson 10\tPaint the frame with child-safe paint\tBrush, paint\t41 min\n" +
      "Step 29\tLesson 10\tDrill the wall holes with the caretaker\tDrill, plugs\t23 min\n" +
      "Step 30\tLesson 11\tCut MDF to size and sand the edges\tSaw, sandpaper\t30 min\n" +
      "Step 31\tLesson 11\tPrint the photo cards and laminate them\tPrinter, laminator\t37 min\n" +
      "Step 32\tLesson 11\tGlue the pegs with a 2 cm gap\tGlue gun\t44 min\n" +
      "Step 33\tLesson 12\tCheck every card can be pulled off and put back\tTimer\t26 min\n" +
      "Step 34\tLesson 12\tPaint the frame with child-safe paint\tBrush, paint\t33 min\n" +
      "Step 35\tLesson 12\tDrill the wall holes with the caretaker\tDrill, plugs\t40 min\n" +
      "Step 36\tLesson 13\tCut MDF to size and sand the edges\tSaw, sandpaper\t22 min\n" +
      "Step 37\tLesson 13\tPrint the photo cards and laminate them\tPrinter, laminator\t29 min\n" +
      "Step 38\tLesson 13\tGlue the pegs with a 2 cm gap\tGlue gun\t36 min\n" +
      "Step 39\tLesson 14\tCheck every card can be pulled off and put back\tTimer\t43 min\n" +
      "Step 40\tLesson 14\tPaint the frame with child-safe paint\tBrush, paint\t25 min\n" +
      "Step 41\tLesson 14\tDrill the wall holes with the caretaker\tDrill, plugs\t32 min\n" +
      "Step 42\tLesson 15\tCut MDF to size and sand the edges\tSaw, sandpaper\t39 min\n" +
      "Step 43\tLesson 15\tPrint the photo cards and laminate them\tPrinter, laminator\t21 min\n" +
      "Step 44\tLesson 15\tGlue the pegs with a 2 cm gap\tGlue gun\t28 min\n" +
      "Step 45\tLesson 16\tCheck every card can be pulled off and put back\tTimer\t35 min\n" +
      "Step 46\tLesson 16\tPaint the frame with child-safe paint\tBrush, paint\t42 min\n" +
      "Step 47\tLesson 16\tDrill the wall holes with the caretaker\tDrill, plugs\t24 min\n" +
      "Step 48\tLesson 17\tCut MDF to size and sand the edges\tSaw, sandpaper\t31 min\n" +
      "Step 49\tLesson 17\tPrint the photo cards and laminate them\tPrinter, laminator\t38 min\n" +
      "Step 50\tLesson 17\tGlue the pegs with a 2 cm gap\tGlue gun\t20 min\n" +
      "Step 51\tLesson 18\tCheck every card can be pulled off and put back\tTimer\t27 min\n" +
      "Step 52\tLesson 18\tPaint the frame with child-safe paint\tBrush, paint\t34 min\n" +
      "Step 53\tLesson 18\tDrill the wall holes with the caretaker\tDrill, plugs\t41 min\n" +
      "Step 54\tLesson 19\tCut MDF to size and sand the edges\tSaw, sandpaper\t23 min\n" +
      "Step 55\tLesson 19\tPrint the photo cards and laminate them\tPrinter, laminator\t30 min\n" +
      "Step 56\tLesson 19\tGlue the pegs with a 2 cm gap\tGlue gun\t37 min\n" +
      "Step 57\tLesson 20\tCheck every card can be pulled off and put back\tTimer\t44 min\n" +
      "Step 58\tLesson 20\tPaint the frame with child-safe paint\tBrush, paint\t26 min\n" +
      "Step 59\tLesson 20\tDrill the wall holes with the caretaker\tDrill, plugs\t33 min\n" +
      "Step 60\tLesson 21\tCut MDF to size and sand the edges\tSaw, sandpaper\t40 min\n" +
      "Step 61\tLesson 21\tPrint the photo cards and laminate them\tPrinter, laminator\t22 min\n" +
      "Step 62\tLesson 21\tGlue the pegs with a 2 cm gap\tGlue gun\t29 min\n" +
      "Step 63\tLesson 22\tCheck every card can be pulled off and put back\tTimer\t36 min\n" +
      "Step 64\tLesson 22\tPaint the frame with child-safe paint\tBrush, paint\t43 min\n" +
      "Step 65\tLesson 22\tDrill the wall holes with the caretaker\tDrill, plugs\t25 min\n" +
      "Step 66\tLesson 23\tCut MDF to size and sand the edges\tSaw, sandpaper\t32 min\n" +
      "Step 67\tLesson 23\tPrint the photo cards and laminate them\tPrinter, laminator\t39 min\n" +
      "Step 68\tLesson 23\tGlue the pegs with a 2 cm gap\tGlue gun\t21 min\n" +
      "Step 69\tLesson 24\tCheck every card can be pulled off and put back\tTimer\t28 min\n" +
      "Step 70\tLesson 24\tPaint the frame with child-safe paint\tBrush, paint\t35 min\n" +
      "Step 71\tLesson 24\tDrill the wall holes with the caretaker\tDrill, plugs\t42 min\n" +
      "Step 72\tLesson 25\tCut MDF to size and sand the edges\tSaw, sandpaper\t24 min\n" +
      "Step 73\tLesson 25\tPrint the photo cards and laminate them\tPrinter, laminator\t31 min\n" +
      "Step 74\tLesson 25\tGlue the pegs with a 2 cm gap\tGlue gun\t38 min\n" +
      "Step 75\tLesson 26\tCheck every card can be pulled off and put back\tTimer\t20 min\n" +
      "Step 76\tLesson 26\tPaint the frame with child-safe paint\tBrush, paint\t27 min\n" +
      "Step 77\tLesson 26\tDrill the wall holes with the caretaker\tDrill, plugs\t34 min\n" +
      "Step 78\tLesson 27\tCut MDF to size and sand the edges\tSaw, sandpaper\t41 min\n" +
      "Step 79\tLesson 27\tPrint the photo cards and laminate them\tPrinter, laminator\t23 min\n" +
      "Step 80\tLesson 27\tGlue the pegs with a 2 cm gap\tGlue gun\t30 min\n" +
      "Step 81\tLesson 28\tCheck every card can be pulled off and put back\tTimer\t37 min\n" +
      "Step 82\tLesson 28\tPaint the frame with child-safe paint\tBrush, paint\t44 min\n" +
      "Step 83\tLesson 28\tDrill the wall holes with the caretaker\tDrill, plugs\t26 min\n" +
      "Step 84\tLesson 29\tCut MDF to size and sand the edges\tSaw, sandpaper\t33 min\n" +
      "Step 85\tLesson 29\tPrint the photo cards and laminate them\tPrinter, laminator\t40 min\n" +
      "Step 86\tLesson 29\tGlue the pegs with a 2 cm gap\tGlue gun\t22 min\n" +
      "Step 87\tLesson 30\tCheck every card can be pulled off and put back\tTimer\t29 min\n" +
      "Step 88\tLesson 30\tPaint the frame with child-safe paint\tBrush, paint\t36 min\n" +
      "Step 89\tLesson 30\tDrill the wall holes with the caretaker\tDrill, plugs\t43 min\n" +
      "Step 90\tLesson 31\tCut MDF to size and sand the edges\tSaw, sandpaper\t25 min\n" +
      "Step 91\tLesson 31\tPrint the photo cards and laminate them\tPrinter, laminator\t32 min\n" +
      "Step 92\tLesson 31\tGlue the pegs with a 2 cm gap\tGlue gun\t39 min\n" +
      "Step 93\tLesson 32\tCheck every card can be pulled off and put back\tTimer\t21 min\n" +
      "Step 94\tLesson 32\tPaint the frame with child-safe paint\tBrush, paint\t28 min\n" +
      "Step 95\tLesson 32\tDrill the wall holes with the caretaker\tDrill, plugs\t35 min\n" +
      "Step 96\tLesson 33\tCut MDF to size and sand the edges\tSaw, sandpaper\t42 min\n" +
      "Step 97\tLesson 33\tPrint the photo cards and laminate them\tPrinter, laminator\t24 min\n" +
      "Step 98\tLesson 33\tGlue the pegs with a 2 cm gap\tGlue gun\t31 min\n" +
      "Step 99\tLesson 34\tCheck every card can be pulled off and put back\tTimer\t38 min\n" +
      "Step 100\tLesson 34\tPaint the frame with child-safe paint\tBrush, paint\t20 min\n" +
      "Step 101\tLesson 34\tDrill the wall holes with the caretaker\tDrill, plugs\t27 min\n" +
      "Step 102\tLesson 35\tCut MDF to size and sand the edges\tSaw, sandpaper\t34 min\n" +
      "Step 103\tLesson 35\tPrint the photo cards and laminate them\tPrinter, laminator\t41 min\n" +
      "Step 104\tLesson 35\tGlue the pegs with a 2 cm gap\tGlue gun\t23 min\n" +
      "Step 105\tLesson 36\tCheck every card can be pulled off and put back\tTimer\t30 min\n" +
      "Step 106\tLesson 36\tPaint the frame with child-safe paint\tBrush, paint\t37 min\n" +
      "Step 107\tLesson 36\tDrill the wall holes with the caretaker\tDrill, plugs\t44 min\n" +
      "Step 108\tLesson 37\tCut MDF to size and sand the edges\tSaw, sandpaper\t26 min\n" +
      "Step 109\tLesson 37\tPrint the photo cards and laminate them\tPrinter, laminator\t33 min\n" +
      "Step 110\tLesson 37\tGlue the pegs with a 2 cm gap\tGlue gun\t40 min\n" +
      "Step 111\tLesson 38\tCheck every card can be pulled off and put back\tTimer\t22 min\n" +
      "Step 112\tLesson 38\tPaint the frame with child-safe paint\tBrush, paint\t29 min\n" +
      "Step 113\tLesson 38\tDrill the wall holes with the caretaker\tDrill, plugs\t36 min\n" +
      "Step 114\tLesson 39\tCut MDF to size and sand the edges\tSaw, sandpaper\t43 min\n" +
      "Step 115\tLesson 39\tPrint the photo cards and laminate them\tPrinter, laminator\t25 min\n" +
      "Step 116\tLesson 39\tGlue the pegs with a 2 cm gap\tGlue gun\t32 min\n" +
      "Step 117\tLesson 40\tCheck every card can be pulled off and put back\tTimer\t39 min\n" +
      "Step 118\tLesson 40\tPaint the frame with child-safe paint\tBrush, paint\t21 min\n" +
      "Step 119\tLesson 40\tDrill the wall holes with the caretaker\tDrill, plugs\t28 min\n" +
      "Step 120\tLesson 41\tCut MDF to size and sand the edges\tSaw, sandpaper\t35 min\n" +
      "Step 121\tLesson 41\tPrint the photo cards and laminate them\tPrinter, laminator\t42 min\n" +
      "Step 122\tLesson 41\tGlue the pegs with a 2 cm gap\tGlue gun\t24 min\n" +
      "Step 123\tLesson 42\tCheck every card can be pulled off and put back\tTimer\t31 min\n" +
      "Step 124\tLesson 42\tPaint the frame with child-safe paint\tBrush, paint\t38 min\n" +
      "Step 125\tLesson 42\tDrill the wall holes with the caretaker\tDrill, plugs\t20 min\n" +
      "Step 126\tLesson 43\tCut MDF to size and sand the edges\tSaw, sandpaper\t27 min\n" +
      "Step 127\tLesson 43\tPrint the photo cards and laminate them\tPrinter, laminator\t34 min\n" +
      "Step 128\tLesson 43\tGlue the pegs with a 2 cm gap\tGlue gun\t41 min\n" +
      "Step 129\tLesson 44\tCheck every card can be pulled off and put back\tTimer\t23 min\n" +
      "Step 130\tLesson 44\tPaint the frame with child-safe paint\tBrush, paint\t30 min\n" +
      "Step 131\tLesson 44\tDrill the wall holes with the caretaker\tDrill, plugs\t37 min\n" +
      "Step 132\tLesson 45\tCut MDF to size and sand the edges\tSaw, sandpaper\t44 min\n" +
      "Step 133\tLesson 45\tPrint the photo cards and laminate them\tPrinter, laminator\t26 min\n" +
      "Step 134\tLesson 45\tGlue the pegs with a 2 cm gap\tGlue gun\t33 min\n" +
      "Step 135\tLesson 46\tCheck every card can be pulled off and put back\tTimer\t40 min\n" +
      "Step 136\tLesson 46\tPaint the frame with child-safe paint\tBrush, paint\t22 min\n" +
      "Step 137\tLesson 46\tDrill the wall holes with the caretaker\tDrill, plugs\t29 min\n" +
      "Step 138\tLesson 47\tCut MDF to size and sand the edges\tSaw, sandpaper\t36 min\n" +
      "Step 139\tLesson 47\tPrint the photo cards and laminate them\tPrinter, laminator\t43 min\n" +
      "Step 140\tLesson 47\tGlue the pegs with a 2 cm gap\tGlue gun\t25 min\n" +
      "Step 141\tLesson 48\tCheck every card can be pulled off and put back\tTimer\t32 min\n" +
      "Step 142\tLesson 48\tPaint the frame with child-safe paint\tBrush, paint\t39 min\n" +
      "Step 143\tLesson 48\tDrill the wall holes with the caretaker\tDrill, plugs\t21 min\n" +
      "Step 144\tLesson 49\tCut MDF to size and sand the edges\tSaw, sandpaper\t28 min\n" +
      "Step 145\tLesson 49\tPrint the photo cards and laminate them\tPrinter, laminator\t35 min\n" +
      "Step 146\tLesson 49\tGlue the pegs with a 2 cm gap\tGlue gun\t42 min\n" +
      "Step 147\tLesson 50\tCheck every card can be pulled off and put back\tTimer\t24 min\n" +
      "Step 148\tLesson 50\tPaint the frame with child-safe paint\tBrush, paint\t31 min\n" +
      "Step 149\tLesson 50\tDrill the wall holes with the caretaker\tDrill, plugs\t38 min\n" +
      "Step 150\tLesson 51\tCut MDF to size and sand the edges\tSaw, sandpaper\t20 min\n" +
      "Step 151\tLesson 51\tPrint the photo cards and laminate them\tPrinter, laminator\t27 min\n" +
      "Step 152\tLesson 51\tGlue the pegs with a 2 cm gap\tGlue gun\t34 min\n" +
      "Step 153\tLesson 52\tCheck every card can be pulled off and put back\tTimer\t41 min\n" +
      "Step 154\tLesson 52\tPaint the frame with child-safe paint\tBrush, paint\t23 min\n" +
      "Step 155\tLesson 52\tDrill the wall holes with the caretaker\tDrill, plugs\t30 min\n" +
      "Step 156\tLesson 53\tCut MDF to size and sand the edges\tSaw, sandpaper\t37 min\n" +
      "Step 157\tLesson 53\tPrint the photo cards and laminate them\tPrinter, laminator\t44 min\n" +
      "Step 158\tLesson 53\tGlue the pegs with a 2 cm gap\tGlue gun\t26 min\n" +
      "Step 159\tLesson 54\tCheck every card can be pulled off and put back\tTimer\t33 min\n" +
      "Step 160\tLesson 54\tPaint the frame with child-safe paint\tBrush, paint\t40 min\n" +
      "Step 161\tLesson 54\tDrill the wall holes with the caretaker\tDrill, plugs\t22 min\n" +
      "Step 162\tLesson 55\tCut MDF to size and sand the edges\tSaw, sandpaper\t29 min\n" +
      "Step 163\tLesson 55\tPrint the photo cards and laminate them\tPrinter, laminator\t36 min\n" +
      "Step 164\tLesson 55\tGlue the pegs with a 2 cm gap\tGlue gun\t43 min\n" +
      "Step 165\tLesson 56\tCheck every card can be pulled off and put back\tTimer\t25 min\n" +
      "Step 166\tLesson 56\tPaint the frame with child-safe paint\tBrush, paint\t32 min\n" +
      "Step 167\tLesson 56\tDrill the wall holes with the caretaker\tDrill, plugs\t39 min\n" +
      "Step 168\tLesson 57\tCut MDF to size and sand the edges\tSaw, sandpaper\t21 min\n" +
      "Step 169\tLesson 57\tPrint the photo cards and laminate them\tPrinter, laminator\t28 min\n" +
      "Step 170\tLesson 57\tGlue the pegs with a 2 cm gap\tGlue gun\t35 min\n" +
      "Step 171\tLesson 58\tCheck every card can be pulled off and put back\tTimer\t42 min\n" +
      "Step 172\tLesson 58\tPaint the frame with child-safe paint\tBrush, paint\t24 min\n" +
      "Step 173\tLesson 58\tDrill the wall holes with the caretaker\tDrill, plugs\t31 min\n" +
      "Step 174\tLesson 59\tCut MDF to size and sand the edges\tSaw, sandpaper\t38 min\n" +
      "Step 175\tLesson 59\tPrint the photo cards and laminate them\tPrinter, laminator\t20 min\n" +
      "Step 176\tLesson 59\tGlue the pegs with a 2 cm gap\tGlue gun\t27 min\n" +
      "Step 177\tLesson 60\tCheck every card can be pulled off and put back\tTimer\t34 min\n" +
      "Step 178\tLesson 60\tPaint the frame with child-safe paint\tBrush, paint\t41 min\n" +
      "Step 179\tLesson 60\tDrill the wall holes with the caretaker\tDrill, plugs\t23 min\n" +
      "Step 180\tLesson 61\tCut MDF to size and sand the edges\tSaw, sandpaper\t30 min\n" +
      "Step 181\tLesson 61\tPrint the photo cards and laminate them\tPrinter, laminator\t37 min\n" +
      "Step 182\tLesson 61\tGlue the pegs with a 2 cm gap\tGlue gun\t44 min\n" +
      "Step 183\tLesson 62\tCheck every card can be pulled off and put back\tTimer\t26 min\n" +
      "Step 184\tLesson 62\tPaint the frame with child-safe paint\tBrush, paint\t33 min\n" +
      "Step 185\tLesson 62\tDrill the wall holes with the caretaker\tDrill, plugs\t40 min\n" +
      "Step 186\tLesson 63\tCut MDF to size and sand the edges\tSaw, sandpaper\t22 min\n" +
      "Step 187\tLesson 63\tPrint the photo cards and laminate them\tPrinter, laminator\t29 min\n" +
      "Step 188\tLesson 63\tGlue the pegs with a 2 cm gap\tGlue gun\t36 min\n" +
      "Step 189\tLesson 64\tCheck every card can be pulled off and put back\tTimer\t43 min\n" +
      "Step 190\tLesson 64\tPaint the frame with child-safe paint\tBrush, paint\t25 min\n" +
      "Step 191\tLesson 64\tDrill the wall holes with the caretaker\tDrill, plugs\t32 min\n" +
      "Step 192\tLesson 65\tCut MDF to size and sand the edges\tSaw, sandpaper\t39 min\n" +
      "Step 193\tLesson 65\tPrint the photo cards and laminate them\tPrinter, laminator\t21 min\n" +
      "Step 194\tLesson 65\tGlue the pegs with a 2 cm gap\tGlue gun\t28 min\n" +
      "Step 195\tLesson 66\tCheck every card can be pulled off and put back\tTimer\t35 min\n" +
      "Step 196\tLesson 66\tPaint the frame with child-safe paint\tBrush, paint\t42 min\n" +
      "Step 197\tLesson 66\tDrill the wall holes with the caretaker\tDrill, plugs\t24 min\n" +
      "Step 198\tLesson 67\tCut MDF to size and sand the edges\tSaw, sandpaper\t31 min\n" +
      "Step 199\tLesson 67\tPrint the photo cards and laminate them\tPrinter, laminator\t38 min\n" +
      "Step 200\tLesson 67\tGlue the pegs with a 2 cm gap\tGlue gun\t20 min\n" +
      "Step 201\tLesson 68\tCheck every card can be pulled off and put back\tTimer\t27 min\n" +
      "Step 202\tLesson 68\tPaint the frame with child-safe paint\tBrush, paint\t34 min\n" +
      "Step 203\tLesson 68\tDrill the wall holes with the caretaker\tDrill, plugs\t41 min\n" +
      "Step 204\tLesson 69\tCut MDF to size and sand the edges\tSaw, sandpaper\t23 min\n" +
      "Step 205\tLesson 69\tPrint the photo cards and laminate them\tPrinter, laminator\t30 min\n" +
      "Step 206\tLesson 69\tGlue the pegs with a 2 cm gap\tGlue gun\t37 min\n" +
      "Step 207\tLesson 70\tCheck every card can be pulled off and put back\tTimer\t44 min\n" +
      "Step 208\tLesson 70\tPaint the frame with child-safe paint\tBrush, paint\t26 min\n" +
      "Step 209\tLesson 70\tDrill the wall holes with the caretaker\tDrill, plugs\t33 min\n" +
      "Step 210\tLesson 71\tCut MDF to size and sand the edges\tSaw, sandpaper\t40 min\n" +
      "Step 211\tLesson 71\tPrint the photo cards and laminate them\tPrinter, laminator\t22 min\n" +
      "Step 212\tLesson 71\tGlue the pegs with a 2 cm gap\tGlue gun\t29 min\n" +
      "Step 213\tLesson 72\tCheck every card can be pulled off and put back\tTimer\t36 min\n" +
      "Step 214\tLesson 72\tPaint the frame with child-safe paint\tBrush, paint\t43 min\n" +
      "Step 215\tLesson 72\tDrill the wall holes with the caretaker\tDrill, plugs\t25 min\n" +
      "Step 216\tLesson 73\tCut MDF to size and sand the edges\tSaw, sandpaper\t32 min\n" +
      "Step 217\tLesson 73\tPrint the photo cards and laminate them\tPrinter, laminator\t39 min\n" +
      "Step 218\tLesson 73\tGlue the pegs with a 2 cm gap\tGlue gun\t21 min\n" +
      "Step 219\tLesson 74\tCheck every card can be pulled off and put back\tTimer\t28 min\n" +
      "\n" +
      "Criterion D i - Testing methods\n" +
      "I will count crying episodes about needs for one week before and one week after the board goes up.\n" +
      "Criterion D ii - Evaluation\n" +
      "The board met 5 of 6 specifications. The cards are 12 cm wide. The board hangs at 70 cm.\n" +
      "Criterion D iii - Improvements\n" +
      "Use tighter pegs, add a second board by the door, add cards for 'tired' and 'hurt'.\n" +
      "Criterion D iv - Impact on the client and target audience\n" +
      "My target audience is the 9 children in the Ladybird class at Hillcrest Nursery who do not talk yet, and their two teachers. The board has been on the wall for three weeks now. The children point to a card when they want something instead of crying until a teacher guesses. Ms Adair counted for me: in the first week before the board there were 15 crying episodes a day about needs, and in the third week with the board there were 4.\n" +
      "This is because the 24 photo cards are 12 cm wide and hang at 70 cm, the eye level of a three-year-old, and they show the real objects from the classroom, like the blue water cup and the toilet door, which the children already know. One negative impact is that the teachers now spend about 10 minutes every Friday putting back cards that children have pulled off, because a child can easily pull a card off its peg.\n" +
      "\n" +
      "Appendix - Photos of the board (not included in this text)\n" +
      "Photo 1: the empty frame. Photo 2: the board with all 24 cards. Photo 3: a child pointing to the water card.\n" +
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
      "Spar",
  },
];
