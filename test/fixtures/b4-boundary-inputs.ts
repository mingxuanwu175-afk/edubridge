/**
 * Synthetic B4 boundary inputs: the edges of the 25-word threshold and of the templates, Chinese with
 * no spaces, a whole portfolio pasted, a PPT extraction, and the 20,000-character cap. Invented text
 * only. Same format as ./boundary-inputs.ts and ./a2-boundary-inputs.ts. Word counts are the product
 * tokenizer's, pinned in ./b4-gate-table.ts (B4_BOUNDARY_WORD_COUNTS); the gates are in
 * ./b4-boundary-gates.ts.
 *
 * B-B4-20001-chars is one character over the cap: only the analyze route cuts it, so it belongs in
 * route-level recordings; runQuickScan alone would judge all 20,001 characters.
 */
export const B4_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-B4-empty",
    text: "",
  },
  // parts-list header and tools heading only: low-information side
  {
    id: "B-B4-headings-only",
    text:
      "Requirements for making\n" +
      "Part\tMaterial\tQuantity\tSize\n" +
      "Tools and equipment:",
  },
  // one word under the threshold: low-information side (twin of B-B4-25-words)
  {
    id: "B-B4-24-words",
    text:
      "For my toy car I need beech wood for the body, four wooden wheels, two dowel axles, wood glue and a tin of beeswax.",
  },
  // exactly the threshold: the judge is called; materials and nothing else
  {
    id: "B-B4-25-words",
    text:
      "For my toy car I need beech wood for the body, four wooden wheels, two dowel axles, wood glue and a small tin of beeswax.",
  },
  // view labels and 'see drawing' sentences over the threshold: nothing may light
  {
    id: "B-B4-views-see-drawing",
    text:
      "Planning drawings\n" +
      "Front view\n" +
      "Side view\n" +
      "Plan view\n" +
      "Exploded view\n" +
      "All materials and tools are shown on the drawing above.\n" +
      "Please look at the labels on the exploded view for every part.",
  },
  // a timeline only, just over the threshold
  {
    id: "B-B4-timeline-short",
    text:
      "Week 1 cutting out the parts. Week 2 sanding and gluing. Week 3 painting. Week 4 testing it with the children in the classroom and taking photos for my folder.",
  },
  // pure Chinese, no spaces: every Han character counts as one word; a complete short list
  {
    id: "B-B4-zh-no-spaces",
    text: "首饰盒要用六毫米的中密度板做盒身，一块十厘米见方的小镜子装在盖子里，两个小合页和螺丝，紫色绒布铺在里面；工具是激光切割机、砂纸、热熔胶枪和小螺丝刀。",
  },
  // a whole portfolio pasted: materials and tools sit in B ii and C i, the B4 section holds view labels only
  {
    id: "B-B4-whole-portfolio",
    text:
      "Criterion A\n" +
      "My survey of 20 classmates showed 14 keep their keys on the floor by the door.\n" +
      "Criterion B\n" +
      "B i Specification: it must be made of wood and hold 5 sets of keys.\n" +
      "B ii Ideas: idea 1 is a pine board with brass hooks; idea 2 is an acrylic hook strip cut on the laser cutter.\n" +
      "B iii I chose idea 1.\n" +
      "B iv Planning drawings\n" +
      "Front view\n" +
      "Side view\n" +
      "(see drawing)\n" +
      "Criterion C\n" +
      "C i Plan: lesson 1 cut the pine with the tenon saw; lesson 2 drill holes and screw in the hooks.",
  },
  // PPT reader shape: drawing-slide titles, then a short table (rows by line, cells by tab)
  {
    id: "B-B4-pptx-extraction",
    text:
      "Planning Drawings\n" +
      "Exploded View\n" +
      "Requirements for Making\n" +
      "Part\tMaterial\tTool\n" +
      "Base\t6 mm plywood\tlaser cutter\n" +
      "Coin slot\t3 mm acrylic\tlaser cutter\n" +
      "Joins\twood glue\tclamps",
  },
  // one character over the 20,000 cap: the analyze route cuts it to 20,000; the B4 section sits before the cut
  {
    id: "B-B4-20001-chars",
    text:
      "MYP Design project - A wooden marble run for the Year 2 classroom\n" +
      "\n" +
      "Criterion A - Inquiring and analysing (summary)\n" +
      "The Year 2 teacher asked for a marble run the children can build and change themselves. The plastic one in the classroom snaps when it falls, the pieces are tiny and get lost, and the marbles fly off the track. I interviewed the teacher, watched the class play for two lessons, surveyed 120 students in the lower school and looked at three marble runs sold online. The appendix below has the survey.\n" +
      "\n" +
      "Appendix A - Survey of 120 lower-school students (paper survey, typed up by me)\n" +
      "No.\tAge\tHas a marble run at home?\tPlays with it\tFavourite part\tWould buy one for\n" +
      "1\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "2\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "3\t13\tno\tonce a week\tspeed\tmyself\n" +
      "4\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "5\t14\tyes\tevery day\tcolours\ta brother\n" +
      "6\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "7\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "8\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "9\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "10\t13\tyes\tevery day\tloops\ta brother\n" +
      "11\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "12\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "13\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "14\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "15\t13\tno\tevery day\tcolours\ta brother\n" +
      "16\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "17\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "18\t12\tno\tonce a week\ta lift\tmyself\n" +
      "19\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "20\t10\tyes\tevery day\tloops\ta brother\n" +
      "21\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "22\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "23\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "24\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "25\t12\tyes\tevery day\tcolours\ta brother\n" +
      "26\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "27\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "28\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "29\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "30\t12\tno\tevery day\tloops\ta brother\n" +
      "31\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "32\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "33\t12\tno\tonce a week\tspeed\tmyself\n" +
      "34\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "35\t11\tyes\tevery day\tcolours\ta brother\n" +
      "36\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "37\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "38\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "39\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "40\t11\tyes\tevery day\tloops\ta brother\n" +
      "41\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "42\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "43\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "44\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "45\t12\tno\tevery day\tcolours\ta brother\n" +
      "46\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "47\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "48\t11\tno\tonce a week\ta lift\tmyself\n" +
      "49\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "50\t12\tyes\tevery day\tloops\ta brother\n" +
      "51\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "52\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "53\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "54\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "55\t13\tyes\tevery day\tcolours\ta brother\n" +
      "56\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "57\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "58\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "59\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "60\t11\tno\tevery day\tloops\ta brother\n" +
      "61\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "62\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "63\t13\tno\tonce a week\tspeed\tmyself\n" +
      "64\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "65\t14\tyes\tevery day\tcolours\ta brother\n" +
      "66\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "67\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "68\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "69\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "70\t13\tyes\tevery day\tloops\ta brother\n" +
      "71\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "72\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "73\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "74\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "75\t13\tno\tevery day\tcolours\ta brother\n" +
      "76\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "77\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "78\t12\tno\tonce a week\ta lift\tmyself\n" +
      "79\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "80\t10\tyes\tevery day\tloops\ta brother\n" +
      "81\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "82\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "83\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "84\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "85\t12\tyes\tevery day\tcolours\ta brother\n" +
      "86\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "87\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "88\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "89\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "90\t12\tno\tevery day\tloops\ta brother\n" +
      "91\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "92\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "93\t12\tno\tonce a week\tspeed\tmyself\n" +
      "94\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "95\t11\tyes\tevery day\tcolours\ta brother\n" +
      "96\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "97\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "98\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "99\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "100\t11\tyes\tevery day\tloops\ta brother\n" +
      "101\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "102\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "103\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "104\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "105\t12\tno\tevery day\tcolours\ta brother\n" +
      "106\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "107\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "108\t11\tno\tonce a week\ta lift\tmyself\n" +
      "109\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "110\t12\tyes\tevery day\tloops\ta brother\n" +
      "111\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "112\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "113\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "114\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "115\t13\tyes\tevery day\tcolours\ta brother\n" +
      "116\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "117\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "118\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "119\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "120\t11\tno\tevery day\tloops\ta brother\n" +
      "121\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "122\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "123\t13\tno\tonce a week\tspeed\tmyself\n" +
      "124\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "125\t14\tyes\tevery day\tcolours\ta brother\n" +
      "126\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "127\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "128\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "129\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "130\t13\tyes\tevery day\tloops\ta brother\n" +
      "131\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "132\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "133\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "134\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "135\t13\tno\tevery day\tcolours\ta brother\n" +
      "136\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "137\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "138\t12\tno\tonce a week\ta lift\tmyself\n" +
      "139\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "140\t10\tyes\tevery day\tloops\ta brother\n" +
      "141\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "142\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "143\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "144\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "145\t12\tyes\tevery day\tcolours\ta brother\n" +
      "146\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "147\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "148\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "149\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "150\t12\tno\tevery day\tloops\ta brother\n" +
      "151\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "152\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "153\t12\tno\tonce a week\tspeed\tmyself\n" +
      "154\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "155\t11\tyes\tevery day\tcolours\ta brother\n" +
      "156\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "157\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "158\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "159\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "160\t11\tyes\tevery day\tloops\ta brother\n" +
      "161\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "162\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "163\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "164\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "165\t12\tno\tevery day\tcolours\ta brother\n" +
      "166\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "167\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "168\t11\tno\tonce a week\ta lift\tmyself\n" +
      "169\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "170\t12\tyes\tevery day\tloops\ta brother\n" +
      "171\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "172\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "173\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "174\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "175\t13\tyes\tevery day\tcolours\ta brother\n" +
      "176\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "177\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "178\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "179\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "180\t11\tno\tevery day\tloops\ta brother\n" +
      "181\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "182\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "183\t13\tno\tonce a week\tspeed\tmyself\n" +
      "184\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "185\t14\tyes\tevery day\tcolours\ta brother\n" +
      "186\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "187\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "188\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "189\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "190\t13\tyes\tevery day\tloops\ta brother\n" +
      "191\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "192\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "193\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "194\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "195\t13\tno\tevery day\tcolours\ta brother\n" +
      "196\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "197\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "198\t12\tno\tonce a week\ta lift\tmyself\n" +
      "199\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "200\t10\tyes\tevery day\tloops\ta brother\n" +
      "201\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "202\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "203\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "204\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "205\t12\tyes\tevery day\tcolours\ta brother\n" +
      "206\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "207\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "208\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "209\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "210\t12\tno\tevery day\tloops\ta brother\n" +
      "211\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "212\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "213\t12\tno\tonce a week\tspeed\tmyself\n" +
      "214\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "215\t11\tyes\tevery day\tcolours\ta brother\n" +
      "216\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "217\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "218\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "219\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "220\t11\tyes\tevery day\tloops\ta brother\n" +
      "221\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "222\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "223\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "224\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "225\t12\tno\tevery day\tcolours\ta brother\n" +
      "226\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "227\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "228\t11\tno\tonce a week\ta lift\tmyself\n" +
      "229\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "230\t12\tyes\tevery day\tloops\ta brother\n" +
      "231\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "232\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "233\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "234\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "235\t13\tyes\tevery day\tcolours\ta brother\n" +
      "236\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "237\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "238\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "239\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "240\t11\tno\tevery day\tloops\ta brother\n" +
      "241\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "242\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "243\t13\tno\tonce a week\tspeed\tmyself\n" +
      "244\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "245\t14\tyes\tevery day\tcolours\ta brother\n" +
      "246\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "247\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "248\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "249\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "250\t13\tyes\tevery day\tloops\ta brother\n" +
      "251\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "252\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "253\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "254\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "255\t13\tno\tevery day\tcolours\ta brother\n" +
      "256\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "257\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "258\t12\tno\tonce a week\ta lift\tmyself\n" +
      "259\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "260\t10\tyes\tevery day\tloops\ta brother\n" +
      "261\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "262\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "263\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "264\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "265\t12\tyes\tevery day\tcolours\ta brother\n" +
      "266\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "267\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "268\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "269\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "270\t12\tno\tevery day\tloops\ta brother\n" +
      "271\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "272\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "273\t12\tno\tonce a week\tspeed\tmyself\n" +
      "274\t13\tyes\talmost never\ta bell at the end\ta friend\n" +
      "275\t11\tyes\tevery day\tcolours\ta brother\n" +
      "276\t11\tno\tat weekends\ttracks you can change\ta sister\n" +
      "277\t12\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "278\t12\tyes\tonce a week\ta lift\tmyself\n" +
      "279\t13\tno\talmost never\tsee-through tubes\ta friend\n" +
      "280\t11\tyes\tevery day\tloops\ta brother\n" +
      "281\t14\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "282\t12\tno\tonly on holidays\tnoise\ta cousin\n" +
      "283\t13\tyes\tonce a week\tspeed\tmyself\n" +
      "284\t10\tyes\talmost never\ta bell at the end\ta friend\n" +
      "285\t12\tno\tevery day\tcolours\ta brother\n" +
      "286\t13\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "287\t11\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "288\t11\tno\tonce a week\ta lift\tmyself\n" +
      "289\t12\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "290\t12\tyes\tevery day\tloops\ta brother\n" +
      "291\t13\tno\tat weekends\tvery long tracks\ta sister\n" +
      "292\t11\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "293\t14\tyes\tonce a week\tspeed\tmyself\n" +
      "294\t12\tno\talmost never\ta bell at the end\ta friend\n" +
      "295\t13\tyes\tevery day\tcolours\ta brother\n" +
      "296\t10\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "297\t12\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "298\t13\tyes\tonce a week\ta lift\tmyself\n" +
      "299\t11\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "300\t11\tno\tevery day\tloops\ta brother\n" +
      "301\t12\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "302\t12\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "303\t13\tno\tonce a week\tspeed\tmyself\n" +
      "304\t11\tyes\talmost never\ta bell at the end\ta friend\n" +
      "305\t14\tyes\tevery day\tcolours\ta brother\n" +
      "306\t12\tno\tat weekends\ttracks you can change\ta sister\n" +
      "307\t13\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "308\t10\tyes\tonce a week\ta lift\tmyself\n" +
      "309\t12\tno\talmost never\tsee-through tubes\ta friend\n" +
      "310\t13\tyes\tevery day\tloops\ta brother\n" +
      "311\t11\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "312\t11\tno\tonly on holidays\tnoise\ta cousin\n" +
      "313\t12\tyes\tonce a week\tspeed\tmyself\n" +
      "314\t12\tyes\talmost never\ta bell at the end\ta friend\n" +
      "315\t13\tno\tevery day\tcolours\ta brother\n" +
      "316\t11\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "317\t14\tyes\tonly on holidays\tracing two marbles\ta cousin\n" +
      "318\t12\tno\tonce a week\ta lift\tmyself\n" +
      "319\t13\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "320\t10\tyes\tevery day\tloops\ta brother\n" +
      "321\t12\tno\tat weekends\tvery long tracks\ta sister\n" +
      "322\t13\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "323\t11\tyes\tonce a week\tspeed\tmyself\n" +
      "324\t11\tno\talmost never\ta bell at the end\ta friend\n" +
      "325\t12\tyes\tevery day\tcolours\ta brother\n" +
      "326\t12\tyes\tat weekends\ttracks you can change\ta sister\n" +
      "327\t13\tno\tonly on holidays\tracing two marbles\ta cousin\n" +
      "328\t11\tyes\tonce a week\ta lift\tmyself\n" +
      "329\t14\tyes\talmost never\tsee-through tubes\ta friend\n" +
      "330\t12\tno\tevery day\tloops\ta brother\n" +
      "331\t13\tyes\tat weekends\tvery long tracks\ta sister\n" +
      "332\t10\tyes\tonly on holidays\tnoise\ta cousin\n" +
      "333\t12\tno\tonce a week\tspeed\tmyself\n" +
      "Appendix B - Observation notes, two lessons in the Year 2 classroom\n" +
      "Minute 2: the teacher fixes a snapped joint with tape\n" +
      "Minute 4: three children race marbles on the long straight track\n" +
      "Minute 6: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 8: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 10: two children build a tower, it falls at the third piece\n" +
      "Minute 12: the teacher fixes a snapped joint with tape\n" +
      "Minute 14: three children race marbles on the long straight track\n" +
      "Minute 16: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 18: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 20: two children build a tower, it falls at the third piece\n" +
      "Minute 22: the teacher fixes a snapped joint with tape\n" +
      "Minute 24: three children race marbles on the long straight track\n" +
      "Minute 26: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 28: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 30: two children build a tower, it falls at the third piece\n" +
      "Minute 32: the teacher fixes a snapped joint with tape\n" +
      "Minute 34: three children race marbles on the long straight track\n" +
      "Minute 36: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 38: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 40: two children build a tower, it falls at the third piece\n" +
      "Minute 42: the teacher fixes a snapped joint with tape\n" +
      "Minute 44: three children race marbles on the long straight track\n" +
      "Minute 46: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 48: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 50: two children build a tower, it falls at the third piece\n" +
      "Minute 52: the teacher fixes a snapped joint with tape\n" +
      "Minute 54: three children race marbles on the long straight track\n" +
      "Minute 56: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 58: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 60: two children build a tower, it falls at the third piece\n" +
      "Minute 62: the teacher fixes a snapped joint with tape\n" +
      "Minute 64: three children race marbles on the long straight track\n" +
      "Minute 66: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 68: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 70: two children build a tower, it falls at the third piece\n" +
      "Minute 72: the teacher fixes a snapped joint with tape\n" +
      "Minute 74: three children race marbles on the long straight track\n" +
      "Minute 76: a marble rolls under the bookshelf, play stops for a minute\n" +
      "Minute 78: a child joins two tracks the wrong way and the marble jumps off\n" +
      "Minute 80: two children build a tower, it falls at the third piece\n" +
      "Criterion B - Developing ideas\n" +
      "B i Design specification\n" +
      "1. The pieces must survive a drop from 1 m onto the classroom carpet 10 times. 2. Every piece must be bigger than 40 mm so it cannot be swallowed. 3. At least 6 track pieces must join in any order. 4. The materials should be natural, like wood or cork, not plastic, because the teacher wants a plastic-free room.\n" +
      "B ii Design ideas\n" +
      "Idea 1: cork blocks with grooves, cut with a hot wire. Idea 2: pine track pieces with magnets in the ends. Idea 3: cardboard tubes on a pegboard wall with cable ties.\n" +
      "B iii Chosen design\n" +
      "I chose idea 2 with peg joints instead of magnets, because magnets are a swallowing risk for small children.\n" +
      "B iv Planning drawings and requirements for making\n" +
      "My orthographic drawing and exploded view are on paper in my folder (see drawing sheets 1 and 2).\n" +
      "Materials: 2 m of 45 x 20 mm pine strip for the track pieces, six 60 mm beech blocks for the towers, 12 mm beech dowel for the pegs, four 25 mm steel balls, PVA wood glue and a child-safe water-based varnish.\n" +
      "Tools and equipment: band saw to cut the pine to 200 mm lengths, router table with a 19 mm core-box bit for the groove, pillar drill with a 12 mm bit for the peg holes, sanding drum to round every corner, and G-clamps while the glue dries.\n" +
      "\n" +
      "Appendix C - Photos of the test pieces (not included in this text)\n" +
      "Photo 1: a pine track piece after 10 drops. Photo 2: the peg joint close up.\n" +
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
      "Spare r",
  },
];
