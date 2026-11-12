/**
 * Synthetic A4 boundary inputs: the edges of the 25-word threshold and of the brief templates, one
 * finding, a plan, Chinese with no spaces, the worst PPT shape, and the 20,000-character cap.
 * Invented text only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts
 * are the product tokenizer's, pinned in ./a4-gate-table.ts (A4_BOUNDARY_WORD_COUNTS); the gates are
 * in ./a4-boundary-gates.ts.
 *
 * B-A4-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const A4_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-A4-empty",
    text: "",
  },
  // W5H template headings only: low-information side
  {
    id: "B-A4-w5h-headings",
    text:
      "Design Brief\n" +
      "What:\n" +
      "Who:\n" +
      "Where:\n" +
      "When:\n" +
      "Why:\n" +
      "How:",
  },
  // one word under the threshold: low-information side (twin of B-A4-25-words)
  {
    id: "B-A4-24-words",
    text:
      "I will design a folding stool for the art room that is 62 cm high so students can sit at tall tables without leaning.",
  },
  // exactly the threshold: the judge is called; a brief and nothing else
  {
    id: "B-A4-25-words",
    text:
      "I will design a folding stool for the art room that is 62 cm high so students can sit at tall tables without leaning forward.",
  },
  // the W5H prompt page plus three student words: judge called, nothing may light
  {
    id: "B-A4-w5h-prompts-plus-one-line",
    text:
      "Design Brief\n" +
      "What are you going to design?\n" +
      "Who is it for?\n" +
      "Where will it be used?\n" +
      "Why is it needed?\n" +
      "How will it solve the problem?\n" +
      "Write your design brief in 3-5 sentences. Use the information from your research.\n" +
      "What: a stool",
  },
  // the heading and the three fill-in sentences without the instruction line: blanks only
  {
    id: "B-A4-fill-in-blank-only",
    text:
      "Design Brief\n" +
      "I will design a ____________ for ____________ because ____________.\n" +
      "It will solve the problem by ____________.\n" +
      "My research showed that ____________ (source: ____________).",
  },
  // one sourced finding and a brief, just over the threshold
  {
    id: "B-A4-one-finding-short",
    text:
      "From my survey of 10 classmates, 8 said their bag strap hurts their shoulder. I will design a padded strap cover that clips onto any bag.",
  },
  // a research plan only, just over the threshold
  {
    id: "B-A4-plan-only-short",
    text:
      "I will survey 20 students about their bag weight and I will test three straps from a shop to see which one hurts less after ten minutes.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short brief
  {
    id: "B-A4-zh-no-spaces",
    text: "我调查了班上十二个同学，有九个说中午饭已经凉了；我又测了普通饭盒，三小时后只有二十八度。所以饭盒要有双层隔热。我打算设计一个双层不锈钢保温饭盒，盖子加硅胶圈。",
  },
  // worst PPT shape: every table cell on its own line, no tabs
  {
    id: "B-A4-pptx-cells-without-tabs",
    text:
      "Research findings\n" +
      "Research\n" +
      "What I found\n" +
      "What it means\n" +
      "Survey of 9 families\n" +
      "7 throw away more than half of their herbs\n" +
      "the rack should keep them in water\n" +
      "Click to add text\n" +
      "My design brief\n" +
      "I will design a herb rack with water jars that hangs on the kitchen window.",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the A4 section sits before the cut
  {
    id: "B-A4-20001-chars",
    text:
      "MYP Design - Criterion A: Inquiring and analysing\n" +
      "Project: A better lost property system for our school\n" +
      "\n" +
      "A1 - Explaining and justifying the need\n" +
      "At our school, lost property is kept in one big plastic box outside the sports hall. When students lose something they have to dig through the whole box, which is full of jumpers, shirts and bottles that have been there for months. Many things are never collected, and at the end of each term the office gives them away. Students waste time looking, and parents have to buy the same things again. The people affected are students from Year 7 to Year 10 and the office staff who look after the box. This is important because it costs families money and it also takes time from the office staff every day.\n" +
      "\n" +
      "A2 - Research plan\n" +
      "Research question\tHow I will find out\tWhy I need to know\n" +
      "How often do students lose things, and what?\tsurvey of 60 students\tto know what the system must hold\n" +
      "How long do items stay in the box?\tkeep a log of the box for six weeks\tto know how big the system must be\n" +
      "How do other schools do it?\tlook at two other schools' websites and ask a friend at another school\tto get ideas\n" +
      "What does the office need?\tinterview the office manager\tthe system must be easy for them\n" +
      "\n" +
      "A3 - Analysis of existing products\n" +
      "Product 1: The current box. It is a 120-litre plastic storage box with no lid. It is cheap and easy to put things in, but everything is mixed together and the things at the bottom are never seen. There is no way to know when something was put in.\n" +
      "Product 2: A clothes rail with hangers, which my friend's school uses. Clothes can be seen easily, but small things like calculators and earphones have nowhere to go, and the rail takes a lot of space in the corridor.\n" +
      "Product 3: A shoe organiser with clear pockets that hangs on a door. Small items can be seen in the pockets, but it only has 24 pockets and bottles are too big for them.\n" +
      "Conclusion of the analysis: being able to SEE an item quickly is what makes students find it, and small items need a separate place from clothes.\n" +
      "\n" +
      "Appendix 1 - Survey answers (60 students, collected on paper in form time and typed up by me)\n" +
      "No.\tYear\tLost something this term?\tWhat\tWhere\tHow they got it back\tComments\n" +
      "1\tYear 8\tNo\t-\t-\t-\t\n" +
      "2\tYear 9\tYes\tsports shoes\tfield\tasked at the office\tsmall things fall to the bottom, it took two weeks\n" +
      "3\tYear 10\tYes\tpencil case\tcanteen\ta friend found it\tI looked but gave up after five minutes and my mum was annoyed\n" +
      "4\tYear 7\tNo\t-\t-\t-\t\n" +
      "5\tYear 8\tYes\tPE shirt\tart room\tit was in the box but I did not know\tI did not know where the box was but I found it in the end\n" +
      "6\tYear 9\tYes\thoodie\tlibrary\tasked a teacher\tI only found it because my friend saw it, please put things on hooks\n" +
      "7\tYear 10\tNo\t-\t-\t-\t\n" +
      "8\tYear 7\tYes\tcalculator\tsports hall\tnever found it\tthe clothes all look the same\n" +
      "9\tYear 8\tYes\tlibrary book\tmusic room\tasked at the office\tthere should be a list online - it would be nice to see things easily\n" +
      "10\tYear 9\tYes\tjumper\tfield\ta friend found it\tit smells a bit, it took two weeks\n" +
      "11\tYear 10\tNo\t-\t-\t-\t\n" +
      "12\tYear 7\tYes\twater bottle\tbus stop\tit was in the box but I did not know\tthe box is too full to see anything, maybe put the date on things\n" +
      "13\tYear 8\tYes\tlunchbox\tart room\tasked a teacher\tmy name was on it but nobody told me but I found it in the end\n" +
      "14\tYear 9\tNo\t-\t-\t-\t\n" +
      "15\tYear 10\tYes\tpencil case\tRoom 204\tnever found it\tI looked but gave up after five minutes so I bought a new one\n" +
      "16\tYear 7\tYes\tearphones\tsports hall\tasked at the office\tI think it got thrown away\n" +
      "17\tYear 8\tNo\t-\t-\t-\t\n" +
      "18\tYear 9\tYes\thoodie\tfield\tchecked the box by the hall\tI only found it because my friend saw it, it took two weeks\n" +
      "19\tYear 10\tYes\tcap\tcanteen\tit was in the box but I did not know\tI was late for class because I was looking and my mum was annoyed\n" +
      "20\tYear 7\tYes\tcalculator\tbus stop\tasked a teacher\tthe clothes all look the same, maybe put the date on things\n" +
      "21\tYear 8\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "22\tYear 9\tYes\tjumper\tlibrary\tnever found it\tit smells a bit, please put things on hooks\n" +
      "23\tYear 10\tYes\tumbrella\tRoom 204\tasked at the office\tit was under a lot of other stuff so I bought a new one\n" +
      "24\tYear 7\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "25\tYear 8\tYes\tlunchbox\tmusic room\tchecked the box by the hall\tmy name was on it but nobody told me - it would be nice to see things easily\n" +
      "26\tYear 9\tYes\tsports shoes\tfield\tit was in the box but I did not know\tsmall things fall to the bottom, it took two weeks\n" +
      "27\tYear 10\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "28\tYear 7\tYes\tearphones\tbus stop\twalked back and looked\tI think it got thrown away, maybe put the date on things\n" +
      "29\tYear 8\tYes\tPE shirt\tart room\tnever found it\tI did not know where the box was but I found it in the end\n" +
      "30\tYear 9\tYes\thoodie\tlibrary\tasked at the office\tI only found it because my friend saw it, please put things on hooks\n" +
      "31\tYear 10\tNo\t-\t-\t-\t\n" +
      "32\tYear 7\tYes\tcalculator\tsports hall\tchecked the box by the hall\tthe clothes all look the same\n" +
      "33\tYear 8\tYes\tlibrary book\tmusic room\tit was in the box but I did not know\tthere should be a list online - it would be nice to see things easily\n" +
      "34\tYear 9\tNo\t-\t-\t-\t\n" +
      "35\tYear 10\tYes\tumbrella\tcanteen\twalked back and looked\tit was under a lot of other stuff and my mum was annoyed\n" +
      "36\tYear 7\tYes\twater bottle\tbus stop\tnever found it\tthe box is too full to see anything, maybe put the date on things\n" +
      "37\tYear 8\tNo\t-\t-\t-\t\n" +
      "38\tYear 9\tYes\tsports shoes\tlibrary\ta friend found it\tsmall things fall to the bottom, please put things on hooks\n" +
      "39\tYear 10\tYes\tpencil case\tRoom 204\tchecked the box by the hall\tI looked but gave up after five minutes so I bought a new one\n" +
      "40\tYear 7\tYes\tearphones\tsports hall\tit was in the box but I did not know\tI think it got thrown away\n" +
      "41\tYear 8\tNo\t-\t-\t-\t\n" +
      "42\tYear 9\tYes\thoodie\tfield\twalked back and looked\tI only found it because my friend saw it, it took two weeks\n" +
      "43\tYear 10\tYes\tcap\tcanteen\tnever found it\tI was late for class because I was looking and my mum was annoyed\n" +
      "44\tYear 7\tNo\t-\t-\t-\t\n" +
      "45\tYear 8\tYes\tlibrary book\tart room\ta friend found it\tthere should be a list online but I found it in the end\n" +
      "46\tYear 9\tYes\tjumper\tlibrary\tchecked the box by the hall\tit smells a bit, please put things on hooks\n" +
      "47\tYear 10\tNo\t-\t-\t-\t\n" +
      "48\tYear 7\tYes\twater bottle\tsports hall\tasked a teacher\tthe box is too full to see anything\n" +
      "49\tYear 8\tYes\tlunchbox\tmusic room\twalked back and looked\tmy name was on it but nobody told me - it would be nice to see things easily\n" +
      "50\tYear 9\tYes\tsports shoes\tfield\tnever found it\tsmall things fall to the bottom, it took two weeks\n" +
      "51\tYear 10\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "52\tYear 7\tYes\tearphones\tbus stop\ta friend found it\tI think it got thrown away, maybe put the date on things\n" +
      "53\tYear 8\tYes\tPE shirt\tart room\tchecked the box by the hall\tI did not know where the box was but I found it in the end\n" +
      "54\tYear 9\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "55\tYear 10\tYes\tcap\tRoom 204\tasked a teacher\tI was late for class because I was looking so I bought a new one\n" +
      "56\tYear 7\tYes\tcalculator\tsports hall\twalked back and looked\tthe clothes all look the same\n" +
      "57\tYear 8\tNo\t-\t-\t-\tI keep my things in my locker\n" +
      "58\tYear 9\tYes\tjumper\tfield\tasked at the office\tit smells a bit, it took two weeks\n" +
      "59\tYear 10\tYes\tumbrella\tcanteen\ta friend found it\tit was under a lot of other stuff and my mum was annoyed\n" +
      "60\tYear 7\tYes\twater bottle\tbus stop\tchecked the box by the hall\tthe box is too full to see anything, maybe put the date on things\n" +
      "\n" +
      "Appendix 1b - The office's lost property sheet for this school year so far (copied from their clipboard with permission)\n" +
      "Week handed in\tItem\tColour\tName on it?\tCollected?\n" +
      "Week 1\tumbrella\tred\tno\tno\n" +
      "Week 1\tjumper\tyellow\tno\tno\n" +
      "Week 1\tlibrary book\twhite\tno\tyes\n" +
      "Week 1\tcalculator\tpink\tyes\tno\n" +
      "Week 1\tcap\tgrey\tno\tyes\n" +
      "Week 1\thoodie\tblue\tno\tno\n" +
      "Week 1\tPE shirt\tblack\tno\tyes\n" +
      "Week 1\tearphones\tgreen\tyes\tno\n" +
      "Week 2\tpencil case\tnavy\tno\tno\n" +
      "Week 2\tsports shoes\tred\tno\tyes\n" +
      "Week 2\tlunchbox\tyellow\tno\tno\n" +
      "Week 2\twater bottle\twhite\tyes\tyes\n" +
      "Week 2\tumbrella\tpink\tno\tno\n" +
      "Week 2\tjumper\tgrey\tno\tyes\n" +
      "Week 2\tlibrary book\tblue\tno\tno\n" +
      "Week 2\tcalculator\tblack\tyes\tno\n" +
      "Week 3\tcap\tgreen\tno\tyes\n" +
      "Week 3\thoodie\tnavy\tno\tno\n" +
      "Week 3\tPE shirt\tred\tno\tyes\n" +
      "Week 3\tearphones\tyellow\tyes\tno\n" +
      "Week 3\tpencil case\twhite\tno\tyes\n" +
      "Week 3\tsports shoes\tpink\tno\tno\n" +
      "Week 3\tlunchbox\tgrey\tno\tno\n" +
      "Week 3\twater bottle\tblue\tyes\tyes\n" +
      "Week 4\tumbrella\tblack\tno\tno\n" +
      "Week 4\tjumper\tgreen\tno\tyes\n" +
      "Week 4\tlibrary book\tnavy\tno\tno\n" +
      "Week 4\tcalculator\tred\tyes\tyes\n" +
      "Week 4\tcap\tyellow\tno\tno\n" +
      "Week 4\thoodie\twhite\tno\tno\n" +
      "Week 4\tPE shirt\tpink\tno\tyes\n" +
      "Week 4\tearphones\tgrey\tyes\tno\n" +
      "Week 5\tpencil case\tblue\tno\tyes\n" +
      "Week 5\tsports shoes\tblack\tno\tno\n" +
      "Week 5\tlunchbox\tgreen\tno\tyes\n" +
      "Week 5\twater bottle\tnavy\tyes\tno\n" +
      "Week 5\tumbrella\tred\tno\tno\n" +
      "Week 5\tjumper\tyellow\tno\tyes\n" +
      "Week 5\tlibrary book\twhite\tno\tno\n" +
      "Week 5\tcalculator\tpink\tyes\tyes\n" +
      "Week 6\tcap\tgrey\tno\tno\n" +
      "Week 6\thoodie\tblue\tno\tyes\n" +
      "Week 6\tPE shirt\tblack\tno\tno\n" +
      "Week 6\tearphones\tgreen\tyes\tno\n" +
      "Week 6\tpencil case\tnavy\tno\tyes\n" +
      "Week 6\tsports shoes\tred\tno\tno\n" +
      "Week 6\tlunchbox\tyellow\tno\tyes\n" +
      "Week 6\twater bottle\twhite\tyes\tno\n" +
      "Week 7\tumbrella\tpink\tno\tyes\n" +
      "Week 7\tjumper\tgrey\tno\tno\n" +
      "Week 7\tlibrary book\tblue\tno\tno\n" +
      "Week 7\tcalculator\tblack\tyes\tyes\n" +
      "Week 7\tcap\tgreen\tno\tno\n" +
      "Week 7\thoodie\tnavy\tno\tyes\n" +
      "Week 7\tPE shirt\tred\tno\tno\n" +
      "Week 7\tearphones\tyellow\tyes\tyes\n" +
      "Week 8\tpencil case\twhite\tno\tno\n" +
      "Week 8\tsports shoes\tpink\tno\tno\n" +
      "Week 8\tlunchbox\tgrey\tno\tyes\n" +
      "Week 8\twater bottle\tblue\tyes\tno\n" +
      "Week 8\tumbrella\tblack\tno\tyes\n" +
      "Week 8\tjumper\tgreen\tno\tno\n" +
      "Week 8\tlibrary book\tnavy\tno\tyes\n" +
      "Week 8\tcalculator\tred\tyes\tno\n" +
      "Week 9\tcap\tyellow\tno\tno\n" +
      "Week 9\thoodie\twhite\tno\tyes\n" +
      "Week 9\tPE shirt\tpink\tno\tno\n" +
      "Week 9\tearphones\tgrey\tyes\tyes\n" +
      "Week 9\tpencil case\tblue\tno\tno\n" +
      "Week 9\tsports shoes\tblack\tno\tyes\n" +
      "Week 9\tlunchbox\tgreen\tno\tno\n" +
      "Week 9\twater bottle\tnavy\tyes\tno\n" +
      "Week 10\tumbrella\tred\tno\tyes\n" +
      "Week 10\tjumper\tyellow\tno\tno\n" +
      "Week 10\tlibrary book\twhite\tno\tyes\n" +
      "Week 10\tcalculator\tpink\tyes\tno\n" +
      "Week 10\tcap\tgrey\tno\tyes\n" +
      "Week 10\thoodie\tblue\tno\tno\n" +
      "Week 10\tPE shirt\tblack\tno\tno\n" +
      "Week 10\tearphones\tgreen\tyes\tyes\n" +
      "Week 11\tpencil case\tnavy\tno\tno\n" +
      "Week 11\tsports shoes\tred\tno\tyes\n" +
      "Week 11\tlunchbox\tyellow\tno\tno\n" +
      "Week 11\twater bottle\twhite\tyes\tyes\n" +
      "Week 11\tumbrella\tpink\tno\tno\n" +
      "Week 11\tjumper\tgrey\tno\tno\n" +
      "Week 11\tlibrary book\tblue\tno\tyes\n" +
      "Week 11\tcalculator\tblack\tyes\tno\n" +
      "Week 12\tcap\tgreen\tno\tyes\n" +
      "Week 12\thoodie\tnavy\tno\tno\n" +
      "Week 12\tPE shirt\tred\tno\tyes\n" +
      "Week 12\tearphones\tyellow\tyes\tno\n" +
      "Week 12\tpencil case\twhite\tno\tno\n" +
      "Week 12\tsports shoes\tpink\tno\tyes\n" +
      "Week 12\tlunchbox\tgrey\tno\tno\n" +
      "Week 12\twater bottle\tblue\tyes\tyes\n" +
      "Week 13\tumbrella\tblack\tno\tno\n" +
      "Week 13\tjumper\tgreen\tno\tyes\n" +
      "Week 13\tlibrary book\tnavy\tno\tno\n" +
      "Week 13\tcalculator\tred\tyes\tno\n" +
      "Week 13\tcap\tyellow\tno\tyes\n" +
      "Week 13\thoodie\twhite\tno\tno\n" +
      "Week 13\tPE shirt\tpink\tno\tyes\n" +
      "Week 13\tearphones\tgrey\tyes\tno\n" +
      "Week 14\tpencil case\tblue\tno\tyes\n" +
      "Week 14\tsports shoes\tblack\tno\tno\n" +
      "Week 14\tlunchbox\tgreen\tno\tno\n" +
      "Week 14\twater bottle\tnavy\tyes\tyes\n" +
      "Week 14\tumbrella\tred\tno\tno\n" +
      "Week 14\tjumper\tyellow\tno\tyes\n" +
      "Week 14\tlibrary book\twhite\tno\tno\n" +
      "Week 14\tcalculator\tpink\tyes\tyes\n" +
      "Week 15\tcap\tgrey\tno\tno\n" +
      "Week 15\thoodie\tblue\tno\tno\n" +
      "Week 15\tPE shirt\tblack\tno\tyes\n" +
      "Week 15\tearphones\tgreen\tyes\tno\n" +
      "Week 15\tpencil case\tnavy\tno\tyes\n" +
      "Week 15\tsports shoes\tred\tno\tno\n" +
      "Week 15\tlunchbox\tyellow\tno\tyes\n" +
      "Week 15\twater bottle\twhite\tyes\tno\n" +
      "Week 16\tumbrella\tpink\tno\tno\n" +
      "Week 16\tjumper\tgrey\tno\tyes\n" +
      "Week 16\tlibrary book\tblue\tno\tno\n" +
      "Week 16\tcalculator\tblack\tyes\tyes\n" +
      "Week 16\tcap\tgreen\tno\tno\n" +
      "Week 16\thoodie\tnavy\tno\tyes\n" +
      "Week 16\tPE shirt\tred\tno\tno\n" +
      "Week 16\tearphones\tyellow\tyes\tno\n" +
      "Week 17\tpencil case\twhite\tno\tyes\n" +
      "Week 17\tsports shoes\tpink\tno\tno\n" +
      "Week 17\tlunchbox\tgrey\tno\tyes\n" +
      "Week 17\twater bottle\tblue\tyes\tno\n" +
      "Week 17\tumbrella\tblack\tno\tyes\n" +
      "Week 17\tjumper\tgreen\tno\tno\n" +
      "Week 17\tlibrary book\tnavy\tno\tno\n" +
      "Week 17\tcalculator\tred\tyes\tyes\n" +
      "Week 18\tcap\tyellow\tno\tno\n" +
      "Week 18\thoodie\twhite\tno\tyes\n" +
      "Week 18\tPE shirt\tpink\tno\tno\n" +
      "Week 18\tearphones\tgrey\tyes\tyes\n" +
      "Week 18\tpencil case\tblue\tno\tno\n" +
      "Week 18\tsports shoes\tblack\tno\tno\n" +
      "Week 18\tlunchbox\tgreen\tno\tyes\n" +
      "Week 18\twater bottle\tnavy\tyes\tno\n" +
      "Week 19\tumbrella\tred\tno\tyes\n" +
      "Week 19\tjumper\tyellow\tno\tno\n" +
      "Week 19\tlibrary book\twhite\tno\tyes\n" +
      "Week 19\tcalculator\tpink\tyes\tno\n" +
      "Week 19\tcap\tgrey\tno\tno\n" +
      "Week 19\thoodie\tblue\tno\tyes\n" +
      "Week 19\tPE shirt\tblack\tno\tno\n" +
      "Week 19\tearphones\tgreen\tyes\tyes\n" +
      "Week 20\tpencil case\tnavy\tno\tno\n" +
      "Week 20\tsports shoes\tred\tno\tyes\n" +
      "Week 20\tlunchbox\tyellow\tno\tno\n" +
      "Week 20\twater bottle\twhite\tyes\tno\n" +
      "Week 20\tumbrella\tpink\tno\tyes\n" +
      "Week 20\tjumper\tgrey\tno\tno\n" +
      "Week 20\tlibrary book\tblue\tno\tyes\n" +
      "Week 20\tcalculator\tblack\tyes\tno\n" +
      "Week 21\tcap\tgreen\tno\tyes\n" +
      "Week 21\thoodie\tnavy\tno\tno\n" +
      "Week 21\tPE shirt\tred\tno\tno\n" +
      "Week 21\tearphones\tyellow\tyes\tyes\n" +
      "Week 21\tpencil case\twhite\tno\tno\n" +
      "Week 21\tsports shoes\tpink\tno\tyes\n" +
      "Week 21\tlunchbox\tgrey\tno\tno\n" +
      "Week 21\twater bottle\tblue\tyes\tyes\n" +
      "Week 22\tumbrella\tblack\tno\tno\n" +
      "Week 22\tjumper\tgreen\tno\tno\n" +
      "Week 22\tlibrary book\tnavy\tno\tyes\n" +
      "Week 22\tcalculator\tred\tyes\tno\n" +
      "Week 22\tcap\tyellow\tno\tyes\n" +
      "Week 22\thoodie\twhite\tno\tno\n" +
      "Week 22\tPE shirt\tpink\tno\tyes\n" +
      "Week 22\tearphones\tgrey\tyes\tno\n" +
      "Week 23\tpencil case\tblue\tno\tno\n" +
      "Week 23\tsports shoes\tblack\tno\tyes\n" +
      "Week 23\tlunchbox\tgreen\tno\tno\n" +
      "Week 23\twater bottle\tnavy\tyes\tyes\n" +
      "Week 23\tumbrella\tred\tno\tno\n" +
      "Week 23\tjumper\tyellow\tno\tyes\n" +
      "Week 23\tlibrary book\twhite\tno\tno\n" +
      "Week 23\tcalculator\tpink\tyes\tno\n" +
      "Week 24\tcap\tgrey\tno\tyes\n" +
      "Week 24\thoodie\tblue\tno\tno\n" +
      "Week 24\tPE shirt\tblack\tno\tyes\n" +
      "Week 24\tearphones\tgreen\tyes\tno\n" +
      "Week 24\tpencil case\tnavy\tno\tyes\n" +
      "Week 24\tsports shoes\tred\tno\tno\n" +
      "Week 24\tlunchbox\tyellow\tno\tno\n" +
      "Week 24\twater bottle\twhite\tyes\tyes\n" +
      "Week 25\tumbrella\tpink\tno\tno\n" +
      "Week 25\tjumper\tgrey\tno\tyes\n" +
      "Week 25\tlibrary book\tblue\tno\tno\n" +
      "Week 25\tcalculator\tblack\tyes\tyes\n" +
      "Week 25\tcap\tgreen\tno\tno\n" +
      "Week 25\thoodie\tnavy\tno\tno\n" +
      "Week 25\tPE shirt\tred\tno\tyes\n" +
      "Week 25\tearphones\tyellow\tyes\tno\n" +
      "Week 26\tpencil case\twhite\tno\tyes\n" +
      "Week 26\tsports shoes\tpink\tno\tno\n" +
      "Week 26\tlunchbox\tgrey\tno\tyes\n" +
      "Week 26\twater bottle\tblue\tyes\tno\n" +
      "Week 26\tumbrella\tblack\tno\tno\n" +
      "Week 26\tjumper\tgreen\tno\tyes\n" +
      "Week 26\tlibrary book\tnavy\tno\tno\n" +
      "Week 26\tcalculator\tred\tyes\tyes\n" +
      "Week 27\tcap\tyellow\tno\tno\n" +
      "Week 27\thoodie\twhite\tno\tyes\n" +
      "Week 27\tPE shirt\tpink\tno\tno\n" +
      "Week 27\tearphones\tgrey\tyes\tno\n" +
      "Week 27\tpencil case\tblue\tno\tyes\n" +
      "Week 27\tsports shoes\tblack\tno\tno\n" +
      "Week 27\tlunchbox\tgreen\tno\tyes\n" +
      "Week 27\twater bottle\tnavy\tyes\tno\n" +
      "Week 28\tumbrella\tred\tno\tyes\n" +
      "Week 28\tjumper\tyellow\tno\tno\n" +
      "Week 28\tlibrary book\twhite\tno\tno\n" +
      "Week 28\tcalculator\tpink\tyes\tyes\n" +
      "Week 28\tcap\tgrey\tno\tno\n" +
      "Week 28\thoodie\tblue\tno\tyes\n" +
      "Week 28\tPE shirt\tblack\tno\tno\n" +
      "Week 28\tearphones\tgreen\tyes\tyes\n" +
      "Week 29\tpencil case\tnavy\tno\tno\n" +
      "Week 29\tsports shoes\tred\tno\tno\n" +
      "Week 29\tlunchbox\tyellow\tno\tyes\n" +
      "Week 29\twater bottle\twhite\tyes\tno\n" +
      "Week 29\tumbrella\tpink\tno\tyes\n" +
      "Week 29\tjumper\tgrey\tno\tno\n" +
      "Week 29\tlibrary book\tblue\tno\tyes\n" +
      "Week 29\tcalculator\tblack\tyes\tno\n" +
      "Week 30\tcap\tgreen\tno\tno\n" +
      "Week 30\thoodie\tnavy\tno\tyes\n" +
      "Week 30\tPE shirt\tred\tno\tno\n" +
      "Week 30\tearphones\tyellow\tyes\tyes\n" +
      "Week 30\tpencil case\twhite\tno\tno\n" +
      "Week 30\tsports shoes\tpink\tno\tyes\n" +
      "Week 30\tlunchbox\tgrey\tno\tno\n" +
      "Week 30\twater bottle\tblue\tyes\tno\n" +
      "Week 31\tumbrella\tblack\tno\tyes\n" +
      "Week 31\tjumper\tgreen\tno\tno\n" +
      "Week 31\tlibrary book\tnavy\tno\tyes\n" +
      "Week 31\tcalculator\tred\tyes\tno\n" +
      "Week 31\tcap\tyellow\tno\tyes\n" +
      "Week 31\thoodie\twhite\tno\tno\n" +
      "Week 31\tPE shirt\tpink\tno\tno\n" +
      "Week 31\tearphones\tgrey\tyes\tyes\n" +
      "Week 32\tpencil case\tblue\tno\tno\n" +
      "Week 32\tsports shoes\tblack\tno\tyes\n" +
      "Week 32\tlunchbox\tgreen\tno\tno\n" +
      "Week 32\twater bottle\tnavy\tyes\tyes\n" +
      "Week 32\tumbrella\tred\tno\tno\n" +
      "Week 32\tjumper\tyellow\tno\tno\n" +
      "Week 32\tlibrary book\twhite\tno\tyes\n" +
      "Week 32\tcalculator\tpink\tyes\tno\n" +
      "Week 33\tcap\tgrey\tno\tyes\n" +
      "Week 33\thoodie\tblue\tno\tno\n" +
      "Week 33\tPE shirt\tblack\tno\tyes\n" +
      "Week 33\tearphones\tgreen\tyes\tno\n" +
      "Week 33\tpencil case\tnavy\tno\tno\n" +
      "Week 33\tsports shoes\tred\tno\tyes\n" +
      "Week 33\tlunchbox\tyellow\tno\tno\n" +
      "Week 33\twater bottle\twhite\tyes\tyes\n" +
      "Week 34\tumbrella\tpink\tno\tno\n" +
      "Week 34\tjumper\tgrey\tno\tyes\n" +
      "Week 34\tlibrary book\tblue\tno\tno\n" +
      "Week 34\tcalculator\tblack\tyes\tno\n" +
      "Week 34\tcap\tgreen\tno\tyes\n" +
      "Week 34\thoodie\tnavy\tno\tno\n" +
      "Week 34\tPE shirt\tred\tno\tyes\n" +
      "Week 34\tearphones\tyellow\tyes\tno\n" +
      "Week 35\tpencil case\twhite\tno\tyes\n" +
      "Week 35\tsports shoes\tpink\tno\tno\n" +
      "Week 35\tlunchbox\tgrey\tno\tno\n" +
      "\n" +
      "Appendix 2 - Lost property box log (counted by me every day after school for six weeks)\n" +
      "Day\tItems added\tItems collected\tItems in the box at 3:30 pm\tNote\n" +
      "Week 1 Mon\t3\t1\t25\t\n" +
      "Week 1 Tue\t4\t2\t27\tbox was full, things on the floor\n" +
      "Week 1 Wed\t5\t3\t29\t\n" +
      "Week 1 Thu\t6\t4\t31\ttwo bottles leaked\n" +
      "Week 1 Fri\t7\t1\t37\t\n" +
      "Week 2 Mon\t8\t2\t43\tteacher moved the box to the office\n" +
      "Week 2 Tue\t3\t3\t43\t\n" +
      "Week 2 Wed\t4\t4\t43\t\n" +
      "Week 2 Thu\t5\t1\t47\tsomeone looked for 10 minutes and gave up\n" +
      "Week 2 Fri\t6\t2\t51\t\n" +
      "Week 3 Mon\t7\t3\t55\t\n" +
      "Week 3 Tue\t8\t4\t59\tbox was full, things on the floor\n" +
      "Week 3 Wed\t3\t1\t61\t\n" +
      "Week 3 Thu\t4\t2\t63\ttwo bottles leaked\n" +
      "Week 3 Fri\t5\t3\t65\t\n" +
      "Week 4 Mon\t6\t4\t67\tteacher moved the box to the office\n" +
      "Week 4 Tue\t7\t1\t73\t\n" +
      "Week 4 Wed\t8\t2\t79\t\n" +
      "Week 4 Thu\t3\t3\t79\tsomeone looked for 10 minutes and gave up\n" +
      "Week 4 Fri\t4\t4\t79\t\n" +
      "Week 5 Mon\t5\t1\t83\t\n" +
      "Week 5 Tue\t6\t2\t87\tbox was full, things on the floor\n" +
      "Week 5 Wed\t7\t3\t91\t\n" +
      "Week 5 Thu\t8\t4\t95\ttwo bottles leaked\n" +
      "Week 5 Fri\t3\t1\t97\t\n" +
      "Week 6 Mon\t4\t2\t99\tteacher moved the box to the office\n" +
      "Week 6 Tue\t5\t3\t101\t\n" +
      "Week 6 Wed\t6\t4\t103\t\n" +
      "Week 6 Thu\t7\t1\t109\tsomeone looked for 10 minutes and gave up\n" +
      "Week 6 Fri\t8\t2\t115\t\n" +
      "\n" +
      "Appendix 3 - Interview notes (office manager, 15 minutes, at lunch)\n" +
      "Q: How much time do you spend on lost property?\n" +
      "A: Around 20 minutes a day. Students come to ask if something was handed in and I have to go and look in the box with them.\n" +
      "Q: What happens to things nobody collects?\n" +
      "A: At the end of term we wash the clothes and give them to the second-hand uniform sale. Bottles and lunchboxes are thrown away.\n" +
      "Q: What would help you the most?\n" +
      "A: If students could look by themselves and I did not have to be there. Also if things had a date, so I know what is old.\n" +
      "Q: Is there space for something bigger?\n" +
      "A: There is the wall next to the office window, about two metres wide. Not the corridor, it is a fire exit.\n" +
      "\n" +
      "Appendix 4 - Other schools\n" +
      "My friend at another school said their lost property is on a rail in the reception, and every Friday the teachers announce what is there. Another school's website says that items with a name on them are returned to the student's form tutor the same day, and items without a name go into a box that is cleared every month.\n" +
      "\n" +
      "A4 - Design brief\n" +
      "Findings\n" +
      "1. From my survey of 60 students: 42 had lost at least one thing this term. The most common items were water bottles, PE shirts and jumpers. Many said they never found the item or did not know it was in the box.\n" +
      "2. From my six-week log of the box: more items go in than come out every week, so the box only gets fuller, and on the busiest days things were left on the floor next to it.\n" +
      "3. From the interview with the office manager: she spends about 20 minutes a day helping students search, and she does not know which items are old.\n" +
      "4. From my product analysis (A3): items that can be seen are found much faster, and small items need their own place.\n" +
      "What these findings mean for my design\n" +
      "Students do not find their things because they cannot see them, and the office cannot see how old they are. So my system must let every item be seen without digging, must keep small items apart from clothes, and must show the date each item arrived so old items can be cleared. It has to fit on the two-metre wall next to the office window, not in the corridor.\n" +
      "Design brief\n" +
      "I will design a wall-mounted lost property board for the wall next to the office window: a row of hooks for clothes along the top, clear pockets for small items underneath, and a shelf for bottles at the bottom. Each hook and pocket has a coloured clip for the week the item arrived, so students can find their things by looking instead of digging, and the office can clear one colour each month.\n" +
      "\n" +
      "Appendix 5 - Photos of the box (not included in this text)\n" +
      "Photo 1: the box on a Monday. Photo 2: the box on a Friday, with items on the floor. Photo 3: the wall next to the office window, measured with a tape: 2.05 m wide and 1.8 m high below the noticeboard.\n" +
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
      "Spare ro",
  },
];
