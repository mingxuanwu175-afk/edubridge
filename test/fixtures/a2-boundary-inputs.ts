/**
 * Ten synthetic A2 boundary inputs: the edges of the 25-word threshold and of the G9 template,
 * Chinese with no spaces, and the input cap. Invented text only (template words are the template's
 * printed words). Same format as ./boundary-inputs.ts; meant for the A2 recording scenarios and an
 * A2 layer-1 golden. A2 layer 1 declares no families or lexicons, so there are no rule-layer edges.
 * Word counts are the product tokenizer's (lib/rules/normalize.ts) and are pinned in
 * ./a2-gate-table.ts (A2_BOUNDARY_WORD_COUNTS).
 *
 * B-A2-4001-chars is one character over the cap: only the analyze route truncates it, so it
 * belongs in route-level recordings; runQuickScan alone would judge all 4,001 characters.
 */
export const A2_BOUNDARY_INPUTS: Array<{ id: string; text: string }> = [
  // empty input
  {
    id: "B-A2-empty",
    text: "",
  },
  // template table heading and five column names only: 13 words, low-information side
  {
    id: "B-A2-columns-only-13w",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance",
  },
  // template title, table and pre-printed area names: 21 words, low-information side
  {
    id: "B-A2-title-table-areas-21w",
    text:
      "Lighting Design – Research Plan\n" +
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t",
  },
  // whole empty template page without the A2 badge: exactly 25 words, the judge is called
  {
    id: "B-A2-template-page-no-badge-25w",
    text:
      "Lighting Design – Research Plan\n" +
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "Grade 9 MYP Design",
  },
  // 16 template words plus 9 student words: exactly 25, the judge is called
  {
    id: "B-A2-template16-plus-9-student-words",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhich shade material spreads the desk light most evenly?\t\t\t\n" +
      "\t\t\t\t\n" +
      "Function\t\t\t\t\n" +
      "\t\t\t\t\n" +
      "User\t\t\t\t\n" +
      "\t\t\t\t",
  },
  // one word under the threshold: low-information side (twin of B-A2-25-words)
  {
    id: "B-A2-24-words",
    text:
      "I will measure how bright my desk is at night with a light meter so I can choose how many LEDs my lamp needs.",
  },
  // exactly the threshold: the judge is called (B-A2-24-words plus one word)
  {
    id: "B-A2-25-words",
    text:
      "I will measure how bright my desk is at night with a light meter app so I can choose how many LEDs my lamp needs.",
  },
  // pure Chinese, no spaces: every Han character counts as one word
  {
    id: "B-A2-zh-no-spaces",
    text: "我的研究计划：先用测光软件量书桌上的亮度，再去灯具网站查台灯一般有多亮，结果用来决定灯珠的数量。",
  },
  // a one-row plan with one thing to find out (ruling #2-2: questions uncertain, its dot unlit); judge called
  {
    id: "B-A2-one-row-plan",
    text:
      "Research question: How bright should my desk lamp be? Method: measure the light on my desk with a light meter. Why: decides the number of LEDs.",
  },
  // one character over the input cap: the analyze route cuts it to 4,000 (route-level recording only; the runner does not truncate)
  {
    id: "B-A2-4001-chars",
    text:
      "Research Plan\n" +
      "Research Area\tResearch Questions\tSource(s)/Methods of research\tJustification\tPriority and Relevance\n" +
      "Materials\tWhich of four shade materials spreads the light most evenly across an A4 page on my desk?\tI will fit each shade on the same lamp in a dark room and measure the light at five points on the page with a light-meter app, then work out the difference between the brightest and the darkest point.\tThe result decides which material I use for the shade.\tHigh\n" +
      "Materials\tHow heavy must the base be so the lamp stays standing with the arm fully stretched out?\tI will add 50 g weights to the base of my cardboard model one at a time and note the weight at which it stops tipping over when I push the head down gently.\tThis sets the minimum weight of the base.\tHigh\n" +
      "Materials\tWhich wood finish stands up best to scratches from keys and pens?\tI will rub a key across three finished pine samples twenty times each and count the scratches I can see on each one.\tThis helps me choose the finish for the base.\tLow\n" +
      "Materials\tDoes a felt pad stop the base from sliding on a smooth desk?\tI will pull the lamp across a desk with a spring scale, with and without a felt pad, and record the force needed each time.\tThis decides whether the base needs a pad underneath.\tLow\n" +
      "User\tAt what height do students hold their books when they read at a desk?\tI will measure the book height of 8 classmates while they read at the desks in the library.\tThis sets how high the arm has to reach.\tMedium\n" +
      "User\tWhich switch can students find fastest in the dark?\tI will time 10 classmates finding a push button, a rotary knob and a touch pad on a cardboard mock-up with the lights off.\tThis rules out the two slowest switches.\tMedium\n" +
      "User\tDo left-handed students need the lamp on the other side of the desk?\tI will ask the 6 left-handed students in my year where the shadow of their writing hand falls on the page.\tThe answer decides whether the arm must swing to both sides.\tMedium\n" +
      "User\tHow long do students in my year usually study at their desks in the evening?\tI will give a short questionnaire to my form class asking how long they study at their desks on a school night.\tThis tells me how long the LEDs must run without getting hot.\tLow\n" +
      "Function\tWhat brightness is recommended for reading at a desk?\tI will look up the recommended light level for desk reading in a lighting guide published by a national standards organisation.\tThis gives the brightness the LED strip must reach.\tHigh\n" +
      "Function\tHow warm does the LED strip get after two hours?\tI will run the strip for two hours and measure its temperature every 30 minutes with a kitchen thermometer.\tThis tells me whether the head needs air holes.\tMedium\n" +
      "Function\tHow long do warm white LED strips last before they get dimmer?\tI will read the datasheets on two LED strip makers' websites and note the rated lifetime each one gives.\tThis helps me choose which strip to buy.\tLow\n" +
      "Function\tWhich colour temperature do students prefer for evening reading?\tI will show 12 classmates a page under 2700 K, 4000 K and 5000 K light and ask which one feels most comfortable for reading.\tThis decides the colour of the LEDs I order.\tMedium\n" +
      "Function\tHow far can the lamp head turn before the cable starts to pull?\tI will turn the head of my prototype in 15 degree steps and note the angle at which the cable goes tight.\tThis sets how far the joint is allowed to turn.\tLow\n" +
      "Function\tCan the lamp be repaired with a screwdriver only?\tI will take my prototype apart with a screwdriver and list every part that needs a different tool.\tThis decides which fixings I change to screws.\tLow\n" +
      "Function\tHow much light does the lamp spill onto a screen next to the book?\tI will measure the light on a laptop screen placed beside the page while the lamp is on, at three head angles.\tThis decides how deep the shade has to be.\tMedium\n" +
      "User\tWhere do students keep their pens and books around the lamp on a crowded desk?\tI will photograph 10 classmates' desks during a study period and mark whe",
  },
];
