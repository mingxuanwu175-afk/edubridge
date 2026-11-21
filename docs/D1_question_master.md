状态：草稿（C、D 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# D1 题库 · 测试方法 · 第一版（按 D1 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 D1 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人授权一直做完，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样。
> 题号：Tk＝本板第 k 颗圆点的题（按清单顺序数圆点），短横后面是第几道。本板一个字母，一颗点一个数字；各板的 master 分开解析，字母和别的板重了也不撞。
> 9 题 = 测什么 3 + 怎么测 3 + 记下什么数据 3。每颗圆点 3 道（同 A2–A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 测什么 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（每个测试检验的规格），两个测试都要。这一行是起点：没过之前先问它。
（设计记录：测试方法（testing method）的白话定义放在全板第一道直问 T1-1，按官方原句和第 46 页注释的意思（检验做出来的产品有没有达到设计规格），设计规格（design specification）在同一句里首次出现、括注英文。T1-1 的说清带一句"只写规格的编号不算"：判官定义明写只写编号不算。spec_list_only、test_not_matching_spec 没挂：三道题都问"你的测试"，不把学生往规格表上带，也不引出对不上的测法。两个测试用 ①② 两小条说，不写"至少"。）

### 点 1 · 每个测试检验的规格（必填，先问）

**T1-1【直问】**
- ZH：测试方法（testing method）说的是：你打算怎样检验做出来的产品有没有达到设计规格（design specification）里的要求。先说测什么：你的每个测试，分别要检验设计规格里的哪一条？那一条写的是什么？
  - 回答里说清：① 一个测试和它检验的那一条规格的内容 ② 另一个测试和它检验的那一条规格的内容。只写规格的编号不算。
- EN：A testing method simply means: how you'll check whether your finished product meets the requirements in your design specification. So start with what you're testing: which item of your design specification does each of your tests check, and what does that item say?
  - Your answer should include: ① one test and what the specification item it checks says ② another test and what the specification item it checks says. Just writing the item's number doesn't count.

**T1-2【情景】**
- ZH：想象你拿着设计规格，一条一条看你的产品要达到什么。你会挑哪几条来测？它们分别写的是什么？
  - 回答里说清：① 一条要测的规格和它的内容 ② 另一条要测的规格和它的内容。
- EN：Imagine you go through your design specification item by item, looking at what your product has to meet. Which items will you test, and what does each one say?
  - Your answer should include: ① one item you'll test and what it says ② another item you'll test and what it says.

**T1-3【更具体】**
- ZH：用你自己的话补完这两句：「测试 1 检验的是规格里的……」「测试 2 检验的是规格里的……」
  - 回答里说清：① 一条要测的规格和它的内容 ② 另一条要测的规格和它的内容。
- EN：Finish these two sentences in your own words: "Test 1 checks the specification that…" "Test 2 checks the specification that…"
  - Your answer should include: ① one item you'll test and what it says ② another item you'll test and what it says.

---

## 怎么测 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（每个测试怎么做），两个测试都要。
（设计记录：T2-1 的说清带一句"只写'用户试用''问卷'这种测试类型的名字不算"：判官定义明写只有类型名不算。测试类型（用户试用、现场测试、专家评估）只在这一句里当"不算"的样子出现，不做格子清单。T2-2 的情景是"你不在场，一个同学替你照着做"，对每个项目都成立。）

### 点 1 · 每个测试怎么做（必填）

**T2-1【直问】**
- ZH：你的每个测试具体怎么做？
  - 回答里说清：① 谁来测，或者用什么工具来测 ② 在什么条件下、做哪几步。只写“用户试用”“问卷”这种测试类型的名字不算。
- EN：How exactly is each of your tests done?
  - Your answer should include: ① who does the test, or what tool is used ② under what conditions, and in what steps. Just naming a type of test, like "user trial" or "questionnaire", doesn't count.

**T2-2【情景】**
- ZH：想象你不在场，由一个同学照着你写的，替你把测试做完。他/她要做的是什么？
  - 回答里说清：① 谁来测，或者用什么工具来测 ② 在什么条件下、做哪几步。
- EN：Imagine you're not there and a classmate runs your tests for you, following what you wrote. What do they do?
  - Your answer should include: ① who does the test, or what tool is used ② under what conditions, and in what steps.

**T2-3【更具体】**
- ZH：挑一个测试，按顺序写出做这个测试的每一步。
  - 回答里说清：① 是哪个测试 ② 谁来测，或者用什么工具来测 ③ 做的每一步和当时的条件。
- EN：Pick one test and write out each step of doing it, in order.
  - Your answer should include: ① which test it is ② who does it, or what tool is used ③ each step, and the conditions it's done in.

---

## 记下什么数据 板块（3 题 = 点1×3）· 已授权落地，上线后统一审

计分：一颗点（每个测试记下什么），两个测试都要。
（设计记录：T3-1 的说清带一句"只写'收集数据'不算"：判官定义明写只说收集数据不算。说清里的数据种类（带单位的数值、各选项的人数、几个人里有几个、使用者的原话、观察记录）是判官定义点了名的几种，是承诺清单，不加"或者别的"。）

### 点 1 · 每个测试记下什么（必填）

**T3-1【直问】**
- ZH：做完每个测试，你会记下什么？
  - 回答里说清：每个测试记下的是什么（带单位的数值、各选项有几个人选、几个人或几次、使用者的原话，或者观察记录）。只写“收集数据”不算。
- EN：What will you record after each test?
  - Your answer should include: what each test records (a number with its unit, how many people chose each answer, how many people or times, users' own words, or observation notes). Just writing "collect data" doesn't count.

**T3-2【情景】**
- ZH：想象一个测试刚做完，你正在把结果记下来。记下的是什么？
  - 回答里说清：每个测试记下的是什么。
- EN：Imagine a test has just finished and you're writing down what happened. What do you write down?
  - Your answer should include: what each test records.

**T3-3【更具体】**
- ZH：挑一个测试，用你自己的话补完这句：「这个测试做完，我会记下……」
  - 回答里说清：① 是哪个测试 ② 记下的是什么。
- EN：Pick one test and finish this sentence in your own words: "After this test, I'll write down…"
  - Your answer should include: ① which test it is ② what you'll write down.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，D1 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致（两处由同一份数据生成）。

### 第 1 行 测什么

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| T1-1 ①（圆点：每个测试检验的规格） | 一个测试和它检验的那一条规格的内容 | one test and what the specification item it checks says | 必须 |
| T1-1 ② | 另一个测试和它检验的那一条规格的内容 | another test and what the specification item it checks says | 必须 |
| T1-2 ① | 一条要测的规格和它的内容 | one item you'll test and what it says | 必须 |
| T1-2 ② | 另一条要测的规格和它的内容 | another item you'll test and what it says | 必须 |
| T1-3 ① | 一条要测的规格和它的内容 | one item you'll test and what it says | 必须 |
| T1-3 ② | 另一条要测的规格和它的内容 | another item you'll test and what it says | 必须 |

### 第 2 行 怎么测

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| T2-1 ①（圆点：每个测试怎么做） | 谁来测，或者用什么工具来测 | who does the test, or what tool is used | 必须 |
| T2-1 ② | 在什么条件下、做哪几步 | under what conditions, and in what steps | 必须 |
| T2-2 ① | 谁来测，或者用什么工具来测 | who does the test, or what tool is used | 必须 |
| T2-2 ② | 在什么条件下、做哪几步 | under what conditions, and in what steps | 必须 |
| T2-3 ① | 是哪个测试 | which test it is | 必须 |
| T2-3 ② | 谁来测，或者用什么工具来测 | who does it, or what tool is used | 必须 |
| T2-3 ③ | 做的每一步和当时的条件 | each step, and the conditions it's done in | 必须 |

### 第 3 行 记下什么数据

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| T3-1 （圆点：每个测试记下什么） | 每个测试记下的是什么（带单位的数值、各选项有几个人选、几个人或几次、使用者的原话，或者观察记录） | what each test records (a number with its unit, how many people chose each answer, how many people or times, users' own words, or observation notes) | 必须 |
| T3-2  | 每个测试记下的是什么 | what each test records | 必须 |
| T3-3 ① | 是哪个测试 | which test it is | 必须 |
| T3-3 ② | 记下的是什么 | what you'll write down | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 D1 自己的"还差"句（`content/criteria/D1.json` 的 display.hint_template_*）。
- T1-1 只写了一个测试：还差：「另一个测试和它检验的那一条规格的内容」。再答一次，或者写进草稿里的测试方法。
- T2-1 只写了谁来测：还差：「在什么条件下、做哪几步」。再答一次，或者写进草稿里的测试方法。
- T3-3 只写了记什么、没说是哪个测试：还差：「是哪个测试」。再答一次，或者写进草稿里的测试方法。

*（全部写完，已授权落地，上线后统一审。本文件为 D1 题库 v1.0.0 落地的唯一交付源。）*
