状态：草稿（架构师子代理，2026-10-16），已授权落地、上线后统一审
> 2026-10-23 A2 修复轮 1（第十一批，第一步）：只改中文"回答里说清"——点 S1 三题、点 S2 的 S2-1、W1-1 和 W1-3（W1-2 的中文没改），小条表的中文跟着改。这几处中文只显示、不进任何模型调用。起因：七个 AI 角色测试里，用中文界面的小雨读不顺 S1 的中文（S1-1、S1-2、S1-3 是同一句，一起改）；S2-1、W1-1 是用英文界面的 Leo、Omar、Kai、Jun 读不懂英文那几处，中文同一句一起改（W1-3 和 W1-1 第 1 样是同一句，一起改）。"查资料""为什么需要这个答案"两段设计记录里引的旧说法、小条表下面"还差"那条示例跟着改。状态照旧：已授权落地、上线后统一审（产品负责人在执行者对话里打字授权后才落）。
> 2026-10-23 A2 修复轮 1（第十一批，第二步，跟 J5 一起落）：英文"Your answer should include"——S2-1、W1-1、W1-2、W1-3 四处，W1-2 的英文题干（"rule out" 改 "drop"），小条表的英文跟着改。英文说清和英文题干都进"还差"提示调用，W1-2 的英文题干还进判官，算判定改动，跑 A2 答题族。起因：用英文界面的四个学生在这几处卡住：Leo 不认识 "rule out"，读不懂 W1-1 最后一句和 S2-1 那句 "Results you've already found don't count."；Omar 跳过了 "(including sizes and amounts)" 和最后一句；Jun 把 "rule out" 猜成"不选"，另两处看不懂；Kai 做视频，觉得 "(including sizes and amounts)" 不关他的事。

# A2 题库 · 研究计划 · 第一版（架构师按已定设计写；已授权落地，上线后产品负责人统一审）

> 本文件是 A2 题库 v1.0.0 的唯一交付源，格式照 A1 的题库定稿（`<repo>/docs/sprint2_question_rewrite_master.md`）。构建者落地时以本文为准，不得改写任何字词。
> 状态：这里的字**不是"已批"**。产品负责人 2026-10-16 睡前授权先按架构师的决定做出来、上线，上线后他统一看、纠错：「你先全部按照这样和你的决策来做 对照官方资料和最合理最产品的设计 然后上线做出来 我到时候再去看设计稿和成品之类的 去纠错 你先全部给我造出来」。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条（「19细」就是产品负责人 2026-10-09 定的这件事：答不够时屏幕说出"还差：……"，学生对着同一题再答）。每题能被说成"还差"的小条，另列在文末"小条表"，不插进每题下面那四行。
> 题号：Q1＝第 1 行「要弄清什么问题」那颗圆点的题；H1＝第 2 行「自己动手的研究」第一颗圆点（做什么）的题，H2＝第二颗圆点（会得到什么）的题；S1＝第 3 行「查资料」第一颗圆点（去哪类资料里查）的题，S2＝第二颗圆点（要查的内容）的题；W1＝第 4 行「为什么需要这个答案」那颗圆点的题；F1＝第 5 行「哪个先做」那颗圆点的题。短横后面是第几道（Q1-1 是第一道）。字母避开了 A1 用过的 P、B、C、J、E。
> 21 题 = 要弄清什么问题 3 + 自己动手的研究 6 + 查资料 6 + 为什么需要这个答案 3 + 哪个先做 3。每颗圆点 3 道（架构师 2026-10-16 定：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 要弄清什么问题 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（两件要弄清的事），写够两件才亮（产品负责人 2026-10-16「②乙」）；必填先问（这一行是起点：没过之前先问它）。这一行没有格子清单。
（设计记录：三道题里一律写"要弄清的事"，不用"问题"两个字——"问题"在 A2 里还指 A1 要解决的那个问题。题干、说清都不写"现在还不知道"：产品负责人 10-16「③甲」定了问题旁边写了答案也照算，做完研究再来的学生对不上这句。三道题的说清一字不差：这颗圆点要的就是同一类的两件事。题稿取自 `questions/row1_draft.md`，没改字。）

### 点 1 · 两件要弄清的事（必填）

**Q1-1【直问】**
- ZH：research plan（研究计划）说的是：为了设计出你的产品，你打算去做哪些研究。那么，设计你的产品之前，你需要通过研究弄清楚哪些事？
  - 回答里说清：① 一件和你的产品有关、要通过研究去弄清楚的事 ② 另一件和你的产品有关、要通过研究去弄清楚的事。
- EN：A research plan simply means: the research you're going to do in order to design your product. So, before you design your product, what do you need to find out through research?
  - Your answer should include: ① one thing related to your product that you need to find out through research ② another thing related to your product that you need to find out through research.

**Q1-2【情景】**
- ZH：想象你的使用者正在用你做好的产品。看着这个画面，你还有哪些事不知道，需要通过研究弄清楚？
  - 回答里说清：① 一件和你的产品有关、要通过研究去弄清楚的事 ② 另一件和你的产品有关、要通过研究去弄清楚的事。
- EN：Imagine your user is using your finished product. Looking at that picture, what don't you know yet that you need to find out through research?
  - Your answer should include: ① one thing related to your product that you need to find out through research ② another thing related to your product that you need to find out through research.

**Q1-3【更具体】**
- ZH：假设现在就要动手做你的产品的第一版。用你自己的话补完这两句：「动手之前，我得先弄清楚……」「我还得弄清楚……」
  - 回答里说清：① 一件和你的产品有关、要通过研究去弄清楚的事 ② 另一件和你的产品有关、要通过研究去弄清楚的事。
- EN：Suppose you're about to start making the first version of your product. Finish these two sentences in your own words: "Before I start, I need to find out…" "I also need to find out…"
  - Your answer should include: ① one thing related to your product that you need to find out through research ② another thing related to your product that you need to find out through research.

---

## 自己动手的研究 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（自己去做的研究）先问；点 2 的格子：测什么／问谁／数多少（产品负责人 2026-09-22 同意的三个方向），任一即可。
（设计记录：一手研究的白话解释只用这一行名字"自己动手的研究"的意思（自己动手去做、亲自拿到新信息），不列任何工具清单——架构师 10-16 定，老师材料只解释词、不进题。点 2 的情景题和更具体题各只问一个方向（问谁、测什么），依据产品负责人 09-22「同意」的"题目可以拆得很细，一题只问一个方向"；直问那道三个方向都列。"数多少"写给学生时写成"要数的是什么"，方向不变。）

### 点 1 · 自己去做的研究（必填，先问）

**H1-1【直问】**
- ZH：Primary research（一手研究）说的是：你自己动手去做、亲自拿到新信息的研究。为了设计出你的产品，你打算自己动手去做哪一项研究？
  - 回答里说清：你打算自己动手去做的一项研究，写出要做什么。
- EN：Primary research simply means: research you do yourself to get new information first-hand. To design your product, what research are you going to do yourself?
  - Your answer should include: one research activity you plan to do yourself — what you'll do.

**H1-2【情景】**
- ZH：假设这周专门留出一节课，让你自己动手为你的产品拿到新信息。这节课上，你打算做什么？
  - 回答里说清：你打算自己动手去做的一项研究，写出要做什么。
- EN：Suppose there's a lesson this week just for you to get new information for your product yourself. What are you going to do in that lesson?
  - Your answer should include: one research activity you plan to do yourself — what you'll do.

**H1-3【更具体】**
- ZH：用你自己的话补完这句：「为了设计我的产品，我要自己动手去做的一项研究是……」
  - 回答里说清：你打算自己动手去做的一项研究，写出要做什么。
- EN：Finish this sentence in your own words: "To design my product, one research activity I'm going to do myself is…"
  - Your answer should include: one research activity you plan to do yourself — what you'll do.

### 点 2 · 会得到什么（测什么／问谁／数多少，任一即可）

**H2-1【直问】**
- ZH：如果你要为你的产品自己动手去做一项研究，你打算测或量什么、问谁，或者数什么？
  - 回答里说清：要测或量的是什么、要问的是谁，或者要数的是什么。
- EN：If you do some research yourself for your product, what will you measure or test, who will you ask, or what will you count?
  - Your answer should include: what you'll measure or test, who you'll ask, or what you'll count.

**H2-2【情景】**
- ZH：假设下周你要去问一些人，为你的产品拿到新信息。你打算去问谁？
  - 回答里说清：要问的是谁。
- EN：Suppose that next week you're going to ask some people questions to get new information for your product. Who are you going to ask?
  - Your answer should include: who you'll ask.

**H2-3【更具体】**
- ZH：用你自己的话补完这句：「为了设计我的产品，我要亲自去测或量的是……」
  - 回答里说清：要测或量的是什么。
- EN：Finish this sentence in your own words: "To design my product, what I'm going to measure or test myself is…"
  - Your answer should include: what you'll measure or test.

---

## 查资料 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（去哪类资料里查）先问；点 2 写查的目标，不写查到的结果。
（设计记录：二手研究的白话解释只用这一行名字"查资料"的意思（去查别人已经整理好的资料），不列来源清单。只写"Secondary"标签加话题不算写出了是哪一类资料（架构师 10-16 定），所以点 1 的说清都要"写出是哪一类"。全板只有点 2 的直问 S2-1 带一句"（不是已经查到的东西）"：它的问法最容易引出查到的结果，这一句也是这颗圆点自己的一层（查的目标，不是查到的结果）。）

### 点 1 · 去哪类资料里查（必填，先问）

**S1-1【直问】**
- ZH：Secondary research（二手研究）说的是：去查别人已经整理好的资料。为了设计出你的产品，你打算去哪一类资料里查？
  - 回答里说清：你打算去查的是哪一类资料（别人已经整理好的那种）。
- EN：Secondary research simply means: looking things up in information other people have already put together. To design your product, what kind of source are you going to look things up in?
  - Your answer should include: one kind of source you plan to look things up in — which kind it is.

**S1-2【情景】**
- ZH：假设设计你的产品时，你碰上一件别人很可能已经研究过、写下来的事。你会去哪一类资料里查？
  - 回答里说清：你打算去查的是哪一类资料（别人已经整理好的那种）。
- EN：Suppose that while designing your product, you come across something other people have probably already researched and written down. What kind of source would you look it up in?
  - Your answer should include: one kind of source you plan to look things up in — which kind it is.

**S1-3【更具体】**
- ZH：用你自己的话补完这句：「为了设计我的产品，我会去……里查资料。」
  - 回答里说清：你打算去查的是哪一类资料（别人已经整理好的那种）。
- EN：Finish this sentence in your own words: "To design my product, I'll look things up in…"
  - Your answer should include: one kind of source you plan to look things up in — which kind it is.

### 点 2 · 要查的内容

**S2-1【直问】**
- ZH：如果你为了设计你的产品，去查别人已经整理好的资料，你打算从里面查什么？
  - 回答里说清：要从资料里查的是什么（不是已经查到的东西）。
- EN：If you look things up for your product in information other people have already put together, what are you going to look for?
  - Your answer should include: what you'll look for (not something you've already found out).

**S2-2【情景】**
- ZH：想象一份别人已经整理好的资料就摆在你面前。为了设计你的产品，你要在里面查什么？
  - 回答里说清：要从资料里查的是什么。
- EN：Imagine some information other people have already put together is right in front of you. To design your product, what are you going to look for in it?
  - Your answer should include: what you'll look for.

**S2-3【更具体】**
- ZH：用你自己的话补完这句：「为了设计我的产品，我去查资料，是想查清楚……」
  - 回答里说清：要从资料里查的是什么。
- EN：Finish this sentence in your own words: "To design my product, I'm going to look things up to find out…"
  - Your answer should include: what you'll look for.

---

## 为什么需要这个答案 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点；格子：定下哪一样／选出或排除哪一种／解决问题的哪一部分，任一即可。
（设计记录：这一行的官方原文没有可以当术语的名词（只有"needed to develop a solution to the problem"这一句话），所以直问不带英文术语，第一句用一个对每个学生都成立的事实开头。直问的题干改成问"拿来做什么"，和说清的三个方向用同一个说法（设计稿样题问的是"定下产品的什么"，只对上三个方向里的一个）。"解决问题的哪一部分"写全成"你要解决的问题"，和要弄清的事分开。全板只有直问 W1-1 带一句"写的是你拿这个答案来做什么，不是你为什么选了某种研究方法"：这一行判分不认"为什么选这个方法"，老师模板的这一栏又正好要学生写它。情景题和更具体题各只问一个方向。）

### 点 1 · 答案的用处（必填）

**W1-1【直问】**
- ZH：研究计划里的研究，是为了设计出你的产品才做的。如果研究帮你弄清了一件事，这个答案会在设计你的产品时拿来做什么？
  - 回答里说清：这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能），或者帮你在几种做法里选出或排除哪一种，或者帮你解决你要解决的问题的哪一部分。写的是你拿这个答案来做什么，不是你为什么选了某种研究方法。
- EN：The research in a research plan is done to help you design your product. If research helps you find something out, what will that answer be used for when you design your product?
  - Your answer should include: what the answer will help you decide about your product (a size, an amount or a feature it needs), which option it will help you choose or drop, or which part of the problem it will help you solve. This is about what you'll use the answer for, not why you picked a way to do the research.

**W1-2【情景】**
- ZH：假设你的产品设计到一半，你在几种做法之间拿不定主意。如果研究帮你弄清了一件事，这个答案会帮你选出或者排除哪一种做法？
  - 回答里说清：这个答案会帮你在几种做法里选出或排除哪一种。
- EN：Suppose you're halfway through designing your product and can't decide between a few options. If research helps you find something out, which option will that answer help you choose or drop?
  - Your answer should include: which option the answer will help you choose or drop.

**W1-3【更具体】**
- ZH：用你自己的话补完这句：「等研究帮我弄清了……，我就能定下我的产品的……」
  - 回答里说清：这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能）。
- EN：Finish this sentence in your own words: "Once research helps me find out…, I'll be able to decide my product's…"
  - Your answer should include: what the answer will help you decide about your product (a size, an amount or a feature it needs).

---

## 哪个先做 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点；格子：先后／轻重，任一即可。题干、说清里不许出现老师的等级词（high、med、low 和"高、中、低"这一类）。
（设计记录：官方对 prioritize 的解释是"给相对重要性，或者排出先后"，两种都算，不要理由；"相对"至少要两项，所以说清每一条都写成两项之间比。直问列两个方向（先后、轻重）；情景题只问先后，更具体题只问轻重。）

### 点 1 · 先后或轻重（必填）

**F1-1【直问】**
- ZH：Prioritize（排出先后或轻重）说的是：分出哪项研究先做、哪项更要紧。如果你要为你的产品做几项研究，哪一项要先做，或者更要紧？
  - 回答里说清：哪项研究先做、哪项后做，或者哪项研究更要紧、哪项没那么要紧。
- EN：To prioritize simply means: to decide which research activity comes first, or which one matters more. If you're going to do several research activities for your product, which one comes first, or matters more?
  - Your answer should include: which research activity comes first and which comes later, or which research activity matters more and which matters less.

**F1-2【情景】**
- ZH：假设你要为你的产品做的研究不止一项，可时间只够你先做其中一项。你会先做哪一项，之后再做哪一项？
  - 回答里说清：哪项研究先做、哪项后做。
- EN：Suppose you have more than one research activity to do for your product, but there's only time to do one of them first. Which one will you do first, and which one after that?
  - Your answer should include: which research activity comes first and which comes later.

**F1-3【更具体】**
- ZH：用你自己的话补完这句：「我要做的几项研究里，最要紧的是……，没那么要紧的是……」
  - 回答里说清：哪项研究更要紧、哪项没那么要紧。
- EN：Finish this sentence in your own words: "Of the research I'm going to do, the one that matters most is…, and one that matters less is…"
  - Your answer should include: which research activity matters more and which matters less.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

用法：每一小条都从这道题自己的"回答里说清"里逐字截出来，按原文顺序，互不重叠，中英一一对应（同数、同序）；"注意……""……不算"这类句子不是小条，永远不会被说成"还差"。规则三种：
- 必须：这一条没写到，就列进"还差"。
- 任一即可（同组）：同一组写到一样就算；一样都没写到时整组列出来，写明任写一样就行（架构师 2026-10-16 定）。
- 圆点已经亮了：那颗圆点的小条一条都不列（架构师 2026-10-16 定）。
每道题的小条都属于这道题考的那颗圆点（一题一点）。落地时这些字段要等题库格式能放小条（设计稿第十一节第 16 项）；在那之前，同样的内容另存在 `questions/A2_in_answer_parts.json`。

### 第 1 行 要弄清什么问题（圆点：两件要弄清的事）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| Q1-1／Q1-2／Q1-3 ① | 一件和你的产品有关、要通过研究去弄清楚的事 | one thing related to your product that you need to find out through research | 必须 |
| Q1-1／Q1-2／Q1-3 ② | 另一件和你的产品有关、要通过研究去弄清楚的事 | another thing related to your product that you need to find out through research | 必须 |

### 第 2 行 自己动手的研究

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| H1-1／H1-2／H1-3（圆点：自己去做的研究） | 你打算自己动手去做的一项研究，写出要做什么 | one research activity you plan to do yourself — what you'll do | 必须 |
| H2-1 第 1 样（圆点：会得到什么） | 要测或量的是什么 | what you'll measure or test | 任一即可（组 1） |
| H2-1 第 2 样 | 要问的是谁 | who you'll ask | 任一即可（组 1） |
| H2-1 第 3 样 | 要数的是什么 | what you'll count | 任一即可（组 1） |
| H2-2（圆点：会得到什么） | 要问的是谁 | who you'll ask | 必须（这道题只问这一样） |
| H2-3（圆点：会得到什么） | 要测或量的是什么 | what you'll measure or test | 必须（这道题只问这一样） |

### 第 3 行 查资料

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| S1-1／S1-2／S1-3（圆点：去哪类资料里查） | 你打算去查的是哪一类资料（别人已经整理好的那种） | one kind of source you plan to look things up in — which kind it is | 必须 |
| S2-1／S2-2／S2-3（圆点：要查的内容） | 要从资料里查的是什么 | what you'll look for | 必须 |

### 第 4 行 为什么需要这个答案（圆点：答案的用处）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| W1-1 第 1 样 | 这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能） | what the answer will help you decide about your product (a size, an amount or a feature it needs) | 任一即可（组 1） |
| W1-1 第 2 样 | 帮你在几种做法里选出或排除哪一种 | which option it will help you choose or drop | 任一即可（组 1） |
| W1-1 第 3 样 | 帮你解决你要解决的问题的哪一部分 | which part of the problem it will help you solve | 任一即可（组 1） |
| W1-2 | 这个答案会帮你在几种做法里选出或排除哪一种 | which option the answer will help you choose or drop | 必须（这道题只问这一样） |
| W1-3 | 这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能） | what the answer will help you decide about your product (a size, an amount or a feature it needs) | 必须（这道题只问这一样） |

### 第 5 行 哪个先做（圆点：先后或轻重）

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| F1-1 第 1 样 | 哪项研究先做、哪项后做 | which research activity comes first and which comes later | 任一即可（组 1） |
| F1-1 第 2 样 | 哪项研究更要紧、哪项没那么要紧 | which research activity matters more and which matters less | 任一即可（组 1） |
| F1-2 | 哪项研究先做、哪项后做 | which research activity comes first and which comes later | 必须（这道题只问这一样） |
| F1-3 | 哪项研究更要紧、哪项没那么要紧 | which research activity matters more and which matters less | 必须（这道题只问这一样） |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字以文案那一步写好的界面新键为准（`build/landing/ui_additions.json` 里「还差」那几个新键：「必须」那种一句、一组「任写一样就行」那种一句、每一小条外面的「」、几条之间的、；「必须」那种照用老师那一层已经上线的那句）。下面几行是照那几个键拼出来的样子（组装时 2026-10-16 改成和界面新键一致）；这一张卡只在下一张卡还是这一题时出现，卡下小字是「接下来还是这一题。」，按钮是「再答这一题」。
- Q1-1 只写了一件：还差：「另一件和你的产品有关、要通过研究去弄清楚的事」。再答一次，或者写进草稿。
- H1-1 只写了"Primary：使用者"这样的标签和话题、没写要做什么：还差：「你打算自己动手去做的一项研究，写出要做什么」。再答一次，或者写进草稿。
- H2-1 三样都没写到：还差（任写一样就行）：「要测或量的是什么」、「要问的是谁」、「要数的是什么」。再答一次，或者写进草稿。
- S1-1 只写了"Secondary"和要查的话题：还差：「你打算去查的是哪一类资料（别人已经整理好的那种）」。再答一次，或者写进草稿。
- F1-1 每项都标了同一个重要程度：还差（任写一样就行）：「哪项研究先做、哪项后做」、「哪项研究更要紧、哪项没那么要紧」。再答一次，或者写进草稿。

*（五行全部写完，已授权落地，上线后统一审。本文件为 A2 题库 v1.0.0 落地的唯一交付源。）*
