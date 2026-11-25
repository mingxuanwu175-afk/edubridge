状态：草稿（C、D 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# D4 题库 · 对客户或目标用户的影响 · 第一版（按 D4 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 D4 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人授权一直做完，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样。
> 题号：Yk＝本板第 k 颗圆点的题（按清单顺序数圆点），短横后面是第几道。本板一个字母，一颗点一个数字；各板的 master 分开解析，字母和别的板重了也不撞。
> 9 题 = 带来的影响 6 + 影响从哪来 3。每颗圆点 3 道（同 A2–A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 带来的影响 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（带来什么变化）先问。这一行是起点：没过之前先问它。
（设计记录：影响（impact）的白话定义放在全板第一道直问 Y1-1（产品做出来以后，给用它的人带来了什么变化），客户或目标用户（client/target audience）在同一题里首次出现、括注英文。Y1-1 的说清带一句"光说'有积极影响''很有用'不算"：失败原因词表里有 generic_impact，直问最容易引出这种话，全板只挂这一处。Y2-1 的说清带一句"只写'人们''大家'不算"：判官定义明写比"人们"更具体才算。need_restated_as_impact、impact_on_designer 没挂：三道题都问"给客户或目标用户带来的变化"，题干没把需求或学生自己摆到眼前。Y1-1 说清的格子（能做到以前做不到的事、省了时间或麻烦、带来了新的问题）是判官定义点了名的几种，承诺清单，不加"或者别的"。）

### 点 1 · 带来什么变化（必填，先问）

**Y1-1【直问】**
- ZH：影响（impact）说的是：你的产品做出来以后，给用它的人带来了什么变化。你的产品会给客户或目标用户（client/target audience）带来什么变化？
  - 回答里说清：产品带来的一个具体变化（能做到以前做不到的事、省了时间或麻烦，或者带来了新的问题）。光说“有积极影响”“很有用”不算。
- EN：Impact simply means: the change your product brings to the people who use it, once it's made. What change will your product bring to your client or target audience?
  - Your answer should include: one specific change your product brings (something they can do now, time or trouble saved, or a new problem it causes them). Just saying "it has a positive impact" or "it's very useful" doesn't count.

**Y1-2【情景】**
- ZH：想象你的产品已经交到客户或目标用户手里，用了一段时间。和以前比，他们那里有什么不一样了？
  - 回答里说清：产品带来的一个具体变化。
- EN：Imagine your client or target audience has been using your product for a while. What's different for them compared with before?
  - Your answer should include: one specific change your product brings.

**Y1-3【更具体】**
- ZH：用你自己的话补完这句：「有了我的产品，他们现在……」
  - 回答里说清：产品带来的一个具体变化。
- EN：Finish this sentence in your own words: "With my product, they now…"
  - Your answer should include: one specific change your product brings.

### 点 2 · 受影响的是谁（必填）

**Y2-1【直问】**
- ZH：这个影响落在谁身上？是你的客户，还是哪一群目标用户？
  - 回答里说清：受影响的是谁（你的客户，或者是哪一群目标用户）。只写“人们”“大家”不算。
- EN：Who does this impact fall on: your client, or which group of target users?
  - Your answer should include: who is affected (your client, or which group of target users). Just writing "people" or "everyone" doesn't count.

**Y2-2【情景】**
- ZH：想象你去看你的产品真正被人用着的样子。用它的是谁？它给这些人带来了什么变化？
  - 回答里说清：① 受影响的是谁 ② 它给这些人带来的变化。
- EN：Imagine you go and watch your product being used for real. Who is using it, and what does it change for them?
  - Your answer should include: ① who is affected ② what it changes for them.

**Y2-3【更具体】**
- ZH：用你自己的话补完这句：「受我的产品影响最大的，是……」
  - 回答里说清：受影响的是谁（你的客户，或者是哪一群目标用户）。
- EN：Finish this sentence in your own words: "The people my product affects most are…"
  - Your answer should include: who is affected (your client, or which group of target users).

---

## 影响从哪来 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（影响从哪来），一条写全就亮。
（设计记录：Y3 三道都要"是哪个影响"（或者影响本身），因为判官看的是原因连到一个影响上。Y3-2 的情景是在旁边看着使用者用、看到那个变化，不假想有人来质问。说清 ② 的格子（测试结果、使用者的原话）是判官定义点了名的依据，承诺清单。）

### 点 1 · 影响从哪来（必填）

**Y3-1【直问】**
- ZH：说出你的产品带来的一个影响，再说你凭什么这样说：是产品的哪个特点带来了它，或者哪个测试结果、哪句使用者的原话能看出它。
  - 回答里说清：① 是哪个影响 ② 带来它的产品特点，或者能看出这个影响的依据（测试结果、使用者的原话）。
- EN：Name one impact your product has, then say what backs it up: the feature of your product that brings it, or a test result or a user's own words that show it.
  - Your answer should include: ① which impact it is ② the feature of your product that brings it, or what shows it (test results, users' own words).

**Y3-2【情景】**
- ZH：想象你在旁边看着使用者用你的产品，看到了那个变化。是产品的哪个地方让这个变化发生的？
  - 回答里说清：① 是哪个影响 ② 带来它的产品特点。
- EN：Imagine you're watching someone use your product and you see that change happen. Which part of your product makes it happen?
  - Your answer should include: ① which impact it is ② the feature of your product that brings it.

**Y3-3【更具体】**
- ZH：用你自己的话补完这句：「因为我的产品……，所以他们……」
  - 回答里说清：① 产品的哪个特点 ② 它带来的影响。
- EN：Finish this sentence in your own words: "Because my product…, they…"
  - Your answer should include: ① which feature of your product ② the impact it brings.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，D4 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致（两处由同一份数据生成）。

### 第 1 行 带来的影响

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| Y1-1 （圆点：带来什么变化） | 产品带来的一个具体变化（能做到以前做不到的事、省了时间或麻烦，或者带来了新的问题） | one specific change your product brings (something they can do now, time or trouble saved, or a new problem it causes them) | 必须 |
| Y1-2  | 产品带来的一个具体变化 | one specific change your product brings | 必须 |
| Y1-3  | 产品带来的一个具体变化 | one specific change your product brings | 必须 |
| Y2-1 （圆点：受影响的是谁） | 受影响的是谁（你的客户，或者是哪一群目标用户） | who is affected (your client, or which group of target users) | 必须 |
| Y2-2 ① | 受影响的是谁 | who is affected | 必须 |
| Y2-2 ② | 它给这些人带来的变化 | what it changes for them | 必须 |
| Y2-3  | 受影响的是谁（你的客户，或者是哪一群目标用户） | who is affected (your client, or which group of target users) | 必须 |

### 第 2 行 影响从哪来

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| Y3-1 ①（圆点：影响从哪来） | 是哪个影响 | which impact it is | 必须 |
| Y3-1 ② | 带来它的产品特点，或者能看出这个影响的依据（测试结果、使用者的原话） | the feature of your product that brings it, or what shows it (test results, users' own words) | 必须 |
| Y3-2 ① | 是哪个影响 | which impact it is | 必须 |
| Y3-2 ② | 带来它的产品特点 | the feature of your product that brings it | 必须 |
| Y3-3 ① | 产品的哪个特点 | which feature of your product | 必须 |
| Y3-3 ② | 它带来的影响 | the impact it brings | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 D4 自己的"还差"句（`content/criteria/D4.json` 的 display.hint_template_*）。
- Y1-1 只写了"很有用"：还差：「产品带来的一个具体变化（能做到以前做不到的事、省了时间或麻烦，或者带来了新的问题）」。再答一次，或者写进草稿里写影响的那一段。
- Y2-2 只写了谁在用：还差：「它给这些人带来的变化」。再答一次，或者写进草稿里写影响的那一段。
- Y3-1 只写了产品特点、没说是哪个影响：还差：「是哪个影响」。再答一次，或者写进草稿里写影响的那一段。

*（全部写完，已授权落地，上线后统一审。本文件为 D4 题库 v1.0.0 落地的唯一交付源。）*
