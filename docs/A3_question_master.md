状态：草稿（A3 内容代理，2026-11-12），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」）

# A3 题库 · 分析现有产品 · 第一版（按 A3 设计结果写；已授权落地，上线后产品负责人统一审）

> 本文件是 A3 题库 v1.0.0 的唯一交付源，格式照 A2 题库（`docs/A2_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；`content/questions/A3.json` 和本文由同一份源生成，四个字段逐字一致（`test/question-master.test.ts` 按本文的正则解析）。
> 状态：这里的字**不是"已批"**。产品负责人 2026-11-12 授权 A3、A4 照设计做到上线，学生看到的字＝已授权落地、上线后统一审。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（A2 定的"细"，A3 照用，架构师 2026-11-05）。每题能被说成"还差"的小条，另列在文末"小条表"。
> 题号：G1＝第 1 行「现有产品」那颗圆点的题；M1＝第 2 行「主要特征」那颗圆点的题；K1＝第 3 行「分析」第一颗圆点（怎么起作用或为什么这样做）的题，K2＝第二颗圆点（看出来的结论）的题；U1＝第 4 行「对方案的启发」那颗圆点的题。短横后面是第几道。字母避开了 A1 用过的 P、B、C、J、E 和 A2 用过的 Q、H、S、W、F。
> 15 题 = 现有产品 3 + 主要特征 3 + 分析 6 + 对方案的启发 3。每颗圆点 3 道。题目 id（`A3.<格>.qNN`）和题号的对应写在每题标题行后面，定下就不改（答题考题按这些 id 写）。

---

## 现有产品 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（两个叫得出的产品），写够两个、做同一类事才亮；必填先问（这一行是起点）。
（设计记录：直问的定义句只讲 existing products 是什么（别人已经做出来、现在就能找到的产品），不写"真实存在"——本工具看不出产品是不是真的。三道题都不问"你分析了哪些"，问"你会拿哪几个来分析"，免得预设学生已经做完。只写种类的那句"不算"只挂在直问 G1-1（判官必拒的形态，一处）。情景 G1-2 的画面是"那一栏只能写名字"，不写"让同学找得到"这类合格线。）

### 点 1 · 两个叫得出的产品（必填）

**G1-1【直问】** `A3.products.q01`
- ZH：Existing products（现有产品）说的是：别人已经做出来、现在就能找到的产品。为了设计你的产品，你会拿哪几个现有产品来分析？
  - 回答里说清：① 一个现有产品的名字 ② 另一个现有产品的名字 ③ 这几个产品都是用来做什么的。只写产品的种类、不写名字，不算。
- EN：Existing products simply means: products that other people have already made and that are out there now. To design your product, which existing products will you analyse?
  - Your answer should include: ① the name of one existing product ② the name of another existing product ③ what these products are used for. Just writing what type of product it is, without a name, doesn't count.

**G1-2【情景】** `A3.products.q02`
- ZH：假设你要在作业里列出你会分析的现有产品，那一栏只能写名字，不能放图片。你会写下哪几个名字？
  - 回答里说清：① 一个现有产品的名字 ② 另一个现有产品的名字。
- EN：Suppose you're listing the existing products you'll analyse in your work, and that part only has room for names, not pictures. Which names would you write down?
  - Your answer should include: ① the name of one existing product ② the name of another existing product.

**G1-3【更具体】** `A3.products.q03`
- ZH：用你自己的话补完这句：「为了设计我的产品，我会分析……和……，它们都是用来……的。」
  - 回答里说清：① 一个现有产品的名字 ② 另一个现有产品的名字 ③ 这几个产品都是用来做什么的。
- EN：Finish this sentence in your own words: "To design my product, I'll analyse … and …, and they're both used for …"
  - Your answer should include: ① the name of one existing product ② the name of another existing product ③ what these products are used for.

---

## 主要特征 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（主要部分或功能），至少两个产品各写了才亮；格子：主要部分／主要功能，任一即可。
（设计记录：定义句照第 1 年原文 main features，白话成"主要由哪些部分组成，或者有哪些主要功能"，和圆点名称同一套词。题干不预设学生已经挑好产品，用"如果你分析几个现有产品""假设你把几个……拆开"。"只给每一栏打勾或画星，不算"只挂直问 M1-1：rating_only 是这一格的原因码，最容易引出它的是直问（学生手上多半是 ACCESS FM 打分表）。情景题只问部分，更具体题只问功能，各一个方向。题干和说清里不出现 8/10、high/med/low、打分这类老师量表词。）

### 点 1 · 主要部分或功能（必填）

**M1-1【直问】** `A3.features.q01`
- ZH：Main features（主要特征）说的是：一个产品主要由哪些部分组成，或者有哪些主要功能。如果你分析几个现有产品，每个产品主要由哪些部分组成，或者有哪些主要功能？
  - 回答里说清：① 一个产品的名字，和它的主要部分或主要功能 ② 另一个产品的名字，和它的主要部分或主要功能。只给每一栏打勾或画星，不算。
- EN：Main features simply means: the main parts a product is made of, or its main functions (what it does). If you analyse a few existing products, what main parts is each one made of, or what are its main functions?
  - Your answer should include: ① the name of one product, and its main parts or main functions ② the name of another product, and its main parts or main functions. Just ticking or giving stars under each heading doesn't count.

**M1-2【情景】** `A3.features.q02`
- ZH：假设你把几个和你的产品做同一类事的现有产品一个个拆开，摆在桌上。每个产品主要由哪些部分组成？
  - 回答里说清：① 一个产品的名字，和它主要由哪些部分组成 ② 另一个产品的名字，和它主要由哪些部分组成。
- EN：Suppose you take apart a few existing products that do the same kind of job as your product, and lay the parts out on a table. What main parts is each product made of?
  - Your answer should include: ① the name of one product, and the main parts it's made of ② the name of another product, and the main parts it's made of.

**M1-3【更具体】** `A3.features.q03`
- ZH：用你自己的话补完这两句：「……（一个现有产品的名字）的主要功能是……」「……（另一个现有产品的名字）的主要功能是……」
  - 回答里说清：① 一个产品的名字，和它的主要功能 ② 另一个产品的名字，和它的主要功能。
- EN：Finish these two sentences in your own words: "The main function of … (the name of one existing product) is …" "The main function of … (the name of another existing product) is …"
  - Your answer should include: ① the name of one product, and its main functions ② the name of another product, and its main functions.

---

## 分析 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（怎么起作用或为什么这样做）先问，至少两个产品各有一处；点 2（看出来的结论）一处就够，要带上从哪看出来。
（设计记录：analyse 的白话定义照官方命令词原句的两半（找出部分和关系；得出结论），放在点 1 的直问 K1-1；点 2 的直问 K2-1 只用一句"分析的最后一步，是……得出结论"接上，不再下一遍定义。"光列出有哪些部分，不算"挂 K1-1，"只写很好、好看，不算"挂 K2-1，各一处。结论那颗点的说清写"哪里好、哪里不行，或者别的判断"：优缺点不是必写项（设计稿读法 4），所以留"或者别的判断"；情景 K2-2 只问好坏一个方向。）

### 点 1 · 怎么起作用或为什么这样做（必填，先问）

**K1-1【直问】** `A3.analysis.q01`
- ZH：Analyse（分析）说的是：把一个产品拆成几个部分，弄清每个部分和整个产品的关系，再从中得出结论。先说部分：如果你分析几个现有产品，每个产品的某个部分是怎么起作用的，或者为什么要做成这样？
  - 回答里说清：① 一个产品的一个部分，和它怎么起作用或为什么做成这样 ② 另一个产品的一个部分，和它怎么起作用或为什么做成这样。光列出有哪些部分，不算。
- EN：To analyse simply means: to break a product down into parts, work out how each part relates to the whole product, and then reach a conclusion from that. Start with the parts. If you analyse a few existing products, how does one part of each product work, or why is it made that way?
  - Your answer should include: ① one part of one product, and how it works or why it's made that way ② one part of another product, and how it works or why it's made that way. Just listing the parts doesn't count.

**K1-2【情景】** `A3.analysis.q02`
- ZH：假设你在给同学讲几个和你的产品做同一类事的现有产品，他/她指着每个产品上的一个部分，问你这个部分是干什么用的。你会怎么解释？
  - 回答里说清：① 一个产品的一个部分，和它是怎么起作用的 ② 另一个产品的一个部分，和它是怎么起作用的。
- EN：Suppose you're showing a classmate a few existing products that do the same kind of job as your product. They pick one part on each product and ask what it's for. How would you explain it?
  - Your answer should include: ① one part of one product, and how it works ② one part of another product, and how it works.

**K1-3【更具体】** `A3.analysis.q03`
- ZH：用你自己的话补完这两句：「……（一个现有产品的名字）的……做成这样，是因为……」「……（另一个现有产品的名字）的……做成这样，是因为……」
  - 回答里说清：① 一个产品的一个部分，和它为什么做成这样 ② 另一个产品的一个部分，和它为什么做成这样。
- EN：Finish these two sentences in your own words: "The … of … (the name of one existing product) is made this way because …" "The … of … (the name of another existing product) is made this way because …"
  - Your answer should include: ① one part of one product, and why it's made that way ② one part of another product, and why it's made that way.

### 点 2 · 看出来的结论

**K2-1【直问】** `A3.analysis.q04`
- ZH：分析的最后一步，是从拆出来的部分得出结论。拿一个和你的产品做同一类事的现有产品来看，你会得出什么结论？
  - 回答里说清：① 产品的名字 ② 你的结论（这个产品哪里好、哪里不行，或者别的判断） ③ 你是从这个产品的哪个部分或用起来的哪种表现看出来的。只写"很好""好看"，不算。
- EN：The last step of analysing is reaching a conclusion from the parts you've broken down. Take one existing product that does the same kind of job as your product. What conclusion would you reach about it?
  - Your answer should include: ① the name of the product ② your conclusion (what's good about it, what doesn't work, or another judgement) ③ which part of the product, or how it behaves when used, shows you this. Just writing "it's good" or "it looks nice" doesn't count.

**K2-2【情景】** `A3.analysis.q05`
- ZH：假设一个同学正想买一个和你的产品做同一类事的现有产品，问你它用起来怎么样。你会怎么跟他/她说？又是从哪里看出来的？
  - 回答里说清：① 产品的名字 ② 你的结论（这个产品哪里好，或者哪里不行） ③ 你是从这个产品的哪个部分或用起来的哪种表现看出来的。
- EN：Suppose a classmate is thinking of buying an existing product that does the same kind of job as your product, and asks you what it's like to use. What would you tell them, and what shows you that?
  - Your answer should include: ① the name of the product ② your conclusion (what's good about it, or what doesn't work) ③ which part of the product, or how it behaves when used, shows you this.

**K2-3【更具体】** `A3.analysis.q06`
- ZH：用你自己的话补完这句：「从……（产品的名字）的……能看出，这个产品……」
  - 回答里说清：① 产品的名字 ② 你是从这个产品的哪个部分或用起来的哪种表现看出来的 ③ 你的结论。
- EN：Finish this sentence in your own words: "From the … of … (the name of the product), I can tell that this product …"
  - Your answer should include: ① the name of the product ② which part of the product, or how it behaves when used, shows you this ③ your conclusion.

---

## 对方案的启发 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（给自己方案的用处），一条写全就亮；格子：照着用／改一改再用／避开，任一即可。
（设计记录：inspire 的白话定义落到"你自己的产品该怎么做"。题干不要求贴问题本身（设计稿读法 3）。"只说喜欢这个产品，不算"挂直问 U1-1。情景 U1-2 问用和改，更具体 U1-3 问避开，各一个方向。）

### 点 1 · 给自己方案的用处（必填）

**U1-1【直问】** `A3.inspiration.q01`
- ZH：Inspire（启发）说的是：现有产品里的某一点，让你想到自己的产品该怎么做。那么，现有产品里有哪一点，会影响你自己的产品怎么做？
  - 回答里说清：① 哪个产品的哪一点 ② 你的产品要照着用、改一改再用，还是避开它。只说喜欢这个产品，不算。
- EN：Inspire simply means: something in an existing product gives you an idea of how to make your own product. So, what in an existing product will affect how you make your own product?
  - Your answer should include: ① which product, and which part or feature of it ② whether your product will use it as it is, change it, or avoid it. Just saying you like the product doesn't count.

**U1-2【情景】** `A3.inspiration.q02`
- ZH：假设你正在画你的产品的第一张草图。现有产品里有哪一点，你会直接用上，或者改一改再用？
  - 回答里说清：① 哪个产品的哪一点 ② 你的产品要怎么用上它，或者要怎么改。
- EN：Suppose you're drawing the first sketch of your product. What in an existing product would you use as it is, or change a little and then use?
  - Your answer should include: ① which product, and which part or feature of it ② how your product will use it, or how it will change it.

**U1-3【更具体】** `A3.inspiration.q03`
- ZH：用你自己的话补完这句：「……（产品的名字）的……，我的产品不照着做，而是……」
  - 回答里说清：① 哪个产品的哪一点 ② 你的产品要避开它，改成怎么做。
- EN：Finish this sentence in your own words: "My product won't copy the … of … (the name of the product). Instead, it will …"
  - Your answer should include: ① which product, and which part or feature of it ② what your product will do instead.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

用法：每一小条都从这道题自己的"回答里说清"里逐字截出来，按原文顺序，互不重叠，中英一一对应（同数、同序）；"……不算"这类句子不是小条，永远不会被说成"还差"。A3 的小条全是"必须"：每道题的说清里，各项都是判官在这颗圆点上一起查的层（名字和部分、部分和作用、结论和从哪看出来、哪一点和怎么用），没有"任写一样就行"的组。圆点已经亮了的，那颗圆点的小条一条都不列（照 A2）。小条已经写进 `content/questions/A3.json` 的 `in_answer_parts_*` 字段。

### 第 1 行 现有产品（圆点：两个叫得出的产品）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| G1-1 ① | 一个现有产品的名字 | the name of one existing product | 必须 |
| G1-1 ② | 另一个现有产品的名字 | the name of another existing product | 必须 |
| G1-1 ③ | 这几个产品都是用来做什么的 | what these products are used for | 必须 |
| G1-2 ① | 一个现有产品的名字 | the name of one existing product | 必须 |
| G1-2 ② | 另一个现有产品的名字 | the name of another existing product | 必须 |
| G1-3 ① | 一个现有产品的名字 | the name of one existing product | 必须 |
| G1-3 ② | 另一个现有产品的名字 | the name of another existing product | 必须 |
| G1-3 ③ | 这几个产品都是用来做什么的 | what these products are used for | 必须 |

### 第 2 行 主要特征（圆点：主要部分或功能）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| M1-1 ① | 一个产品的名字，和它的主要部分或主要功能 | the name of one product, and its main parts or main functions | 必须 |
| M1-1 ② | 另一个产品的名字，和它的主要部分或主要功能 | the name of another product, and its main parts or main functions | 必须 |
| M1-2 ① | 一个产品的名字，和它主要由哪些部分组成 | the name of one product, and the main parts it's made of | 必须 |
| M1-2 ② | 另一个产品的名字，和它主要由哪些部分组成 | the name of another product, and the main parts it's made of | 必须 |
| M1-3 ① | 一个产品的名字，和它的主要功能 | the name of one product, and its main functions | 必须 |
| M1-3 ② | 另一个产品的名字，和它的主要功能 | the name of another product, and its main functions | 必须 |

### 第 3 行 分析（圆点 1：怎么起作用或为什么这样做；圆点 2：看出来的结论）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| K1-1 ① | 一个产品的一个部分，和它怎么起作用或为什么做成这样 | one part of one product, and how it works or why it's made that way | 必须 |
| K1-1 ② | 另一个产品的一个部分，和它怎么起作用或为什么做成这样 | one part of another product, and how it works or why it's made that way | 必须 |
| K1-2 ① | 一个产品的一个部分，和它是怎么起作用的 | one part of one product, and how it works | 必须 |
| K1-2 ② | 另一个产品的一个部分，和它是怎么起作用的 | one part of another product, and how it works | 必须 |
| K1-3 ① | 一个产品的一个部分，和它为什么做成这样 | one part of one product, and why it's made that way | 必须 |
| K1-3 ② | 另一个产品的一个部分，和它为什么做成这样 | one part of another product, and why it's made that way | 必须 |
| K2-1 ① | 产品的名字 | the name of the product | 必须 |
| K2-1 ② | 你的结论（这个产品哪里好、哪里不行，或者别的判断） | your conclusion (what's good about it, what doesn't work, or another judgement) | 必须 |
| K2-1 ③ | 你是从这个产品的哪个部分或用起来的哪种表现看出来的 | which part of the product, or how it behaves when used, shows you this | 必须 |
| K2-2 ① | 产品的名字 | the name of the product | 必须 |
| K2-2 ② | 你的结论（这个产品哪里好，或者哪里不行） | your conclusion (what's good about it, or what doesn't work) | 必须 |
| K2-2 ③ | 你是从这个产品的哪个部分或用起来的哪种表现看出来的 | which part of the product, or how it behaves when used, shows you this | 必须 |
| K2-3 ① | 产品的名字 | the name of the product | 必须 |
| K2-3 ② | 你是从这个产品的哪个部分或用起来的哪种表现看出来的 | which part of the product, or how it behaves when used, shows you this | 必须 |
| K2-3 ③ | 你的结论 | your conclusion | 必须 |

### 第 4 行 对方案的启发（圆点：给自己方案的用处）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| U1-1 ① | 哪个产品的哪一点 | which product, and which part or feature of it | 必须 |
| U1-1 ② | 你的产品要照着用、改一改再用，还是避开它 | whether your product will use it as it is, change it, or avoid it | 必须 |
| U1-2 ① | 哪个产品的哪一点 | which product, and which part or feature of it | 必须 |
| U1-2 ② | 你的产品要怎么用上它，或者要怎么改 | how your product will use it, or how it will change it | 必须 |
| U1-3 ① | 哪个产品的哪一点 | which product, and which part or feature of it | 必须 |
| U1-3 ② | 你的产品要避开它，改成怎么做 | what your product will do instead | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 A3 自己的「还差」句（`display.hint_template_zh`，结尾是「写进草稿里的现有产品分析」；全站共用那句写的是研究计划，在 A3 不真）：
- G1-1 只写了一个产品名：还差：「另一个现有产品的名字」、「这几个产品都是用来做什么的」。再答一次，或者写进草稿里的现有产品分析。
- M1-1 只给 ACCESS FM 每一栏打了勾：还差：「一个产品的名字，和它的主要部分或主要功能」、「另一个产品的名字，和它的主要部分或主要功能」。再答一次，或者写进草稿里的现有产品分析。
- K2-1 只写了"很好"：还差：「你的结论（这个产品哪里好、哪里不行，或者别的判断）」、「你是从这个产品的哪个部分或用起来的哪种表现看出来的」。再答一次，或者写进草稿里的现有产品分析。
- U1-1 只写了喜欢哪个产品：还差：「哪个产品的哪一点」、「你的产品要照着用、改一改再用，还是避开它」。再答一次，或者写进草稿里的现有产品分析。

*（四行全部写完，已授权落地，上线后统一审。本文件为 A3 题库 v1.0.0 落地的唯一交付源。）*
