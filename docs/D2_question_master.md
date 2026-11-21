状态：草稿（C、D 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# D2 题库 · 对照规格评价成功 · 第一版（按 D2 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 D2 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人授权一直做完，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样。
> 题号：Vk＝本板第 k 颗圆点的题（按清单顺序数圆点），短横后面是第几道。本板一个字母，一颗点一个数字；各板的 master 分开解析，字母和别的板重了也不撞。
> 9 题 = 对照哪条规格 3 + 测试结果 3 + 达到没有 3。每颗圆点 3 道（同 A2–A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 对照哪条规格 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（每条规格写的是什么），两条都要。这一行是起点：没过之前先问它。
（设计记录："对照设计规格评价成功"的白话定义放在全板第一道直问 V1-1（拿规格里写下的要求，一条一条看做出来的产品达到了没有），按术语表"规格是一张清单"的意思。V1-1 的说清带一句"只写规格的编号不算"：判官定义明写只写编号不算。spec_list_only 没挂：三道题问的是"你要评价的规格"，不把学生往整张规格表上带。）

### 点 1 · 每条规格写的是什么（必填，先问）

**V1-1【直问】**
- ZH：对照设计规格（design specification）评价成功，说的是：拿你在规格里写下的要求，一条一条看做出来的产品达到了没有。先说对照哪几条：你要评价的是规格里的哪几条？它们分别写的是什么？
  - 回答里说清：① 一条要评价的规格和它的内容 ② 另一条要评价的规格和它的内容。只写规格的编号不算。
- EN：Evaluating success against your design specification simply means: taking the requirements you wrote in your specification and checking, one by one, whether your finished product meets them. So start with which ones: which items of your specification are you evaluating, and what does each one say?
  - Your answer should include: ① one item you're evaluating and what it says ② another item you're evaluating and what it says. Just writing the item's number doesn't count.

**V1-2【情景】**
- ZH：想象你把设计规格和做好的产品放在一起，一条一条对照。你会拿哪几条来对照？它们写的是什么？
  - 回答里说清：① 一条要评价的规格和它的内容 ② 另一条要评价的规格和它的内容。
- EN：Imagine you put your design specification next to your finished product and go through it item by item. Which items do you check, and what do they say?
  - Your answer should include: ① one item you're evaluating and what it says ② another item you're evaluating and what it says.

**V1-3【更具体】**
- ZH：用你自己的话补完这两句：「规格里有一条要求……」「还有一条要求……」
  - 回答里说清：① 一条要评价的规格和它的内容 ② 另一条要评价的规格和它的内容。
- EN：Finish these two sentences in your own words: "One item in my specification says…" "Another item says…"
  - Your answer should include: ① one item you're evaluating and what it says ② another item you're evaluating and what it says.

---

## 测试结果 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（测出来的结果），两条都要。
（设计记录：V2-1 的说清带一句"只写'我觉得……'这种自己的看法不算"：失败原因词表里有 opinion_as_evidence，直问"结果是什么"最容易引出看法，全板只挂这一处。test_plan_not_result、result_not_matching_spec 没挂：题干问的都是"测出来的结果"，不把学生往测试计划上带。题干预设做过测试：D2 本来就在测试之后，三套原句都说"以产品测试为依据"。）

### 点 1 · 测出来的结果（必填）

**V2-1【直问】**
- ZH：你要评价的每条规格，测出来的结果是什么？
  - 回答里说清：① 是哪条规格 ② 测试里得到的结果。只写“我觉得……”这种自己的看法不算。
- EN：For each item you're evaluating, what did your testing show?
  - Your answer should include: ① which item it is ② what the test found. Just giving your own opinion, like "I think…", doesn't count.

**V2-2【情景】**
- ZH：想象你刚做完测试，手里是记下来的结果。拿其中一条规格来说，结果显示了什么？
  - 回答里说清：① 是哪条规格 ② 测试里得到的结果。
- EN：Imagine you've just finished testing and you're holding what you recorded. For one item of your specification, what do the results show?
  - Your answer should include: ① which item it is ② what the test found.

**V2-3【更具体】**
- ZH：挑一条规格，用你自己的话补完这句：「测试的时候，……」
  - 回答里说清：① 是哪条规格 ② 测试里得到的结果。
- EN：Pick one item and finish this sentence in your own words: "When I tested it, …"
  - Your answer should include: ① which item it is ② what the test found.

---

## 达到没有 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（达到没有），两条都要。
（设计记录：V3-1 的说清带一句"只写一句'总的来说很成功'不算"：判官定义明写只有一句总体结论不算。说清的格子"达到、部分达到还是没达到"是判官认的三种结论，是承诺清单。）

### 点 1 · 达到没有（必填）

**V3-1【直问】**
- ZH：根据测试结果，你评价的每条规格是达到了、部分达到，还是没达到？
  - 回答里说清：① 是哪条规格 ② 达到、部分达到还是没达到。只写一句“总的来说很成功”不算。
- EN：Based on your test results, was each item you're evaluating met, partly met or not met?
  - Your answer should include: ① which item it is ② met, partly met or not met. Just one line like "overall it was a success" doesn't count.

**V3-2【情景】**
- ZH：想象你在每条规格旁边写下结论。每一条旁边，你写的是什么？
  - 回答里说清：① 是哪条规格 ② 达到、部分达到还是没达到。
- EN：Imagine you're writing a conclusion next to each item of your specification. What do you write next to each one?
  - Your answer should include: ① which item it is ② met, partly met or not met.

**V3-3【更具体】**
- ZH：挑一条规格，用你自己的话补完这句：「根据测试结果，这一条……」
  - 回答里说清：① 是哪条规格 ② 达到、部分达到还是没达到。
- EN：Pick one item and finish this sentence in your own words: "Based on the results, this item was…"
  - Your answer should include: ① which item it is ② met, partly met or not met.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，D2 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致（两处由同一份数据生成）。

### 第 1 行 对照哪条规格

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| V1-1 ①（圆点：每条规格写的是什么） | 一条要评价的规格和它的内容 | one item you're evaluating and what it says | 必须 |
| V1-1 ② | 另一条要评价的规格和它的内容 | another item you're evaluating and what it says | 必须 |
| V1-2 ① | 一条要评价的规格和它的内容 | one item you're evaluating and what it says | 必须 |
| V1-2 ② | 另一条要评价的规格和它的内容 | another item you're evaluating and what it says | 必须 |
| V1-3 ① | 一条要评价的规格和它的内容 | one item you're evaluating and what it says | 必须 |
| V1-3 ② | 另一条要评价的规格和它的内容 | another item you're evaluating and what it says | 必须 |

### 第 2 行 测试结果

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| V2-1 ①（圆点：测出来的结果） | 是哪条规格 | which item it is | 必须 |
| V2-1 ② | 测试里得到的结果 | what the test found | 必须 |
| V2-2 ① | 是哪条规格 | which item it is | 必须 |
| V2-2 ② | 测试里得到的结果 | what the test found | 必须 |
| V2-3 ① | 是哪条规格 | which item it is | 必须 |
| V2-3 ② | 测试里得到的结果 | what the test found | 必须 |

### 第 3 行 达到没有

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| V3-1 ①（圆点：达到没有） | 是哪条规格 | which item it is | 必须 |
| V3-1 ② | 达到、部分达到还是没达到 | met, partly met or not met | 必须 |
| V3-2 ① | 是哪条规格 | which item it is | 必须 |
| V3-2 ② | 达到、部分达到还是没达到 | met, partly met or not met | 必须 |
| V3-3 ① | 是哪条规格 | which item it is | 必须 |
| V3-3 ② | 达到、部分达到还是没达到 | met, partly met or not met | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 D2 自己的"还差"句（`content/criteria/D2.json` 的 display.hint_template_*）。
- V1-1 只写了一条规格：还差：「另一条要评价的规格和它的内容」。再答一次，或者写进草稿里的评价。
- V2-1 只写了结果、没说是哪条规格：还差：「是哪条规格」。再答一次，或者写进草稿里的评价。
- V3-1 只写了是哪条：还差：「达到、部分达到还是没达到」。再答一次，或者写进草稿里的评价。

*（全部写完，已授权落地，上线后统一审。本文件为 D2 题库 v1.0.0 落地的唯一交付源。）*
