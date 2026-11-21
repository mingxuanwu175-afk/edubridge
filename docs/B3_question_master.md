状态：草稿（B 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# B3 题库 · 选定的设计（chosen design） · 第一版（按 B3 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 B3 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人 2026-11-21 授权 A–D 全部做好，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样（同一份数据生成）。
> 题号：V1＝第 1 行「选定的设计」第一颗圆点（选了哪一个）的题，V2＝第 1 行第二颗圆点（选定设计的关键特征）的题；X1＝第 2 行「为什么选它」第一颗圆点（选它的理由）的题，X2＝第 2 行第二颗圆点（对照设计规格的理由）的题。短横后面是第几道。题号字母只在本板文件里唯一（各板 master 分开解析）。
> 12 题 = 选定的设计 6 + 为什么选它 6。每颗圆点 3 道（同 A2—A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 选定的设计 板块（6 题 = 点1×3 + 点2×3） · 已授权落地，上线后统一审

计分：两颗都要；点 1（选了哪一个）先问。这一行是起点：没过之前先问它。
（设计记录：选定的设计的白话定义放在全板第一道直问 V1-1：从几个构想里最后定下来要做的那一个，可以是合起来的。说清只有一项，用「或者」连两种：判官定义两种都认（选了一个、或几个合成的）。V2-1 的说清带一句「光写“见图”不算」：判官定义明写指向草图的字不算，问关键特征的直问最容易引出「见图」。V2 三道题都只问选定的那一个，不问别的构想（别的构想归 B2）。）

### 点 1 · 选了哪一个（必填，先问）

**V1-1【直问】**
- ZH：chosen design（选定的设计）说的是：你从几个设计构想里最后定下来要做的那一个，可以是其中一个构想，也可以是几个构想合起来的样子。你最后选定的是哪个设计？
  - 回答里说清：选定的是哪一个构想，或者把哪几个构想合成了什么。
- EN：The chosen design simply means: the one design you finally decide to make out of your ideas. It can be one of your ideas, or several ideas put together. Which design did you choose in the end?
  - Your answer should include: which idea you chose, or which ideas you combined and into what.

**V1-2【情景】**
- ZH：想象你正要把最后决定做的设计讲给你的使用者听。它是你的哪一个构想，或者是哪几个构想合起来的？
  - 回答里说清：选定的是哪一个构想，或者把哪几个构想合成了什么。
- EN：Imagine you're about to tell your user which design you've decided to make. Which of your ideas is it, or which ideas did you put together?
  - Your answer should include: which idea you chose, or which ideas you combined and into what.

**V1-3【更具体】**
- ZH：用你自己的话补完这句：「我最后选定的设计是……」
  - 回答里说清：选定的是哪一个构想，或者把哪几个构想合成了什么。
- EN：Finish this sentence in your own words: "The design I finally chose is…"
  - Your answer should include: which idea you chose, or which ideas you combined and into what.

### 点 2 · 选定设计的关键特征

**V2-1【直问】**
- ZH：你选定的设计有哪些关键特征？它主要由哪些部分组成、用什么材料、怎么用？
  - 回答里说清：选定设计的关键特征（主要部分、材料，或者怎么用、怎么起作用）。光写“见图”不算。
- EN：What are the key features of your chosen design: its main parts, what it's made of, or how it's used?
  - Your answer should include: the key features of your chosen design (its main parts, materials, or how it's used or works). Just writing "see the drawing" doesn't count.

**V2-2【情景】**
- ZH：想象你选定的设计已经做成了产品，你的使用者第一次拿起它。他/她手里的产品由哪些部分组成，怎么用？
  - 回答里说清：选定设计的关键特征（主要部分、材料，或者怎么用、怎么起作用）。
- EN：Imagine your chosen design has been made, and your user picks it up for the first time. What parts is the thing in their hands made of, and how do they use it?
  - Your answer should include: the key features of your chosen design (its main parts, materials, or how it's used or works).

**V2-3【更具体】**
- ZH：用你自己的话补完这句：「我选定的设计由……组成，用的时候……」
  - 回答里说清：选定设计的关键特征（主要部分、材料，或者怎么用、怎么起作用）。
- EN：Finish this sentence in your own words: "My chosen design is made up of…, and when it's used…"
  - Your answer should include: the key features of your chosen design (its main parts, materials, or how it's used or works).

---

## 为什么选它 板块（6 题 = 点1×3 + 点2×3） · 已授权落地，上线后统一审

计分：两颗都要；点 1（选它的理由）先问。
（设计记录：论证（justify）的白话定义放在 X1-1，用命令词的意思：给出站得住的理由。X1-1 的说清带一句「光写“我最喜欢”不算」：preference_only，问「为什么选它」最顺手的答法就是喜欢。X2-1 的说清带一句「光写“符合我所有的规格”不算」：generic_spec_claim，问「怎样满足规格」最顺手的答法就是这一句。X2 的 ① 括号里要「写出这一条说的是什么」：单扫 B3 时规格多半不在粘贴里，只写条目编号判官认不出。rating_only、evaluation_not_selection 没挂：没有一道题往打分或测试结果上带。X1-2 的情景是和没选的构想并排比，判官把比较算理由；对照规格由 X2 的题去问。）

### 点 1 · 选它的理由（必填，先问）

**X1-1【直问】**
- ZH：justify（论证）说的是：给出站得住的理由，说清为什么选这个设计。你为什么选它，不选别的构想？
  - 回答里说清：① 一条选它的理由 ② 另一条选它的理由。光写“我最喜欢”不算。
- EN：Justify simply means: giving sound reasons for why you chose this design. Why did you choose it over your other ideas?
  - Your answer should include: ① one reason you chose it ② another reason you chose it. Just writing "I like it best" doesn't count.

**X1-2【情景】**
- ZH：想象你把选定的设计和另一个没选的构想并排放着。选定的这个比另一个好在哪儿？
  - 回答里说清：① 一条选它的理由 ② 另一条选它的理由。
- EN：Imagine your chosen design sitting next to one of the ideas you didn't choose. In what ways is the chosen one better?
  - Your answer should include: ① one reason you chose it ② another reason you chose it.

**X1-3【更具体】**
- ZH：用你自己的话补完这两句：「我选它，一是因为……」「二是因为……」
  - 回答里说清：① 一条选它的理由 ② 另一条选它的理由。
- EN：Finish these two sentences in your own words: "One reason I chose it is…" "Another reason is…"
  - Your answer should include: ① one reason you chose it ② another reason you chose it.

### 点 2 · 对照设计规格的理由

**X2-1【直问】**
- ZH：论证选定的设计，要对照你的设计规格：点出规格里的一条要求，说清这个设计怎样满足它。挑一条设计规格里的要求：你选定的设计怎样满足它？
  - 回答里说清：① 设计规格里的哪一条要求（写出这一条说的是什么） ② 选定的设计怎样满足这一条。光写“符合我所有的规格”不算。
- EN：Your choice should be justified against your design specification: name one requirement from it and say how the design meets it. Pick one requirement from your design specification: how does your chosen design meet it?
  - Your answer should include: ① which requirement from your design specification (what it says) ② how your chosen design meets it. Just writing "it meets all my specifications" doesn't count.

**X2-2【情景】**
- ZH：想象你拿着设计规格，一条一条地对照你选定的设计。挑其中一条：这个设计哪一点让你觉得它满足这一条？
  - 回答里说清：① 设计规格里的哪一条要求（写出这一条说的是什么） ② 选定的设计怎样满足这一条。
- EN：Imagine you're going down your design specification line by line, holding it up against your chosen design. Pick one line: what about the design makes you think it meets that one?
  - Your answer should include: ① which requirement from your design specification (what it says) ② how your chosen design meets it.

**X2-3【更具体】**
- ZH：用你自己的话补完这句：「规格里要求……，我选定的设计……，所以满足了这一条。」
  - 回答里说清：① 设计规格里的哪一条要求（写出这一条说的是什么） ② 选定的设计怎样满足这一条。
- EN：Finish this sentence in your own words: "My specification says…, and my chosen design…, so it meets that one."
  - Your answer should include: ① which requirement from your design specification (what it says) ② how your chosen design meets it.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，B3 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致。

### 选定的设计

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| V1-1 | 选定的是哪一个构想，或者把哪几个构想合成了什么 | which idea you chose, or which ideas you combined and into what | 必须 |
| V1-2 | 选定的是哪一个构想，或者把哪几个构想合成了什么 | which idea you chose, or which ideas you combined and into what | 必须 |
| V1-3 | 选定的是哪一个构想，或者把哪几个构想合成了什么 | which idea you chose, or which ideas you combined and into what | 必须 |
| V2-1 | 选定设计的关键特征（主要部分、材料，或者怎么用、怎么起作用） | the key features of your chosen design (its main parts, materials, or how it's used or works) | 必须 |
| V2-2 | 选定设计的关键特征（主要部分、材料，或者怎么用、怎么起作用） | the key features of your chosen design (its main parts, materials, or how it's used or works) | 必须 |
| V2-3 | 选定设计的关键特征（主要部分、材料，或者怎么用、怎么起作用） | the key features of your chosen design (its main parts, materials, or how it's used or works) | 必须 |

### 为什么选它

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| X1-1 ① | 一条选它的理由 | one reason you chose it | 必须 |
| X1-1 ② | 另一条选它的理由 | another reason you chose it | 必须 |
| X1-2 ① | 一条选它的理由 | one reason you chose it | 必须 |
| X1-2 ② | 另一条选它的理由 | another reason you chose it | 必须 |
| X1-3 ① | 一条选它的理由 | one reason you chose it | 必须 |
| X1-3 ② | 另一条选它的理由 | another reason you chose it | 必须 |
| X2-1 ① | 设计规格里的哪一条要求（写出这一条说的是什么） | which requirement from your design specification (what it says) | 必须 |
| X2-1 ② | 选定的设计怎样满足这一条 | how your chosen design meets it | 必须 |
| X2-2 ① | 设计规格里的哪一条要求（写出这一条说的是什么） | which requirement from your design specification (what it says) | 必须 |
| X2-2 ② | 选定的设计怎样满足这一条 | how your chosen design meets it | 必须 |
| X2-3 ① | 设计规格里的哪一条要求（写出这一条说的是什么） | which requirement from your design specification (what it says) | 必须 |
| X2-3 ② | 选定的设计怎样满足这一条 | how your chosen design meets it | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 B3 自己的"还差"句（`content/criteria/B3.json` 的 display.hint_template_*）；共用的那句写的是"草稿里的研究计划"，在 B3 不真。
- X1-1 只写了一条：还差：「另一条选它的理由」。再答一次，或者写进草稿里选定设计那一段。
- X2-1 只写了「符合第 3 条」：还差：「设计规格里的哪一条要求（写出这一条说的是什么）」。再答一次，或者写进草稿里选定设计那一段。
- V2-1 只写了「见图」：还差：「选定设计的关键特征（主要部分、材料，或者怎么用、怎么起作用）」。再答一次，或者写进草稿里选定设计那一段。

*（全部写完，已授权落地，上线后统一审。本文件为 B3 题库 v1.0.0 落地的唯一交付源。）*
