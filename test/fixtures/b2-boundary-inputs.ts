/**
 * Synthetic B2 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./b2-gate-table.ts (B2_BOUNDARY_WORD_COUNTS); the gates are in
 * ./b2-boundary-gates.ts.
 *
 * B-B2-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const B2_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-B2-empty",
    text: "",
  },
  // Idea 1/2/3 boxes only: low-information side
  {
    id: "B-B2-box-headings",
    text:
      "Design Ideas\n" +
      "Idea 1\n" +
      "Sketch here\n" +
      "Idea 2\n" +
      "Sketch here\n" +
      "Idea 3\n" +
      "Sketch here",
  },
  // one word under the threshold: low-information side (twin of B-B2-25-words)
  {
    id: "B-B2-24-words",
    text:
      "Idea 1 is a kite with two sticks and a tail. Idea 2: a soft kite with no sticks that the wind puffs up.",
  },
  // exactly the threshold: the judge is called; two ideas with features and no basis for making
  {
    id: "B-B2-25-words",
    text:
      "Idea 1 is a kite with two sticks and a tail. Idea 2: a soft kite with no sticks that the wind puffs up fully.",
  },
  // the whole template page plus two student words: judge called, nothing may light
  {
    id: "B-B2-template-plus-one-line",
    text:
      "Design Ideas\n" +
      "Draw at least three different design ideas. Annotate each sketch.\n" +
      "Idea 1\n" +
      "Sketch here\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Pros\tCons\n" +
      "Idea 2\n" +
      "Sketch here\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Pros\tCons\n" +
      "Idea 3\n" +
      "Sketch here\n" +
      "Annotate: materials, function, aesthetics, ergonomics\n" +
      "Pros\tCons\n" +
      "Feasibility\n" +
      "Feasibility - can you make this idea in the time you have, with the tools and materials in the workshop?\n" +
      "Idea 1: kite",
  },
  // a rating grid only, just over the threshold
  {
    id: "B-B2-ratings-short",
    text:
      "My ideas scored\n" +
      "\tIdea 1\tIdea 2\tIdea 3\n" +
      "Looks\t4/5\t2/5\t3/5\n" +
      "Cost\t5/5\t3/5\t4/5\n" +
      "Easy\tyes\tno\tyes\n" +
      "Idea 1 wins with 9 out of 10.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short ideas section
  {
    id: "B-B2-zh-no-spaces",
    text:
      "构想一是挂在树枝上的透明管子喂鸟器，底下有四个出食孔和两根栖木；构想二是插在地上的木托盘，盘底有排水孔；构想三是用吸盘贴在窗户上的小盒子。三个都用工作室的松木边角料和线锯，我七年级用过线锯，六节课做得完。",
  },
  // a whole portfolio pasted, the B2 section is labels only: B iii's features and making basis must not light B2
  {
    id: "B-B2-portfolio-only-B2-read",
    text:
      "Criterion A\n" +
      "A iv Design brief: I will design a rain gauge that the weather club can read from 2 m away.\n" +
      "Criterion B\n" +
      "B i Specification: 1. It must hold 100 mm of rain. 2. It must be made in 5 lessons on the laser cutter.\n" +
      "B ii Design ideas\n" +
      "Idea 1 (see sketch)\n" +
      "Idea 2 (see sketch)\n" +
      "B iii Chosen design: I chose idea 2, a clear tube with big numbers on a white back board. It meets spec 1 because the tube is 120 mm tall, and the laser cutter makes it in 2 lessons, which I have done.\n" +
      "Criterion C\n" +
      "C i Plan: lesson 1 cut the back board, lesson 2 glue the tube.",
  },
  // text as the PPT reader gives it: slide titles, a text box per line, table rows with tabs
  {
    id: "B-B2-pptx-reader-shape",
    text:
      "Design Ideas - Door Wedge\n" +
      "\n" +
      "Idea 1\n" +
      "Rubber wedge with a 20 cm tail you push with your foot\n" +
      "\n" +
      "Idea 2\n" +
      "Rice-filled fabric snake that holds the door by weight\n" +
      "\n" +
      "Idea\tMaterial\tTool\n" +
      "1\told car mat\tband saw\n" +
      "2\tcotton, rice\tsewing machine\n" +
      "\n" +
      "Both fit in 4 lessons; I used the band saw in Year 8.",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the B2 section sits before the cut
  {
    id: "B-B2-20001-chars",
    text:
      "Design Project - Bird Feeder for the School Garden\n" +
      "Criterion A: Inquiring and Analysing\n" +
      "A i - The problem\n" +
      "The school garden club wants more birds in the garden so the Year 5 classes can watch and count them for their science unit. At the moment there is one old feeder made from a milk carton. It fell down in the wind twice this term and squirrels eat most of the seeds before the birds get there. The garden club teacher asked our class to design a new feeder that works better and that the Year 5 students can fill themselves.\n" +
      "A ii - Research plan\n" +
      "I will watch the garden for 10 mornings and count the birds and squirrels at the old feeder. I will interview the garden club teacher. I will survey 20 Year 5 students about what they want to see. I will look at three feeders sold online.\n" +
      "Appendix 1 - Observation log (70 mornings, the old feeder)\n" +
      "Morning\tTime\tSmall birds\tPigeons\tSquirrels\tSeeds left (g)\tWeather\n" +
      "Day 1\t7:11\t10\t3\t1\t187\tcloudy\n" +
      "Day 2\t7:12\t8\t1\t2\t174\tlight rain\n" +
      "Day 3\t7:13\t6\t4\t3\t161\twindy\n" +
      "Day 4\t7:14\t4\t2\t0\t148\train\n" +
      "Day 5\t7:15\t11\t0\t1\t135\tsunny\n" +
      "Day 6\t7:16\t9\t3\t2\t122\tcloudy\n" +
      "Day 7\t7:17\t7\t1\t3\t109\twindy\n" +
      "Day 8\t7:18\t5\t4\t0\t96\tsunny\n" +
      "Day 9\t7:19\t3\t2\t1\t83\tlight rain\n" +
      "Day 10\t7:20\t10\t0\t2\t70\tsunny\n" +
      "Day 11\t7:21\t8\t3\t3\t57\tcloudy\n" +
      "Day 12\t7:22\t6\t1\t0\t194\tlight rain\n" +
      "Day 13\t7:23\t4\t4\t1\t181\twindy\n" +
      "Day 14\t7:24\t11\t2\t2\t168\train\n" +
      "Day 15\t7:25\t9\t0\t3\t155\tsunny\n" +
      "Day 16\t7:26\t7\t3\t0\t142\tcloudy\n" +
      "Day 17\t7:27\t5\t1\t1\t129\twindy\n" +
      "Day 18\t7:28\t3\t4\t2\t116\tsunny\n" +
      "Day 19\t7:29\t10\t2\t3\t103\tlight rain\n" +
      "Day 20\t7:30\t8\t0\t0\t90\tsunny\n" +
      "Day 21\t7:31\t6\t3\t1\t77\tcloudy\n" +
      "Day 22\t7:32\t4\t1\t2\t64\tlight rain\n" +
      "Day 23\t7:33\t11\t4\t3\t51\twindy\n" +
      "Day 24\t7:34\t9\t2\t0\t188\train\n" +
      "Day 25\t7:35\t7\t0\t1\t175\tsunny\n" +
      "Day 26\t7:36\t5\t3\t2\t162\tcloudy\n" +
      "Day 27\t7:37\t3\t1\t3\t149\twindy\n" +
      "Day 28\t7:38\t10\t4\t0\t136\tsunny\n" +
      "Day 29\t7:39\t8\t2\t1\t123\tlight rain\n" +
      "Day 30\t7:40\t6\t0\t2\t110\tsunny\n" +
      "Day 31\t7:41\t4\t3\t3\t97\tcloudy\n" +
      "Day 32\t7:42\t11\t1\t0\t84\tlight rain\n" +
      "Day 33\t7:43\t9\t4\t1\t71\twindy\n" +
      "Day 34\t7:44\t7\t2\t2\t58\train\n" +
      "Day 35\t7:45\t5\t0\t3\t195\tsunny\n" +
      "Day 36\t7:46\t3\t3\t0\t182\tcloudy\n" +
      "Day 37\t7:47\t10\t1\t1\t169\twindy\n" +
      "Day 38\t7:48\t8\t4\t2\t156\tsunny\n" +
      "Day 39\t7:49\t6\t2\t3\t143\tlight rain\n" +
      "Day 40\t7:10\t4\t0\t0\t130\tsunny\n" +
      "Day 41\t7:11\t11\t3\t1\t117\tcloudy\n" +
      "Day 42\t7:12\t9\t1\t2\t104\tlight rain\n" +
      "Day 43\t7:13\t7\t4\t3\t91\twindy\n" +
      "Day 44\t7:14\t5\t2\t0\t78\train\n" +
      "Day 45\t7:15\t3\t0\t1\t65\tsunny\n" +
      "Day 46\t7:16\t10\t3\t2\t52\tcloudy\n" +
      "Day 47\t7:17\t8\t1\t3\t189\twindy\n" +
      "Day 48\t7:18\t6\t4\t0\t176\tsunny\n" +
      "Day 49\t7:19\t4\t2\t1\t163\tlight rain\n" +
      "Day 50\t7:20\t11\t0\t2\t150\tsunny\n" +
      "Day 51\t7:21\t9\t3\t3\t137\tcloudy\n" +
      "Day 52\t7:22\t7\t1\t0\t124\tlight rain\n" +
      "Day 53\t7:23\t5\t4\t1\t111\twindy\n" +
      "Day 54\t7:24\t3\t2\t2\t98\train\n" +
      "Day 55\t7:25\t10\t0\t3\t85\tsunny\n" +
      "Day 56\t7:26\t8\t3\t0\t72\tcloudy\n" +
      "Day 57\t7:27\t6\t1\t1\t59\twindy\n" +
      "Day 58\t7:28\t4\t4\t2\t196\tsunny\n" +
      "Day 59\t7:29\t11\t2\t3\t183\tlight rain\n" +
      "Day 60\t7:30\t9\t0\t0\t170\tsunny\n" +
      "Day 61\t7:31\t7\t3\t1\t157\tcloudy\n" +
      "Day 62\t7:32\t5\t1\t2\t144\tlight rain\n" +
      "Day 63\t7:33\t3\t4\t3\t131\twindy\n" +
      "Day 64\t7:34\t10\t2\t0\t118\train\n" +
      "Day 65\t7:35\t8\t0\t1\t105\tsunny\n" +
      "Day 66\t7:36\t6\t3\t2\t92\tcloudy\n" +
      "Day 67\t7:37\t4\t1\t3\t79\twindy\n" +
      "Day 68\t7:38\t11\t4\t0\t66\tsunny\n" +
      "Day 69\t7:39\t9\t2\t1\t53\tlight rain\n" +
      "Day 70\t7:40\t7\t0\t2\t190\tsunny\n" +
      "Total small birds seen: about 250. Squirrels came on most mornings when it was not raining.\n" +
      "Appendix 2 - Survey of 40 Year 5 students\n" +
      "Student\tClass\tWants to see\tCan reach 1.5 m?\tWould fill it?\n" +
      "Ava\t5A\trobins\tno\tmaybe\n" +
      "Ben\t5B\tsparrows\tyes\tyes\n" +
      "Chloe\t5C\tany bird\tyes\tyes\n" +
      "Dev\t5D\tthe green ones\tyes\tmaybe\n" +
      "Ella\t5A\tpigeons\tyes\tyes\n" +
      "Finn\t5B\ta woodpecker\tno\tyes\n" +
      "Grace\t5C\tblue tits\tyes\tmaybe\n" +
      "Hugo\t5D\tfinches\tyes\tyes\n" +
      "Isla\t5A\trobins\tyes\tyes\n" +
      "Jay\t5B\tsparrows\tyes\tmaybe\n" +
      "Kira\t5C\tany bird\tno\tyes\n" +
      "Leo\t5D\tthe green ones\tyes\tyes\n" +
      "Mia\t5A\tpigeons\tyes\tmaybe\n" +
      "Noel\t5B\ta woodpecker\tyes\tyes\n" +
      "Olive\t5C\tblue tits\tyes\tyes\n" +
      "Pia\t5D\tfinches\tno\tmaybe\n" +
      "Quinn\t5A\trobins\tyes\tyes\n" +
      "Rory\t5B\tsparrows\tyes\tyes\n" +
      "Sana\t5C\tany bird\tyes\tmaybe\n" +
      "Theo\t5D\tthe green ones\tyes\tyes\n" +
      "Ava B\t5A\tpigeons\tno\tyes\n" +
      "Ben B\t5B\ta woodpecker\tyes\tmaybe\n" +
      "Chloe B\t5C\tblue tits\tyes\tyes\n" +
      "Dev B\t5D\tfinches\tyes\tyes\n" +
      "Ella B\t5A\trobins\tyes\tmaybe\n" +
      "Finn B\t5B\tsparrows\tno\tyes\n" +
      "Grace B\t5C\tany bird\tyes\tyes\n" +
      "Hugo B\t5D\tthe green ones\tyes\tmaybe\n" +
      "Isla B\t5A\tpigeons\tyes\tyes\n" +
      "Jay B\t5B\ta woodpecker\tyes\tyes\n" +
      "Kira B\t5C\tblue tits\tno\tmaybe\n" +
      "Leo B\t5D\tfinches\tyes\tyes\n" +
      "Mia B\t5A\trobins\tyes\tyes\n" +
      "Noel B\t5B\tsparrows\tyes\tmaybe\n" +
      "Olive B\t5C\tany bird\tyes\tyes\n" +
      "Pia B\t5D\tthe green ones\tno\tyes\n" +
      "Quinn B\t5A\tpigeons\tyes\tmaybe\n" +
      "Rory B\t5B\ta woodpecker\tyes\tyes\n" +
      "Sana B\t5C\tblue tits\tyes\tyes\n" +
      "Theo B\t5D\tfinches\tyes\tmaybe\n" +
      "32 of 40 can reach 1.5 m. 27 said they would fill the feeder every week.\n" +
      "Appendix 3 - Interview with the garden club teacher (notes)\n" +
      "Q: Where should the feeder go? A: Near the classroom windows, so the children can see it from inside. Not over the path, because seeds on the path make it slippery.\n" +
      "Q: What went wrong with the old one? A: The string broke in the wind and the squirrels climb down the string. The carton also went soft in the rain after about two weeks.\n" +
      "Q: What can the children do? A: They can pour seeds from a scoop. They should not need a ladder.\n" +
      "Q: Budget? A: About $20 from the garden club, and the workshop has wood offcuts.\n" +
      "Appendix 5 - School weather station data (copied from the science lab sheet)\n" +
      "Date\tMax wind (km/h)\tGust (km/h)\tRain (mm)\tTemp at 7 am (C)\tOld feeder still up?\n" +
      "1 Sep\t19\t32\t7\t17\tyes\n" +
      "2 Sep\t30\t49\t2\t20\tyes\n" +
      "3 Sep\t41\t20\t9\t23\tyes\n" +
      "4 Sep\t15\t37\t4\t15\tyes\n" +
      "5 Sep\t26\t54\t11\t18\tyes\n" +
      "6 Sep\t37\t25\t6\t21\tyes\n" +
      "7 Sep\t11\t42\t1\t24\tyes\n" +
      "8 Sep\t22\t59\t8\t16\tno\n" +
      "9 Sep\t33\t30\t3\t19\tyes\n" +
      "10 Sep\t44\t47\t10\t22\tyes\n" +
      "11 Sep\t18\t18\t5\t14\tyes\n" +
      "12 Sep\t29\t35\t0\t17\tyes\n" +
      "13 Sep\t40\t52\t7\t20\tyes\n" +
      "14 Sep\t14\t23\t2\t23\tyes\n" +
      "15 Sep\t25\t40\t9\t15\tyes\n" +
      "16 Sep\t36\t57\t4\t18\tno\n" +
      "17 Sep\t10\t28\t11\t21\tyes\n" +
      "18 Sep\t21\t45\t6\t24\tyes\n" +
      "19 Sep\t32\t16\t1\t16\tyes\n" +
      "20 Sep\t43\t33\t8\t19\tyes\n" +
      "21 Sep\t17\t50\t3\t22\tyes\n" +
      "22 Sep\t28\t21\t10\t14\tyes\n" +
      "23 Sep\t39\t38\t5\t17\tyes\n" +
      "24 Sep\t13\t55\t0\t20\tyes\n" +
      "25 Sep\t24\t26\t7\t23\tyes\n" +
      "26 Sep\t35\t43\t2\t15\tyes\n" +
      "27 Sep\t9\t60\t9\t18\tno\n" +
      "28 Sep\t20\t31\t4\t21\tyes\n" +
      "29 Sep\t31\t48\t11\t24\tyes\n" +
      "30 Sep\t42\t19\t6\t16\tyes\n" +
      "1 Oct\t16\t36\t1\t19\tyes\n" +
      "2 Oct\t27\t53\t8\t22\tyes\n" +
      "3 Oct\t38\t24\t3\t14\tyes\n" +
      "4 Oct\t12\t41\t10\t17\tyes\n" +
      "5 Oct\t23\t58\t5\t20\tno\n" +
      "6 Oct\t34\t29\t0\t23\tyes\n" +
      "7 Oct\t8\t46\t7\t15\tyes\n" +
      "8 Oct\t19\t17\t2\t18\tyes\n" +
      "9 Oct\t30\t34\t9\t21\tyes\n" +
      "10 Oct\t41\t51\t4\t24\tyes\n" +
      "11 Oct\t15\t22\t11\t16\tyes\n" +
      "12 Oct\t26\t39\t6\t19\tyes\n" +
      "13 Oct\t37\t56\t1\t22\tno\n" +
      "14 Oct\t11\t27\t8\t14\tyes\n" +
      "15 Oct\t22\t44\t3\t17\tyes\n" +
      "16 Oct\t33\t15\t10\t20\tyes\n" +
      "17 Oct\t44\t32\t5\t23\tyes\n" +
      "18 Oct\t18\t49\t0\t15\tyes\n" +
      "19 Oct\t29\t20\t7\t18\tyes\n" +
      "20 Oct\t40\t37\t2\t21\tyes\n" +
      "21 Oct\t14\t54\t9\t24\tyes\n" +
      "22 Oct\t25\t25\t4\t16\tyes\n" +
      "23 Oct\t36\t42\t11\t19\tyes\n" +
      "24 Oct\t10\t59\t6\t22\tno\n" +
      "25 Oct\t21\t30\t1\t14\tyes\n" +
      "26 Oct\t32\t47\t8\t17\tyes\n" +
      "27 Oct\t43\t18\t3\t20\tyes\n" +
      "28 Oct\t17\t35\t10\t23\tyes\n" +
      "29 Oct\t28\t52\t5\t15\tyes\n" +
      "30 Oct\t39\t23\t0\t18\tyes\n" +
      "1 Nov\t13\t40\t7\t21\tyes\n" +
      "2 Nov\t24\t57\t2\t24\tno\n" +
      "3 Nov\t35\t28\t9\t16\tyes\n" +
      "4 Nov\t9\t45\t4\t19\tyes\n" +
      "5 Nov\t20\t16\t11\t22\tyes\n" +
      "6 Nov\t31\t33\t6\t14\tyes\n" +
      "7 Nov\t42\t50\t1\t17\tyes\n" +
      "8 Nov\t16\t21\t8\t20\tyes\n" +
      "9 Nov\t27\t38\t3\t23\tyes\n" +
      "10 Nov\t38\t55\t10\t15\tyes\n" +
      "11 Nov\t12\t26\t5\t18\tyes\n" +
      "12 Nov\t23\t43\t0\t21\tyes\n" +
      "13 Nov\t34\t60\t7\t24\tno\n" +
      "14 Nov\t8\t31\t2\t16\tyes\n" +
      "15 Nov\t19\t48\t9\t19\tyes\n" +
      "16 Nov\t30\t19\t4\t22\tyes\n" +
      "17 Nov\t41\t36\t11\t14\tyes\n" +
      "18 Nov\t15\t53\t6\t17\tyes\n" +
      "19 Nov\t26\t24\t1\t20\tyes\n" +
      "20 Nov\t37\t41\t8\t23\tyes\n" +
      "21 Nov\t11\t58\t3\t15\tno\n" +
      "22 Nov\t22\t29\t10\t18\tyes\n" +
      "23 Nov\t33\t46\t5\t21\tyes\n" +
      "24 Nov\t44\t17\t0\t24\tyes\n" +
      "25 Nov\t18\t34\t7\t16\tyes\n" +
      "26 Nov\t29\t51\t2\t19\tyes\n" +
      "27 Nov\t40\t22\t9\t22\tyes\n" +
      "28 Nov\t14\t39\t4\t14\tyes\n" +
      "29 Nov\t25\t56\t11\t17\tno\n" +
      "30 Nov\t36\t27\t6\t20\tyes\n" +
      "1 Dec\t10\t44\t1\t23\tyes\n" +
      "2 Dec\t21\t15\t8\t15\tyes\n" +
      "3 Dec\t32\t32\t3\t18\tyes\n" +
      "4 Dec\t43\t49\t10\t21\tyes\n" +
      "5 Dec\t17\t20\t5\t24\tyes\n" +
      "6 Dec\t28\t37\t0\t16\tyes\n" +
      "7 Dec\t39\t54\t7\t19\tyes\n" +
      "8 Dec\t13\t25\t2\t22\tyes\n" +
      "9 Dec\t24\t42\t9\t14\tyes\n" +
      "10 Dec\t35\t59\t4\t17\tno\n" +
      "11 Dec\t9\t30\t11\t20\tyes\n" +
      "12 Dec\t20\t47\t6\t23\tyes\n" +
      "13 Dec\t31\t18\t1\t15\tyes\n" +
      "14 Dec\t42\t35\t8\t18\tyes\n" +
      "15 Dec\t16\t52\t3\t21\tyes\n" +
      "16 Dec\t27\t23\t10\t24\tyes\n" +
      "17 Dec\t38\t40\t5\t16\tyes\n" +
      "18 Dec\t12\t57\t0\t19\tno\n" +
      "19 Dec\t23\t28\t7\t22\tyes\n" +
      "20 Dec\t34\t45\t2\t14\tyes\n" +
      "21 Dec\t8\t16\t9\t17\tyes\n" +
      "22 Dec\t19\t33\t4\t20\tyes\n" +
      "23 Dec\t30\t50\t11\t23\tyes\n" +
      "24 Dec\t41\t21\t6\t15\tyes\n" +
      "25 Dec\t15\t38\t1\t18\tyes\n" +
      "26 Dec\t26\t55\t8\t21\tyes\n" +
      "27 Dec\t37\t26\t3\t24\tyes\n" +
      "28 Dec\t11\t43\t10\t16\tyes\n" +
      "29 Dec\t22\t60\t5\t19\tno\n" +
      "30 Dec\t33\t31\t0\t22\tyes\n" +
      "1 Jan\t44\t48\t7\t14\tyes\n" +
      "2 Jan\t18\t19\t2\t17\tyes\n" +
      "3 Jan\t29\t36\t9\t20\tyes\n" +
      "4 Jan\t40\t53\t4\t23\tyes\n" +
      "5 Jan\t14\t24\t11\t15\tyes\n" +
      "6 Jan\t25\t41\t6\t18\tyes\n" +
      "7 Jan\t36\t58\t1\t21\tno\n" +
      "8 Jan\t10\t29\t8\t24\tyes\n" +
      "9 Jan\t21\t46\t3\t16\tyes\n" +
      "10 Jan\t32\t17\t10\t19\tyes\n" +
      "11 Jan\t43\t34\t5\t22\tyes\n" +
      "12 Jan\t17\t51\t0\t14\tyes\n" +
      "13 Jan\t28\t22\t7\t17\tyes\n" +
      "14 Jan\t39\t39\t2\t20\tyes\n" +
      "15 Jan\t13\t56\t9\t23\tno\n" +
      "16 Jan\t24\t27\t4\t15\tyes\n" +
      "17 Jan\t35\t44\t11\t18\tyes\n" +
      "18 Jan\t9\t15\t6\t21\tyes\n" +
      "19 Jan\t20\t32\t1\t24\tyes\n" +
      "20 Jan\t31\t49\t8\t16\tyes\n" +
      "21 Jan\t42\t20\t3\t19\tyes\n" +
      "22 Jan\t16\t37\t10\t22\tyes\n" +
      "23 Jan\t27\t54\t5\t14\tyes\n" +
      "24 Jan\t38\t25\t0\t17\tyes\n" +
      "25 Jan\t12\t42\t7\t20\tyes\n" +
      "26 Jan\t23\t59\t2\t23\tno\n" +
      "27 Jan\t34\t30\t9\t15\tyes\n" +
      "28 Jan\t8\t47\t4\t18\tyes\n" +
      "29 Jan\t19\t18\t11\t21\tyes\n" +
      "30 Jan\t30\t35\t6\t24\tyes\n" +
      "1 Feb\t41\t52\t1\t16\tyes\n" +
      "2 Feb\t15\t23\t8\t19\tyes\n" +
      "3 Feb\t26\t40\t3\t22\tyes\n" +
      "4 Feb\t37\t57\t10\t14\tno\n" +
      "5 Feb\t11\t28\t5\t17\tyes\n" +
      "6 Feb\t22\t45\t0\t20\tyes\n" +
      "7 Feb\t33\t16\t7\t23\tyes\n" +
      "8 Feb\t44\t33\t2\t15\tyes\n" +
      "9 Feb\t18\t50\t9\t18\tyes\n" +
      "10 Feb\t29\t21\t4\t21\tyes\n" +
      "11 Feb\t40\t38\t11\t24\tyes\n" +
      "12 Feb\t14\t55\t6\t16\tyes\n" +
      "13 Feb\t25\t26\t1\t19\tyes\n" +
      "14 Feb\t36\t43\t8\t22\tyes\n" +
      "15 Feb\t10\t60\t3\t14\tno\n" +
      "16 Feb\t21\t31\t10\t17\tyes\n" +
      "17 Feb\t32\t48\t5\t20\tyes\n" +
      "18 Feb\t43\t19\t0\t23\tyes\n" +
      "19 Feb\t17\t36\t7\t15\tyes\n" +
      "20 Feb\t28\t53\t2\t18\tyes\n" +
      "21 Feb\t39\t24\t9\t21\tyes\n" +
      "22 Feb\t13\t41\t4\t24\tyes\n" +
      "23 Feb\t24\t58\t11\t16\tno\n" +
      "24 Feb\t35\t29\t6\t19\tyes\n" +
      "25 Feb\t9\t46\t1\t22\tyes\n" +
      "26 Feb\t20\t17\t8\t14\tyes\n" +
      "27 Feb\t31\t34\t3\t17\tyes\n" +
      "28 Feb\t42\t51\t10\t20\tyes\n" +
      "29 Feb\t16\t22\t5\t23\tyes\n" +
      "30 Feb\t27\t39\t0\t15\tyes\n" +
      "The old feeder came down on the days with gusts over 55 km/h.\n" +
      "Appendix 6 - My journal\n" +
      "Week 1: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 2: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 3: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 4: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 5: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 6: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 7: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 8: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 9: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 10: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 11: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 12: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 13: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 14: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 15: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 16: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 17: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 18: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 19: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 20: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 21: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 22: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 23: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 24: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 25: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 26: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 27: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 28: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 29: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 30: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Week 31: I talked to the garden club teacher after school. She showed me where the old feeder was hung and the broken string.\n" +
      "Week 32: We did the survey with two Year 5 classes. Some of them drew birds on the back of the paper, which was funny.\n" +
      "Week 33: I looked at feeders online and wrote notes about them. Most of the cheap ones are plastic and the reviews say they crack.\n" +
      "Week 34: I measured how high the Year 5 students can reach. The smallest one could reach 1.45 m standing on her toes.\n" +
      "Week 35: Our teacher checked my research plan and said I should count the seeds that are left, not just the birds.\n" +
      "Week 36: I watched the garden before school and wrote down the birds. It was cold and only a few came, mostly sparrows.\n" +
      "Appendix 7 - Seed test at the old feeder\n" +
      "Test\tSeed mix\tPut in (g)\tLeft after 1 day (g)\tEaten by\tSpilled on the ground (g)\n" +
      "Test 1\tmixed wild bird seed\t200\t63\tsmall birds and pigeons\t9\n" +
      "Test 2\tpeanuts\t200\t86\tpigeons\t18\n" +
      "Test 3\tnyjer\t200\t109\tnot sure\t27\n" +
      "Test 4\toats and raisins\t200\t132\tsquirrels\t1\n" +
      "Test 5\tsunflower hearts\t200\t155\tsmall birds\t10\n" +
      "Test 6\tmixed wild bird seed\t200\t178\tsmall birds and pigeons\t19\n" +
      "Test 7\tpeanuts\t200\t51\tpigeons\t28\n" +
      "Test 8\tnyjer\t200\t74\tnot sure\t2\n" +
      "Test 9\toats and raisins\t200\t97\tsquirrels\t11\n" +
      "Test 10\tsunflower hearts\t200\t120\tsmall birds\t20\n" +
      "Test 11\tmixed wild bird seed\t200\t143\tsmall birds and pigeons\t29\n" +
      "Test 12\tpeanuts\t200\t166\tpigeons\t3\n" +
      "Test 13\tnyjer\t200\t189\tnot sure\t12\n" +
      "Test 14\toats and raisins\t200\t62\tsquirrels\t21\n" +
      "Test 15\tsunflower hearts\t200\t85\tsmall birds\t30\n" +
      "Test 16\tmixed wild bird seed\t200\t108\tsmall birds and pigeons\t4\n" +
      "Test 17\tpeanuts\t200\t131\tpigeons\t13\n" +
      "Test 18\tnyjer\t200\t154\tnot sure\t22\n" +
      "Test 19\toats and raisins\t200\t177\tsquirrels\t31\n" +
      "Test 20\tsunflower hearts\t200\t50\tsmall birds\t5\n" +
      "Test 21\tmixed wild bird seed\t200\t73\tsmall birds and pigeons\t14\n" +
      "Test 22\tpeanuts\t200\t96\tpigeons\t23\n" +
      "Test 23\tnyjer\t200\t119\tnot sure\t32\n" +
      "Test 24\toats and raisins\t200\t142\tsquirrels\t6\n" +
      "Test 25\tsunflower hearts\t200\t165\tsmall birds\t15\n" +
      "Test 26\tmixed wild bird seed\t200\t188\tsmall birds and pigeons\t24\n" +
      "Test 27\tpeanuts\t200\t61\tpigeons\t33\n" +
      "Test 28\tnyjer\t200\t84\tnot sure\t7\n" +
      "Test 29\toats and raisins\t200\t107\tsquirrels\t16\n" +
      "Test 30\tsunflower hearts\t200\t130\tsmall birds\t25\n" +
      "Test 31\tmixed wild bird seed\t200\t153\tsmall birds and pigeons\t34\n" +
      "Test 32\tpeanuts\t200\t176\tpigeons\t8\n" +
      "Test 33\tnyjer\t200\t49\tnot sure\t17\n" +
      "Test 34\toats and raisins\t200\t72\tsquirrels\t26\n" +
      "Test 35\tsunflower hearts\t200\t95\tsmall birds\t0\n" +
      "Test 36\tmixed wild bird seed\t200\t118\tsmall birds and pigeons\t9\n" +
      "Test 37\tpeanuts\t200\t141\tpigeons\t18\n" +
      "Test 38\tnyjer\t200\t164\tnot sure\t27\n" +
      "Test 39\toats and raisins\t200\t187\tsquirrels\t1\n" +
      "Test 40\tsunflower hearts\t200\t60\tsmall birds\t10\n" +
      "Test 41\tmixed wild bird seed\t200\t83\tsmall birds and pigeons\t19\n" +
      "Test 42\tpeanuts\t200\t106\tpigeons\t28\n" +
      "Test 43\tnyjer\t200\t129\tnot sure\t2\n" +
      "Test 44\toats and raisins\t200\t152\tsquirrels\t11\n" +
      "Test 45\tsunflower hearts\t200\t175\tsmall birds\t20\n" +
      "Test 46\tmixed wild bird seed\t200\t48\tsmall birds and pigeons\t29\n" +
      "Test 47\tpeanuts\t200\t71\tpigeons\t3\n" +
      "Test 48\tnyjer\t200\t94\tnot sure\t12\n" +
      "Test 49\toats and raisins\t200\t117\tsquirrels\t21\n" +
      "Test 50\tsunflower hearts\t200\t140\tsmall birds\t30\n" +
      "Test 51\tmixed wild bird seed\t200\t163\tsmall birds and pigeons\t4\n" +
      "Test 52\tpeanuts\t200\t186\tpigeons\t13\n" +
      "Test 53\tnyjer\t200\t59\tnot sure\t22\n" +
      "Test 54\toats and raisins\t200\t82\tsquirrels\t31\n" +
      "Test 55\tsunflower hearts\t200\t105\tsmall birds\t5\n" +
      "Test 56\tmixed wild bird seed\t200\t128\tsmall birds and pigeons\t14\n" +
      "Test 57\tpeanuts\t200\t151\tpigeons\t23\n" +
      "Test 58\tnyjer\t200\t174\tnot sure\t32\n" +
      "Test 59\toats and raisins\t200\t47\tsquirrels\t6\n" +
      "Test 60\tsunflower hearts\t200\t70\tsmall birds\t15\n" +
      "Test 61\tmixed wild bird seed\t200\t93\tsmall birds and pigeons\t24\n" +
      "Test 62\tpeanuts\t200\t116\tpigeons\t33\n" +
      "Test 63\tnyjer\t200\t139\tnot sure\t7\n" +
      "Test 64\toats and raisins\t200\t162\tsquirrels\t16\n" +
      "Test 65\tsunflower hearts\t200\t185\tsmall birds\t25\n" +
      "Test 66\tmixed wild bird seed\t200\t58\tsmall birds and pigeons\t34\n" +
      "Test 67\tpeanuts\t200\t81\tpigeons\t8\n" +
      "Test 68\tnyjer\t200\t104\tnot sure\t17\n" +
      "Test 69\toats and raisins\t200\t127\tsquirrels\t26\n" +
      "Test 70\tsunflower hearts\t200\t150\tsmall birds\t0\n" +
      "Test 71\tmixed wild bird seed\t200\t173\tsmall birds and pigeons\t9\n" +
      "Test 72\tpeanuts\t200\t46\tpigeons\t18\n" +
      "Peanuts were eaten mostly by squirrels. Sunflower hearts were eaten by small birds and spilled the least.\n" +
      "Appendix 4 - Three feeders sold online\n" +
      "Feeder A: a metal tube feeder with a squirrel cage around it. It works against squirrels but small children found it hard to open the lid in the shop video. Price $35.\n" +
      "Feeder B: a wooden house feeder with a roof. It looks nice and keeps rain off, but the seeds are hard to see so you cannot tell when it is empty. Price $18.\n" +
      "Feeder C: a window feeder with suction cups. Children can watch closely, but reviews say it falls off when it is cold. Price $9.\n" +
      "A iv - Design brief\n" +
      "I will design a bird feeder for the school garden that the Year 5 students can fill without a ladder, that stays up in the wind and keeps squirrels away from the seeds.\n" +
      "Criterion B: Developing Ideas\n" +
      "B i - Specification\n" +
      "1. It must be filled from a height of 1.5 m or less. 2. It must stay up in winds that knock over the old feeder. 3. It must hold at least 300 g of seeds. 4. Squirrels must not reach the seeds. 5. It must be made in 6 lessons with less than $20 of new materials.\n" +
      "B ii - Design Ideas\n" +
      "Idea 1 is a pole feeder. A metal pole goes 40 cm into the ground and a tray sits on top at 1.4 m, so the children can pour seeds in from a scoop. A plastic cone under the tray, like an upside-down bowl, stops squirrels climbing up the pole.\n" +
      "Idea 2 is a window box feeder. It is a long wooden box fixed under the classroom window with two metal brackets, so it cannot fall in the wind. The front is clear acrylic so the class can see how much seed is left, and the children fill it through a lid from inside the classroom.\n" +
      "Idea 3 is a hanging feeder on a pulley. The feeder hangs from a branch on a strong rope, and the rope goes through a pulley so the children can lower it to fill it and pull it back up. It has a wide metal roof so squirrels jumping down from the branch slide off.\n" +
      "Why I can make them: we have 6 lessons. Ideas 1 and 2 use pine offcuts from the workshop and the scroll saw, which I have used, and the pole for idea 1 is an old flag pole the caretaker said we can have. The acrylic front of idea 2 is laser cut. For idea 3 the pulley and rope cost about $8 at the hardware shop, and the roof is bent from aluminium sheet on the folding bar, which our teacher showed us last term.\n" +
      "\n" +
      "Appendix 5 - Photos of the old feeder (not included in this text)\n" +
      "Photo 1: the old milk carton feeder on the ground after the wind. Photo 2: a squirrel on the string.\n" +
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
      "Sp",
  },
];
