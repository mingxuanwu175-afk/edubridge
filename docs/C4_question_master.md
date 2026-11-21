状态：草稿（C、D 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# C4 题库 · 制作中的修改 · 第一版（按 C4 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 C4 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人授权一直做完，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样。
> 题号：Rk＝本板第 k 颗圆点的题（按清单顺序数圆点），短横后面是第几道。本板一个字母，一颗点一个数字；各板的 master 分开解析，字母和别的板重了也不撞。
> 12 题 = 对设计的改动 6 + 对计划的改动 6。每颗圆点 3 道（同 A2–A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 对设计的改动 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（对设计改了什么）先问。这一行是起点：没过之前先问它。
（设计记录：这一板不另给"修改"下定义（日常词）；论证（justify）的白话定义放在 R2-1，只讲它在这一板说的是什么（说出改动的理由，看得出改得有根据）。R1-1 的说清带一句"'下次我会改……'这种还没做的改动不算"：失败原因词表里有 future_improvement_as_change，直问"改了哪里"最容易引出 D3 的改进，全板只挂这一处。R2-1 的说清带一句"光说'为了更好'不算"：empty_reason，全板只挂这一处。pre_choice_iteration 没挂：R1 三道都问"做的时候"，不把学生往选定设计之前的草图上带。R1-2 的情景用选定设计的设计图：B 板要求有选定设计，对每个走到 C 的学生都成立。）

### 点 1 · 对设计改了什么（必填，先问）

**R1-1【直问】**
- ZH：做的时候，你对原来选定的设计改了哪里？改成了什么样？
  - 回答里说清：① 设计的哪个部分改了 ② 改成了什么样。“下次我会改……”这种还没做的改动不算。
- EN：While you were making it, what did you change in the design you'd chosen? What did it become?
  - Your answer should include: ① which part of the design changed ② what it changed to. A change you haven't made yet, like "next time I would…", doesn't count.

**R1-2【情景】**
- ZH：想象你把做好的成品和当初选定的设计图放在一起比。哪里和设计图不一样了？
  - 回答里说清：① 设计的哪个部分改了 ② 改成了什么样。
- EN：Imagine you put your finished product next to the drawing of the design you chose. Where is it different from the drawing?
  - Your answer should include: ① which part of the design changed ② what it changed to.

**R1-3【更具体】**
- ZH：用你自己的话补完这句：「我原来设计的……，做的时候改成了……」
  - 回答里说清：① 设计的哪个部分改了 ② 改成了什么样。
- EN：Finish this sentence in your own words: "My design had…, but while making it I changed it to…"
  - Your answer should include: ① which part of the design changed ② what it changed to.

### 点 2 · 为什么改设计（必填）

**R2-1【直问】**
- ZH：论证（justify）在这里说的是：说出改动的理由，让人看得出这样改是有根据的。你对设计做的这处改动，是因为做的时候碰到了什么情况？
  - 回答里说清：① 是哪一处改动 ② 做的时候碰到的、让你这样改的情况。光说“为了更好”不算。
- EN：Justify here simply means: giving the reason for a change, so it's clear the change had a cause. What happened while you were making it that led to this change in your design?
  - Your answer should include: ① which change it is ② what happened while making that led you to change it. Just saying "to make it better" doesn't count.

**R2-2【情景】**
- ZH：想象你回到决定改设计的那一刻。当时发生了什么，让你决定这样改？
  - 回答里说清：① 是哪一处改动 ② 当时发生了什么，让你决定这样改。
- EN：Think back to the moment you decided to change your design. What had just happened that made you decide?
  - Your answer should include: ① which change it is ② what had just happened that made you decide.

**R2-3【更具体】**
- ZH：用你自己的话补完这句：「我改了……，是因为做的时候……」
  - 回答里说清：① 是哪一处改动 ② 做的时候碰到的情况。
- EN：Finish this sentence in your own words: "I changed…, because while I was making it…"
  - Your answer should include: ① which change it is ② what happened while you were making it.

---

## 对计划的改动 板块（6 题 = 点1×3 + 点2×3）· 已授权落地，上线后统一审

计分：两颗都要；点 1（计划哪里变了）先问。和第 1 行并列，两行都是根。
（设计记录：R3-1 的说清带一句"只写做了什么、看不出和计划哪里不同的，不算"：判官定义明写只有流水账不算。future_improvement_as_change、empty_reason 在第 1 行已各挂一处，这一行不再挂（一个标签全板一处）。R4-2 的情景是"回到计划变了的那一天"，问"发生了什么，让你改了计划"，不预设是被迫改的。）

### 点 1 · 计划哪里变了（必填）

**R3-1【直问】**
- ZH：实际做的时候，和你原来的计划比，哪一步、哪段时间或哪样材料变了？怎么变的？
  - 回答里说清：① 原计划里的哪一步、哪段时间或哪样材料 ② 实际怎么变了。只写做了什么、看不出和计划哪里不同的，不算。
- EN：Compared with your original plan, which step, time or material changed when you were actually making it? How did it change?
  - Your answer should include: ① which step, time or material in your original plan ② how it actually changed. Just listing what you did, without showing how it differs from the plan, doesn't count.

**R3-2【情景】**
- ZH：想象你把原来的计划和实际做的过程摆在一起对照。哪里对不上？
  - 回答里说清：① 原计划里的哪一步、哪段时间或哪样材料 ② 实际怎么变了。
- EN：Imagine you lay your original plan next to what actually happened while making. Where don't they match?
  - Your answer should include: ① which step, time or material in your original plan ② how it actually changed.

**R3-3【更具体】**
- ZH：用你自己的话补完这句：「计划里……，实际做的时候变成了……」
  - 回答里说清：① 原计划里的哪一步、哪段时间或哪样材料 ② 实际怎么变了。
- EN：Finish this sentence in your own words: "My plan said…, but when I was making it, it became…"
  - Your answer should include: ① which step, time or material in your original plan ② how it actually changed.

### 点 2 · 计划为什么变（必填）

**R4-1【直问】**
- ZH：你的计划为什么会变？做的时候碰到了什么情况？
  - 回答里说清：① 是计划里哪一处变化 ② 做的时候碰到的、让计划变了的情况。
- EN：Why did your plan change? What happened while you were making it?
  - Your answer should include: ① which change in your plan it is ② what happened while making that changed the plan.

**R4-2【情景】**
- ZH：想象你回到计划变了的那一天。那天发生了什么，让你改了计划？
  - 回答里说清：① 是计划里哪一处变化 ② 那天发生了什么。
- EN：Think back to the day your plan changed. What happened that day that made you change it?
  - Your answer should include: ① which change in your plan it is ② what happened that day.

**R4-3【更具体】**
- ZH：用你自己的话补完这句：「计划改成这样，是因为……」
  - 回答里说清：① 是计划里哪一处变化 ② 它为什么变。
- EN：Finish this sentence in your own words: "The plan changed because…"
  - Your answer should include: ① which change in your plan it is ② why it changed.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，C4 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致（两处由同一份数据生成）。

### 第 1 行 对设计的改动

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| R1-1 ①（圆点：对设计改了什么） | 设计的哪个部分改了 | which part of the design changed | 必须 |
| R1-1 ② | 改成了什么样 | what it changed to | 必须 |
| R1-2 ① | 设计的哪个部分改了 | which part of the design changed | 必须 |
| R1-2 ② | 改成了什么样 | what it changed to | 必须 |
| R1-3 ① | 设计的哪个部分改了 | which part of the design changed | 必须 |
| R1-3 ② | 改成了什么样 | what it changed to | 必须 |
| R2-1 ①（圆点：为什么改设计） | 是哪一处改动 | which change it is | 必须 |
| R2-1 ② | 做的时候碰到的、让你这样改的情况 | what happened while making that led you to change it | 必须 |
| R2-2 ① | 是哪一处改动 | which change it is | 必须 |
| R2-2 ② | 当时发生了什么，让你决定这样改 | what had just happened that made you decide | 必须 |
| R2-3 ① | 是哪一处改动 | which change it is | 必须 |
| R2-3 ② | 做的时候碰到的情况 | what happened while you were making it | 必须 |

### 第 2 行 对计划的改动

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| R3-1 ①（圆点：计划哪里变了） | 原计划里的哪一步、哪段时间或哪样材料 | which step, time or material in your original plan | 必须 |
| R3-1 ② | 实际怎么变了 | how it actually changed | 必须 |
| R3-2 ① | 原计划里的哪一步、哪段时间或哪样材料 | which step, time or material in your original plan | 必须 |
| R3-2 ② | 实际怎么变了 | how it actually changed | 必须 |
| R3-3 ① | 原计划里的哪一步、哪段时间或哪样材料 | which step, time or material in your original plan | 必须 |
| R3-3 ② | 实际怎么变了 | how it actually changed | 必须 |
| R4-1 ①（圆点：计划为什么变） | 是计划里哪一处变化 | which change in your plan it is | 必须 |
| R4-1 ② | 做的时候碰到的、让计划变了的情况 | what happened while making that changed the plan | 必须 |
| R4-2 ① | 是计划里哪一处变化 | which change in your plan it is | 必须 |
| R4-2 ② | 那天发生了什么 | what happened that day | 必须 |
| R4-3 ① | 是计划里哪一处变化 | which change in your plan it is | 必须 |
| R4-3 ② | 它为什么变 | why it changed | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 C4 自己的"还差"句（`content/criteria/C4.json` 的 display.hint_template_*）。
- R1-1 只写了改了哪里、没写改成什么样：还差：「改成了什么样」。再答一次，或者写进草稿里写修改的那一段。
- R2-1 只写了原因、没说是哪一处改动：还差：「是哪一处改动」。再答一次，或者写进草稿里写修改的那一段。
- R3-1 只写了哪一步：还差：「实际怎么变了」。再答一次，或者写进草稿里写修改的那一段。

*（全部写完，已授权落地，上线后统一审。本文件为 C4 题库 v1.0.0 落地的唯一交付源。）*
