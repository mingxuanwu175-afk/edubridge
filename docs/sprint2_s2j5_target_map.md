# S2-J5 · 子点 target 映射表（草案，待产品负责人 + 架构师批审）

> ⚠ **已被取代**：对应旧 40 题题库；题库 v1.3.0 的映射见 `docs/sprint2_p1_id_map.md`（S2-J5 映射 v2）。

> 依据：架构师裁定 2026-08-08（增补 E 修订）。**标签先落，S2-P1 重写只动文本字段**——
> 标签挂在题的**意图**上（它探哪个缺口），意图不随措辞澄清而变。
> 本表未提交到题库；批审通过后落地。

## 读法

每题在既有 `reason_code` 标签之外**新增**子点 target，两类并存。`selectQuestion` 按
增补 D 的新鲜度规则在两类之间取舍，不需要它们互斥。

子点词表（`sub:<checkpoint>.<slug>`，权重见 `content/criteria/A1.json`）：

| checkpoint | 奠基半（权重 2） | 细化半（权重 1） |
|---|---|---|
| persona | `named_user` 指名具体的人/人群 | `distinguishing_attribute` 区分性特征 |
| problem | `stated_deficiency` 现状缺陷 | `attached_to_user` 缺陷归属该用户 |
| context | `place` 地点／场合 **（权重 1，与 occasion 同权）** | `occasion` 时机／活动／频率 |
| justification | `consequence` 后果／利害 | `linked_to_problem` 后果与该问题相连 |
| evidence | `checkable_source` 可核实来源 | `supports_problem` 来源支撑问题正在发生 |

---

## persona

| 题 | 题干（现行 EN） | 新增子点 target |
|---|---|---|
| q01 | Who's this for — who actually ends up using it? | `named_user` |
| q02 | If I've never met this person, how would you describe them to me? | `distinguishing_attribute` |
| q03 | How old are they, what do they do all day — what's their life like? | `distinguishing_attribute` |
| q04 | Picture the hours they'd actually be using it — where are they spending that time? | `distinguishing_attribute` |
| q05 | How do they get by right now — what do they already use or do? | `distinguishing_attribute` |
| q06 | When they're choosing one of these, what matters most to them? | `distinguishing_attribute` |
| q07 | Plenty of people might use the same thing — what makes your person different? | `distinguishing_attribute` |
| q08 | Be honest — whose face was in your head, and how do you know them? | `named_user` |

**注**：q04 问的是使用时段与场所，读起来像 context——但它在 persona 组里，作用是补全
「日常／环境」这一类区分性特征，故归 `distinguishing_attribute`。若认为它应改归属，
那是题本身的定位问题，属 S2-P1 范畴。

## problem

| 题 | 题干 | 新增子点 target |
|---|---|---|
| q01 | So for this person, what's not working right now? | `stated_deficiency`, `attached_to_user` |
| q02 | Forget what you're planning to make — what happens today, as things are? | `stated_deficiency` |
| q03 | Out of all of it, which part is hardest for them? | `stated_deficiency`, `attached_to_user` |
| q04 | When it gets in their way, what do they end up doing to get around it? | `attached_to_user` |
| q05 | When did you first notice this, and what were you looking at right then? | `stated_deficiency` |
| q06 | Finish this out loud: "The problem is that…" | `stated_deficiency` |
| q07 | Pin it down — what exactly goes wrong, and at what moment? | `stated_deficiency` |
| q08 | "That's just a generic complaint" — how would you show it's sharper? | `stated_deficiency` |

**注**：`attached_to_user` 只挂到三题（q01/q03/q04）——只有这三题的题干里真的含
「for this person / for them / their way」这种归属指向。给更多题挂它会让定向失去意义。

## context

| 题 | 题干 | 新增子点 target |
|---|---|---|
| q01 | Where does this actually happen? | `place` |
| q02 | The moment it goes wrong — what are they in the middle of doing? | `occasion` |
| q03 | When does this usually hit — what time of day, and how often? | `occasion` |
| q04 | Right then, what else is going on around them? | `place` |
| q05 | If I were standing next to them when this happens, what would I see? | `place` |
| q06 | Each time it happens, how long does it drag on? | `occasion` |
| q07 | Who else is around when this happens? | `place` |
| q08 | What has to line up around them for this to even happen? | `occasion` |

**注**：4/4 对半分，且 place 与 occasion 同权——这一格是「同权时 absent 先于 unclear」
那条 tiebreak 唯一真实可达的地方，映射刻意保持两侧都有充足题源，别让 tiebreak 因为
一侧无题可用而永远走不到。

## justification

| 题 | 题干 | 新增子点 target |
|---|---|---|
| q01 | Why is this worth solving at all? | `consequence` |
| q02 | If nothing changes, what happens to them? | `consequence` |
| q03 | What is this costing them — time, energy, comfort, something else? | `consequence` |
| q04 | Say this keeps happening every day — what does that start to do to them? | `consequence` |
| q05 | When they're stuck with this, who else feels it? | `consequence` |
| q06 | Imagine it's just gone tomorrow — what changes in their day? | `linked_to_problem` |
| q07 | They've got other problems too — why does this one jump the queue? | `linked_to_problem` |
| q08 | "That's too small to bother with" — what do you say back? | `consequence` |

**注**：q06/q07 是仅有的两道真正在问「**这个**后果由**那个**问题引出」的题——一道用移除
反证，一道用排序对比。其余六题问的都是后果本身。

## evidence

| 题 | 题干 | 新增子点 target |
|---|---|---|
| q01 | How do you know this is real, and not just a feeling? | `checkable_source` |
| q02 | Who's told you about this — and what exactly did they say? | `checkable_source`, `supports_problem` |
| q03 | What have you seen with your own eyes, and when was that? | `checkable_source`, `supports_problem` |
| q04 | How many people have you actually watched or talked to about this? | `checkable_source` |
| q05 | When you looked beyond your own experience, what did you find? | `checkable_source` |
| q06 | If you had to photograph this, what would you aim the camera at? | `supports_problem` |
| q07 | What numbers could you put on it — how often, how bad? | `checkable_source` |
| q08 | What would your biggest doubter need to see before they believed you? | `supports_problem` |

---

## 需要裁定的两点

### ① FA-7 的追问题干目前是**杜撰**的，不在题库里

FA-7 现用「Who were they, and how did you reach them?」——为验证累积机制而写，题库里
没有这一题。落标后，`3` 之后 E-a 已 present、E-b 仍 absent，真实系统会去
`supports_problem` 组取题，**最浅的是 q02**「Who's told you about this — and what exactly
did they say?」。

两个选项：
- **(a) 维持杜撰题干**：FA-7 只测累积机制，与题库解耦。缺点是它测的不是产品真会问的话。
- **(b) 改为 q02 原文**：FA-7 变成端到端更真实的一轮，但回答需相应改写（q02 问「他们说了
  什么」，现答案「my classmates in my row, during form time」答的是「是谁、怎么找到的」）。
  改 fixture 的回答＝改这道考题测的东西，需你裁。

我倾向 **(b)**，理由是 S2-J3 的价值主张是「真实交互律」，用产品不会问的题去验证它，验的
就不是那条律。但这属于改考题语义，不自决。

### ② q06 作为 `supports_problem` 的最浅题，会把学生引向照片

落标后 E-b 缺口最常路由到 q06「what would you aim the camera at」。答「一张照片」正是
FA-1/FA-5 会被 artifact 政策拒绝的形态——即**选题可能主动制造一次可预期的拒绝**。

这不是缺陷（问「你会拍什么」是在问来源能显示什么，是正当提问），但如果实测发现学生在此
处高频撞墙，应考虑把 q06 的 target 降为次选或调整 S2-P1 的措辞。**现在只登记，不预调**。

---

## 落地与验收

- 批审通过 → 一次性写入 `content/questions/A1.json` 的 `targets` 数组（既有 reason_code
  标签保留不动）。
- **门面预测**（架构师裁定三）：打标后选题在验收战役里**不产生门面差异**——priority 函数
  未动、`expected_priority` 门维持 F1-F10 原值、选题不在战役门控内。选题正确性的仪器是
  增补 D 的穷举单测（`test/targeting.test.ts`，23 条），不是战役。
- S2-P1 总对照表增加一列**只读 targets** 供批审核对一致性，不在那张表里改标。
