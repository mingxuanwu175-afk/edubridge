状态：草稿（B 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# B1 题库 · 设计规格（design specification） · 第一版（按 B1 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 B1 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人 2026-11-21 授权 A–D 全部做好，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样（同一份数据生成）。
> 题号：T1＝第 1 行「成功标准」第一颗圆点（成品要达到的成功标准）的题，T2＝第 1 行第二颗圆点（能检验有没有做到）的题；Y1＝第 2 行「标准的来由」那颗圆点的题。短横后面是第几道。题号字母只在本板文件里唯一（各板 master 分开解析）。
> 9 题 = 成功标准 6 + 标准的来由 3。每颗圆点 3 道（同 A2—A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 成功标准 板块（6 题 = 点1×3 + 点2×3） · 已授权落地，上线后统一审

计分：两颗都要；点 1（成品要达到的成功标准）先问。这一行是起点：没过之前先问它。
（设计记录：设计规格和成功标准的白话定义放在全板第一道直问 T1-1，用 IB 术语表的意思（成品要做到的要求、所有合格方案都要满足），落到「你的产品」上。T1-1 的说清带一句「光写你打算做一个什么样的产品不算」：失败原因词表里有 brief_as_spec，直问「要做到哪些要求」最容易引出把 A4 那段 brief 再写一遍，全板只挂这一处。T2-1 的说清带一句「只写“好看”“耐用”这类形容词不算」：vague_only，问「怎么查」的直问最容易引出只写形容词。evaluation_not_spec 没挂：三道题都没有让学生写测试结果的问法。题干不写「至少两条」（细则 6 门槛不上屏），用 ①② 两项分开要。T2-1 要两条，T2-2、T2-3 只要一条：判官把草稿里已有的和回答加的合起来数，照 A4 第 1 行的做法。T2-2 的「量什么、数什么，或者怎么试」只列检验的几种动作，不列具体项目。）

### 点 1 · 成品要达到的成功标准（必填，先问）

**T1-1【直问】**
- ZH：design specification（设计规格）说的是：你的产品做出来以后要做到的一条条要求，也就是 success criteria（成功标准），后面想出的每个设计构想都要满足它们。你的产品要做到哪些要求，才算设计成功？
  - 回答里说清：① 一条你的产品要做到的要求 ② 另一条你的产品要做到的要求。光写你打算做一个什么样的产品不算。
- EN：A design specification simply means: the list of things your product must do once it's made, which are its success criteria. Every design idea you come up with later has to meet them. So what must your product do for the design to count as a success?
  - Your answer should include: ① one thing your product must do or be ② another thing your product must do or be. Just saying what kind of product you plan to make doesn't count.

**T1-2【情景】**
- ZH：想象你的产品已经做好，正要交给你的使用者第一次用。要看到它做到哪几件事，你才会说这个设计成功了？
  - 回答里说清：① 一条你的产品要做到的要求 ② 另一条你的产品要做到的要求。
- EN：Imagine your product is finished and you're about to give it to your user to use for the first time. What would you need to see it do before you'd call the design a success?
  - Your answer should include: ① one thing your product must do or be ② another thing your product must do or be.

**T1-3【更具体】**
- ZH：用你自己的话补完这两句：「我的产品必须……」「我的产品还必须……」
  - 回答里说清：① 一条你的产品要做到的要求 ② 另一条你的产品要做到的要求。
- EN：Finish these two sentences in your own words: "My product must…" "My product must also…"
  - Your answer should include: ① one thing your product must do or be ② another thing your product must do or be.

### 点 2 · 能检验有没有做到

**T2-1【直问】**
- ZH：一条成功标准能检验，说的是产品做出来以后，查得出它有没有做到。挑两条你的成功标准：产品做出来以后，你各用什么来查它们有没有做到？
  - 回答里说清：① 一条成功标准，以及用什么数值、范围或办法查它有没有做到 ② 另一条成功标准，以及用什么数值、范围或办法查它有没有做到。只写“好看”“耐用”这类形容词不算。
- EN：A success criterion is checkable when, once your product is made, there's a way to find out whether it's been met. Pick two of your success criteria: once your product is made, how will you check each one?
  - Your answer should include: ① one success criterion, and the number, range or method you'll use to check it ② another success criterion, and the number, range or method you'll use to check it. Just an adjective ("nice-looking", "durable") doesn't count.

**T2-2【情景】**
- ZH：想象你的产品做好了，你拿着设计规格，一条一条地查它有没有做到。挑一条成功标准：查这一条的时候，你要量什么、数什么，或者怎么试？
  - 回答里说清：① 是哪一条成功标准 ② 用什么数值、范围或办法查它有没有做到。
- EN：Imagine your product is finished and you're going down your design specification, checking each line. Pick one success criterion: when you check that one, what will you measure, count or test?
  - Your answer should include: ① which success criterion it is ② the number, range or method you'll use to check whether it's met.

**T2-3【更具体】**
- ZH：挑一条成功标准，用你自己的话补完这句：「要知道这一条有没有做到，我会……」
  - 回答里说清：① 是哪一条成功标准 ② 用什么数值、范围或办法查它有没有做到。
- EN：Pick one success criterion and finish this sentence in your own words: "To find out whether this one is met, I'll…"
  - Your answer should include: ① which success criterion it is ② the number, range or method you'll use to check whether it's met.

---

## 标准的来由 板块（3 题 = 点1×3） · 已授权落地，上线后统一审

计分：一颗点（依据的研究结果），一条成功标准写全就亮（设计定稿架构师默认 3）。
（设计记录：Y1-1 的说清带一句「光写“根据研究”不算」：判官定义明写只写「根据研究」不算，属于一定会拒的形态。题干预设「做过研究」：B 板在 A 板的研究之后，三套原句都说以研究或数据为依据。三道题都要「是哪一条成功标准」，因为判官看的是标准和来由连在一起。）

### 点 1 · 依据的研究结果（必填）

**Y1-1【直问】**
- ZH：设计规格里的成功标准，要以你做过的研究为依据。挑一条成功标准：它是根据哪项研究的什么结果定下来的？
  - 回答里说清：① 是哪一条成功标准 ② 它根据的是哪项研究的什么结果。光写“根据研究”不算。
- EN：The success criteria in a design specification should be based on the research you've done. Pick one success criterion: which research result is it based on?
  - Your answer should include: ① which success criterion it is ② which piece of research it's based on, and what that research found. Just writing "based on my research" doesn't count.

**Y1-2【情景】**
- ZH：想象你回头翻自己的研究记录，要找出其中一条成功标准是从哪里来的。你会翻到哪一项研究的哪个结果？
  - 回答里说清：① 是哪一条成功标准 ② 它根据的是哪项研究的什么结果。
- EN：Imagine you're looking back through your research notes to find where one of your success criteria came from. Which piece of research, and which result in it, would you end up at?
  - Your answer should include: ① which success criterion it is ② which piece of research it's based on, and what that research found.

**Y1-3【更具体】**
- ZH：挑一条成功标准，用你自己的话补完这句：「我把这一条定下来，是因为研究里发现……」
  - 回答里说清：① 是哪一条成功标准 ② 它根据的是哪项研究的什么结果。
- EN：Pick one success criterion and finish this sentence in your own words: "I set this one because my research found that…"
  - Your answer should include: ① which success criterion it is ② which piece of research it's based on, and what that research found.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，B1 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致。

### 成功标准

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| T1-1 ① | 一条你的产品要做到的要求 | one thing your product must do or be | 必须 |
| T1-1 ② | 另一条你的产品要做到的要求 | another thing your product must do or be | 必须 |
| T1-2 ① | 一条你的产品要做到的要求 | one thing your product must do or be | 必须 |
| T1-2 ② | 另一条你的产品要做到的要求 | another thing your product must do or be | 必须 |
| T1-3 ① | 一条你的产品要做到的要求 | one thing your product must do or be | 必须 |
| T1-3 ② | 另一条你的产品要做到的要求 | another thing your product must do or be | 必须 |
| T2-1 ① | 一条成功标准，以及用什么数值、范围或办法查它有没有做到 | one success criterion, and the number, range or method you'll use to check it | 必须 |
| T2-1 ② | 另一条成功标准，以及用什么数值、范围或办法查它有没有做到 | another success criterion, and the number, range or method you'll use to check it | 必须 |
| T2-2 ① | 是哪一条成功标准 | which success criterion it is | 必须 |
| T2-2 ② | 用什么数值、范围或办法查它有没有做到 | the number, range or method you'll use to check whether it's met | 必须 |
| T2-3 ① | 是哪一条成功标准 | which success criterion it is | 必须 |
| T2-3 ② | 用什么数值、范围或办法查它有没有做到 | the number, range or method you'll use to check whether it's met | 必须 |

### 标准的来由

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| Y1-1 ① | 是哪一条成功标准 | which success criterion it is | 必须 |
| Y1-1 ② | 它根据的是哪项研究的什么结果 | which piece of research it's based on, and what that research found | 必须 |
| Y1-2 ① | 是哪一条成功标准 | which success criterion it is | 必须 |
| Y1-2 ② | 它根据的是哪项研究的什么结果 | which piece of research it's based on, and what that research found | 必须 |
| Y1-3 ① | 是哪一条成功标准 | which success criterion it is | 必须 |
| Y1-3 ② | 它根据的是哪项研究的什么结果 | which piece of research it's based on, and what that research found | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 B1 自己的"还差"句（`content/criteria/B1.json` 的 display.hint_template_*）；共用的那句写的是"草稿里的研究计划"，在 B1 不真。
- T1-1 只写了一条：还差：「另一条你的产品要做到的要求」。再答一次，或者写进草稿里的设计规格。
- T2-2 只写了「用尺量」、没说是哪一条的：还差：「是哪一条成功标准」。再答一次，或者写进草稿里的设计规格。
- Y1-1 只写了「根据问卷」：还差：「它根据的是哪项研究的什么结果」。再答一次，或者写进草稿里的设计规格。

*（全部写完，已授权落地，上线后统一审。本文件为 B1 题库 v1.0.0 落地的唯一交付源。）*
