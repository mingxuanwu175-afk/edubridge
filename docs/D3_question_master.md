状态：草稿（C、D 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# D3 题库 · 怎么改进 · 第一版（按 D3 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 D3 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人授权一直做完，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样。
> 题号：Uk＝本板第 k 颗圆点的题（按清单顺序数圆点），短横后面是第几道。本板一个字母，一颗点一个数字；各板的 master 分开解析，字母和别的板重了也不撞。
> 6 题 = 改什么 3 + 为什么要改 3。每颗圆点 3 道（同 A2–A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 改什么 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（改哪里、怎么改），一条写全就亮。这一行是起点：没过之前先问它。
（设计记录："怎么改进"的白话定义放在全板第一道直问 U1-1（根据测试和评价，产品哪里还能做得更好、具体怎么改）。U1-1 的说清带一句"只说哪里不好、没说怎么改，不算"：判官定义明写这样不算。making_change_not_improvement 没挂在这一行：三道题都问以后可以怎么改，不把学生往制作时的改动上带。U1-2 的情景"有机会再做一次"对每个项目都成立。）

### 点 1 · 改哪里、怎么改（必填，先问）

**U1-1【直问】**
- ZH：怎么改进说的是：根据测试和评价，你的产品哪里还能做得更好、具体怎么改。你的产品有哪个部分可以改进？要改成什么样？
  - 回答里说清：① 产品的哪个部分 ② 要改成什么样。只说哪里不好、没说怎么改，不算。
- EN：How it could be improved simply means: based on your testing and evaluation, which part of your product could work better, and exactly how to change it. Which part of your product could be improved, and what would you change it to?
  - Your answer should include: ① which part of your product ② what you'd change it to. Just saying what's wrong, without how to change it, doesn't count.

**U1-2【情景】**
- ZH：想象你有机会再做一次你的产品。这一次，你会把哪个部分做得不一样？怎么做？
  - 回答里说清：① 产品的哪个部分 ② 要改成什么样。
- EN：Imagine you get to make your product again. This time, which part would you make differently, and how?
  - Your answer should include: ① which part of your product ② what you'd change it to.

**U1-3【更具体】**
- ZH：用你自己的话补完这句：「我会把产品的……改成……」
  - 回答里说清：① 产品的哪个部分 ② 要改成什么样。
- EN：Finish this sentence in your own words: "I would change the … of my product to…"
  - Your answer should include: ① which part of your product ② what you'd change it to.

---

## 为什么要改 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（改进针对的问题），一条写全就亮。
（设计记录：explain（解释）在这一行的直问 U2-1 里不再另下定义，checkpoint 的说明句已经讲了"解释就要给出理由"。U2-1 的说清带一句"光说'更好看''更方便'不算"：失败原因词表里有 generic_reason，问"为什么要改"最容易引出这种理由，全板只挂这一处。说清 ② 的格子（测试结果、没达到的规格、使用者的反馈、自己发现的毛病）是判官定义点了名的几种，承诺清单，不加"或者别的"。）

### 点 1 · 改进针对的问题（必填）

**U2-1【直问】**
- ZH：为什么要这样改？这个改进针对的是你的产品的什么问题？
  - 回答里说清：① 产品的什么问题 ② 这个问题是从哪里看出来的（测试结果、没达到的规格、使用者的反馈，或者你自己发现的毛病）。光说“更好看”“更方便”不算。
- EN：Why does it need this change? What problem with your product does the improvement fix?
  - Your answer should include: ① what problem your product has ② where that problem showed up (a test result, a specification it didn't meet, users' feedback, or a fault you noticed). Just saying "it would look nicer" or "more convenient" doesn't count.

**U2-2【情景】**
- ZH：想象你回头看测试和评价的记录。是哪一处结果，让你觉得产品这里要改？
  - 回答里说清：① 产品的什么问题 ② 这个问题是从哪里看出来的。
- EN：Imagine you look back at your testing and evaluation notes. Which result made you feel this part of your product needs changing?
  - Your answer should include: ① what problem your product has ② where that problem showed up.

**U2-3【更具体】**
- ZH：用你自己的话补完这句：「这里要改，是因为测试（或者使用者的反馈）显示……」
  - 回答里说清：① 产品的什么问题 ② 这个问题是从哪里看出来的。
- EN：Finish this sentence in your own words: "This needs changing because testing (or users' feedback) showed…"
  - Your answer should include: ① what problem your product has ② where that problem showed up.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，D3 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致（两处由同一份数据生成）。

### 第 1 行 改什么

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| U1-1 ①（圆点：改哪里、怎么改） | 产品的哪个部分 | which part of your product | 必须 |
| U1-1 ② | 要改成什么样 | what you'd change it to | 必须 |
| U1-2 ① | 产品的哪个部分 | which part of your product | 必须 |
| U1-2 ② | 要改成什么样 | what you'd change it to | 必须 |
| U1-3 ① | 产品的哪个部分 | which part of your product | 必须 |
| U1-3 ② | 要改成什么样 | what you'd change it to | 必须 |

### 第 2 行 为什么要改

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| U2-1 ①（圆点：改进针对的问题） | 产品的什么问题 | what problem your product has | 必须 |
| U2-1 ② | 这个问题是从哪里看出来的（测试结果、没达到的规格、使用者的反馈，或者你自己发现的毛病） | where that problem showed up (a test result, a specification it didn't meet, users' feedback, or a fault you noticed) | 必须 |
| U2-2 ① | 产品的什么问题 | what problem your product has | 必须 |
| U2-2 ② | 这个问题是从哪里看出来的 | where that problem showed up | 必须 |
| U2-3 ① | 产品的什么问题 | what problem your product has | 必须 |
| U2-3 ② | 这个问题是从哪里看出来的 | where that problem showed up | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 D3 自己的"还差"句（`content/criteria/D3.json` 的 display.hint_template_*）。
- U1-1 只写了哪个部分：还差：「要改成什么样」。再答一次，或者写进草稿里写改进的那一段。
- U2-1 只写了问题、没说从哪看出来：还差：「这个问题是从哪里看出来的（测试结果、没达到的规格、使用者的反馈，或者你自己发现的毛病）」。再答一次，或者写进草稿里写改进的那一段。

*（全部写完，已授权落地，上线后统一审。本文件为 D3 题库 v1.0.0 落地的唯一交付源。）*
