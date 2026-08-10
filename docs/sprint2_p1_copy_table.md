# S2-P1 · 总对照表 v1.3.0（暂停点 ② 批审稿）

> **§1（40 题重写）已被取代 —— 2026-08-09。** 产品负责人逐行批审后判定 §1 全部 40 题
> 不合格、整体推翻，改由产品负责人＋架构师直接联合重写。**§1 以下的题目内容不再有效，
> 不得据以落地。** 落地准备件见 `docs/sprint2_p1_rewrite_prep.md`。
>
> **§2（UI 微文案）· §3（临时稿终审）· §4（动词清扫）· §5（非目标清单）不受影响，
> 保持待批。**
>
> 一处随之作废的论证：§0.2 依据「子点 `note` 永不渲染是因为菜单违规」提出 persona.q03 /
> justification.q03 是红线三违规。**该依据已被裁定 1 推翻**——红线三的界线重划为
> 维度格子（合法）· 题材值（非法）· 示范答案（非法），菜单禁令撤销。故 §0.2 的这条发现
> 作废。§2 的「跳过链接说题、对话框说检查点」与 §4 的 `photographed` 在邀请
> `artifact_reference`，两条不依赖该论证，仍然成立。

> 提交给产品负责人**逐行批**。批准前，本表任何一字都不落进 `content/*.json`
> （下面 §0.3 有一条需要裁定的例外）。
>
> 覆盖：40 题全文重写（EN + ZH + 结构性说明）· UI 元素含义 pass · 全部临时稿终审 ·
> 答题路径动词清扫 · 明确非目标清单。

---

## §0 读法与前提

### 0.1 重写标准（逐条对照工作令）

| # | 标准 | 本表如何落实 |
|---|---|---|
| 1 | 可以长，但必须清晰；每题自成语境 | 多数题改成「一句框定 + 一句提问」。读完即知问的是什么、指向哪个缺口 |
| 2 | rubric 关键词保留 | `persona` / `Problem Statement` / `Context` / `Justification` / `Evidence` / `Criterion A` 在各族**第一题**出现并带一句定义，后续题不再重复解释 |
| 3 | 结构性说明只描述答案**形态** | 只在形态不明显的题上加。逐条过红线三测：不含任何内容词、题材词、方向词 |
| 4 | q06（evidence）按既有裁定重写 | 见 §1.5 |
| 5 | id 与 targets 一律不动 | 本表只改 `en` / `zh` 两个字段，外加新增的可选 `note_en` / `note_zh` |

### 0.2 一处开工前就发现的红线问题（请一并裁）

**`A1.persona.q03` 现文案是一份内容方向菜单。**

> 现：How old are they, what do they do all day — what's their life like?

CLAUDE.md 已就同一份措辞下过判定：`sub:persona.distinguishing_attribute` 的
`note`（"age / role / routine / limitation"）**永不得渲染**，理由逐字是
「Rendering the gloss would hand the student a menu of content directions (red line 3)」。
而 q03 把同一张菜单直接印在题面上了。`justification.q03`（"time, energy, comfort,
something else"）是同一形状的第二例。

本表两题都改为**单轴提问**（不列举类别）。若认为「类别 ≠ 方向、菜单不构成暗示」，
可否决这两条改写——但两题的处置应当一致。

### 0.3 需要裁定：B/C 两线的新增字符串怎么办

工作令要求 B/C **立即开工**，同时要求本表**批前不落一字到 content JSON**。
两条相加，B/C 的新组件将无字符串可渲染（CLAUDE.md 禁止在 `.tsx` 里硬编码文案）。

**我按既有先例处理**：字符串以 `_status_*` 标注 **PROVISIONAL** 落进 content JSON，
机制随之上线，终稿在本表 §4 一并批审——与 S2-J2 的 `revise.stopped`、S2-J3 的
`sub_element_partial` 完全同一做法。若这不是工作令的原意，请否决，B/C 转为等批后再落地。

### 0.4 表内约定

- **旧 EN** 逐字取自 `content/questions/A1.json` v1.2.0。
- **targets** 为只读列，S2-J5 已落，重写不动它——标签挂在题的**意图**（探哪个缺口）上，
  意图不随措辞澄清而变。
- 结构性说明为**可选**行；无该行 = 该题形态本身已经清楚。
- ZH 以中文读者读感为准，**不逐字直译**。

---

## §1 四十题全文重写 —— **已由联合重写取代，以下内容作废，仅存档**

### 1.1 persona（8 题）

---

**`A1.persona.q01`** · targets: `universal_audience`, `sub:persona.named_user`

| | |
|---|---|
| 旧 EN | Who's this for — who actually ends up using it? |
| **新 EN** | **Your persona is the person this project is designed for. Who is that — the specific person or group who would actually use what you make?** |
| **新 ZH** | **persona（使用者画像）指的是这个项目为谁而做。这个人是谁——具体到会真正使用它的那个人，或那个人群？** |
| 结构性说明 EN | One sentence naming who they are: one person, or one bounded group. |
| 结构性说明 ZH | 一句话说清是谁：一个具体的人，或一个有边界的人群。 |

*说明*：本族第一题，`persona` 一词在此定义一次。旧题「ends up using it」口语过头，
且没有交代「为什么问这个」。

---

**`A1.persona.q02`** · targets: `no_distinguishing_attribute`, `sub:persona.distinguishing_attribute`

| | |
|---|---|
| 旧 EN | If I've never met this person, how would you describe them to me? |
| **新 EN** | **Imagine I have never met your user. Describe them to me well enough that I could pick them out from everyone else in the same place.** |
| **新 ZH** | **假设我从没见过你的使用者。请把他描述到这个程度：我能在同一个场合里，把他从其他人里认出来。** |
| 结构性说明 EN | A short description containing at least one detail that is true of them and not true of everyone. |
| 结构性说明 ZH | 一段简短描述，其中至少有一处细节只对他成立，而不是对所有人都成立。 |

*说明*：旧题只说「描述」，没说描述到什么程度算够——新题把及格线写进题干本身。

---

**`A1.persona.q03`** · targets: `no_distinguishing_attribute`, `sub:persona.distinguishing_attribute`

| | |
|---|---|
| 旧 EN | How old are they, what do they do all day — what's their life like? |
| **新 EN** | **Some facts about a person change what a design has to do; others do not. What is true about your user that the design would have to take into account?** |
| **新 ZH** | **关于一个人，有些事实会改变设计必须做到什么，有些不会。你的使用者身上，有哪一点是设计必须迁就的？** |
| 结构性说明 EN | One or two facts about the user, each stated as something the design must work around. |
| 结构性说明 ZH | 一到两条关于使用者的事实，每条都写成「设计必须绕开或迁就的东西」。 |

*说明*：**这是 §0.2 的第一题。** 类别菜单撤除，改为单轴——「哪一点会约束设计」。
它同时把这一格的判定标准（区分性特征 = 能约束设计的特征）讲给了学生听，
而不是列出可以往里填什么。

---

**`A1.persona.q04`** · targets: `sub:persona.distinguishing_attribute`

| | |
|---|---|
| 旧 EN | Picture the hours they'd actually be using it — where are they spending that time? |
| **新 EN** | **Think about the hours when your user would actually be using this. Where are they during those hours, and what is that place like for them?** |
| **新 ZH** | **想想你的使用者真正会用到它的那些时段。那些时段里他人在哪里？那个地方对他来说是什么样的？** |

---

**`A1.persona.q05`** · targets: `sub:persona.distinguishing_attribute`

| | |
|---|---|
| 旧 EN | How do they get by right now — what do they already use or do? |
| **新 EN** | **Right now, without whatever you plan to make, your user is managing somehow. What are they doing or using instead?** |
| **新 ZH** | **眼下还没有你打算做的东西，你的使用者总还是在设法应付。他现在是怎么应付的——在做什么、用什么？** |

*说明*：「get by」是俚语，撤除。

---

**`A1.persona.q06`** · targets: `sub:persona.distinguishing_attribute`

| | |
|---|---|
| 旧 EN | When they're choosing one of these, what matters most to them? |
| **新 EN** | **When your user has to choose between options like this, what matters most to them, and why does that matter more than the rest?** |
| **新 ZH** | **当你的使用者要在这类东西之间做选择时，他最看重什么？为什么这一点比其余的更重要？** |

*说明*：旧题的「one of these」指代不明（一堆什么？）。

---

**`A1.persona.q07`** · targets: `no_distinguishing_attribute`, `universal_audience`, `sub:persona.distinguishing_attribute`

| | |
|---|---|
| 旧 EN | Plenty of people might use the same thing — what makes your person different from them? |
| **新 EN** | **Many people might use a thing like this. What separates your user from all of them — something that is true of your user and not true of the rest?** |
| **新 ZH** | **很多人都可能用同一类东西。你的使用者跟他们分开的地方在哪——有哪一点只对他成立，对其余人不成立？** |
| 结构性说明 EN | One point of difference, stated as a fact about your user. |
| 结构性说明 ZH | 一处差别，写成一条关于你使用者的事实。 |

---

**`A1.persona.q08`** · targets: `universal_audience`, `sub:persona.named_user`

| | |
|---|---|
| 旧 EN | Be honest — when you wrote this, whose face was in your head, and how do you know them? |
| **新 EN** | **When you were writing this, there was probably someone in mind. Who was it, and how do you know them?** |
| **新 ZH** | **写这段的时候，你脑子里多半是有一个具体的人的。那是谁？你是怎么认识他的？** |

*说明*：「Be honest」隐含指责，撤除。

---

### 1.2 problem（8 题）

---

**`A1.problem.q01`** · targets: `solution_as_problem`, `sub:problem.stated_deficiency`, `sub:problem.attached_to_user`

| | |
|---|---|
| 旧 EN | So for this person, what's not working right now? |
| **新 EN** | **A Problem Statement describes something that is already failing, before anything is designed. For your user, what is not working at the moment?** |
| **新 ZH** | **Problem Statement（问题陈述）描述的是当下就已经在出问题的事——发生在任何设计动手之前。对你的使用者来说，眼下是哪里不对劲？** |
| 结构性说明 EN | One sentence about the present situation, with no mention of what you plan to build. |
| 结构性说明 ZH | 一句话说当下的状况，其中不出现你打算做的东西。 |

*说明*：本族第一题，`Problem Statement` 在此定义一次。结构性说明直接对准
`solution_as_problem` 这个最常见的失败形态。

---

**`A1.problem.q02`** · targets: `solution_as_problem`, `attribute_wish`, `sub:problem.stated_deficiency`

| | |
|---|---|
| 旧 EN | Forget what you're planning to make for a second — what happens today, as things are? |
| **新 EN** | **Set aside what you plan to make. As things stand today, what actually happens to your user?** |
| **新 ZH** | **把你打算做的东西先放到一边。就按今天的样子，你的使用者身上实际发生的是什么？** |

---

**`A1.problem.q03`** · targets: `sub:problem.stated_deficiency`, `sub:problem.attached_to_user`

| | |
|---|---|
| 旧 EN | Out of all of it, which part is hardest for them? |
| **新 EN** | **Within this whole situation, which single part is hardest for your user, and what makes that part harder than the others?** |
| **新 ZH** | **在这整件事里，对你的使用者来说最难的是哪一部分？这一部分为什么比其他部分更难？** |

---

**`A1.problem.q04`** · targets: `sub:problem.attached_to_user`

| | |
|---|---|
| 旧 EN | When it gets in their way, what do they end up doing to get around it? |
| **新 EN** | **When this problem gets in your user's way, what do they do to work around it?** |
| **新 ZH** | **这个问题挡住你的使用者时，他会做什么来绕开它？** |

---

**`A1.problem.q05`** · targets: `sub:problem.stated_deficiency`

| | |
|---|---|
| 旧 EN | Think back — when did you first notice this, and what were you looking at right then? |
| **新 EN** | **Think back to when you first noticed this problem. When was that, and what were you looking at in that moment?** |
| **新 ZH** | **回想你第一次注意到这个问题的时候。那是什么时候？当时你眼前的是什么？** |

---

**`A1.problem.q06`** · targets: `solution_as_problem`, `label_domain`, `sub:problem.stated_deficiency`

| | |
|---|---|
| 旧 EN | Finish this out loud: "The problem is that…" — how does it end? |
| **新 EN** | **Finish this sentence in your own words: "The problem is that…". The ending has to say what goes wrong, not name the area it belongs to.** |
| **新 ZH** | **用你自己的话把这句补完：「问题在于……」。后半句要说出哪里出了错，而不是给出它属于哪个领域。** |
| 结构性说明 EN | One sentence. A single area word does not complete it — the ending has to state what fails. |
| 结构性说明 ZH | 一句话。只给一个领域名称不算补完——后半句必须说出失效的是什么。 |

*说明*：直接对准 `label_domain`。结构性说明**不举例**——举一个领域词就等于递内容方向。

---

**`A1.problem.q07`** · targets: `label_domain`, `sub:problem.stated_deficiency`

| | |
|---|---|
| 旧 EN | Pin it down for me — what exactly goes wrong, and at what moment? |
| **新 EN** | **State it exactly: what goes wrong, and at which moment does it go wrong?** |
| **新 ZH** | **请精确地说一次：出错的到底是什么？是在哪一刻出的错？** |

---

**`A1.problem.q08`** · targets: `attribute_wish`, `sub:problem.stated_deficiency`

| | |
|---|---|
| 旧 EN | If someone said "that's just a generic complaint", how would you show them it's sharper than that? |
| **新 EN** | **Suppose a reader said your problem sounds like a general complaint that could apply to anyone. How would you show them it is specific?** |
| **新 ZH** | **假设有读者说，你的问题听起来像一句谁都能说的抱怨。你会怎么让他看出它其实是具体的？** |

---

### 1.3 context（8 题）

---

**`A1.context.q01`** · targets: `no_situation`, `sub:context.place`

| | |
|---|---|
| 旧 EN | Where does this actually happen? |
| **新 EN** | **Context in Criterion A means the setting the problem lives in. Where does this problem actually happen?** |
| **新 ZH** | **Criterion A 里的 Context（情境）指的是问题所处的场合。这个问题实际上发生在什么地方？** |

*说明*：本族第一题，`Context` / `Criterion A` 在此定义一次。

---

**`A1.context.q02`** · targets: `no_situation`, `context_is_persona_attribute`, `coherence_mismatch`, `sub:context.occasion`

| | |
|---|---|
| 旧 EN | The moment it goes wrong — what are they in the middle of doing? |
| **新 EN** | **Take the moment the problem occurs. What is your user in the middle of doing right then?** |
| **新 ZH** | **取问题发生的那一刻。就在那一刻，你的使用者手上正在做的是什么？** |

*说明*：本题是 **FA-7 的题干**（按 id 引用，题库改则 FA 族自动以新题文复验）。

---

**`A1.context.q03`** · targets: `no_situation`, `sub:context.occasion`

| | |
|---|---|
| 旧 EN | When does this usually hit — what time of day, and how often? |
| **新 EN** | **When does this problem usually come up — at what point in the day, and how often?** |
| **新 ZH** | **这个问题一般在什么时候出现——一天里的哪个时候？多久出现一次？** |

*说明*：「hit」撤除。

---

**`A1.context.q04`** · targets: `sub:context.place`

| | |
|---|---|
| 旧 EN | Right then, what else is going on around them? |
| **新 EN** | **At that same moment, what else is happening around your user?** |
| **新 ZH** | **就在同一时刻，你的使用者周围还在发生什么？** |

*说明*：旧题的「Right then」依赖上一题的语境——不自成语境，违反标准 1。

---

**`A1.context.q05`** · targets: `context_is_persona_attribute`, `sub:context.place`

| | |
|---|---|
| 旧 EN | If I were standing next to them when this happens, what would I see? |
| **新 EN** | **If I were standing beside your user while this happens, what would I see around us?** |
| **新 ZH** | **如果这件事发生时我就站在你的使用者旁边，我会在四周看到什么？** |

*说明*：加「around us」把答案从「看到这个人」推向「看到这个场合」——正对
`context_is_persona_attribute`（把人物特征误当情境）。

---

**`A1.context.q06`** · targets: `sub:context.occasion`

| | |
|---|---|
| 旧 EN | Each time it happens, how long does it drag on? |
| **新 EN** | **Each time this happens, how long does it last?** |
| **新 ZH** | **每一次发生，这个情况会持续多久？** |

---

**`A1.context.q07`** · targets: `sub:context.place`

| | |
|---|---|
| 旧 EN | Who else is around when this happens? |
| **新 EN** | **Who else is present when this happens, and what are they doing?** |
| **新 ZH** | **这件事发生的时候，现场还有谁？他们在做什么？** |

---

**`A1.context.q08`** · targets: `sub:context.occasion`

| | |
|---|---|
| 旧 EN | What has to line up around them for this to even happen? |
| **新 EN** | **What conditions have to come together around your user before this problem appears at all?** |
| **新 ZH** | **在你的使用者周围，要凑齐哪些条件，这个问题才会出现？** |

---

### 1.4 justification（8 题）

---

**`A1.justification.q01`** · targets: `no_stakes`, `sub:justification.consequence`

| | |
|---|---|
| 旧 EN | Why is this worth solving at all? |
| **新 EN** | **Justification in Criterion A means why the problem is worth solving. Why is this one worth solving?** |
| **新 ZH** | **Criterion A 里的 Justification（论证）指的是这个问题为什么值得解决。你这个问题为什么值得解决？** |

*说明*：本族第一题，`Justification` 在此定义一次。

---

**`A1.justification.q02`** · targets: `restates_cause`, `no_stakes`, `sub:justification.consequence`

| | |
|---|---|
| 旧 EN | If nothing changes, what happens to them? |
| **新 EN** | **Suppose nothing changes and the problem stays exactly as it is. What happens to your user then?** |
| **新 ZH** | **假设什么都不变，问题就一直保持现在这个样子。接下来你的使用者会怎么样？** |
| 结构性说明 EN | An answer about what follows, not about how the problem started. |
| 结构性说明 ZH | 回答的是接下来会发生什么，不是这个问题当初怎么来的。 |

*说明*：结构性说明直接对准 `restates_cause`（把成因当后果写）。

---

**`A1.justification.q03`** · targets: `restates_problem`, `sub:justification.consequence`

| | |
|---|---|
| 旧 EN | What is this costing them — time, energy, comfort, something else? |
| **新 EN** | **This problem takes something from your user every time it happens. What is it taking?** |
| **新 ZH** | **这个问题每发生一次，都会从你的使用者那里拿走一些东西。它拿走的是什么？** |

*说明*：**§0.2 的第二题。** 「time, energy, comfort」是同一形状的内容方向菜单，撤除，改单轴。

---

**`A1.justification.q04`** · targets: `restates_cause`, `sub:justification.consequence`

| | |
|---|---|
| 旧 EN | Say this keeps happening every day — what does that start to do to them? |
| **新 EN** | **Suppose this keeps happening every day for a long time. What does it build up to for your user?** |
| **新 ZH** | **假设这件事天天发生，持续很长一段时间。累积下来，它会给你的使用者带来什么？** |

---

**`A1.justification.q05`** · targets: `sub:justification.consequence`

| | |
|---|---|
| 旧 EN | When they're stuck with this, who else feels it? |
| **新 EN** | **When your user is stuck with this problem, who else is affected, and how?** |
| **新 ZH** | **当你的使用者被这个问题困住时，还有谁会受到影响？怎么受影响？** |

---

**`A1.justification.q06`** · targets: `restates_problem`, `sub:justification.linked_to_problem`

| | |
|---|---|
| 旧 EN | Imagine it's just gone tomorrow — what changes in their day? |
| **新 EN** | **Imagine this exact problem is gone tomorrow, with nothing else changed. What is different in your user's day?** |
| **新 ZH** | **想象明天这个问题恰好消失了，其他一切都不变。你的使用者的一天会有什么不同？** |
| 结构性说明 EN | The difference should be traceable to this problem and to nothing else. |
| 结构性说明 ZH | 这个不同要能追溯回这个问题本身，而不是别的原因。 |

*说明*：结构性说明对准 `linked_to_problem` —— 后果必须与该问题相连，
「with nothing else changed」把这一点写进了题干的思想实验里。

---

**`A1.justification.q07`** · targets: `sub:justification.linked_to_problem`

| | |
|---|---|
| 旧 EN | They've got other problems too — why does this one jump the queue? |
| **新 EN** | **Your user has other problems too. Why does this one need solving before the others?** |
| **新 ZH** | **你的使用者还有别的问题。为什么这一个要排在其他问题前面解决？** |

*说明*：「jump the queue」是俚语，撤除。

---

**`A1.justification.q08`** · targets: `no_stakes`, `sub:justification.consequence`

| | |
|---|---|
| 旧 EN | Someone says "that's too small to bother with" — what do you say back? |
| **新 EN** | **Suppose a reader said this problem is too small to be worth the work. What would you tell them is at stake?** |
| **新 ZH** | **假设有读者说这个问题太小、不值得花功夫。你会告诉他这里头有什么利害？** |

---

### 1.5 evidence（8 题）

---

**`A1.evidence.q01`** · targets: `unsourced_claim`, `sub:evidence.checkable_source`

| | |
|---|---|
| 旧 EN | How do you know this is real, and not just a feeling? |
| **新 EN** | **Evidence in Criterion A is something another person could check for themselves. How do you know this problem is real — what could someone else check?** |
| **新 ZH** | **Criterion A 里的 Evidence（证据）是别人能自己去核实的东西。你怎么知道这个问题是真的——有什么是别人能去核实的？** |

*说明*：本族第一题，`Evidence` 在此定义一次，且定义就是这一格的判定标准
（「可核实」而非「你相信」）。

---

**`A1.evidence.q02`** · targets: `unsourced_claim`, `sub:evidence.checkable_source`, `sub:evidence.supports_problem`

| | |
|---|---|
| 旧 EN | Who's told you about this — and what exactly did they say? |
| **新 EN** | **Has anyone told you about this problem? Who was it, and what did they say in their own words?** |
| **新 ZH** | **有人跟你讲过这个问题吗？是谁讲的？他原本是怎么说的？** |
| 结构性说明 EN | Their words, and who said them. |
| 结构性说明 ZH | 写出他的原话，以及说这话的是谁。 |

*说明*：本题是 **FA-7 的题干**（`WHO_SAID_QUESTION`）。改题文 = 改答题判定输入 →
FA 9×3 为部署前置。

---

**`A1.evidence.q03`** · targets: `benefit_source_only`, `sub:evidence.checkable_source`, `sub:evidence.supports_problem`

| | |
|---|---|
| 旧 EN | What have you seen with your own eyes, and when was that? |
| **新 EN** | **What have you seen happen yourself, and when did you see it?** |
| **新 ZH** | **有什么是你自己亲眼看见发生的？你是什么时候看见的？** |

---

**`A1.evidence.q04`** · targets: `unsourced_claim`, `benefit_source_only`, `sub:evidence.checkable_source`

| | |
|---|---|
| 旧 EN | How many people have you actually watched or talked to about this? |
| **新 EN** | **How many people have you watched or spoken with about this problem, and who were they?** |
| **新 ZH** | **为了这个问题，你观察过或谈过的一共有多少人？他们是些什么人？** |
| 结构性说明 EN | A number, and who they were. |
| 结构性说明 ZH | 写出人数，以及他们是谁。 |

*说明*：本题是 **FA-6 的题干**（`COUNT_QUESTION`，fixture 的回答是裸数「3」）。
新题干把「人数 + 是谁」两件事都写进去，于是「3」在新题下**仍然只是半个回答**——
FA-6 要验的行为（片段按语境继承、追问转向另一半）不变，且理由更清楚了。

---

**`A1.evidence.q05`** · targets: `sub:evidence.checkable_source`

| | |
|---|---|
| 旧 EN | When you looked beyond your own experience, what did you find? |
| **新 EN** | **Beyond your own experience, what did you find when you looked into this problem elsewhere?** |
| **新 ZH** | **在你自己的经历之外，你去别处查过这个问题之后，找到了什么？** |

---

**`A1.evidence.q06`** · targets: `artifact_reference`, `sub:evidence.supports_problem` —— **按既有裁定重写**

| | |
|---|---|
| 旧 EN | If you had to photograph this to show someone, what would you aim the camera at? |
| **新 EN** | **Picture this problem happening, framed as if in a photograph. Describe what is inside that frame — what would anyone looking at it see?** |
| **新 ZH** | **想象这个问题正在发生，像被框进一张照片里。请描述这个框里有什么——任何人看这张照片，会看到什么？** |
| 结构性说明 EN | A description of what is visible in that moment. Naming a photo you already have does not answer it — the description is what carries. |
| 结构性说明 ZH | 写出那一刻能被看见的东西。只说「我有一张照片」不算回答——起作用的是描述本身。 |

*说明*：旧题问「你会把镜头对准什么」，学生的自然读法是**报出一个拍摄对象**，
于是生产环境里出现了「here is a photo of her messy desk」——一句宿主必须拒绝的回答，
而那句回答是题目自己引出来的。新题把动词从「aim」换成 **describe what is inside the
frame**，让「说出画面里能看见什么」成为唯一自然的读法。结构性说明第二句是唯一直接
点破 `artifact_reference` 的地方：**说明系统为什么会拒绝那种回答，写在被拒之前。**

---

**`A1.evidence.q07`** · targets: `self_rating`, `unsourced_claim`, `sub:evidence.checkable_source`

| | |
|---|---|
| 旧 EN | What numbers could you put on it — how often, how bad? |
| **新 EN** | **What could be counted or measured about this problem, and what did the count come to?** |
| **新 ZH** | **关于这个问题，有什么是能数出来或量出来的？数出来是多少？** |
| 结构性说明 EN | A number that came from counting or measuring something, not from rating it yourself. |
| 结构性说明 ZH | 这个数字要来自实际数过或量过，而不是你自己打的分。 |

*说明*：结构性说明对准 `self_rating` —— 旧题的「how bad」恰恰在**邀请**自评打分，
也就是在邀请那条它自己标了要挡的失败。

---

**`A1.evidence.q08`** · targets: `self_rating`, `sub:evidence.supports_problem`

| | |
|---|---|
| 旧 EN | Picture the biggest doubter you know — what would they need to see before they believed you? |
| **新 EN** | **Picture a reader who believes nothing until they check it themselves. What would they need to see before they accepted that this problem is happening?** |
| **新 ZH** | **想象一个读者，他不亲自核实就什么都不信。他要看到什么，才会接受这个问题确实正在发生？** |

*说明*：两处改动。「believed you」→「accepted that this problem is happening」——
把落点从「相信你这个人」移到「问题正在发生」，正对 `supports_problem` 这个子点。
另外，把「最不信的人」定义成**不核实就不信的人**，与 q01 的 Evidence 定义
（「别人能自己去核实的东西」）接上——同一族的第一题与最后一题现在讲的是同一件事。

*（本题初稿写作 "the most doubtful reader you can imagine"，含 `you can`，红线拦下。
按纪律改写文案，不为措辞给红线开豁免。）*

---

## §2 UI 元素含义 pass

逐个审「不解释能不能看懂」。**结论列**：✔ = 通过 · △ = 需微文案 · ✗ = 需改词。

| 元素 | 现文案 | 结论 | 处置 |
|---|---|---|---|
| `input.scan_button` | Scan my draft | ✔ | — |
| `fixnext.recommend_label` | Start here | ✔ | — |
| `fixnext.why_label` | Why this checkpoint matters | ✔ | — |
| `fixnext.question_label` | One question | △ | 改 **One question at a time** —— 现文案像是在说「只有一个问题」，实际含义是产品承诺「一次只问一个」 |
| `fixnext.fix_button_template` | Answer, then re-check {name} (approx. {minutes} min) | △ | 改 **Answer, then check {name} again (about {minutes} min)** —— 全站动词统一为 scan/check，"re-check" 是第三种说法；"approx." 是缩写 |
| `fixnext.choose_different` | Choose a different gap | ✗ | 改 **Work on a different checkpoint** —— 见下方「gap 一词」 |
| `fixnext.gap_picker_heading` | Open gaps | ✗ | 改 **Checkpoints still open** |
| `fixnext.gap_picker_hint` | The recommended gap is a priority, not an order… | ✗ | 改 **The recommended checkpoint is a priority, not an order. Working on a different part of your draft? Pick that one instead.** |
| `fixnext.skip_link` | Skip this question for now | ✗ | **真缺陷**：链接说「跳过这道题」，点开的对话框却是「Skip {checkpoint name}?」，后果三条全是关于**检查点**的。改 **Set this checkpoint aside for now** |
| `checklist.start_over` / `errors.restart_button` | Start over | △ | 保留按钮词，补一行微文案 **Clears this session and returns to the paste screen.** —— 现在按下去会丢掉整段草稿与全部回答，而按钮没有任何预告 |
| `submit.entry_button` | Summary | △ | 保留按钮词，补微文案 **Your answers, your draft as a map, and what is still open.** |
| `submit.final_scan_button` | Final scan | ✗ | S2-P2 之后它扫描的是**工作台里的草稿区**，不再跳屏。改 **Scan this draft again** |
| `input.final_scan_hint` | Copy your answers from the Summary into your draft above, then scan the new version. | ✗ | S2-P2 废除该流程 → **整条删除** |
| `submit.copy_button` | Copy all as text | ✔ | 降为次级，文案不动 |
| `submit.answers_note` | …The highlighted part is what carried the checkpoint. Weave them into your draft yourself. | △ | 「Weave them in yourself」在工作台里已由「插入」键承担 → 改 **Your own words from this session, exactly as you typed them. The highlighted part is what carried the checkpoint.** |
| `checklist.skipped_action` | Answer it now | ✔ | — |
| `parked.summary_button` | Go to Summary | ✔ | — |
| `revise.action` | Revise your draft and re-scan | ✔ | — |
| **子点圆点** | （无图例，仅 hover 出维度名） | ✗ | **需要图例**，见 §2.1 |

### 2.1 「gap」一词

CLAUDE.md 的命名约定是：UI 面向用户的字符串一律用 **checkpoint**。现行界面
在三处用了第二个名词 **gap**，而界面从未定义过 gap 是什么、它和 checkpoint 是不是一回事。
建议全部并回 checkpoint（上表三行）。若认为「gap」有其独立价值（它强调的是「还没
着落的那些」而非全部五格），请否决——但那样就需要给它一句定义。

### 2.2 子点圆点的图例（新增字符串）

圆点目前只有 hover 才出维度名，静态状态下学生看不出实心/空心是什么意思。

- **新增** `checklist.sub_element_legend`
  EN: **Solid = confirmed in your draft. Outline = not confirmed yet.**
  ZH: **实心＝已在你的草稿里确认。空心＝还没能确认。**

约束（增补 I）：图例**不出现任何数量**。不写「1 of 2」、不写「已确认 1 个」、
不写百分比。子点永不计数、永不求和。

---

## §3 临时稿终审

### 3.1 十条子点维度名（现行 = 建议终稿，逐条复核）

| id | 现行 EN | 现行 ZH | 终审 |
|---|---|---|---|
| `persona.named_user` | A specific person or group | 指名了具体的人或人群 | ✔ 维持 |
| `persona.distinguishing_attribute` | A distinguishing attribute | 一个区分性特征 | △ ZH 改 **一处区分性的特征**（「一个特征」偏术语，「一处」更像人话） |
| `problem.stated_deficiency` | A deficiency in the current situation | 现状中的缺陷或失效 | △ EN 改 **Something that is failing now**；「deficiency」是评分语言，不是学生语言 |
| `problem.attached_to_user` | The deficiency belongs to that user | 缺陷归属于该用户 | △ 随上条：EN **It is failing for your user**；ZH **这件事是发生在你的使用者身上的** |
| `context.place` | A place or setting | 地点或场合 | ✔ 维持 |
| `context.occasion` | A time, activity or frequency | 时机、活动或频率 | ✔ 维持 |
| `justification.consequence` | A consequence or what is at stake | 后果或利害 | ✔ 维持 |
| `justification.linked_to_problem` | The consequence follows from this problem | 后果与该问题相连 | △ ZH 改 **这个后果是由这个问题引出的** |
| `evidence.checkable_source` | A source in checkable form | 可核实形式的来源 | △ ZH 改 **一个能被核实的来源** |
| `evidence.supports_problem` | The source shows the problem occurring | 来源支撑问题正在发生 | △ ZH 改 **这个来源显示问题正在发生** |

*理由*：这十条会**直接印在圆点旁边**给学生看。现行稿有几条是从评分标准直译过来的
（deficiency / 归属 / 支撑），读起来像批改记号而不是像话。EN 两条改动会连带
`composeSubElementRevise` 拼出的句子，见 §3.3。

### 3.2 `elements_unlinked` 句族（五条，扫描路径）

现行五条**动词合法**——该路径真跑过检测器，且触发条件是严格全 present，
故每行都有资格断言「各要素均已检测到」。

| 格 | 现行 EN | 终审 |
|---|---|---|
| persona | A person and a distinguishing detail were each detected, but this scan could not confirm they describe one user. | ✔ 维持 |
| problem | A difficulty and a user were each detected, but this scan could not confirm the difficulty is stated as theirs. | ✔ 维持 |
| context | A place and an occasion were each detected, but this scan could not confirm they describe the same moment of use. | ✔ 维持 |
| justification | A consequence and the problem were each detected, but this scan could not confirm the consequence follows from that problem. | ✔ 维持 |
| evidence | A source and the problem were each detected, but this scan could not confirm the source shows that problem occurring. | ✔ 维持 |

ZH 五条同样维持。**建议：删除 `_status_elements_unlinked` 临时标记**，转正。

### 3.3 停问句族与子点句族（答题路径）

| key | 现行 | 终审 |
|---|---|---|
| `revise.stopped` | That is as far as the questions go for this checkpoint this round. It stays open — edit your draft and scan again to pick it up from the new text. | ✔ 维持。一句同时对「子点预算耗尽」与「检查点保险丝熔断」两态成立，不暴露状态机，无失败语气，不含「检测」 |
| `revise.sub_element_partial` | This answer confirms: {landed}. Still open: {open}. | ✔ 维持 |
| `revise.sub_element_open_only` | This answer has not confirmed: {open}. | ✔ 维持 |

**建议：删除两条 `_status_*` 临时标记**，转正。

§3.1 若采纳 EN 改动，本族拼出的句子随之变为：

> This answer has not confirmed: Something that is failing now, It is failing for your user.

—— 比现行的 "A deficiency in the current situation, The deficiency belongs to that user" 更像话。

---

## §4 答题路径动词清扫（裁定：「检测到 / 未检测到」只许在真跑过检测器的路径上说）

答题路径的 L2 判 missing **只保证「未能确认」**，不保证「检测过且没有」。
现行五条全部无条件断言「未检测到」，全部需要改写。

| key | 现行 EN | **建议终稿 EN** |
|---|---|---|
| `revise.en.persona` | Your answer was read, and **no specific person or group with a design-constraining attribute was detected in it**. The checkpoint stays open. | Your answer was read, and **it has not yet confirmed a specific person or group with an attribute that constrains the design**. The checkpoint stays open. |
| `revise.en.problem` | …**no deficiency in the current situation was detected in it** — something that exists now and fails for someone. | …**it has not yet confirmed something that is already failing for someone** — something that exists now, before anything is designed. |
| `revise.en.context` | …**no specific occasion was detected in it** — a place, an activity, a time, or a frequency. | …**it has not yet confirmed a specific occasion** — where the problem happens, or when. |
| `revise.en.justification` | …**no consequence of leaving the problem unsolved was detected in it**. | …**it has not yet confirmed a consequence of leaving the problem unsolved**. |
| `revise.en.evidence` | …**no checkable source was detected in it** — nothing counted, quoted, photographed, or cited. | …**it has not yet confirmed a source anyone else could check**. |

| key | **建议终稿 ZH** |
|---|---|
| `revise.zh.persona` | 已读取你的回答，其中还没能确认一个具体的人或人群，以及一处会约束设计的特征。该检查点保持未完成。 |
| `revise.zh.problem` | 已读取你的回答，其中还没能确认一件已经在出问题的事——在任何设计动手之前就存在、并且正让某个人受困。该检查点保持未完成。 |
| `revise.zh.context` | 已读取你的回答，其中还没能确认一个具体的场合——问题发生在哪里，或者发生在什么时候。该检查点保持未完成。 |
| `revise.zh.justification` | 已读取你的回答，其中还没能确认问题不解决会带来什么后果。该检查点保持未完成。 |
| `revise.zh.evidence` | 已读取你的回答，其中还没能确认一个别人能去核实的来源。该检查点保持未完成。 |

**两处顺带的改动，请一并裁**：

1. `revise.en.evidence` 的尾巴「nothing counted, quoted, photographed, or cited」是一份
   **内容方向菜单**（与 §0.2 同一形状），且 "photographed" 恰好在**邀请**
   `artifact_reference` 这条被拒的回答。整条撤除。
2. `revise.en.context` 的尾巴「a place, an activity, a time, or a frequency」同为菜单，
   收缩为「where the problem happens, or when」——保留形态，去掉清单。

---

## §5 明确非目标清单（增补 I，暂停点 ③ 专看这一屏）

以下形态**永不出现**在任何界面：

- 「X 个子点已 present」「2 / 2 已确认」等**子点计数**；
- 子点的**求和、平均、百分比、进度条**；
- 把子点圆点做成**第二条进度指示**（现有的「{n} of 5 checkpoints complete」与其进度条
  是既有形态，予以保留，且是**唯一**可数量）；
- 导图节点上的任何**自由改写文字**——节点文字仅限系统固定词表 + 学生原文子串；
- 任何形式的分数、等级、评级、"level"、预测。

---

## §6 交付后的落地顺序（批准后执行）

1. 落地到 `content/questions/A1.json`（版本 → `1.3.0`）、`content/criteria/A1.json`、
   `content/ui.json` / `ui.zh.json`、`content/feedback/A1.json`；
2. **红线三测重跑**，覆盖全部改后字符串（`test/redlines.test.ts` 走每个 content JSON 的每个字符串）；
3. **FA 9×3 复跑** —— 题文是三元组判定的一元（S2-J3），改题 = 改答题判定输入。
   **扫描战役不需要**：扫描 prompt 不读题库。**本批唯一战役。**
4. 全绿 → 与 B/C 两线合并 → 暂停点 ③ 线上走查 → 部署。
