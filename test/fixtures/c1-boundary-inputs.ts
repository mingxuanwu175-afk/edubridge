/**
 * Synthetic C1 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./c1-gate-table.ts (C1_BOUNDARY_WORD_COUNTS); the gates are in
 * ./c1-boundary-gates.ts.
 *
 * B-C1-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const C1_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-C1-empty",
    text: "",
  },
  // Gantt header only: low-information side
  {
    id: "B-C1-gantt-headings",
    text:
      "Gantt Chart\n" +
      "Task\tWeek 1\tWeek 2\tWeek 3\tWeek 4\tWeek 5\tWeek 6",
  },
  // one word under the threshold: low-information side (twin of B-C1-25-words)
  {
    id: "B-C1-24-words",
    text:
      "First I cut the felt pieces with scissors, then I sew the sides on the machine, and last I hand stitch the button on.",
  },
  // exactly the threshold: the judge is called; ordered steps and nothing else
  {
    id: "B-C1-25-words",
    text:
      "First I cut the felt pieces with scissors, then I sew the sides on the machine, and last I hand stitch the big button on.",
  },
  // design-cycle stages with weeks, just over the threshold: steps may not light
  {
    id: "B-C1-cycle-stages",
    text:
      "My plan\n" +
      "Week 1: Research\n" +
      "Week 2: Design ideas\n" +
      "Week 3 and 4: Make\n" +
      "Week 5: Test\n" +
      "Week 6: Evaluate and write up my folder for the teacher",
  },
  // an efficiency claim only, just over the threshold
  {
    id: "B-C1-efficiency-claim",
    text:
      "My plan is to work hard every lesson, use my time wisely and be efficient with all the materials and tools so that I finish my project on time.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short plan
  {
    id: "B-C1-zh-no-spaces",
    text:
      "第一节课用激光切割机把三毫米亚克力切成钥匙扣形状用二十分钟，第二节课用砂纸把边磨光用二十五分钟，第三节课用钳子装上钥匙圈用十分钟；我把全班的钥匙扣排在同一张板上一起切，省材料也只排一次队。",
  },
  // a whole portfolio pasted: times, resources and a saving sit outside C i; the C i section has three bare steps
  {
    id: "B-C1-whole-portfolio",
    text:
      "Criterion A: my survey of 20 students showed 15 lose their keys.\n" +
      "Criterion B: B iv requirements - 3 mm acrylic, laser cutter, split rings, pliers.\n" +
      "Criterion C\n" +
      "C i Production plan\n" +
      "1. Draw the keyring.\n" +
      "2. Cut it.\n" +
      "3. Finish it.\n" +
      "C ii Making log: lesson 2, I cut five keyrings in one laser job, which saved a lesson and a sheet of acrylic.\n" +
      "Criterion D: D i test - ten classmates hang their keys on it for a week.",
  },
  // PPT reader shape: a Gantt table with X marks (rows by line, cells by tab)
  {
    id: "B-C1-pptx-extraction",
    text:
      "C i - Production Plan\n" +
      "Step\tTask\tWeek 1\tWeek 2\tWeek 3\n" +
      "1\tCut the cushion pieces from linen with the rotary cutter\tX\t\t\n" +
      "2\tSew the front to the back on the sewing machine\t\tX\t\n" +
      "3\tFit the 40 cm zip and press with the iron\t\t\tX",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the C i section sits before the cut
  {
    id: "B-C1-20001-chars",
    text:
      "MYP Design - Ceramic wind-bells for the school garden\n" +
      "\n" +
      "Criterion A summary\n" +
      "The garden club wants something that makes a soft sound in the wind so visitors notice the quiet corner by the pond. I surveyed lower-school students, interviewed the garden club teacher and looked at three wind chimes sold online. Most students said metal chimes are too loud.\n" +
      "\n" +
      "Criterion B summary\n" +
      "Specification: five bells, each under 300 g, a sound you can hear 3 m away but not 10 m away, glaze that survives frost. Chosen design: five small slab-built stoneware bells on one cord, each with a clay clapper.\n" +
      "\n" +
      "Appendix 1 - Survey (lower-school students, typed up by me)\n" +
      "No.\tYear\tVisits the garden\tLikes sounds in the garden?\tBest place for a bell\n" +
      "1\t8\tonce a week\tyes\ton the pergola\n" +
      "2\t9\tonly in science\tyes\tnear the bench\n" +
      "3\t10\tnever\tyes\tby the gate\n" +
      "4\t7\tevery break\tyes\tin the apple tree\n" +
      "5\t8\tonce a week\tno\tby the pond\n" +
      "6\t9\tonly in science\tyes\ton the pergola\n" +
      "7\t10\tnever\tyes\tnear the bench\n" +
      "8\t7\tevery break\tyes\tby the gate\n" +
      "9\t8\tonce a week\tyes\tin the apple tree\n" +
      "10\t9\tonly in science\tno\tby the pond\n" +
      "11\t10\tnever\tyes\ton the pergola\n" +
      "12\t7\tevery break\tyes\tnear the bench\n" +
      "13\t8\tonce a week\tyes\tby the gate\n" +
      "14\t9\tonly in science\tyes\tin the apple tree\n" +
      "15\t10\tnever\tno\tby the pond\n" +
      "16\t7\tevery break\tyes\ton the pergola\n" +
      "17\t8\tonce a week\tyes\tnear the bench\n" +
      "18\t9\tonly in science\tyes\tby the gate\n" +
      "19\t10\tnever\tyes\tin the apple tree\n" +
      "20\t7\tevery break\tno\tby the pond\n" +
      "21\t8\tonce a week\tyes\ton the pergola\n" +
      "22\t9\tonly in science\tyes\tnear the bench\n" +
      "23\t10\tnever\tyes\tby the gate\n" +
      "24\t7\tevery break\tyes\tin the apple tree\n" +
      "25\t8\tonce a week\tno\tby the pond\n" +
      "26\t9\tonly in science\tyes\ton the pergola\n" +
      "27\t10\tnever\tyes\tnear the bench\n" +
      "28\t7\tevery break\tyes\tby the gate\n" +
      "29\t8\tonce a week\tyes\tin the apple tree\n" +
      "30\t9\tonly in science\tno\tby the pond\n" +
      "31\t10\tnever\tyes\ton the pergola\n" +
      "32\t7\tevery break\tyes\tnear the bench\n" +
      "33\t8\tonce a week\tyes\tby the gate\n" +
      "34\t9\tonly in science\tyes\tin the apple tree\n" +
      "35\t10\tnever\tno\tby the pond\n" +
      "36\t7\tevery break\tyes\ton the pergola\n" +
      "37\t8\tonce a week\tyes\tnear the bench\n" +
      "38\t9\tonly in science\tyes\tby the gate\n" +
      "39\t10\tnever\tyes\tin the apple tree\n" +
      "40\t7\tevery break\tno\tby the pond\n" +
      "41\t8\tonce a week\tyes\ton the pergola\n" +
      "42\t9\tonly in science\tyes\tnear the bench\n" +
      "43\t10\tnever\tyes\tby the gate\n" +
      "44\t7\tevery break\tyes\tin the apple tree\n" +
      "45\t8\tonce a week\tno\tby the pond\n" +
      "46\t9\tonly in science\tyes\ton the pergola\n" +
      "47\t10\tnever\tyes\tnear the bench\n" +
      "48\t7\tevery break\tyes\tby the gate\n" +
      "49\t8\tonce a week\tyes\tin the apple tree\n" +
      "50\t9\tonly in science\tno\tby the pond\n" +
      "51\t10\tnever\tyes\ton the pergola\n" +
      "52\t7\tevery break\tyes\tnear the bench\n" +
      "53\t8\tonce a week\tyes\tby the gate\n" +
      "54\t9\tonly in science\tyes\tin the apple tree\n" +
      "55\t10\tnever\tno\tby the pond\n" +
      "56\t7\tevery break\tyes\ton the pergola\n" +
      "57\t8\tonce a week\tyes\tnear the bench\n" +
      "58\t9\tonly in science\tyes\tby the gate\n" +
      "59\t10\tnever\tyes\tin the apple tree\n" +
      "60\t7\tevery break\tno\tby the pond\n" +
      "61\t8\tonce a week\tyes\ton the pergola\n" +
      "62\t9\tonly in science\tyes\tnear the bench\n" +
      "63\t10\tnever\tyes\tby the gate\n" +
      "64\t7\tevery break\tyes\tin the apple tree\n" +
      "65\t8\tonce a week\tno\tby the pond\n" +
      "66\t9\tonly in science\tyes\ton the pergola\n" +
      "67\t10\tnever\tyes\tnear the bench\n" +
      "68\t7\tevery break\tyes\tby the gate\n" +
      "69\t8\tonce a week\tyes\tin the apple tree\n" +
      "70\t9\tonly in science\tno\tby the pond\n" +
      "71\t10\tnever\tyes\ton the pergola\n" +
      "72\t7\tevery break\tyes\tnear the bench\n" +
      "73\t8\tonce a week\tyes\tby the gate\n" +
      "74\t9\tonly in science\tyes\tin the apple tree\n" +
      "75\t10\tnever\tno\tby the pond\n" +
      "76\t7\tevery break\tyes\ton the pergola\n" +
      "77\t8\tonce a week\tyes\tnear the bench\n" +
      "78\t9\tonly in science\tyes\tby the gate\n" +
      "79\t10\tnever\tyes\tin the apple tree\n" +
      "80\t7\tevery break\tno\tby the pond\n" +
      "81\t8\tonce a week\tyes\ton the pergola\n" +
      "82\t9\tonly in science\tyes\tnear the bench\n" +
      "83\t10\tnever\tyes\tby the gate\n" +
      "84\t7\tevery break\tyes\tin the apple tree\n" +
      "85\t8\tonce a week\tno\tby the pond\n" +
      "86\t9\tonly in science\tyes\ton the pergola\n" +
      "87\t10\tnever\tyes\tnear the bench\n" +
      "88\t7\tevery break\tyes\tby the gate\n" +
      "89\t8\tonce a week\tyes\tin the apple tree\n" +
      "90\t9\tonly in science\tno\tby the pond\n" +
      "91\t10\tnever\tyes\ton the pergola\n" +
      "92\t7\tevery break\tyes\tnear the bench\n" +
      "93\t8\tonce a week\tyes\tby the gate\n" +
      "94\t9\tonly in science\tyes\tin the apple tree\n" +
      "95\t10\tnever\tno\tby the pond\n" +
      "96\t7\tevery break\tyes\ton the pergola\n" +
      "97\t8\tonce a week\tyes\tnear the bench\n" +
      "98\t9\tonly in science\tyes\tby the gate\n" +
      "99\t10\tnever\tyes\tin the apple tree\n" +
      "100\t7\tevery break\tno\tby the pond\n" +
      "101\t8\tonce a week\tyes\ton the pergola\n" +
      "102\t9\tonly in science\tyes\tnear the bench\n" +
      "103\t10\tnever\tyes\tby the gate\n" +
      "104\t7\tevery break\tyes\tin the apple tree\n" +
      "105\t8\tonce a week\tno\tby the pond\n" +
      "106\t9\tonly in science\tyes\ton the pergola\n" +
      "107\t10\tnever\tyes\tnear the bench\n" +
      "108\t7\tevery break\tyes\tby the gate\n" +
      "109\t8\tonce a week\tyes\tin the apple tree\n" +
      "110\t9\tonly in science\tno\tby the pond\n" +
      "111\t10\tnever\tyes\ton the pergola\n" +
      "112\t7\tevery break\tyes\tnear the bench\n" +
      "113\t8\tonce a week\tyes\tby the gate\n" +
      "114\t9\tonly in science\tyes\tin the apple tree\n" +
      "115\t10\tnever\tno\tby the pond\n" +
      "116\t7\tevery break\tyes\ton the pergola\n" +
      "117\t8\tonce a week\tyes\tnear the bench\n" +
      "118\t9\tonly in science\tyes\tby the gate\n" +
      "119\t10\tnever\tyes\tin the apple tree\n" +
      "120\t7\tevery break\tno\tby the pond\n" +
      "121\t8\tonce a week\tyes\ton the pergola\n" +
      "122\t9\tonly in science\tyes\tnear the bench\n" +
      "123\t10\tnever\tyes\tby the gate\n" +
      "124\t7\tevery break\tyes\tin the apple tree\n" +
      "125\t8\tonce a week\tno\tby the pond\n" +
      "126\t9\tonly in science\tyes\ton the pergola\n" +
      "127\t10\tnever\tyes\tnear the bench\n" +
      "128\t7\tevery break\tyes\tby the gate\n" +
      "129\t8\tonce a week\tyes\tin the apple tree\n" +
      "130\t9\tonly in science\tno\tby the pond\n" +
      "131\t10\tnever\tyes\ton the pergola\n" +
      "132\t7\tevery break\tyes\tnear the bench\n" +
      "133\t8\tonce a week\tyes\tby the gate\n" +
      "134\t9\tonly in science\tyes\tin the apple tree\n" +
      "135\t10\tnever\tno\tby the pond\n" +
      "136\t7\tevery break\tyes\ton the pergola\n" +
      "137\t8\tonce a week\tyes\tnear the bench\n" +
      "138\t9\tonly in science\tyes\tby the gate\n" +
      "139\t10\tnever\tyes\tin the apple tree\n" +
      "140\t7\tevery break\tno\tby the pond\n" +
      "141\t8\tonce a week\tyes\ton the pergola\n" +
      "142\t9\tonly in science\tyes\tnear the bench\n" +
      "143\t10\tnever\tyes\tby the gate\n" +
      "144\t7\tevery break\tyes\tin the apple tree\n" +
      "145\t8\tonce a week\tno\tby the pond\n" +
      "146\t9\tonly in science\tyes\ton the pergola\n" +
      "147\t10\tnever\tyes\tnear the bench\n" +
      "148\t7\tevery break\tyes\tby the gate\n" +
      "149\t8\tonce a week\tyes\tin the apple tree\n" +
      "150\t9\tonly in science\tno\tby the pond\n" +
      "151\t10\tnever\tyes\ton the pergola\n" +
      "152\t7\tevery break\tyes\tnear the bench\n" +
      "153\t8\tonce a week\tyes\tby the gate\n" +
      "154\t9\tonly in science\tyes\tin the apple tree\n" +
      "155\t10\tnever\tno\tby the pond\n" +
      "156\t7\tevery break\tyes\ton the pergola\n" +
      "157\t8\tonce a week\tyes\tnear the bench\n" +
      "158\t9\tonly in science\tyes\tby the gate\n" +
      "159\t10\tnever\tyes\tin the apple tree\n" +
      "160\t7\tevery break\tno\tby the pond\n" +
      "161\t8\tonce a week\tyes\ton the pergola\n" +
      "162\t9\tonly in science\tyes\tnear the bench\n" +
      "163\t10\tnever\tyes\tby the gate\n" +
      "164\t7\tevery break\tyes\tin the apple tree\n" +
      "165\t8\tonce a week\tno\tby the pond\n" +
      "166\t9\tonly in science\tyes\ton the pergola\n" +
      "167\t10\tnever\tyes\tnear the bench\n" +
      "168\t7\tevery break\tyes\tby the gate\n" +
      "169\t8\tonce a week\tyes\tin the apple tree\n" +
      "170\t9\tonly in science\tno\tby the pond\n" +
      "171\t10\tnever\tyes\ton the pergola\n" +
      "172\t7\tevery break\tyes\tnear the bench\n" +
      "173\t8\tonce a week\tyes\tby the gate\n" +
      "174\t9\tonly in science\tyes\tin the apple tree\n" +
      "175\t10\tnever\tno\tby the pond\n" +
      "176\t7\tevery break\tyes\ton the pergola\n" +
      "177\t8\tonce a week\tyes\tnear the bench\n" +
      "178\t9\tonly in science\tyes\tby the gate\n" +
      "179\t10\tnever\tyes\tin the apple tree\n" +
      "180\t7\tevery break\tno\tby the pond\n" +
      "181\t8\tonce a week\tyes\ton the pergola\n" +
      "182\t9\tonly in science\tyes\tnear the bench\n" +
      "183\t10\tnever\tyes\tby the gate\n" +
      "184\t7\tevery break\tyes\tin the apple tree\n" +
      "185\t8\tonce a week\tno\tby the pond\n" +
      "186\t9\tonly in science\tyes\ton the pergola\n" +
      "187\t10\tnever\tyes\tnear the bench\n" +
      "188\t7\tevery break\tyes\tby the gate\n" +
      "189\t8\tonce a week\tyes\tin the apple tree\n" +
      "190\t9\tonly in science\tno\tby the pond\n" +
      "191\t10\tnever\tyes\ton the pergola\n" +
      "192\t7\tevery break\tyes\tnear the bench\n" +
      "193\t8\tonce a week\tyes\tby the gate\n" +
      "194\t9\tonly in science\tyes\tin the apple tree\n" +
      "195\t10\tnever\tno\tby the pond\n" +
      "196\t7\tevery break\tyes\ton the pergola\n" +
      "197\t8\tonce a week\tyes\tnear the bench\n" +
      "198\t9\tonly in science\tyes\tby the gate\n" +
      "199\t10\tnever\tyes\tin the apple tree\n" +
      "200\t7\tevery break\tno\tby the pond\n" +
      "201\t8\tonce a week\tyes\ton the pergola\n" +
      "202\t9\tonly in science\tyes\tnear the bench\n" +
      "203\t10\tnever\tyes\tby the gate\n" +
      "204\t7\tevery break\tyes\tin the apple tree\n" +
      "205\t8\tonce a week\tno\tby the pond\n" +
      "206\t9\tonly in science\tyes\ton the pergola\n" +
      "207\t10\tnever\tyes\tnear the bench\n" +
      "208\t7\tevery break\tyes\tby the gate\n" +
      "209\t8\tonce a week\tyes\tin the apple tree\n" +
      "210\t9\tonly in science\tno\tby the pond\n" +
      "211\t10\tnever\tyes\ton the pergola\n" +
      "212\t7\tevery break\tyes\tnear the bench\n" +
      "213\t8\tonce a week\tyes\tby the gate\n" +
      "214\t9\tonly in science\tyes\tin the apple tree\n" +
      "215\t10\tnever\tno\tby the pond\n" +
      "216\t7\tevery break\tyes\ton the pergola\n" +
      "217\t8\tonce a week\tyes\tnear the bench\n" +
      "218\t9\tonly in science\tyes\tby the gate\n" +
      "219\t10\tnever\tyes\tin the apple tree\n" +
      "220\t7\tevery break\tno\tby the pond\n" +
      "221\t8\tonce a week\tyes\ton the pergola\n" +
      "222\t9\tonly in science\tyes\tnear the bench\n" +
      "223\t10\tnever\tyes\tby the gate\n" +
      "224\t7\tevery break\tyes\tin the apple tree\n" +
      "225\t8\tonce a week\tno\tby the pond\n" +
      "226\t9\tonly in science\tyes\ton the pergola\n" +
      "227\t10\tnever\tyes\tnear the bench\n" +
      "228\t7\tevery break\tyes\tby the gate\n" +
      "229\t8\tonce a week\tyes\tin the apple tree\n" +
      "230\t9\tonly in science\tno\tby the pond\n" +
      "231\t10\tnever\tyes\ton the pergola\n" +
      "232\t7\tevery break\tyes\tnear the bench\n" +
      "233\t8\tonce a week\tyes\tby the gate\n" +
      "234\t9\tonly in science\tyes\tin the apple tree\n" +
      "235\t10\tnever\tno\tby the pond\n" +
      "236\t7\tevery break\tyes\ton the pergola\n" +
      "237\t8\tonce a week\tyes\tnear the bench\n" +
      "238\t9\tonly in science\tyes\tby the gate\n" +
      "239\t10\tnever\tyes\tin the apple tree\n" +
      "240\t7\tevery break\tno\tby the pond\n" +
      "241\t8\tonce a week\tyes\ton the pergola\n" +
      "242\t9\tonly in science\tyes\tnear the bench\n" +
      "243\t10\tnever\tyes\tby the gate\n" +
      "244\t7\tevery break\tyes\tin the apple tree\n" +
      "245\t8\tonce a week\tno\tby the pond\n" +
      "246\t9\tonly in science\tyes\ton the pergola\n" +
      "247\t10\tnever\tyes\tnear the bench\n" +
      "248\t7\tevery break\tyes\tby the gate\n" +
      "249\t8\tonce a week\tyes\tin the apple tree\n" +
      "250\t9\tonly in science\tno\tby the pond\n" +
      "251\t10\tnever\tyes\ton the pergola\n" +
      "252\t7\tevery break\tyes\tnear the bench\n" +
      "253\t8\tonce a week\tyes\tby the gate\n" +
      "254\t9\tonly in science\tyes\tin the apple tree\n" +
      "255\t10\tnever\tno\tby the pond\n" +
      "256\t7\tevery break\tyes\ton the pergola\n" +
      "257\t8\tonce a week\tyes\tnear the bench\n" +
      "258\t9\tonly in science\tyes\tby the gate\n" +
      "259\t10\tnever\tyes\tin the apple tree\n" +
      "260\t7\tevery break\tno\tby the pond\n" +
      "261\t8\tonce a week\tyes\ton the pergola\n" +
      "262\t9\tonly in science\tyes\tnear the bench\n" +
      "263\t10\tnever\tyes\tby the gate\n" +
      "264\t7\tevery break\tyes\tin the apple tree\n" +
      "265\t8\tonce a week\tno\tby the pond\n" +
      "266\t9\tonly in science\tyes\ton the pergola\n" +
      "267\t10\tnever\tyes\tnear the bench\n" +
      "268\t7\tevery break\tyes\tby the gate\n" +
      "269\t8\tonce a week\tyes\tin the apple tree\n" +
      "270\t9\tonly in science\tno\tby the pond\n" +
      "271\t10\tnever\tyes\ton the pergola\n" +
      "272\t7\tevery break\tyes\tnear the bench\n" +
      "273\t8\tonce a week\tyes\tby the gate\n" +
      "274\t9\tonly in science\tyes\tin the apple tree\n" +
      "275\t10\tnever\tno\tby the pond\n" +
      "276\t7\tevery break\tyes\ton the pergola\n" +
      "277\t8\tonce a week\tyes\tnear the bench\n" +
      "278\t9\tonly in science\tyes\tby the gate\n" +
      "279\t10\tnever\tyes\tin the apple tree\n" +
      "280\t7\tevery break\tno\tby the pond\n" +
      "281\t8\tonce a week\tyes\ton the pergola\n" +
      "282\t9\tonly in science\tyes\tnear the bench\n" +
      "283\t10\tnever\tyes\tby the gate\n" +
      "284\t7\tevery break\tyes\tin the apple tree\n" +
      "285\t8\tonce a week\tno\tby the pond\n" +
      "286\t9\tonly in science\tyes\ton the pergola\n" +
      "287\t10\tnever\tyes\tnear the bench\n" +
      "288\t7\tevery break\tyes\tby the gate\n" +
      "289\t8\tonce a week\tyes\tin the apple tree\n" +
      "290\t9\tonly in science\tno\tby the pond\n" +
      "291\t10\tnever\tyes\ton the pergola\n" +
      "292\t7\tevery break\tyes\tnear the bench\n" +
      "293\t8\tonce a week\tyes\tby the gate\n" +
      "294\t9\tonly in science\tyes\tin the apple tree\n" +
      "295\t10\tnever\tno\tby the pond\n" +
      "296\t7\tevery break\tyes\ton the pergola\n" +
      "297\t8\tonce a week\tyes\tnear the bench\n" +
      "298\t9\tonly in science\tyes\tby the gate\n" +
      "299\t10\tnever\tyes\tin the apple tree\n" +
      "300\t7\tevery break\tno\tby the pond\n" +
      "301\t8\tonce a week\tyes\ton the pergola\n" +
      "302\t9\tonly in science\tyes\tnear the bench\n" +
      "303\t10\tnever\tyes\tby the gate\n" +
      "304\t7\tevery break\tyes\tin the apple tree\n" +
      "305\t8\tonce a week\tno\tby the pond\n" +
      "306\t9\tonly in science\tyes\ton the pergola\n" +
      "307\t10\tnever\tyes\tnear the bench\n" +
      "308\t7\tevery break\tyes\tby the gate\n" +
      "309\t8\tonce a week\tyes\tin the apple tree\n" +
      "310\t9\tonly in science\tno\tby the pond\n" +
      "311\t10\tnever\tyes\ton the pergola\n" +
      "312\t7\tevery break\tyes\tnear the bench\n" +
      "313\t8\tonce a week\tyes\tby the gate\n" +
      "314\t9\tonly in science\tyes\tin the apple tree\n" +
      "315\t10\tnever\tno\tby the pond\n" +
      "316\t7\tevery break\tyes\ton the pergola\n" +
      "317\t8\tonce a week\tyes\tnear the bench\n" +
      "318\t9\tonly in science\tyes\tby the gate\n" +
      "319\t10\tnever\tyes\tin the apple tree\n" +
      "320\t7\tevery break\tno\tby the pond\n" +
      "321\t8\tonce a week\tyes\ton the pergola\n" +
      "322\t9\tonly in science\tyes\tnear the bench\n" +
      "323\t10\tnever\tyes\tby the gate\n" +
      "324\t7\tevery break\tyes\tin the apple tree\n" +
      "325\t8\tonce a week\tno\tby the pond\n" +
      "326\t9\tonly in science\tyes\ton the pergola\n" +
      "327\t10\tnever\tyes\tnear the bench\n" +
      "328\t7\tevery break\tyes\tby the gate\n" +
      "329\t8\tonce a week\tyes\tin the apple tree\n" +
      "330\t9\tonly in science\tno\tby the pond\n" +
      "331\t10\tnever\tyes\ton the pergola\n" +
      "332\t7\tevery break\tyes\tnear the bench\n" +
      "333\t8\tonce a week\tyes\tby the gate\n" +
      "334\t9\tonly in science\tyes\tin the apple tree\n" +
      "335\t10\tnever\tno\tby the pond\n" +
      "336\t7\tevery break\tyes\ton the pergola\n" +
      "337\t8\tonce a week\tyes\tnear the bench\n" +
      "338\t9\tonly in science\tyes\tby the gate\n" +
      "339\t10\tnever\tyes\tin the apple tree\n" +
      "340\t7\tevery break\tno\tby the pond\n" +
      "341\t8\tonce a week\tyes\ton the pergola\n" +
      "342\t9\tonly in science\tyes\tnear the bench\n" +
      "343\t10\tnever\tyes\tby the gate\n" +
      "344\t7\tevery break\tyes\tin the apple tree\n" +
      "345\t8\tonce a week\tno\tby the pond\n" +
      "346\t9\tonly in science\tyes\ton the pergola\n" +
      "347\t10\tnever\tyes\tnear the bench\n" +
      "348\t7\tevery break\tyes\tby the gate\n" +
      "349\t8\tonce a week\tyes\tin the apple tree\n" +
      "350\t9\tonly in science\tno\tby the pond\n" +
      "351\t10\tnever\tyes\ton the pergola\n" +
      "352\t7\tevery break\tyes\tnear the bench\n" +
      "353\t8\tonce a week\tyes\tby the gate\n" +
      "354\t9\tonly in science\tyes\tin the apple tree\n" +
      "355\t10\tnever\tno\tby the pond\n" +
      "356\t7\tevery break\tyes\ton the pergola\n" +
      "357\t8\tonce a week\tyes\tnear the bench\n" +
      "358\t9\tonly in science\tyes\tby the gate\n" +
      "359\t10\tnever\tyes\tin the apple tree\n" +
      "360\t7\tevery break\tno\tby the pond\n" +
      "361\t8\tonce a week\tyes\ton the pergola\n" +
      "362\t9\tonly in science\tyes\tnear the bench\n" +
      "363\t10\tnever\tyes\tby the gate\n" +
      "364\t7\tevery break\tyes\tin the apple tree\n" +
      "365\t8\tonce a week\tno\tby the pond\n" +
      "366\t9\tonly in science\tyes\ton the pergola\n" +
      "367\t10\tnever\tyes\tnear the bench\n" +
      "368\t7\tevery break\tyes\tby the gate\n" +
      "369\t8\tonce a week\tyes\tin the apple tree\n" +
      "370\t9\tonly in science\tno\tby the pond\n" +
      "371\t10\tnever\tyes\ton the pergola\n" +
      "372\t7\tevery break\tyes\tnear the bench\n" +
      "373\t8\tonce a week\tyes\tby the gate\n" +
      "374\t9\tonly in science\tyes\tin the apple tree\n" +
      "375\t10\tnever\tno\tby the pond\n" +
      "376\t7\tevery break\tyes\ton the pergola\n" +
      "377\t8\tonce a week\tyes\tnear the bench\n" +
      "378\t9\tonly in science\tyes\tby the gate\n" +
      "379\t10\tnever\tyes\tin the apple tree\n" +
      "380\t7\tevery break\tno\tby the pond\n" +
      "381\t8\tonce a week\tyes\ton the pergola\n" +
      "382\t9\tonly in science\tyes\tnear the bench\n" +
      "383\t10\tnever\tyes\tby the gate\n" +
      "384\t7\tevery break\tyes\tin the apple tree\n" +
      "385\t8\tonce a week\tno\tby the pond\n" +
      "386\t9\tonly in science\tyes\ton the pergola\n" +
      "387\t10\tnever\tyes\tnear the bench\n" +
      "388\t7\tevery break\tyes\tby the gate\n" +
      "389\t8\tonce a week\tyes\tin the apple tree\n" +
      "390\t9\tonly in science\tno\tby the pond\n" +
      "391\t10\tnever\tyes\ton the pergola\n" +
      "392\t7\tevery break\tyes\tnear the bench\n" +
      "393\t8\tonce a week\tyes\tby the gate\n" +
      "394\t9\tonly in science\tyes\tin the apple tree\n" +
      "395\t10\tnever\tno\tby the pond\n" +
      "396\t7\tevery break\tyes\ton the pergola\n" +
      "397\t8\tonce a week\tyes\tnear the bench\n" +
      "398\t9\tonly in science\tyes\tby the gate\n" +
      "399\t10\tnever\tyes\tin the apple tree\n" +
      "Appendix 2 - Sound tests with test tiles\n" +
      "Tile 1: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 2: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 3: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 4: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Tile 5: thickness 5 mm, heard at 7 m, sound 'soft'\n" +
      "Tile 6: thickness 6 mm, heard at 2 m, sound 'clear'\n" +
      "Tile 7: thickness 7 mm, heard at 3 m, sound 'ringing'\n" +
      "Tile 8: thickness 4 mm, heard at 4 m, sound 'dull'\n" +
      "Tile 9: thickness 5 mm, heard at 5 m, sound 'soft'\n" +
      "Tile 10: thickness 6 mm, heard at 6 m, sound 'clear'\n" +
      "Tile 11: thickness 7 mm, heard at 7 m, sound 'ringing'\n" +
      "Tile 12: thickness 4 mm, heard at 2 m, sound 'dull'\n" +
      "Tile 13: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 14: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 15: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 16: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Tile 17: thickness 5 mm, heard at 7 m, sound 'soft'\n" +
      "Tile 18: thickness 6 mm, heard at 2 m, sound 'clear'\n" +
      "Tile 19: thickness 7 mm, heard at 3 m, sound 'ringing'\n" +
      "Tile 20: thickness 4 mm, heard at 4 m, sound 'dull'\n" +
      "Tile 21: thickness 5 mm, heard at 5 m, sound 'soft'\n" +
      "Tile 22: thickness 6 mm, heard at 6 m, sound 'clear'\n" +
      "Tile 23: thickness 7 mm, heard at 7 m, sound 'ringing'\n" +
      "Tile 24: thickness 4 mm, heard at 2 m, sound 'dull'\n" +
      "Tile 25: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 26: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 27: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 28: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Tile 29: thickness 5 mm, heard at 7 m, sound 'soft'\n" +
      "Tile 30: thickness 6 mm, heard at 2 m, sound 'clear'\n" +
      "Tile 31: thickness 7 mm, heard at 3 m, sound 'ringing'\n" +
      "Tile 32: thickness 4 mm, heard at 4 m, sound 'dull'\n" +
      "Tile 33: thickness 5 mm, heard at 5 m, sound 'soft'\n" +
      "Tile 34: thickness 6 mm, heard at 6 m, sound 'clear'\n" +
      "Tile 35: thickness 7 mm, heard at 7 m, sound 'ringing'\n" +
      "Tile 36: thickness 4 mm, heard at 2 m, sound 'dull'\n" +
      "Tile 37: thickness 5 mm, heard at 3 m, sound 'soft'\n" +
      "Tile 38: thickness 6 mm, heard at 4 m, sound 'clear'\n" +
      "Tile 39: thickness 7 mm, heard at 5 m, sound 'ringing'\n" +
      "Tile 40: thickness 4 mm, heard at 6 m, sound 'dull'\n" +
      "Criterion C\n" +
      "C i Production plan\n" +
      "1. Lesson 1 (50 min): wedge 1.5 kg of stoneware clay and roll five 5 mm slabs with a rolling pin and guide sticks.\n" +
      "2. Lesson 1 (10 min): cut the five bell shapes from the slabs with a craft knife and my card template.\n" +
      "3. Lesson 2 (45 min): join each bell into a cone, score and slip the seam, and pierce a 4 mm hole at the top with a hole cutter.\n" +
      "4. Lesson 2 (15 min): make five clappers from the leftover clay and pierce them too.\n" +
      "5. Week 3 (the technician fires the kiln): bisque firing, then lesson 4 (30 min) dip the outsides in frost-safe blue glaze with tongs.\n" +
      "6. Lesson 5 (30 min): after the glaze firing, thread the bells and clappers on waxed cord and tie them to a driftwood bar.\n" +
      "Efficiency: I will roll the slabs for all five bells in one lesson and make the clappers from the offcuts, so the clay is not wasted and the kiln is fired once for all of them instead of five times.\n" +
      "\n" +
      "Appendix 3 - Photos of the test tiles (not included in this text)\n" +
      "Photo 1: the five tiles after firing. Photo 2: the bell shapes cut from the slabs.\n" +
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
      "Spare row\t63\t-\t-\n" +
      "Spare row\t64\t-\t-\n" +
      "Spare row\t65\t-\t-\n" +
      "Spare row\t66\t-\t-\n" +
      "Spare row\t67\t-\t-\n" +
      "Spare row\t68\t-\t-\n" +
      "Spare row\t69\t-\t-\n" +
      "Spare row\t70\t-\t-\n" +
      "Spare row\t71\t-\t-\n" +
      "Spare row\t72\t-\t-\n" +
      "Spare row\t73\t-\t-\n" +
      "Spare row\t74\t-\t-\n" +
      "Spare row\t75\t-\t-\n" +
      "Spare row\t76\t-\t-\n" +
      "Spare row\t77\t-\t-\n" +
      "Spare row\t78\t-\t-\n" +
      "Spare row\t79\t-\t-\n" +
      "Spare row\t80\t-\t-\n" +
      "Spare row\t81\t-\t-\n" +
      "Spare row\t82\t-\t-\n" +
      "Spare row\t83\t-\t-\n" +
      "Spare row\t84\t-\t-\n" +
      "Spare row\t85\t-\t-\n" +
      "Spare row\t86\t-\t-\n" +
      "Spare row\t87\t-\t-\n" +
      "Spare row\t88\t-\t-\n" +
      "Spare row\t89\t-\t-\n" +
      "Spare row\t90\t-\t-\n" +
      "Spare row\t91\t-\t-\n" +
      "Spare row\t92\t-\t-\n" +
      "Spare row\t93\t-\t-\n" +
      "Spare row\t94\t-\t-\n" +
      "Spare row\t95\t-\t-\n" +
      "Spare row\t96\t-\t-\n" +
      "Spare row\t97\t-\t-\n" +
      "Spare row\t98\t-\t-\n" +
      "Spare row\t99\t-\t-\n" +
      "Spare row\t100\t-\t-\n" +
      "Spare row\t101\t-\t-\n" +
      "Spare row\t102\t-\t-\n" +
      "Spare row\t103\t-\t-\n" +
      "Spare row\t104\t-\t-\n" +
      "Spare row\t105\t-\t-\n" +
      "Spare row\t106\t-\t-\n" +
      "Spare row\t107\t",
  },
];
