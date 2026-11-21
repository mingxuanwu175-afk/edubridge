/**
 * Synthetic D3 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./d3-gate-table.ts (D3_BOUNDARY_WORD_COUNTS); the gates are in
 * ./d3-boundary-gates.ts.
 *
 * B-D3-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const D3_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-D3-empty",
    text: "",
  },
  // WWW / EBI headings only: low-information side
  {
    id: "B-D3-www-ebi-headings",
    text:
      "Reflection\n" +
      "What went well (WWW):\n" +
      "Even better if (EBI):\n" +
      "Next time I would...",
  },
  // one word under the threshold: low-information side (twin of B-D3-25-words)
  {
    id: "B-D3-24-words",
    text:
      "I would make the lanyard clip metal with a screw lock, because 2 of the 4 testers lost their ID card when it opened.",
  },
  // exactly the threshold: the judge is called; changes only, no reason
  {
    id: "B-D3-25-words",
    text:
      "I would make the lanyard clip metal with a screw lock and paint the strap dark blue and also add a small pocket for coins.",
  },
  // the template page plus one student word: judge called, nothing may light
  {
    id: "B-D3-table-plus-one-line",
    text:
      "How could your product be improved?\n" +
      "Explain how your product could be improved. Use your testing and your evaluation to explain why.\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "1. Handle\t\t\n" +
      "2.\t\t",
  },
  // WWW strengths and an EBI that names no change, just over the threshold
  {
    id: "B-D3-strengths-only-short",
    text:
      "What went well (WWW):\n" +
      "The yo-yo spins for 12 seconds and 5 of 6 testers liked the colours.\n" +
      "Even better if (EBI):\n" +
      "Nothing, I am happy with it.",
  },
  // a C iv making change, just over the threshold
  {
    id: "B-D3-making-change-short",
    text:
      "During making I changed the handle from oak to pine because the school ran out of oak, and I used glue instead of screws because I had no time.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short improvement
  {
    id: "B-D3-zh-no-spaces",
    text: "测试时六个同学里只有两个能让溜溜球收回来，因为中间的缝隙太宽，绳子磨到木头。我会把垫片磨薄，让缝隙从四毫米变成两毫米半，再在内侧粘一圈薄橡胶。",
  },
  // the whole portfolio pasted, the D iii section is one vague line: only that section is read
  {
    id: "B-D3-whole-portfolio",
    text:
      "Criterion A\n" +
      "In my survey 14 of 20 students said their ID card falls off at least once a month.\n" +
      "Criterion B\n" +
      "Specification 3: the card must not fall off during a normal school day.\n" +
      "Criterion C\n" +
      "I changed the strap from cotton to nylon because the shop had no cotton tape left.\n" +
      "D i - Testing\n" +
      "Test\tResult\n" +
      "One-week wear\t2 of 4 lost their card when the clip opened\n" +
      "D ii - Evaluation\n" +
      "Specification 3 was not met because 2 of 4 testers lost their card.\n" +
      "D iii - Improvements\n" +
      "Next time I would make it better.\n" +
      "D iv - Impact\n" +
      "The receptionist says fewer students ask for new cards.",
  },
  // text as the PPT reader gives it (rows by line, cells by tab): a complete short improvement
  {
    id: "B-D3-pptx-extraction",
    text:
      "Improvements\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "Clip\t2 of 4 testers lost their card when the plastic clip opened\tUse a metal clip with a screw lock\n" +
      "1 photo on this slide (not read)",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the D iii section sits before the cut
  {
    id: "B-D3-20001-chars",
    text:
      "Design Project - Watering Can for the Primary School Garden\n" +
      "Criterion A: Inquiring and analysing\n" +
      "The primary school next to our school has a vegetable garden that Year 5 children look after. The watering cans they use are adult size, so the children spill a lot of water and some of them cannot lift a full can. I want to design a watering can that a 10 year old can carry and pour without spilling.\n" +
      "I measured the hands of 90 Year 5 children, interviewed the garden teacher, and tested two cans from a shop.\n" +
      "Appendix 1 - Hand measurements of 90 Year 5 children\n" +
      "Child\tHand width\tGrip\tLift\n" +
      "Child 1\thand width 67 mm\tgrip size 23 mm\tcan lift 5 litres\n" +
      "Child 2\thand width 74 mm\tgrip size 19 mm\tcan lift 4 litres\n" +
      "Child 3\thand width 63 mm\tgrip size 24 mm\tcan lift 3 litres\n" +
      "Child 4\thand width 70 mm\tgrip size 20 mm\tcan lift 2 litres\n" +
      "Child 5\thand width 77 mm\tgrip size 25 mm\tcan lift 5 litres\n" +
      "Child 6\thand width 66 mm\tgrip size 21 mm\tcan lift 4 litres\n" +
      "Child 7\thand width 73 mm\tgrip size 26 mm\tcan lift 3 litres\n" +
      "Child 8\thand width 62 mm\tgrip size 22 mm\tcan lift 2 litres\n" +
      "Child 9\thand width 69 mm\tgrip size 18 mm\tcan lift 5 litres\n" +
      "Child 10\thand width 76 mm\tgrip size 23 mm\tcan lift 4 litres\n" +
      "Child 11\thand width 65 mm\tgrip size 19 mm\tcan lift 3 litres\n" +
      "Child 12\thand width 72 mm\tgrip size 24 mm\tcan lift 2 litres\n" +
      "Child 13\thand width 61 mm\tgrip size 20 mm\tcan lift 5 litres\n" +
      "Child 14\thand width 68 mm\tgrip size 25 mm\tcan lift 4 litres\n" +
      "Child 15\thand width 75 mm\tgrip size 21 mm\tcan lift 3 litres\n" +
      "Child 16\thand width 64 mm\tgrip size 26 mm\tcan lift 2 litres\n" +
      "Child 17\thand width 71 mm\tgrip size 22 mm\tcan lift 5 litres\n" +
      "Child 18\thand width 60 mm\tgrip size 18 mm\tcan lift 4 litres\n" +
      "Child 19\thand width 67 mm\tgrip size 23 mm\tcan lift 3 litres\n" +
      "Child 20\thand width 74 mm\tgrip size 19 mm\tcan lift 2 litres\n" +
      "Child 21\thand width 63 mm\tgrip size 24 mm\tcan lift 5 litres\n" +
      "Child 22\thand width 70 mm\tgrip size 20 mm\tcan lift 4 litres\n" +
      "Child 23\thand width 77 mm\tgrip size 25 mm\tcan lift 3 litres\n" +
      "Child 24\thand width 66 mm\tgrip size 21 mm\tcan lift 2 litres\n" +
      "Child 25\thand width 73 mm\tgrip size 26 mm\tcan lift 5 litres\n" +
      "Child 26\thand width 62 mm\tgrip size 22 mm\tcan lift 4 litres\n" +
      "Child 27\thand width 69 mm\tgrip size 18 mm\tcan lift 3 litres\n" +
      "Child 28\thand width 76 mm\tgrip size 23 mm\tcan lift 2 litres\n" +
      "Child 29\thand width 65 mm\tgrip size 19 mm\tcan lift 5 litres\n" +
      "Child 30\thand width 72 mm\tgrip size 24 mm\tcan lift 4 litres\n" +
      "Child 31\thand width 61 mm\tgrip size 20 mm\tcan lift 3 litres\n" +
      "Child 32\thand width 68 mm\tgrip size 25 mm\tcan lift 2 litres\n" +
      "Child 33\thand width 75 mm\tgrip size 21 mm\tcan lift 5 litres\n" +
      "Child 34\thand width 64 mm\tgrip size 26 mm\tcan lift 4 litres\n" +
      "Child 35\thand width 71 mm\tgrip size 22 mm\tcan lift 3 litres\n" +
      "Child 36\thand width 60 mm\tgrip size 18 mm\tcan lift 2 litres\n" +
      "Child 37\thand width 67 mm\tgrip size 23 mm\tcan lift 5 litres\n" +
      "Child 38\thand width 74 mm\tgrip size 19 mm\tcan lift 4 litres\n" +
      "Child 39\thand width 63 mm\tgrip size 24 mm\tcan lift 3 litres\n" +
      "Child 40\thand width 70 mm\tgrip size 20 mm\tcan lift 2 litres\n" +
      "Child 41\thand width 77 mm\tgrip size 25 mm\tcan lift 5 litres\n" +
      "Child 42\thand width 66 mm\tgrip size 21 mm\tcan lift 4 litres\n" +
      "Child 43\thand width 73 mm\tgrip size 26 mm\tcan lift 3 litres\n" +
      "Child 44\thand width 62 mm\tgrip size 22 mm\tcan lift 2 litres\n" +
      "Child 45\thand width 69 mm\tgrip size 18 mm\tcan lift 5 litres\n" +
      "Child 46\thand width 76 mm\tgrip size 23 mm\tcan lift 4 litres\n" +
      "Child 47\thand width 65 mm\tgrip size 19 mm\tcan lift 3 litres\n" +
      "Child 48\thand width 72 mm\tgrip size 24 mm\tcan lift 2 litres\n" +
      "Child 49\thand width 61 mm\tgrip size 20 mm\tcan lift 5 litres\n" +
      "Child 50\thand width 68 mm\tgrip size 25 mm\tcan lift 4 litres\n" +
      "Child 51\thand width 75 mm\tgrip size 21 mm\tcan lift 3 litres\n" +
      "Child 52\thand width 64 mm\tgrip size 26 mm\tcan lift 2 litres\n" +
      "Child 53\thand width 71 mm\tgrip size 22 mm\tcan lift 5 litres\n" +
      "Child 54\thand width 60 mm\tgrip size 18 mm\tcan lift 4 litres\n" +
      "Child 55\thand width 67 mm\tgrip size 23 mm\tcan lift 3 litres\n" +
      "Child 56\thand width 74 mm\tgrip size 19 mm\tcan lift 2 litres\n" +
      "Child 57\thand width 63 mm\tgrip size 24 mm\tcan lift 5 litres\n" +
      "Child 58\thand width 70 mm\tgrip size 20 mm\tcan lift 4 litres\n" +
      "Child 59\thand width 77 mm\tgrip size 25 mm\tcan lift 3 litres\n" +
      "Child 60\thand width 66 mm\tgrip size 21 mm\tcan lift 2 litres\n" +
      "Child 61\thand width 73 mm\tgrip size 26 mm\tcan lift 5 litres\n" +
      "Child 62\thand width 62 mm\tgrip size 22 mm\tcan lift 4 litres\n" +
      "Child 63\thand width 69 mm\tgrip size 18 mm\tcan lift 3 litres\n" +
      "Child 64\thand width 76 mm\tgrip size 23 mm\tcan lift 2 litres\n" +
      "Child 65\thand width 65 mm\tgrip size 19 mm\tcan lift 5 litres\n" +
      "Child 66\thand width 72 mm\tgrip size 24 mm\tcan lift 4 litres\n" +
      "Child 67\thand width 61 mm\tgrip size 20 mm\tcan lift 3 litres\n" +
      "Child 68\thand width 68 mm\tgrip size 25 mm\tcan lift 2 litres\n" +
      "Child 69\thand width 75 mm\tgrip size 21 mm\tcan lift 5 litres\n" +
      "Child 70\thand width 64 mm\tgrip size 26 mm\tcan lift 4 litres\n" +
      "Child 71\thand width 71 mm\tgrip size 22 mm\tcan lift 3 litres\n" +
      "Child 72\thand width 60 mm\tgrip size 18 mm\tcan lift 2 litres\n" +
      "Child 73\thand width 67 mm\tgrip size 23 mm\tcan lift 5 litres\n" +
      "Child 74\thand width 74 mm\tgrip size 19 mm\tcan lift 4 litres\n" +
      "Child 75\thand width 63 mm\tgrip size 24 mm\tcan lift 3 litres\n" +
      "Child 76\thand width 70 mm\tgrip size 20 mm\tcan lift 2 litres\n" +
      "Child 77\thand width 77 mm\tgrip size 25 mm\tcan lift 5 litres\n" +
      "Child 78\thand width 66 mm\tgrip size 21 mm\tcan lift 4 litres\n" +
      "Child 79\thand width 73 mm\tgrip size 26 mm\tcan lift 3 litres\n" +
      "Child 80\thand width 62 mm\tgrip size 22 mm\tcan lift 2 litres\n" +
      "Child 81\thand width 69 mm\tgrip size 18 mm\tcan lift 5 litres\n" +
      "Child 82\thand width 76 mm\tgrip size 23 mm\tcan lift 4 litres\n" +
      "Child 83\thand width 65 mm\tgrip size 19 mm\tcan lift 3 litres\n" +
      "Child 84\thand width 72 mm\tgrip size 24 mm\tcan lift 2 litres\n" +
      "Child 85\thand width 61 mm\tgrip size 20 mm\tcan lift 5 litres\n" +
      "Child 86\thand width 68 mm\tgrip size 25 mm\tcan lift 4 litres\n" +
      "Child 87\thand width 75 mm\tgrip size 21 mm\tcan lift 3 litres\n" +
      "Child 88\thand width 64 mm\tgrip size 26 mm\tcan lift 2 litres\n" +
      "Child 89\thand width 71 mm\tgrip size 22 mm\tcan lift 5 litres\n" +
      "Child 90\thand width 60 mm\tgrip size 18 mm\tcan lift 4 litres\n" +
      "Appendix 2 - Making log\n" +
      "Day 1: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 2: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 3: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 4: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 5: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 6: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 7: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 8: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 9: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 10: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 11: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 12: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 13: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 14: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 15: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 16: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 17: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 18: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 19: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 20: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 21: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 22: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 23: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 24: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 25: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 26: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 27: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 28: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 29: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 30: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 31: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 32: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 33: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 34: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 35: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 36: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 37: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 38: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 39: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 40: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 41: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 42: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 43: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 44: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 45: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 46: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 47: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 48: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 49: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 50: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 51: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 52: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 53: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 54: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 55: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 56: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 57: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 58: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 59: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 60: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 61: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 62: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 63: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 64: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 65: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 66: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 67: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 68: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 69: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 70: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 71: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 72: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 73: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 74: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 75: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 76: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 77: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 78: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 79: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 80: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: small leak at the joint.\n" +
      "Day 81: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 82: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 83: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 84: worked on the spout and the rose for 25 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 85: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 86: worked on the spout and the rose for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 87: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 88: worked on the spout and the rose for 35 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 89: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 90: worked on the spout and the rose for 25 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Day 91: shaped the body from the plastic bottle for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 92: worked on the spout and the rose for 45 minutes; tested for leaks with the sink; note: no problem today.\n" +
      "Day 93: shaped the body from the plastic bottle for 25 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 94: worked on the spout and the rose for 35 minutes; sanded and checked the edges; note: no problem today.\n" +
      "Day 95: shaped the body from the plastic bottle for 45 minutes; sanded and checked the edges; note: small leak at the joint.\n" +
      "Appendix 3 - Interview with the garden teacher\n" +
      "Q: What goes wrong with the cans now? A: They are too heavy when full and the children tip them too fast, so the seedlings get flattened.\n" +
      "Q: How much water does one bed need? A: About 3 litres every second day in summer.\n" +
      "Q: Where are the cans kept? A: On a low shelf in the shed, so they must not be taller than 40 cm.\n" +
      "Criterion B: Developing ideas\n" +
      "Specification: 1. It must hold 2 litres. 2. A Year 5 child must be able to carry it full for 20 m. 3. The water must come out softly enough not to wash seeds out. 4. It must be under 40 cm tall.\n" +
      "I chose idea 3, a can made from a cut 2-litre bottle with a printed handle and spout, because it was the lightest.\n" +
      "Criterion C: Creating the solution\n" +
      "I followed my 8 lesson plan. In lesson 4 I changed the handle from wood to a 3D printed one because the workshop had no thin dowel left.\n" +
      "Criterion D: Evaluating\n" +
      "D i - Testing: 5 Year 5 children each carried the full can 20 m and watered a seed tray. I watched and asked them questions.\n" +
      "D ii - Evaluation: Specification 1 was met (2 litres). Specification 2 was partly met: 2 of 5 had to put it down once. Specification 3 was not met: 4 seeds were washed out. Specification 4 was met (34 cm).\n" +
      "D iii - How the watering can could be improved\n" +
      "Improvement\tWhy is it needed?\tHow will you do it?\n" +
      "Handle\t3 of the 5 children said the handle hurt their fingers when the can was full, and 2 had to put it down once.\tMake the handle 1 cm thicker and wrap it in foam pipe insulation, and move it 3 cm closer to the spout so the weight is balanced.\n" +
      "Spout\tThe water came out too hard and washed 4 seeds out of the seed tray (specification 3 not met).\tAdd a rose with 20 small holes to the end of the spout so the water comes out as a soft shower.\n" +
      "\n" +
      "Appendix 4 - Photos (not included in this text)\n" +
      "Photo 1: the can on the shed shelf. Photo 2: the seed tray after watering.\n" +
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
      "Spare row\t34\t-\t-\n" +
      "Spare row\t35\t-\t-\n" +
      "Spare row\t36\t-\t-\n" +
      "Spare row\t37\t-\t-\n" +
      "Spare row\t38\t-\t-\n" +
      "Spare row\t39\t-\t-\n" +
      "Spare row\t40\t-\t-\n" +
      "Spare row\t41\t-\t-\n" +
      "Spare row\t42\t-\t-\n" +
      "Spare row\t43\t-\t-\n" +
      "Spare row\t44\t-\t-\n" +
      "Spare row\t45\t-\t-\n" +
      "Spare row\t46\t-\t-\n" +
      "Spare row\t47\t-\t-\n" +
      "Spare row\t48\t-\t-\n" +
      "Spare row\t49\t-\t-\n" +
      "Spare row\t50\t-\t-\n" +
      "Spare row\t51\t-\t-\n" +
      "Spare row\t52\t-\t-\n" +
      "Spare row\t53\t-\t-\n" +
      "Spare row\t54\t-\t-\n" +
      "Spare row\t55\t-\t-\n" +
      "Spare row\t56\t-\t-\n" +
      "Spare row\t57\t-\t-\n" +
      "Spare row\t58\t-\t-\n" +
      "Spare row\t59\t-\t-\n" +
      "Spare row\t60\t-\t-\n" +
      "Spare row\t61\t-\t-\n" +
      "Spare row\t62\t-\t-\n" +
      "Spar",
  },
];
