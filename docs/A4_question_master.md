状态：草稿（A4 内容代理，2026-11-12），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」）

# A4 题库 · Design Brief（设计说明）· 第一版（按 A4 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 A4 题库 v1.0.0 的唯一交付源，格式照 A2 的题库（`docs/A2_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人 2026-11-12 授权一直做到 A 线做完，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样。
> 题号：G1＝第 1 行「研究发现」第一颗圆点（两条具体的发现）的题，L1＝第 1 行第二颗圆点（每条来自哪项研究）的题；M1＝第 2 行「对你的设计意味着什么」那颗圆点的题；D1＝第 3 行「打算怎么解决问题」那颗圆点的题。短横后面是第几道。字母避开了 A1 用过的 P、B、C、J、E 和 A2 用过的 Q、H、S、W、F。
> 12 题 = 研究发现 6 + 对你的设计意味着什么 3 + 打算怎么解决问题 3。每颗圆点 3 道（同 A2：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 研究发现 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（两条具体的发现）先问。这一行是起点：没过之前先问它。
（设计记录：design brief 的白话定义放在全板第一道直问 G1-1，用 IB 术语表的意思（根据研究、概括有用的发现、写出打算怎么解决问题），落到"你的产品"上。G1-1 的说清带一句"打算去做、还没做的研究不算"：失败原因词表里有 research_plan_not_findings，直问最容易引出把研究计划当发现交上来，全板只挂这一处。L1-1 的说清带一句"光写'根据研究'不算"：判官定义明写这样不算一项研究，属于一定会拒的形态。"来自哪项研究"的格子只写两类（自己做的研究／查过的哪一类资料），和 A2 的一手、二手两类一致，不列工具清单。L1-2、L1-3 的说清多要一项"是哪一条发现"：这颗点查的是每条发现各有来源，答一项来源时要说清是给哪一条的。）

### 点 1 · 两条具体的发现（必填，先问）

**G1-1【直问】**
- ZH：design brief（设计说明）说的是：根据你做过的研究，概括研究里和你的产品有关的发现，再写出你打算怎么解决问题。先说发现：你做过的研究里，发现了哪些和你的产品有关的事？
  - 回答里说清：① 一条从研究里得到、和你的产品有关的具体发现 ② 另一条从研究里得到、和你的产品有关的具体发现。打算去做、还没做的研究不算。
- EN：A design brief simply means: based on the research you've done, you sum up the findings that matter for your product, then say how you plan to solve the problem. So start with the findings: what did your research find out that matters for your product?
  - Your answer should include: ① one specific finding from your research that matters for your product ② another specific finding from your research that matters for your product. Research you haven't done yet doesn't count.

**G1-2【情景】**
- ZH：想象你刚做完最后一项研究，正在翻看记下来的结果。里面有哪些发现和你的产品有关？
  - 回答里说清：① 一条从研究里得到、和你的产品有关的具体发现 ② 另一条从研究里得到、和你的产品有关的具体发现。
- EN：Imagine you've just finished your last piece of research and you're looking back over what you wrote down. Which findings in there matter for your product?
  - Your answer should include: ① one specific finding from your research that matters for your product ② another specific finding from your research that matters for your product.

**G1-3【更具体】**
- ZH：用你自己的话补完这两句：「研究让我知道了……」「我还发现……」
  - 回答里说清：① 一条从研究里得到、和你的产品有关的具体发现 ② 另一条从研究里得到、和你的产品有关的具体发现。
- EN：Finish these two sentences in your own words: "My research showed me that…" "I also found out that…"
  - Your answer should include: ① one specific finding from your research that matters for your product ② another specific finding from your research that matters for your product.

### 点 2 · 每条来自哪项研究

**L1-1【直问】**
- ZH：你写下的每一条发现，分别是从哪项研究得到的？
  - 回答里说清：每条发现是从哪项研究得到的（你自己做的研究，或者查过的哪一类资料）。光写“根据研究”不算。
- EN：Which piece of research did each of your findings come from?
  - Your answer should include: which piece of research each finding came from (research you did yourself, or the kind of source you looked it up in). Just writing "according to my research" doesn't count.

**L1-2【情景】**
- ZH：想象你回头翻自己的研究记录，要找出其中一条发现最早是从哪里来的。你会翻到哪一项研究？
  - 回答里说清：① 是哪一条发现 ② 它是从哪项研究得到的（你自己做的研究，或者查过的哪一类资料）。
- EN：Imagine you're looking back through your research notes to find where one of your findings first came from. Which piece of research would you end up at?
  - Your answer should include: ① which finding it is ② which piece of research it came from (research you did yourself, or the kind of source you looked it up in).

**L1-3【更具体】**
- ZH：挑一条你的发现，用你自己的话补完这句：「我知道这一点，是因为我……」
  - 回答里说清：① 是哪一条发现 ② 它是从哪项研究得到的（你自己做的研究，或者查过的哪一类资料）。
- EN：Pick one of your findings and finish this sentence in your own words: "I know this because I…"
  - Your answer should include: ① which finding it is ② which piece of research it came from (research you did yourself, or the kind of source you looked it up in).

---

## 对你的设计意味着什么 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（发现对设计意味着什么），一条写全就亮（设计定稿：注释要求写明相关性，没说每条都要分析）。
（设计记录：analysis 的白话定义放在这一行的直问 M1-1，只讲在这一板里它说的是什么：把发现和设计连起来、说清为什么相关（第 46 页注释"indicating relevance"）。说清 ② 的格子"要做到什么、要有什么、要避开什么"是判官定义点了名的几种，以"或者别的"收尾，因为判官也认"选哪种做法""为什么和这个设计有关"。M1-1 的说清带一句"光把发现再说一遍不算"：判官定义明写这样不算。三道题都要"是哪一条发现"，因为判官看的是发现和意义连在一起。）

### 点 1 · 发现对设计意味着什么（必填）

**M1-1【直问】**
- ZH：analysis（分析）在这里说的是：把研究发现和你的设计连起来，说清这条发现为什么和你的产品有关。挑一条你的发现：它对你要做的产品意味着什么？
  - 回答里说清：① 是哪一条发现 ② 它对你的产品意味着什么（产品要做到什么、要有什么、要避开什么，或者别的）。光把发现再说一遍不算。
- EN：Analysis here simply means: linking a research finding to your design, and saying why it matters for your product. Pick one of your findings: what does it mean for the product you're making?
  - Your answer should include: ① which finding it is ② what it means for your product — what it needs to do, have or avoid, or something else. Just repeating the finding doesn't count.

**M1-2【情景】**
- ZH：想象你正要画产品的第一张草图，研究发现就放在手边。其中哪一条会让你改变草图上的样子？会怎么改？
  - 回答里说清：① 是哪一条发现 ② 你的产品因为它要做成什么样。
- EN：Imagine you're about to draw the first sketch of your product, with your research findings right next to you. Which finding would change what you draw, and how?
  - Your answer should include: ① which finding it is ② how your product has to look or work because of it.

**M1-3【更具体】**
- ZH：用你自己的话补完这句：「因为我发现……，所以我的产品要……」
  - 回答里说清：① 是哪一条发现 ② 你的产品因为它要做成什么样。
- EN：Finish this sentence in your own words: "Because I found that…, my product needs to…"
  - Your answer should include: ① which finding it is ② how your product has to look or work because of it.

---

## 打算怎么解决问题 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（打算做什么、怎么解决问题）。
（设计记录：这一行不再给 design brief 下定义，G1-1 已经定义过。不问可衡量的规格（归 B），也不要求再写问题本身（问题在 A1）。D1-1 的说清带一句"光把问题再说一遍不算"：失败原因词表里有 problem_restated_as_brief，直问最容易引出把 A1 的问题陈述再贴一遍，全板只挂这一处。spec_list_as_brief 这一条没有挂"不算"句：三道题的问法都不会把学生往规格表上带（细则 7：一个标签挂在题干把那种跑偏摆到学生眼前的那一道，没有这样的题就不挂）。D1-2 的情景借用 A1 已经写过的使用者，不预设任何研究结果。）

### 点 1 · 打算做什么、怎么解决问题（必填）

**D1-1【直问】**
- ZH：根据你做过的研究，你打算设计什么？它大致怎么解决你要解决的问题？
  - 回答里说清：① 你打算设计的是什么 ② 它大致怎么解决你要解决的问题。光把问题再说一遍不算。
- EN：Based on the research you've done, what are you planning to design? Roughly how will it solve the problem you want to solve?
  - Your answer should include: ① what you're planning to design ② roughly how it will solve the problem. Just describing the problem again doesn't count.

**D1-2【情景】**
- ZH：想象你的产品已经做好了，你第一次把它交给你的使用者用。它是一个什么样的东西？它怎么帮使用者解决问题？
  - 回答里说清：① 你打算设计的是什么 ② 它大致怎么解决你要解决的问题。
- EN：Imagine your product is finished and you're giving it to your user for the first time. What is it, and how does it help them with the problem?
  - Your answer should include: ① what you're planning to design ② roughly how it will solve the problem.

**D1-3【更具体】**
- ZH：用你自己的话补完这句：「我打算设计……，它会靠……来解决问题。」
  - 回答里说清：① 你打算设计的是什么 ② 它大致怎么解决你要解决的问题。
- EN：Finish this sentence in your own words: "I'm planning to design…, and it will solve the problem by…"
  - Your answer should include: ① what you're planning to design ② roughly how it will solve the problem.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，A4 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致。

### 第 1 行 研究发现

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| G1-1／G1-2／G1-3 ①（圆点：两条具体的发现） | 一条从研究里得到、和你的产品有关的具体发现 | one specific finding from your research that matters for your product | 必须 |
| G1-1／G1-2／G1-3 ② | 另一条从研究里得到、和你的产品有关的具体发现 | another specific finding from your research that matters for your product | 必须 |
| L1-1（圆点：每条来自哪项研究） | 每条发现是从哪项研究得到的（你自己做的研究，或者查过的哪一类资料） | which piece of research each finding came from (research you did yourself, or the kind of source you looked it up in) | 必须 |
| L1-2／L1-3 ① | 是哪一条发现 | which finding it is | 必须 |
| L1-2／L1-3 ② | 它是从哪项研究得到的（你自己做的研究，或者查过的哪一类资料） | which piece of research it came from (research you did yourself, or the kind of source you looked it up in) | 必须 |

### 第 2 行 对你的设计意味着什么（圆点：发现对设计意味着什么）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| M1-1 ①／M1-2 ①／M1-3 ① | 是哪一条发现 | which finding it is | 必须 |
| M1-1 ② | 它对你的产品意味着什么（产品要做到什么、要有什么、要避开什么，或者别的） | what it means for your product — what it needs to do, have or avoid, or something else | 必须 |
| M1-2 ②／M1-3 ② | 你的产品因为它要做成什么样 | how your product has to look or work because of it | 必须 |

### 第 3 行 打算怎么解决问题（圆点：打算做什么、怎么解决问题）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| D1-1／D1-2／D1-3 ① | 你打算设计的是什么 | what you're planning to design | 必须 |
| D1-1／D1-2／D1-3 ② | 它大致怎么解决你要解决的问题 | roughly how it will solve the problem | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 A4 自己的"还差"句（`content/criteria/A4.json` 的 display.hint_template_*，落地见 registry_patch.md 第 4 项）；共用的那句写的是"草稿里的研究计划"，在 A4 不真。
- G1-1 只写了一条：还差：「另一条从研究里得到、和你的产品有关的具体发现」。再答一次，或者写进草稿里的 design brief。
- L1-2 只写了"问卷"、没说是哪一条发现的：还差：「是哪一条发现」。再答一次，或者写进草稿里的 design brief。
- M1-1 只把发现又说了一遍：还差：「它对你的产品意味着什么（产品要做到什么、要有什么、要避开什么，或者别的）」。再答一次，或者写进草稿里的 design brief。
- D1-1 只写了要做一个什么东西：还差：「它大致怎么解决你要解决的问题」。再答一次，或者写进草稿里的 design brief。

*（三行全部写完，已授权落地，上线后统一审。本文件为 A4 题库 v1.0.0 落地的唯一交付源。）*
