状态：草稿（C、D 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# C1 题库 · 制作计划 · 第一版（按 C1 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 C1 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人授权一直做完，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样。
> 题号：Kk＝本板第 k 颗圆点的题（按清单顺序数圆点），短横后面是第几道。本板一个字母，一颗点一个数字；各板的 master 分开解析，字母和别的板重了也不撞。
> 15 题 = 制作步骤 6 + 时间和资源 6 + 高效安排 3。每颗圆点 3 道（同 A2–A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 制作步骤 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（按先后排的步骤）先问。这一行是起点：没过之前先问它。
（设计记录：计划（plan）的白话定义放在全板第一道直问 K1-1，按官方原句的意思（按先后写出做出产品的步骤，让同学照着也能做出来），落到"你的产品"上。K1-1 的说清带一句"光写调研、设计、制作、测试这些阶段名不算"：失败原因词表里有 design_cycle_as_plan，直问最容易引出把设计循环的阶段当步骤交上来，全板只挂这一处。parts_list_as_plan 没挂：三道步骤题的问法都不会把学生往零件清单上带。K2-1 的说清带一句"光写部件名，或者只写'制作''完成'，不算"：判官定义明写这两种不算一步。）

### 点 1 · 按先后排的步骤（必填，先问）

**K1-1【直问】**
- ZH：计划（plan）在这里说的是：把做出你的产品要经过的步骤按先后写下来，让同学照着也能做出来。先说步骤：要做出你的产品，你打算按什么顺序一步一步做？
  - 回答里说清：① 做出你的产品要经过的步骤 ② 这些步骤的先后顺序。光写调研、设计、制作、测试这些阶段名不算。
- EN：A plan here simply means: the steps to make your product, written in order, so a classmate could follow them and make it too. So start with the steps: in what order will you make your product, step by step?
  - Your answer should include: ① the steps to make your product ② the order of those steps. Just naming stages like research, design, make and test doesn't count.

**K1-2【情景】**
- ZH：想象明天就开始动手做你的产品。你第一步做什么？做完以后接着做什么，一直到做完？
  - 回答里说清：① 做出你的产品要经过的步骤 ② 这些步骤的先后顺序。
- EN：Imagine you start making your product tomorrow. What do you do first? What comes next, all the way until it's finished?
  - Your answer should include: ① the steps to make your product ② the order of those steps.

**K1-3【更具体】**
- ZH：用你自己的话补完这几句：「第一步，我先……」「接着，我……」「最后，我……」
  - 回答里说清：① 做出你的产品要经过的步骤 ② 这些步骤的先后顺序。
- EN：Finish these sentences in your own words: "First, I…" "Next, I…" "Last, I…"
  - Your answer should include: ① the steps to make your product ② the order of those steps.

### 点 2 · 每一步具体做什么（必填）

**K2-1【直问】**
- ZH：你的计划里，每一步具体要对产品的哪个部分做什么？用什么来做？
  - 回答里说清：每一步对哪个部分或哪样材料做什么、用什么工具或机器来做（用得到的话）。光写部件名，或者只写“制作”“完成”，不算。
- EN：In your plan, what exactly do you do to which part of your product in each step, and what do you use?
  - Your answer should include: what you do in each step, to which part or material, and with which tool or machine (if one is used). Just writing a part's name, or just "make" or "finish", doesn't count.

**K2-2【情景】**
- ZH：想象一个同学拿着你的计划，要照着把你的产品做出来。读到每一步时，他/她得知道要对哪个部分做什么、用什么来做。你的每一步具体是什么？
  - 回答里说清：每一步对哪个部分或哪样材料做什么、用什么工具或机器来做（用得到的话）。
- EN：Imagine a classmate has your plan and is going to make your product from it. At each step they need to know what to do to which part, and with what. What exactly is each of your steps?
  - Your answer should include: what you do in each step, to which part or material, and with which tool or machine (if one is used).

**K2-3【更具体】**
- ZH：挑计划里的一步，用你自己的话补完这句：「这一步，我要用……把……」
  - 回答里说清：① 是哪一步 ② 这一步用什么、对哪个部分做什么。
- EN：Pick one step in your plan and finish this sentence in your own words: "In this step, I use… to…"
  - Your answer should include: ① which step it is ② what you use in this step, and what you do to which part.

---

## 时间和资源 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（每一步的时间）先问。
（设计记录：资源（resources）的白话定义放在这一行的点 2 直问 K4-1（做产品要用到的材料、工具、设备或软件），官方没下定义，只按字面讲。K3-1 的说清带一句"只写一个总的截止日期不算"：判官定义明写只有总期限不算。K4-1 的说清带一句"光写'材料''工具'这种总称不算"：判官定义明写只有总称不算。资源要两样，用 ①② 两小条说，不写"至少"（题库细则 6）。）

### 点 1 · 每一步的时间（必填）

**K3-1【直问】**
- ZH：你计划里的每一步，大概要花多久，或者打算在哪天、第几节课做？
  - 回答里说清：每一步大概要多久，或者打算在哪天、第几节课做。只写一个总的截止日期不算。
- EN：For each step in your plan, about how long will it take, or which day or lesson will you do it in?
  - Your answer should include: about how long each step takes, or which day or lesson you'll do it in. Just one final deadline doesn't count.

**K3-2【情景】**
- ZH：想象你在课表上给做产品的每一步排时间。每一步排在哪一周、哪一节课，各占多长时间？
  - 回答里说清：每一步排在什么时候，或者要多久。
- EN：Imagine you're fitting each step of making your product into your timetable. Which week or lesson does each step go in, and how long does it take?
  - Your answer should include: when each step happens, or how long it takes.

**K3-3【更具体】**
- ZH：从计划里挑一步，用你自己的话补完这句：「这一步大概要……，我打算在……做。」
  - 回答里说清：① 是哪一步 ② 这一步大概要多久，或者打算什么时候做。
- EN：Pick one step from your plan and finish this sentence in your own words: "This step takes about…, and I plan to do it in…"
  - Your answer should include: ① which step it is ② about how long this step takes, or when you plan to do it.

### 点 2 · 用到的材料、工具或设备（必填）

**K4-1【直问】**
- ZH：资源（resources）在这里说的是做你的产品要用到的东西：材料、工具、设备或软件。你的产品要用到哪些资源？
  - 回答里说清：① 一样写出具体名字的材料、工具、设备或软件 ② 另一样写出具体名字的材料、工具、设备或软件。光写“材料”“工具”这种总称不算。
- EN：Resources here simply means the things you need to make your product: materials, tools, equipment or software. Which resources will your product need?
  - Your answer should include: ① one material, tool, piece of equipment or software, by its name ② another one, by its name. Just writing "materials" or "tools" doesn't count.

**K4-2【情景】**
- ZH：想象开工前，你要先把做产品要用的东西都准备好。你会准备哪些材料和工具？
  - 回答里说清：① 一样写出具体名字的材料、工具、设备或软件 ② 另一样写出具体名字的材料、工具、设备或软件。
- EN：Imagine that before you start, you gather everything you need to make your product. Which materials and tools do you gather?
  - Your answer should include: ① one material, tool, piece of equipment or software, by its name ② another one, by its name.

**K4-3【更具体】**
- ZH：从计划里挑一步，做这一步要用到哪些材料、工具、设备或软件？
  - 回答里说清：① 是哪一步 ② 这一步要用到的材料、工具、设备或软件，写出具体名字。
- EN：Pick one step from your plan. Which materials, tools, equipment or software does that step need?
  - Your answer should include: ① which step it is ② the materials, tools, equipment or software that step needs, by name.

---

## 高效安排 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（哪个安排省了时间或材料），一条写全就亮。
（设计记录：高效（efficient）的白话定义放在这一行的直问 K5-1，只讲这一板里它说的是什么（计划的安排能省时间或省材料）。K5-1 的说清带一句"光说'我会合理安排时间'不算"：失败原因词表里有 efficiency_claim_only，直问最容易引出这种表态，全板只挂这一处。K5-2 的情景是把整份计划从头读到尾找能省的地方，对每个项目都成立，不预设一定有等待时间。）

### 点 1 · 哪个安排省了时间或材料（必填）

**K5-1【直问】**
- ZH：高效（efficient）在这里说的是：计划里的安排能帮你省时间，或者省材料。挑你计划里的一个安排：它省下了什么，是怎么省下来的？
  - 回答里说清：① 是哪个安排 ② 它省了时间还是省了材料，怎么省的。光说“我会合理安排时间”不算。
- EN：Efficient here simply means: the way your plan is arranged saves you time or saves materials. Pick one arrangement in your plan: what does it save, and how?
  - Your answer should include: ① which arrangement it is ② whether it saves time or materials, and how. Just saying "I'll manage my time well" doesn't count.

**K5-2【情景】**
- ZH：想象你把整份计划从头读到尾，要找出能少花时间或少用材料的地方。你在计划里是怎么安排那一处的？它省下了什么？
  - 回答里说清：① 是哪个安排 ② 它省了时间还是省了材料，怎么省的。
- EN：Imagine you read your whole plan from start to finish, looking for where it takes less time or uses fewer materials. How have you arranged that part of your plan, and what does it save?
  - Your answer should include: ① which arrangement it is ② whether it saves time or materials, and how.

**K5-3【更具体】**
- ZH：用你自己的话补完这句：「我把……安排在……，这样能省下……」
  - 回答里说清：① 是哪个安排 ② 它省了时间还是省了材料，怎么省的。
- EN：Finish this sentence in your own words: "I've planned… so that I save…"
  - Your answer should include: ① which arrangement it is ② whether it saves time or materials, and how.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，C1 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致（两处由同一份数据生成）。

### 第 1 行 制作步骤

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| K1-1 ①（圆点：按先后排的步骤） | 做出你的产品要经过的步骤 | the steps to make your product | 必须 |
| K1-1 ② | 这些步骤的先后顺序 | the order of those steps | 必须 |
| K1-2 ① | 做出你的产品要经过的步骤 | the steps to make your product | 必须 |
| K1-2 ② | 这些步骤的先后顺序 | the order of those steps | 必须 |
| K1-3 ① | 做出你的产品要经过的步骤 | the steps to make your product | 必须 |
| K1-3 ② | 这些步骤的先后顺序 | the order of those steps | 必须 |
| K2-1 （圆点：每一步具体做什么） | 每一步对哪个部分或哪样材料做什么、用什么工具或机器来做（用得到的话） | what you do in each step, to which part or material, and with which tool or machine (if one is used) | 必须 |
| K2-2  | 每一步对哪个部分或哪样材料做什么、用什么工具或机器来做（用得到的话） | what you do in each step, to which part or material, and with which tool or machine (if one is used) | 必须 |
| K2-3 ① | 是哪一步 | which step it is | 必须 |
| K2-3 ② | 这一步用什么、对哪个部分做什么 | what you use in this step, and what you do to which part | 必须 |

### 第 2 行 时间和资源

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| K3-1 （圆点：每一步的时间） | 每一步大概要多久，或者打算在哪天、第几节课做 | about how long each step takes, or which day or lesson you'll do it in | 必须 |
| K3-2  | 每一步排在什么时候，或者要多久 | when each step happens, or how long it takes | 必须 |
| K3-3 ① | 是哪一步 | which step it is | 必须 |
| K3-3 ② | 这一步大概要多久，或者打算什么时候做 | about how long this step takes, or when you plan to do it | 必须 |
| K4-1 ①（圆点：用到的材料、工具或设备） | 一样写出具体名字的材料、工具、设备或软件 | one material, tool, piece of equipment or software, by its name | 必须 |
| K4-1 ② | 另一样写出具体名字的材料、工具、设备或软件 | another one, by its name | 必须 |
| K4-2 ① | 一样写出具体名字的材料、工具、设备或软件 | one material, tool, piece of equipment or software, by its name | 必须 |
| K4-2 ② | 另一样写出具体名字的材料、工具、设备或软件 | another one, by its name | 必须 |
| K4-3 ① | 是哪一步 | which step it is | 必须 |
| K4-3 ② | 这一步要用到的材料、工具、设备或软件，写出具体名字 | the materials, tools, equipment or software that step needs, by name | 必须 |

### 第 3 行 高效安排

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| K5-1 ①（圆点：哪个安排省了时间或材料） | 是哪个安排 | which arrangement it is | 必须 |
| K5-1 ② | 它省了时间还是省了材料，怎么省的 | whether it saves time or materials, and how | 必须 |
| K5-2 ① | 是哪个安排 | which arrangement it is | 必须 |
| K5-2 ② | 它省了时间还是省了材料，怎么省的 | whether it saves time or materials, and how | 必须 |
| K5-3 ① | 是哪个安排 | which arrangement it is | 必须 |
| K5-3 ② | 它省了时间还是省了材料，怎么省的 | whether it saves time or materials, and how | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 C1 自己的"还差"句（`content/criteria/C1.json` 的 display.hint_template_*）。
- K1-1 只写了几个步骤、没排先后：还差：「这些步骤的先后顺序」。再答一次，或者写进草稿里的计划。
- K3-3 只写了用时、没说是哪一步：还差：「是哪一步」。再答一次，或者写进草稿里的计划。
- K4-1 只写了一样材料：还差：「另一样写出具体名字的材料、工具、设备或软件」。再答一次，或者写进草稿里的计划。
- K5-1 只说了哪个安排、没说省了什么：还差：「它省了时间还是省了材料，怎么省的」。再答一次，或者写进草稿里的计划。

*（全部写完，已授权落地，上线后统一审。本文件为 C1 题库 v1.0.0 落地的唯一交付源。）*
