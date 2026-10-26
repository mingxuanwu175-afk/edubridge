/**
 * Eleven synthetic A2 boundary inputs: the edges of the 25-word threshold and of the G9 template,
 * Chinese with no spaces, and the input cap. Invented text only (template words are the template's
 * printed words). Same format as ./boundary-inputs.ts; meant for the A2 recording scenarios and an
 * A2 layer-1 golden. A2 layer 1 declares no families or lexicons, so there are no rule-layer edges.
 * Word counts are the product tokenizer's (lib/rules/normalize.ts) and are pinned in
 * ./a2-gate-table.ts (A2_BOUNDARY_WORD_COUNTS).
 *
 * B-A2-4001-chars was one character over the site-wide 4,000 cap. Since A2 fix round 2 (L2) A2
 * declares its own cap of 20,000, so on A2 the analyze route takes all 4,001 characters and the
 * scan judges them as normal. B-A2-20001-chars is one character over A2's cap: only the analyze
 * route cuts it, so both belong in route-level recordings; runQuickScan alone never truncates.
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
  // one character over the site-wide 4,000 cap, well under A2's 20,000: on A2 the analyze route takes it whole (route-level recording only)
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
  // one character over A2's 20,000 cap: the analyze route cuts it to 20,000 (route-level recording only; the runner does not truncate).
  // A whole constructed Criterion A ending in a pasted web address cut mid-way, so characters 19,990 to 20,001 are not whitespace:
  // the cache key trims (lib/ai/cache.ts keyNormalize), and a whitespace tail would give the cut text the uncut text's key.
  {
    id: "B-A2-20001-chars",
    text:
      "Design project: an umbrella stand for the classroom door\n" +
      "MYP Design, Year 9 — Criterion A: Inquiring and analysing\n" +
      "(This document follows the four parts our teacher set: A1 identify the need, A2 research plan, A3 analysis of existing products, A4 design brief.)\n" +
      "\n" +
      "A1 — Identifying the need\n" +
      "\n" +
      "1. How I came across the problem\n" +
      "Our teaching block is an old five-storey building. Each floor has six classrooms, and every classroom door opens onto a half-open corridor with a waist-high railing on the outside and no windows. The rainy season here runs from late April to the middle of June, and in those weeks it rains on three or four mornings out of five. Students arrive holding wet umbrellas. Some lean them against the wall by the door, some hook them on the side of a desk, and some push them under a chair. By the end of the first lesson there is usually a puddle near the back row, and the stretch of corridor right outside the door is slippery.\n" +
      "\n" +
      "I started paying attention to this one morning last May. A classmate came through the door carrying a stack of exercise books she had just collected, slipped on the water by the frame, and dropped the whole pile. She did not fall, but several books landed in the puddle and their covers curled up for the rest of the term. Our class monitor fetched the mop from the stairwell and mopped three times that morning; by lunch the floor was still damp. Over the next few breaks I walked past the other rooms on our floor. The scene was nearly identical everywhere: umbrellas propped against door frames at odd angles, water creeping along the grout lines, and in one room a fallen umbrella lying across the doorway so that everyone had to step over it.\n" +
      "\n" +
      "2. Who is affected\n" +
      "The people affected most directly are the students who spend the whole day in the room, especially those whose seats are near the door or at the back. Our seats rotate every two weeks, and whoever sits by the door complains that the floor around their feet is always wet and that the bottom of a school bag left on the floor soaks through. The students on cleaning duty are affected too. Under our class rules they mop at the end of each day, but on a rainy day the floor gets wet again all day long, so the mopping at the end of the day has to be done again the next morning.\n" +
      "\n" +
      "I chose Grade 7 and Grade 8 students as my main users, for three reasons. First, their classrooms are on the ground and first floors, closest to the entrance, so their umbrellas are still dripping when they arrive. Second, younger students mostly carry folding umbrellas, and a folded canopy holds water between its layers, so it keeps dripping for longer. Third, younger students tend to run in the corridor at break, which makes a wet floor more dangerous for them.\n" +
      "\n" +
      "To keep the user concrete, I wrote a short persona. Lin Mei is thirteen and in Grade 7. She is one of the shorter students in her class and comes to school on the bus with a heavy bag holding a water bottle, two or three textbooks and a pencil case. She uses an automatic three-fold umbrella that is about 25 centimetres long when closed. When she walks into the room she usually has the umbrella in one hand and her other hand on a bag strap, so she has no free hand to look for a good spot. She told me what worries her most is someone knocking her umbrella over next to her desk; once a rib has been stepped on and bent, the umbrella never opens properly again.\n" +
      "\n" +
      "3. Problem statement\n" +
      "On rainy days, younger students have no fixed and convenient place to put a wet umbrella when they come into the classroom. Umbrellas end up against the wall, on desk hooks or under chairs, and the water they drip keeps the floor by the door and at the back of the room wet all day. This raises the chance of someone slipping, soaks bags and belongings, and adds to the work of the students on cleaning duty.\n" +
      "\n" +
      "4. When and where it happens\n" +
      "The problem is worst at three times: between 7:30 and 8:00 in the morning when everyone arrives, around lunchtime when people come back from the shop, and just before the end of the day when some students take their umbrellas out early. The morning is by far the worst, because dozens of people come in within about fifteen minutes, each holding an umbrella that was closed a moment ago. The places concerned are the metre or so just inside the door and the strip of floor behind the last row of desks, which are exactly where people already drop their things.\n" +
      "\n" +
      "The space by the door is tight. The door opens inwards and, when fully open, takes up about 80 centimetres of floor beside the frame. On the other side there is a light switch and a class notice board with a radiator underneath it. Anything placed by the door must not stop the door from opening and must not block the switch or the radiator. I measured our own doorway: with the door fully open, the bare wall left between the door and the notice board is about 65 centimetres wide.\n" +
      "\n" +
      "5. Why the problem is worth solving\n" +
      "The problem looks small, but it happens every rainy day and it has several consequences.\n" +
      "\n" +
      "Safety comes first. A wet floor makes people slip. The nurse in the school clinic told me she sees noticeably more grazes and twisted ankles from slips in corridors and doorways during the rainy season; she remembered more than ten such visits last season, most of them from younger students. A slip is worse if the student is carrying a water bottle or a pair of scissors at the time.\n" +
      "\n" +
      "Belongings get damaged. The bottom of a bag that sits in water all day starts to smell and can go mouldy; textbooks and exercise books that get wet wrinkle and their ink runs. The umbrellas suffer as well: ribs bend when they are stepped on, and a canopy that is folded away wet begins to smell.\n" +
      "\n" +
      "Time and effort are wasted. Students on duty mop several extra times on a rainy day, and the class teacher and the monitor keep reminding people to move their umbrellas. Our form teacher said that in the rainy season she loses several minutes each morning sorting out umbrellas before registration, minutes she would otherwise spend checking homework.\n" +
      "\n" +
      "People's mood suffers. Whoever sits by the door gets irritable because their feet are always wet, and there have been arguments over umbrellas that were knocked down or trodden on. Lin Mei said that whenever she finds her umbrella kicked into a corner she spends the rest of the morning wondering whether it will still open at home time.\n" +
      "\n" +
      "6. What I already know\n" +
      "Before the end of last term I ran a short questionnaire in four Grade 7 and Grade 8 classes and got back 132 usable responses. It had five questions:\n" +
      "1. On a rainy day, where do you usually put your umbrella? Against the wall or by the door: 46%. Hooked on the side of the desk: 31%. Under the chair or on the floor: 19%. Somewhere else: 4%.\n" +
      "2. Has your umbrella ever been knocked over, stepped on or taken by mistake? Often: 22%. Sometimes: 51%. Never: 27%.\n" +
      "3. Have you nearly slipped by the classroom door or in the corridor because the floor was wet? Yes: 38%.\n" +
      "4. If there were a proper place for umbrellas at the classroom door, would you use it? Yes: 84%.\n" +
      "5. What kind of umbrella do you use? Folding: 72%. Long, with a straight or curved handle: 23%. A raincoat or something else: 5%.\n" +
      "\n" +
      "I also stood at our door for twenty minutes one rainy Tuesday and tallied how people put their umbrellas down. Thirty-four people came in and twenty-nine had umbrellas: thirteen leaned them on the wall, nine hooked them on desks, five put them under chairs, and two kept them in their hands. After twenty minutes there was a wet patch about 40 by 60 centimetres beside the door.\n" +
      "\n" +
      "Two short conversations added to this. Our cleaning-duty leader said the slowest part of mopping on a rainy day is not the mopping: she has to pick up the umbrellas one by one, find somewhere for them, mop, and then put them back, because some people come back for them before going home. She thinks it adds about ten minutes. Once, she said, somebody left an umbrella on the radiator and the canopy came out smelling scorched. The cleaner who looks after the ground and first floors told me she mops the corridor four or five times on a rainy morning, and the wettest spots are always the classroom doors and the bottom of the stairs. She has seen schools put plastic buckets by the door for umbrellas, but the buckets fill with water, are heavy to empty and get kicked over. Whatever is put there, she asked, please do not make her empty one more container every day.\n" +
      "\n" +
      "These conversations told me that a solution has to suit the people who clean as well as the students: the water that collects must be easy to deal with, or the solution simply creates a new job.\n" +
      "\n" +
      "7. A second user\n" +
      "So that the design would not cater only for folding umbrellas, I wrote a second persona. Tang Rui is fourteen and in Grade 8, one of the taller students, and she carries a long umbrella with a straight handle because she thinks it is sturdier and covers more. She cycles to school, so on a wet day both her umbrella and her rain jacket are dripping. Her long umbrella has nowhere to go: against the wall it slides down, beside the desk it gets kicked, and when she hung it on her desk hook the tip touched the floor and the water ran straight under her own seat.\n" +
      "\n" +
      "Putting the two personas side by side made one thing clear: a good stand has to hold a short folding umbrella without letting it drop to the bottom, and it has to keep a long umbrella upright. The two are almost three times different in length, so a single height of slot will not suit both.\n" +
      "\n" +
      "8. What the school and the classes do now\n" +
      "Before this project, classes had their own habits. In ours, the form teacher reminds everyone at the start of the rainy season to \"put umbrellas at the back\", but there is no fixed spot and nobody checks. Some classes put a bucket by the door, as described above; others make everyone open their umbrellas in the corridor, which fills it up so that people have to walk around them at break. At school level, the facilities office keeps two large steel umbrella bins at the entrance of each building, but most students do not use them: they would have to go back downstairs at home time to fetch the umbrella, and they worry it will be taken. When I counted on three wet mornings, the bins held only four to seven umbrellas while hundreds of students came through the door.\n" +
      "\n" +
      "All of these fixes share one weakness. None of them deals at the same time with how easy it is to put the umbrella away, where the water goes, and whether it gets in other people's way. That is why I decided to design for this one spot, the inside of the classroom door.\n" +
      "\n" +
      "9. What I still do not know\n" +
      "The questionnaire shows that people would use a proper place, but I still do not know several things that will shape the design: how many umbrellas one class needs to put away at the same time; how much water a closed umbrella drips and for how long; what the school's rules are about objects by doors and fixings on walls; why the umbrella stands that already exist have not caught on in our school; and what shape lets a short student holding a bag put an umbrella away in one movement. These questions go into the research plan below.\n" +
      "\n" +
      "A2 — Research plan\n" +
      "\n" +
      "1. What I have to find out\n" +
      "From A1, there are six things I have to settle before I start designing:\n" +
      "1. How many umbrellas does one class need to store at the same time on a rainy morning, and how many of them are folding and how many long?\n" +
      "2. How much water does a closed, wet umbrella drip, and how long until it more or less stops?\n" +
      "3. What does the school allow by classroom doors and in corridors (fire routes, the swing of the door, drilling into walls)?\n" +
      "4. For a younger student holding other things, which way of putting an umbrella away is quickest: dropping it into a slot, hanging it on something, or clipping it?\n" +
      "5. What kinds of umbrella stand already exist, what goes wrong with them, and why has our school not taken them up?\n" +
      "6. Which materials cope with damp conditions and are safe to have around children?\n" +
      "\n" +
      "2. The research at a glance\n" +
      "No.\tWhat I have to find out\tType\tHow I will do it\tWhat the answer is for\tPriority\n" +
      "1\tHow many umbrellas a class stores at once\tPrimary\tOn three rainy mornings, tally at our door and the next class's door how many people bring umbrellas, counting folding and long ones separately\tSets the minimum number of places, and how many of them are for folding and how many for long umbrellas\tHigh\n" +
      "2\tHow much a wet umbrella drips, and for how long\tPrimary\tClose five different umbrellas after rain, hang each over a measuring jug and read the jug every five minutes for an hour\tSets the size of the drip tray and whether it has to slide out for emptying\tHigh\n" +
      "3\tThe school's rules for the doorway\tPrimary\tInterview the member of the facilities office who does safety checks, about the largest object allowed by a door and whether anything may be fixed to the wall\tDecides between a free-standing stand and a wall-mounted one, and its largest size\tHigh\n" +
      "4\tThe quickest way for younger students to put an umbrella away\tPrimary\tMake three cardboard mock-ups (drop-in, hook, clip) and ask eight Grade 7 students to use each with a bag on one shoulder and an umbrella in one hand, timing them and asking what they thought\tChooses one of the three ways, or a mix of two\tMedium\n" +
      "5\tExisting stands and what goes wrong with them\tSecondary\tRead the product pages and buyer reviews of the five best-selling umbrella stands on two big shopping websites, noting sizes and materials and counting the problems the bad reviews repeat\tGives the comparison in A3 and the faults my design must avoid\tMedium\n" +
      "6\tMaterials that are safe and cope with damp\tSecondary\tRead popular-science articles on how common plastics and metals resist rust, and suppliers' data sheets, comparing weight, water resistance and how easily edges can be rounded\tChooses the material for the body and for the tray\tMedium\n" +
      "7\tWhether the class will actually change its habit\tPrimary\tLeave a cardboard mock-up at our door for one rainy day, then ask five classmates after school whether they would keep using it\tChecks that people will really use a stand at the door, and if not, why, so I can change it\tLow\n" +
      "\n" +
      "3. How each piece of research will run\n" +
      "Items 1 and 2 come first, because they set the basic size: the number of places fixes the length and width, and the amount of dripping fixes the tray. Both can only be done on wet days, so I will get the tally sheet and the jugs ready the day before rain is forecast. If the first week stays dry I will do items 3 and 5 first and come back to 1 and 2 when it rains.\n" +
      "\n" +
      "Item 3 also needs to happen early. If the school does not allow drilling into the walls, every wall-mounted idea is ruled out and the mock-ups in item 4 change with it. I will email the facilities office to book a time, take four prepared questions, and ask the teacher to look at our doorway with me and point out where nothing may stand.\n" +
      "\n" +
      "Item 4 needs the results of items 1 to 3 so that the cardboard mock-ups are close to real size, so it falls in week two. I will ask four students from each of two classes, choosing people of different heights who between them use both folding and long umbrellas. Each person tries all three mock-ups in a shuffled order, so that getting faster with practice does not make the last one look best. I will time each go on my phone and ask everyone which they liked most and least, and why.\n" +
      "\n" +
      "Items 5 and 6 are reading and can be done on dry days or in between the others. With the reviews I will sort the bad ones into groups (leaking, rust, falling over, umbrella will not fit, takes too much room) and count each group, instead of quoting one or two. With the materials I will build a table of each material's strengths and weaknesses and note which article or supplier each fact came from.\n" +
      "\n" +
      "Item 7 comes last, because it needs the improved mock-up. It checks whether my design is used in real conditions. If that day turns out dry, I will do it on the next wet one.\n" +
      "\n" +
      "4. Order and importance\n" +
      "Items 1, 2 and 3 are high priority. Without knowing how many umbrellas, how much water and where the school will allow it, I cannot fix sizes or how the stand is placed, and everything after that would rest on guesses. Items 4, 5 and 6 come next: they decide the shape and the material, which matter but can wait until the rough size is known. Item 7 is lowest: it checks the design rather than shaping it, and if time runs short it can move into the testing stage.\n" +
      "\n" +
      "5. Timeline\n" +
      "Week 1: prepare the tally sheet and the forms; on rainy days do items 1 and 2; book and hold the item 3 interview; start reading for item 5.\n" +
      "Week 2: build three cardboard mock-ups from the first results; run the item 4 trial; finish the item 6 material notes.\n" +
      "Week 3: bring all the results together and write them into A3 and A4; on a rainy day, run item 7 at the door.\n" +
      "\n" +
      "6. Recording and using the results\n" +
      "I will photograph every original record from the primary research (tally sheets, timing sheets, interview notes) and keep them in the project folder, and in A4 I will note next to each specification which piece of research it came from. For the secondary research I will record the web address, the author or site and the date I read it, in a reference list. If a result is different from what I expected, I will write that in my design journal and say what it changed.\n" +
      "\n" +
      "A3 — Analysis of existing products\n" +
      "\n" +
      "I looked at five existing products, chosen to cover different ways of storing an umbrella (dropping it in, hanging it, bagging it) and both home and public use.\n" +
      "\n" +
      "Round floor bin (hotel and shopping-mall lobbies). A metal or plastic tube about 55 cm tall and 25 cm across, with a removable tray in the base; the umbrella goes in tip first. It is quick and needs one hand, and the tray keeps water off the floor. But it is made for long umbrellas: a folding one drops to the bottom, so you have to reach down into the bin, and a pile of folding umbrellas at the bottom all look alike. It holds about ten long umbrellas, takes a round patch of floor that would block our door, and the bad reviews mostly say the tray is too shallow and overflows, or that the plastic bin tips over.\n" +
      "\n" +
      "Wall hook rail (home entrances). A 40–60 cm strip with five to eight hooks, screwed or glued to the wall. It takes no floor space, gives every umbrella its own place and lets umbrellas air. But folding umbrellas have straight handles and thin wrist straps, so they spin or fall off; nothing catches the drips; it needs drilling; and at the usual height of about 150 cm younger students have to reach up.\n" +
      "\n" +
      "Bag dispenser (shop entrances). A stand holding a roll of long plastic sleeves; you push the umbrella in and pull it out sleeved. It is fast and no water reaches the floor. But every use throws away a plastic sleeve, which goes against the school's campaign on single-use plastic; someone has to refill it; and the bagged umbrella still needs somewhere to go.\n" +
      "\n" +
      "Grid stand with tray (office lobbies). A rectangular frame divided into six to twelve square cells over one shallow tray. Each umbrella has a cell, water collects in one place and the shape fits against a wall. But folding umbrellas again drop to the bottom and stand in the tray; emptying the tray means lifting the frame or sliding a full, shallow tray out; the metal corners can be sharp; and the twelve-cell size is wider than our 65 cm of wall.\n" +
      "\n" +
      "Car seat umbrella sleeve. A waterproof fabric sleeve with an absorbent lining that hangs on the back of a car seat. It is light and soft and soaks up drips, but it holds one umbrella, the lining has to be taken out and dried, and the soft mouth has to be held open with a second hand.\n" +
      "\n" +
      "What I take from this. Almost every product is built for long umbrellas, while more than 70% of our students use folding ones.\n" +
      "\n" +
      "Source for the twelve-cell rack: https://www.example.org/shop/classroom-umbrella-rack-twelve-cell-steel-frame-wit",
  },
];
