状态：草稿（B 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# B2 题库 · 设计构想（design ideas） · 第一版（按 B2 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 B2 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人 2026-11-21 授权 A–D 全部做好，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样（同一份数据生成）。
> 题号：N1＝第 1 行「几个不同的构想」那颗圆点的题；R1＝第 2 行「关键特征」那颗圆点的题；Z1＝第 3 行「为什么做得出来」那颗圆点的题。短横后面是第几道。题号字母只在本板文件里唯一（各板 master 分开解析）。
> 9 题 = 几个不同的构想 3 + 关键特征 3 + 为什么做得出来 3。每颗圆点 3 道（同 A2—A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 几个不同的构想 板块（3 题 = 点1×3） · 已授权落地，上线后统一审

计分：一颗点（不同的设计构想）。这一行是起点：没过之前先问它。
（设计记录：设计构想的白话定义放在全板第一道直问 N1-1：动手之前为解决问题想出的几种不同的设计，后面要从中选一个。N1-1 的说清带一句「只换颜色、图案或大小的不算另一个构想」：variant_only，直问「哪几个不同的」最容易引出只换颜色的几个版本。N1-2 的情景是拿草图讲给使用者听，最顺手的答法是「见草图」，所以 label_only 的那句挂在 N1-2，全板只挂这一处。existing_product_as_idea 没挂：三道题都问「你想出的」构想，没有往现有产品上带的问法。题干不写「至少两个」，用 ①② 两项分开要。）

### 点 1 · 不同的设计构想（必填，先问）

**N1-1【直问】**
- ZH：design ideas（设计构想）说的是：动手做之前，你为解决问题想出的几种不同的设计，后面要从中选一个来做。你想出了哪几个不同的设计构想？每个大致是什么样的？
  - 回答里说清：① 一个设计构想，以及它用什么办法解决问题 ② 另一个设计构想，以及它用什么办法解决问题。只换颜色、图案或大小的不算另一个构想。
- EN：Design ideas simply means: the different designs you come up with to solve the problem before you make anything; later you choose one of them to make. What different design ideas have you come up with, and roughly what is each one?
  - Your answer should include: ① one design idea, and how it solves the problem ② another design idea, and how it solves the problem. An idea that only changes the colour, pattern or size doesn't count as another idea.

**N1-2【情景】**
- ZH：想象你把几张构想草图一张一张地拿给你的使用者看，边看边讲。每一张讲的是一个什么样的设计？
  - 回答里说清：① 一个设计构想，以及它用什么办法解决问题 ② 另一个设计构想，以及它用什么办法解决问题。光写“见草图”不算。
- EN：Imagine you're showing your user your idea sketches one at a time and talking them through. What design is each sketch about?
  - Your answer should include: ① one design idea, and how it solves the problem ② another design idea, and how it solves the problem. Just writing "see sketch" doesn't count.

**N1-3【更具体】**
- ZH：用你自己的话补完这两句：「我的第一个构想是……，它靠……解决问题。」「另一个构想是……，它靠……解决问题。」
  - 回答里说清：① 一个设计构想，以及它用什么办法解决问题 ② 另一个设计构想，以及它用什么办法解决问题。
- EN：Finish these two sentences in your own words: "My first idea is…, and it solves the problem by…" "Another idea is…, and it solves the problem by…"
  - Your answer should include: ① one design idea, and how it solves the problem ② another design idea, and how it solves the problem.

---

## 关键特征 板块（3 题 = 点1×3） · 已授权落地，上线后统一审

计分：一颗点（构想的关键特征），要盖到两个构想。
（设计记录：关键特征的白话定义放在 R1-1，用的是官方「标出、写出关键特征」落到文字里的意思：部分、材料、用法。R1-1 要两个构想，R1-2、R1-3 只要一个、多要一项「是哪一个构想」：判官把草稿里已有的和回答加的合起来数。R1-2 的情景是同学看不到草图，答句自然落在文字上。rating_only 没挂：没有一道题往打分上带。）

### 点 1 · 构想的关键特征（必填）

**R1-1【直问】**
- ZH：key features（关键特征）说的是：一个构想主要由哪些部分组成、用什么材料、怎么用或怎么起作用，别人读了才看得懂这个构想。挑两个你的构想：每个的关键特征是什么？
  - 回答里说清：① 一个构想的关键特征（主要部分、材料，或者怎么用、怎么起作用） ② 另一个构想的关键特征（主要部分、材料，或者怎么用、怎么起作用）。
- EN：Key features simply means: the main parts an idea has, what it's made of, or how it's used or works, so someone else reading about it understands the idea. Pick two of your ideas: what are the key features of each one?
  - Your answer should include: ① one idea's key features (its main parts, materials, or how it's used or works) ② another idea's key features (its main parts, materials, or how it's used or works).

**R1-2【情景】**
- ZH：想象一个同学看不到你的草图，只能读你写下的字。挑一个构想：你会写出它的哪些部分、材料或用法？
  - 回答里说清：① 是哪一个构想 ② 它的关键特征（主要部分、材料，或者怎么用、怎么起作用）。
- EN：Imagine a classmate can't see your sketches and can only read what you've written. Pick one idea: which of its parts, materials or ways of using it would you write down?
  - Your answer should include: ① which idea it is ② its key features (its main parts, materials, or how it's used or works).

**R1-3【更具体】**
- ZH：挑一个构想，用你自己的话补完这句：「这个构想由……组成，用的时候……」
  - 回答里说清：① 是哪一个构想 ② 它的关键特征（主要部分、材料，或者怎么用、怎么起作用）。
- EN：Pick one idea and finish this sentence in your own words: "This idea is made up of…, and when it's used…"
  - Your answer should include: ① which idea it is ② its key features (its main parts, materials, or how it's used or works).

---

## 为什么做得出来 板块（3 题 = 点1×3） · 已授权落地，上线后统一审

计分：一颗点（做得出来的依据），一句话说全部构想也算。
（设计记录：可行（feasible）的白话定义放在 Z1-1，照第 46 页注释：规定时间里、用手边的工具和设施做得出来。Z1-1 的说清带一句「光写“都可行”不算」：判官定义明写只说可行、不给依据不算。说清 ② 的格子（时间、工具、材料或技能）是注释和判官定义点名的四样，不加「或者别的」：判官只认这几样当依据。）

### 点 1 · 做得出来的依据（必填）

**Z1-1【直问】**
- ZH：feasible（可行）说的是：在规定的时间里，用你手边的工具、材料和你会的技能，做得出来。在你们的时间和条件下，你的这些构想为什么做得出来？
  - 回答里说清：① 是哪些构想 ② 靠什么做得出来（时间、工具、材料或技能）。光写“都可行”不算。
- EN：Feasible simply means: it's possible for you to make it in the time you're given, with the tools, materials and skills you have. With your time and what you have, why can your ideas be made?
  - Your answer should include: ① which ideas ② what makes them possible to make (time, tools, materials or skills). Just writing "they're all feasible" doesn't count.

**Z1-2【情景】**
- ZH：想象明天就要开始动手做，你在清点学校里有哪些工具和材料、还剩几节课。你的构想靠哪些条件做得出来？
  - 回答里说清：① 是哪些构想 ② 靠什么做得出来（时间、工具、材料或技能）。
- EN：Imagine you start making tomorrow, and you're checking which tools and materials the school has and how many lessons are left. What makes your ideas possible to make?
  - Your answer should include: ① which ideas ② what makes them possible to make (time, tools, materials or skills).

**Z1-3【更具体】**
- ZH：用你自己的话补完这句：「这些构想我做得出来，因为……」
  - 回答里说清：① 是哪些构想 ② 靠什么做得出来（时间、工具、材料或技能）。
- EN：Finish this sentence in your own words: "I'm able to make these ideas because…"
  - Your answer should include: ① which ideas ② what makes them possible to make (time, tools, materials or skills).

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，B2 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致。

### 几个不同的构想

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| N1-1 ① | 一个设计构想，以及它用什么办法解决问题 | one design idea, and how it solves the problem | 必须 |
| N1-1 ② | 另一个设计构想，以及它用什么办法解决问题 | another design idea, and how it solves the problem | 必须 |
| N1-2 ① | 一个设计构想，以及它用什么办法解决问题 | one design idea, and how it solves the problem | 必须 |
| N1-2 ② | 另一个设计构想，以及它用什么办法解决问题 | another design idea, and how it solves the problem | 必须 |
| N1-3 ① | 一个设计构想，以及它用什么办法解决问题 | one design idea, and how it solves the problem | 必须 |
| N1-3 ② | 另一个设计构想，以及它用什么办法解决问题 | another design idea, and how it solves the problem | 必须 |

### 关键特征

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| R1-1 ① | 一个构想的关键特征（主要部分、材料，或者怎么用、怎么起作用） | one idea's key features (its main parts, materials, or how it's used or works) | 必须 |
| R1-1 ② | 另一个构想的关键特征（主要部分、材料，或者怎么用、怎么起作用） | another idea's key features (its main parts, materials, or how it's used or works) | 必须 |
| R1-2 ① | 是哪一个构想 | which idea it is | 必须 |
| R1-2 ② | 它的关键特征（主要部分、材料，或者怎么用、怎么起作用） | its key features (its main parts, materials, or how it's used or works) | 必须 |
| R1-3 ① | 是哪一个构想 | which idea it is | 必须 |
| R1-3 ② | 它的关键特征（主要部分、材料，或者怎么用、怎么起作用） | its key features (its main parts, materials, or how it's used or works) | 必须 |

### 为什么做得出来

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| Z1-1 ① | 是哪些构想 | which ideas | 必须 |
| Z1-1 ② | 靠什么做得出来（时间、工具、材料或技能） | what makes them possible to make (time, tools, materials or skills) | 必须 |
| Z1-2 ① | 是哪些构想 | which ideas | 必须 |
| Z1-2 ② | 靠什么做得出来（时间、工具、材料或技能） | what makes them possible to make (time, tools, materials or skills) | 必须 |
| Z1-3 ① | 是哪些构想 | which ideas | 必须 |
| Z1-3 ② | 靠什么做得出来（时间、工具、材料或技能） | what makes them possible to make (time, tools, materials or skills) | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 B2 自己的"还差"句（`content/criteria/B2.json` 的 display.hint_template_*）；共用的那句写的是"草稿里的研究计划"，在 B2 不真。
- N1-1 只写了一个构想：还差：「另一个设计构想，以及它用什么办法解决问题」。再答一次，或者写进草稿里的设计构想。
- R1-2 只写了部分、没说是哪个构想：还差：「是哪一个构想」。再答一次，或者写进草稿里的设计构想。
- Z1-1 只写了「都可行」：还差：「靠什么做得出来（时间、工具、材料或技能）」。再答一次，或者写进草稿里的设计构想。

*（全部写完，已授权落地，上线后统一审。本文件为 B2 题库 v1.0.0 落地的唯一交付源。）*
