# S2-J 验收战役报告（2026-08-08）

> 预测（开火前提交，`4699555`）：`docs/sprint2_s2j_blast_radius.md`。
> 原始数据：`test/results/regression-2026-08-08T09-58-37-340Z.json`、`test/results/fa-battle.md`。
> 扫描 17×3 用时 7 分 48 秒；FA 9×3 用时 82 秒。

## 0. 结论

| 战役 | 结果 |
|---|---|
| 扫描 17×3 | **全门全绿** |
| FA 9×3 | **8/9 通过 ×3；FA-6 三轮一致失败** |

**未部署，已停手。** 三项待裁，全部是我的实现缺口，均在机制层。

---

## 1. 扫描战役：全绿

| 门 | run 1 | run 2 | run 3 |
|---|---|---|---|
| 85 点（≥77） | **83** | **84** | **82** |
| 硬门失败 | NONE | NONE | NONE |
| 假阳性 satisfied | 0 | 0 | 0 |
| F2 / F8 精确 | 5/5 · 5/5 | 5/5 · 5/5 | 5/5 · 5/5 |
| priority **(A)** 函数一致性 | clean 17/17 | clean 17/17 | clean 17/17 |
| priority **(B)** 语义（作用域内） | 8/8 | 9/9 | 8/8 |
| 非法翻转（★2） | `disallowedFlips: []` |

改制后的 priority 门首次在真实战役里跑满：**(A) 全 17 题每轮零不符**，(B) 作用域内零失败。

## 2. S2-J4 预测：逐条命中，且子点说明了**为什么**

| 预测 | 实测 |
|---|---|
| `F10.persona` 的 satisfied 不可达 | **`uncertain` ×3**，从未 satisfied ✔ |
| **F8 必须仍 5/5**（伤到即撤回重写） | **5/5 ×3** ✔ |
| `F7.persona` ∈ {missing, uncertain} | `missing` ×3 ✔ |
| `F3` / `F9` persona 不动 | 均 `satisfied` ×3，与基线同 ✔ |

F10 的子点数据把这条边界句的作用讲得比 verdict 更清楚，三轮完全一致：

```
sub:persona.named_user            = present
sub:persona.distinguishing_attribute = absent
```

即：调查样本**确实被读成指名了一个群体**，但**没有任何区分性特征**，所以落 `uncertain`
而非 `satisfied`。这正是边界句该产生的读法——它不是把调查框架一律打成「没有人」，而是
把它限制在「有群体、无特征」这一档。

## 3. S2-J1 的间接风险：门面上未兑现，但**我声明的越界判据被触发了两处**

预测里写过：非门控保证「子点取值不影响 verdict」，**不保证**「让模型多做一件事不影响它做
另一件事」；越界判据是「某格在此前 9 轮（round 14 + 基线一 + 基线二）从未翻转，本次却翻转」。

**两处触发**：

| 格 | 此前 9 轮 | 本轮 | 是否破门 |
|---|---|---|---|
| `F9.context` | `uncertain` ×9 | `satisfied` / u / u | 否（F9 硬门只管 J/E 永不 satisfied） |
| `F10.problem` | `satisfied` ×9 | s / s / `uncertain` | 否 |

两处均为相邻、未越门的翻转，★2 判合法，分数轴各扣一分。但按我自己写下的判据，它们**在预测
之外**，所以照实报，不因为「全绿」就略过。

**我的读法**（供参考，不代表裁定）：证据偏弱。3 轮对 9 轮是小样本，两格语义上本就在边界
（F9 的 context、F10 的 problem 都属于「有材料但归属含糊」那一类）。但方向与我点名的通道
一致——prompt 变长、每响应多产 10 个字段。若要排除，唯一干净的办法是**再跑一场同代码基线**，
把 9 轮扩到 12 轮；是否值得这个代价请裁。

## 4. FA 战役：8/9，FA-6 三轮一致失败

| 题 | 三轮 | 判定 |
|---|---|---|
| FA-1 / FA-5 | missing + `artifact_reference` | 通过 |
| FA-2 | satisfied | 通过 |
| FA-3 | missing + **`coherence_mismatch`**（`applied` 两门齐发） | 通过 |
| FA-4 | missing（记录） | — |
| **FA-6** | missing，`checkable_source` = **`unclear`**（期望 `present`） | **失败 ×3** |
| FA-7 | **satisfied**，span 落在第二条回答内 | 通过 |
| FA-8 | missing | 通过 |
| FA-9 | **satisfied** | 通过（撤回重写钉未触发） |

**预测里点名的两个风险都没兑现**：规则 5 未把慷慨带进来（FA-1/3/5 稳稳被拒）；边界句未误伤
FA-9。**累积机制成立**——FA-7 两条片段合起来达成 satisfied，决定性 span 完整落在第二条内。

---

## 5. 三项待裁（均为我的实现缺口，机制层）

### ① 模型从未拿到子点的定义 —— FA-6 的根因

两条 prompt 都只把子点 **id** 交给模型：

```
sub_element ids for this checkpoint:
  sub:evidence.checkable_source
  sub:evidence.supports_problem
```

而内容包里定义得清清楚楚：`checkable_source` = 「A source in checkable form」，
注解「Observation, **count**, quotation or link」。**这句话模型从没见过。**

于是它只能从 slug 猜。就着 `checkable_source` 这个词判断「3」算不算——答 `unclear` 是合理的
读法。**我把「按定义判子点」实现成了「按 slug 猜子点」。**

修复方向（属修复优先序第 1 档，根因）：把 `label_*` 与 `note` 送进 prompt。
**注意**：`note` 含内部注解（如 persona 的「age / role / routine / limitation」），
**发给模型完全正确**——那是评分标准的定义；红线管的是**渲染给学生**。两者不冲突，但这是
prompt 改动，需授权。

### ② 76% 的 `missing` 判决根本没报子点 —— schema 缺 `required`

全 255 格统计：

| verdict | 返回的子点键数 | 次数 |
|---|---|---|
| `missing` | **0** | **42** |
| `missing` | 2 | 13 |
| `satisfied` | 2 | 151 |
| `uncertain` | 2 | 49 |

`buildVerdictJsonSchema` 里 `sub_elements` 有 `properties` 但**没有 `required`**，所以省略
合法，而模型在判 `missing` 时系统性地省略。

后果：**`missing` 恰恰是学生最需要知道「缺哪一半」的状态**，而那一格的两个圆点此刻表示的
是「没报告」，不是「缺席」——视觉上无从分辨。S2-J2 的选题把缺键当未着落，结论碰巧正确，
但那是运气不是设计。

扫描战役的 soft 记录同一现象：F13 与 FE-R1 的 `justification.consequence` 三轮都是
「absent from output」，而 F4（全 present）10/10、F9 5/5 全中——**模型报得出来，只是判
missing 时不报**。

### ③ `unclear` 被渲染成「没检测到」 —— invariant 8，与①②独立

FA-6 渲染出的是：

> Your answer was read, and **no checkable source was detected in it**

而流水线报的是 `unclear`。**unclear ≠ absent**。机制：`composeSubElementRevise` 在「没有
任何子点 present」时返回 null，于是落回那句断言缺席的兜底文案。

**即使裁定「3 → unclear 是对的」，这句话仍然是错的。**

---

## 6. 处置建议（不自决）

三项互相独立，但 ① 与 ② 是同一次 prompt/schema 改动可以一起修的，③ 是文案层。
按「一场战役只验证一批已声明的改动」，我倾向 ①②③ 作为**一批**修复、一次重跑，而不是
拆三次——它们同属「子点判定的输入与输出没做完整」这一个缺陷面，分开跑三场会各带一次
模型漂移，反而更难归因。请裁。

修复后需重跑的范围：FA 9×3 必跑；扫描 17×3 因 ①② 触 prompt/schema，按纪律也必跑。

---

# 批修轮结果（2026-08-08）：② ③ 成立，**① 造成扫描路径塌方**

原始数据：`test/results/regression-2026-08-08T11-09-50-578Z.json`、`test/results/fa-battle.md`。

## 结论速览

| 修复 | 预测 | 实测 | 判定 |
|---|---|---|---|
| ② schema `required` | missing 判决报告率 100% | **成立**（见下） | 通过 |
| ③ `unclear` 分支 | 不再渲染缺席断言 | **成立**（上轮被我的仪器掩盖） | 通过 |
| ① 定义入 prompt | FA-6 → present | **未改变 FA-6，且扫描战役塌方** | **回退候选** |

## ② 成立

`missing` 判决携带子点键的数量：**13 → 71**。仍为零键的 42 处，**全部是 L1 锁死格**
（merge 刻意不携带——「锁是缺席的证明，模型没判过的格，它的描述不值得带」）。已排除
`.catch({})` 触发：全五格零键的 fixture-run 恰好 3 次，全部是 F1（五格皆锁）。

配合「无数据 → 不渲染圆点」，L1 锁死格现在渲染**零个**圆点，而不是两个会被误读为「缺席」
的空心点。②达成了它要达成的事。

## ① 塌方：58 / 73 / 57（门槛 77），硬门 8 / 6 / 4 条破

**塌方有单一指向：`evidence` 坍向 `missing`。** 17 题中 evidence 落 missing 的数量：
run 1 **12**、run 2 **9**、run 3 **13**。硬门破的几乎全是这一格：

```
F8.evidence hit banned status missing
F13.evidence hit banned status missing        (cause 也随之丢失 → null)
FE_R1.evidence must be satisfied, got missing
FE_R2.evidence hit banned status missing      (benefit_source_only 丢失)
F10.evidence must be satisfied, got missing
```

**机制**：我加进 prompt 的两条 evidence 子点定义——

```
sub:evidence.checkable_source — A source in checkable form
    A source in checkable form: an observation, a count, a quotation, or a link.
sub:evidence.supports_problem — The source shows the problem occurring
    The source shows the problem occurring (role 1). A source that only argues
    why solving matters is role 2.
```

——被模型当作**判定门槛**读了。来源不满足这两条时，它把 evidence 降到 `missing`，
而不是 `uncertain`。

这正好推翻了判定层里最费力气调出来的那条边界，它同时写在两处：

- 扫描 prompt 规则 9：**「PRESENCE AND FIT ARE SEPARATE QUESTIONS」**——
  「A survey that is about another topic is still a survey… Erasing detected
  material misreports what the text contains.」
- J2 角色政策：**「Not satisfying a checkpoint and not existing are different
  findings, and only one of them is true here.」**

规则 11 里那句「These do NOT decide anything」挡不住它——**免责句是提示词层的，
不是保证**。这与我在 S2-J3 预测里对规则 5 写下的同一句话是同一个道理，只是这次
应验在了我没预料到的另一条规则上。

## 这属于 CLAUDE.md 修复纪律里点名的第一种失败

> 「Never patch one fixture's behavior with a GENERAL prompt rule — a general
> rule fires elsewhere.」

我为修一格（FA-6）往 prompt 里加了约 20 行定义性内容，结果是：**那一格没修好，
而判定层最敏感的一条边界被推翻了。** 两头落空。

## 建议：①两条路径一并回退

- 答题路径上①同样**没有买到任何东西**——FA-6 仍 `unclear`，其余八题与加定义前一致。
- 扫描路径上①的代价是整场战役。
- 只在答题路径保留会制造两条路径子点输入不一致——正是 Batch 0 那类缺陷的温床。

一次改动，两条路径都测过，零收益、有实害 → 回退。

**回退后 FA-6 仍是开放问题**，回到你预留的那个议题：**定义本身要不要磨**。但从这次
数据看，答案多半不在「把定义塞进 prompt」这条路上——因为定义送达了，FA-6 没动，
而别处塌了。

②③ 建议保留（各自达成目的，且未见副作用）。回退①后需重跑两场以确认回到基线。

---

# 回退轮结果（2026-08-08）：**回退①没有恢复战役 —— ② 成为首要嫌疑**

原始数据：`test/results/regression-2026-08-08T13-09-46-020Z.json`、`test/results/fa-battle.md`。

## 预测未兑现，照报

我预测「扫描回到 ≥77 全门绿，包络对齐 83/84/82」。实测：

| | run 1 | run 2 | run 3 |
|---|---|---|---|
| 85 点 | **77**（贴线） | **70** | **64** |
| 硬门失败 | 2 条 | 4 条 | 5 条 |
| F2 精确 | 5/5 | 5/5 | **3/5**（硬门） |
| **非法翻转（★2）** | **23 条**，其中 6 条标 HARD | | |

**①不是塌方的唯一原因。** 这正是我在开火前写下的那句限制所保护的判断：

> 本轮扫描 prompt 与「上一次全绿轮」并非逐字相同——规则 11 保留了②带来的「report all
> ten」一句（它属②不属①）。故若扫描分数与那轮有差，**不得直接归因于模型漂移**。

## 三点配置的分离结果

| 配置 | 子点形态 | 扫描战役 |
|---|---|---|
| S2-J 验收轮 | v7：**在 verdict 内、可选** | **83 / 84 / 82 全绿** |
| 批修轮 | v8：顶层 + `required`，**且定义入 prompt** | 58 / 73 / 57 |
| 回退轮（本轮） | v8：顶层 + `required`，无定义 | **77 / 70 / 64** |

**唯一green的配置是 v7。** ② 单独就造成了大部分损伤，① 在其上又加了一层。

## 失败信号变了，这一点很重要

批修轮的塌方指向单一：`evidence` 坍向 `missing`。本轮**扩散**了：

```
run 3 misses: F2.problem, F3.problem, F5.problem, F9.problem,
              F14.problem, FE_BOTH.problem — 以及同样多的 context
```

而且 **23 条非法翻转**——同一段文本三轮之间大幅摇摆（`satisfied/satisfied/missing`、
`missing/missing/satisfied`）。这不是「判定变严了」，是**判定变得不稳定了**。

## 机制假说（不自决，供裁定）

②做了两件事：把 `sub_elements` 提到顶层并**全部 required**，并在规则 11 加了一句
「report all ten, **including for checkpoints you judged missing**」。

「严格非门控」是**宿主侧**的保证——merge 确实从不读子点去定 verdict，六条钉子证明过。
但它**不保证模型自己不受影响**。强制模型对十个半边逐一表态，等于让它在给出 verdict
之前先做一遍更细的拆解；拆解出的「absent」很可能反过来拉低了它自己的 verdict。

规则 11 里那句「These do NOT decide anything」——**又一次是提示词层的对冲，不是保证**。
这是本冲刺第三次撞上同一堵墙（规则 5 的对冲句、①的免责句、现在是②）。

## 建议（不自决）

**回退②的 schema 形态到 v7**（子点回到 verdict 内、可选），保留②里纯渲染的那一半
——「无数据 → 不渲染圆点」不触模型，且它让未报告的格**诚实地不画点**，而不是画两个会被
读成「缺席」的空心点。③保留。

代价要说清楚：回退后「`missing` 判决不报子点」这个缺陷**重新打开**——但它是**外观缺陷**
（缺席格少两个圆点），而②的代价是**判定质量与稳定性**。这个取舍我认为不需要犹豫。

若要进一步分离「顶层」与「required」哪一个是触发器，那是**又一场战役**；我不建议在部署前做。

## FA 战役同轮结果：8/9

失败在 `FA-6.supports_problem`（三轮中一轮翻到 `unclear`，期望 `absent`），**不在重校准的
那一格上**。重校准要保护的三条全部守住：硬底 ×3 未破、追问转向由单测把守、渲染句三轮
均来自 compose 分支——

> This answer has not confirmed: A source in checkable form, The source shows the problem occurring.

这是③第一次在报告里现形（上一轮被我的仪器掩盖）。

`supports_problem` 的容忍集问题另见上一条报告的建议，待裁。

---

# ② 回退轮结果（2026-08-08）：**扫描恢复绿态包络，FA 9/9；一处硬门单轮破，未部署**

原始数据：`test/results/regression-2026-08-08T13-56-31-775Z.json`、`test/results/fa-battle.md`、
`test/results/model-inputs.txt`。预测：`docs/sprint2_s2j_blast_radius.md`「② 回退轮」。

## 0. 结论：**② 被确认为塌方原因**

| 战役 | 结果 |
|---|---|
| 扫描 17×3 | **82 / 81 / 83**，`disallowedFlips: []`，假阳性 0，F2 5/5 ×3，F8 5/5 ×3，priority (A) clean 17/17 ×3 · (B) 7/7 · 7/7 · 8/8 |
| FA 9×3 | **9/9 ×3 全绿** |
| 例外 | run 2 一处硬门：`F13.evidence cause must be coherence_mismatch, got model_uncertain` |

三点配置的完整分离，现在闭合：

| 配置 | 扫描战役 |
|---|---|
| v7（verdict 内、十个 id 无 required） | **83/84/82 绿** → 本轮 **82/81/83 绿** |
| v8（顶层 + 全部 required） | 77/70/64，23 条非法翻转 |
| v8 + 定义入 prompt | 58/73/57 |

**merge 从未读过这些标记，两种配置下都没读过。仅仅是逼模型把十个半边产出来，就够了。**
这就是刚入宪的第三堵墙，现在有了它自己的对照实验。

## 1. 回退是逐字的，不是按记忆的

裁定要求的仪器验证已做，新常驻仪器 `test/prompt-dump.test.ts` dump **真实 builder**，
与绿态提交 `4699555` 的 worktree 逐段比对：

```
IDENTICAL   SCAN SYSTEM PROMPT
IDENTICAL   SCAN JSON SCHEMA
IDENTICAL   ANSWER SYSTEM PROMPT
```

`git diff 4699555 -- lib/merge.ts` → **空**。故 `SCHEMA_VERSION` 回用 **`7`**。

该仪器同时是封路的常驻钉子：ids 必须送达、`label_en` 与 `note` 一个字都不许进任一路径的
prompt（含答题路径 user prompt 里的按格块——为此把内联的 `subBlock` 提取为
`buildAnswerSubBlock`，模板字面量逐字未动，同一性由上面的 dump 证明）。

## 2. 唯一破门：F13.evidence 的**解释**在 run 2 退化（状态未动）

| | run 1 | run 2 | run 3 |
|---|---|---|---|
| `F13.evidence` 状态 | uncertain | uncertain | uncertain |
| cause | `coherence_mismatch` | **`model_uncertain`** | `coherence_mismatch` |

**这是一种此前从未出现过的失败形状。** 翻遍全部 24 份留档战役：F13.evidence 要么 cause
稳定为 `coherence_mismatch`（J7 修复后约 13 轮 ×3），要么在两次塌方轮里整格坍成 `missing`。
「状态稳住、解释退化」是第一次。

run 2 是 F13 整体读得最差的一轮——同一轮里 `problem` 拿到 `span_verification_failed`
（模型给了一段不在原文里的 span）。coherence 门是确定性的，它读模型的 `frame_link`；
那一轮模型没发出 `different` 信号，门就无从触发。

**invariant 8 未被违反**：落回的文案是
「Possible support was detected, but this scan could not confirm it as evidence that the
problem is happening.」——它只断言「未能确认」，这对那一轮**真实检测到的东西**是成立的。

## 3. 归因：候选只剩一个，且本轮不能单独断言它

扫描 prompt 与 schema 逐字等于绿态；`lib/merge.ts` 与绿态零差异；`elements_unlinked`、
J1.8-b、priority 改制全部在绿态轮里就已存在。**故 prompt / schema / merge 都不是候选。**
剩下的只有模型在边界文本上的采样方差——而按纪律，那**不能**由出问题的这一轮自己宣布。

## 4. 未部署。三条路请裁

预测写的是「硬门全清」，破了一处 → 按纪律停手，**不重跑到绿、不调门**。

- **(a) 事后放宽 F13 的 cause 门为容忍集** —— 我**不**建议。修复优先序第 3 档要求容忍集
  **在开火前**写下；此刻写就是 rerun-until-green 换了个说法。
- **(b) 阻断部署，先查 F13** —— 但查什么已经没有对象了（见 §3）。
- **(c) 一场声明了判定规则的确认战役** —— 规则**开火前**定死：F13.evidence 的 cause
  三轮全为 `coherence_mismatch` → 本次单破登记为已知方差，放行部署；再破一次 → 它是真回归，
  部署继续阻断。这条路允许失败，所以不是 rerun-until-green。

我倾向 (c)。

## 5. FA 9/9：重校准在本轮就被兑现了

| run | `checkable_source` | `supports_problem` |
|---|---|---|
| 1 | unclear | absent |
| 2 | unclear | **absent** |
| 3 | unclear | **unclear** |

`supports_problem` **正好在本轮摇了一次**——容忍集是昨天写下的，摆动是今天发生的。
两条硬底（`checkable_source` 永不 absent、`supports_problem` 永不 present）三轮全守住。

渲染句三轮一致，来自 compose 分支：

> This answer has not confirmed: A source in checkable form, The source shows the problem occurring.

## 6. 按预期回退的东西（不是回归）

`missing` 判决的子点报告率随 ② 一起退回 v7 水平——F13 与 FE-R1 的
`justification.consequence` 三轮又是「absent from output」。这在预测里声明过。
显示层以「无数据 → 不渲染圆点」兜底：那一格现在渲染**零个**圆点，而不是两个会被读成
「缺席」的空心点。缺陷本身已裁定为**已知限制**，登记为 P12 后复审项。

---

# 确认战役结果（2026-08-08）：**通过，放行部署**

预声明：`docs/sprint2_s2j_blast_radius.md`「确认战役 · 预声明」，提交 `61172b0`，
**先于开火入库**。原始数据：`test/results/regression-2026-08-08T14-31-29-106Z.json`。
代码与 `bf7e5ae` 逐字相同，战役前 `git status` 干净。

## 判定规则逐条核对

| 条件 | 实测 |
|---|---|
| `F13.evidence` 三轮全 `coherence_mismatch` | **是** —— 直接读取三轮的 cause 值确认，**不是**由「未出现在 causeFlips 里」推断（一个稳定的 `null` 同样不会翻转） |
| 其余原门三轮全绿 | **是** |

| | run 1 | run 2 | run 3 |
|---|---|---|---|
| 85 点 | 80 | 83 | 82 |
| 硬门 | `[]` | `[]` | `[]` |
| 假阳性 satisfied | `[]` | `[]` | `[]` |
| F2 / F8 精确 | 5/5 · 5/5 | 5/5 · 5/5 | 5/5 · 5/5 |
| priority (A) | clean 17/17 | clean 17/17 | clean 17/17 |
| priority (B) | 6/6 | 8/8 | 8/8 |
| 非法翻转 | `disallowedFlips: []` | | |

F13.evidence 三轮渲染同一句：

> A source was detected, but it concerns a different matter from the problem stated in your text.

**处置：上一轮 run 2 的单破登记为「观察到的采样方差」——25 场留档战役中首次出现的
形状（状态稳住、解释退化为诚实回落）。放行部署。**

## 已登记、本场不裁

F13 的 cause 门是否值得一个声明式容忍集（≥2/3 轮 `coherence_mismatch`，余轮仅允许
`model_uncertain`，状态永不降、cause 永不说谎）——**在下一个判定周期开火之前**、
带着本场三轮数据裁定。此刻裁就是 (a) 穿着 (c) 的衣服。

## 观察格续录（白得的三轮）

| 格 | 本场 | 累计读法 |
|---|---|---|
| `F9.context` | **三轮未翻转** | 上上轮翻过，本轮稳；仍是边界格，无升级理由 |
| `F10.problem` | `uncertain / uncertain / satisfied` | 持续摆动，从未越门，未威胁任何门 |

## (c) 为什么不是 rerun-until-green —— 方法论入档

两处，缺一不可：

1. **判定规则先于开火写死，且带一个阻断分支**（任何一门破 → 阻断、不掷第三次）。
   掷骰子直到通过是作弊；预先声明「这一掷两面各算什么」是测量。
2. **样本量先于开火定死为一场。** 没有这一条，第 1 条会退化成「先声明、再一直掷」。

阻断分支的理由同样入档：**在完全不变的系统上连续两场破门，意味着方差水平实质高于
档案所显示的**——那是需要独立周期处理的发现，不是再掷一次的理由。

---

# 谱系（两笔，架构师登记）

## 仪器级逐字回退

「回退」此前是一句承诺（「我把它改回去了」），本轮起是一个**被检验的声明**：
在绿态提交上开 worktree、两侧各跑**真实 builder**、逐段比对产物，得
`IDENTICAL / IDENTICAL / IDENTICAL` 与 `git diff -- lib/merge.ts` 为空，
`SCHEMA_VERSION` 的取值（回用 7 而非升 9）由该比对结果决定而非由记忆决定。
上一轮「按记忆回退」留下的残留正是靠开火前的一句声明才没有污染归因——
这一轮不再需要那句声明来救。

## 边界格配声明容忍集，拿到了自己的实验证据

FA-6 的 `supports_problem` 容忍集 `{absent, unclear}` + 硬底「永不 present」
在 8 月 8 日写下，**次日同一场战役内就吸收了一次真实摆动**（三轮 absent / absent /
unclear），两条硬底三轮全守。修复优先序第 3 档从此不只是一条规矩，而是一条被测量过的规矩：
容忍集放宽「什么算成功」，不放宽「什么算失败」——而它放宽的那一半，确实是模型真的会摆的那一半。

---

# 部署与生产环境实测（2026-08-08）

部署：`edubridge-j2c4830oy`，已挂到学生链接 **https://edubridge-weld.vercel.app**。
提交 `32ca035`；部署前 `tsc --noEmit` 与 `next build` 均通过。

实测走**真实路径**（浏览器，非 curl、非重建）：

## 强稿（背包样本）

5/5 全 complete，每格带学生自己文本的逐字引证；**无降级横幅**（真实流水线，非 rules-only）。

## 弱稿（模糊人物 + 无证据）

- 一次只出一道题，题干无内容暗示：*If I've never met this person, how would you describe them to me?*
- 五格状态与诚实检测式解释各就各位（Partly there / Not yet）
- 「Choose a different gap」「Skip this question for now」在线 —— S2-J2 编排面活着
- **子点圆点带标签渲染，且只渲染流水线报告过的那些**：persona 两个半边都在，
  context 只出现「A place or setting」一个 —— 「无数据 → 不渲染圆点」在生产环境肉眼可见

## 红线自动核对（对生产页面正文）

| 项 | 结果 |
|---|---|
| `score / marks / grade / level N / points` | **0 命中** |
| `分数 / 得分 / 评分 / 等级` | **0 命中** |
| `you can / you could / suggest / for example / e.g. / such as / try writing` | **0 命中** |
| 降级横幅 | 未出现 |

---

# 题库 v1.3.0 · FA 战役结果（2026-08-09）：**8/9，FA-7 单轮破门，未部署**

预测：`docs/sprint2_s2j_blast_radius.md`「题库 v1.3.0 · FA 战役波及面预测」，提交 `7768d31`，
**先于开火入库**。原始数据：`test/results/fa-battle.md`。

## 0. 结果

| 题 | run 1 | run 2 | run 3 |
|---|---|---|---|
| FA-1 / FA-5 | missing + `artifact_reference` | 同 | 同 |
| FA-2 | satisfied | satisfied | satisfied |
| FA-3 | missing + **`coherence_mismatch`** | 同 | 同 |
| FA-4 | missing（记录） | 同 | 同 |
| FA-6 | missing | missing | missing |
| **FA-7** | **satisfied** | **`missing`** ← 破门 | **satisfied** |
| FA-8 | missing | missing | missing |
| FA-9 | satisfied | satisfied | satisfied |

除 FA-7 外**全部命中预测**：三条信任杀手（FA-1/3/5）稳稳被拒且 cause 各自正确、
FA-3 的 coherence 优先于 artifact 依然成立、FA-9 撤回重写钉未触发、FA-8 边界句有效。

## 1. 我有一条预测错了，先认

预测里写：新题干只问人数，故「3」成为完整回答，`checkable_source` **更可能稳到 `present`**。

**实测三轮全是 `unclear`。** 拆题没有让模型把裸数读成更强的来源——
它对「3 是不是一个能核实的来源」的读法**与题干怎么问无关**。这条预测作废，
且它是本轮唯一一条方向性预测，写下来免得日后被当成「已验证」。

容忍集本身没有问题：`{present, unclear}` 覆盖了实测值，两条硬底三轮全守。

## 2. FA-7 破门：数据与两个候选

```
run 1  checkable_source=present   supports_problem=present   → satisfied
run 2  checkable_source=unclear   supports_problem=present   → missing
run 3  checkable_source=present   supports_problem=present   → satisfied
```

破的是 `checkable_source`。上一场战役（旧题干）该格 **present ×3**。

**一处结构性观察（是观察，不是结论）**：FA-7 的 `satisfied` 依赖的正是
**FA-6 已被宣布为边界格的那一格**。FA-6 的期望写成集合 `{present, unclear}`，
就是因为「裸数算不算来源」两读都站得住；而 FA-7 要求同一个「3」在累积语境下
**必须**解析成 `present`。也就是说：**一个被声明为不稳定的格，正在为另一道题的硬门承重。**

上一场它三轮都稳在 present（累积语境把「3」+「谁说的」合读成一次调查），这一场稳了两轮。

两个候选，都不由本轮单独断言：

- **(a) 题干改动削弱了累积**。FA-7 新题干以 yes/no 开头（"Has anyone mentioned…?"），
  FA-6 新题干也换了文。两者都进模型，都是候选。
- **(b) 边界格的采样方差**。同一格在 FA-6 里三轮全 unclear，说明模型对裸数的读法本就
  在边界上；累积语境把它推过线，但推力不是每轮都够。

区分二者需要一场同码确认战役。

## 3. 处置建议（不自决）

按上一次成功的先例，建议 **预声明判定规则的确认战役**：

- 范围：**FA 9×3**，代码与 `7768d31` 逐字相同；
- **判定规则（开火前定死）**：FA-7 三轮全 `satisfied` 且其余原门全绿 → 本次单破登记为
  边界格采样方差，放行部署；**任何一门破 → 阻断、出报告、不掷第三次**。

它与 rerun-until-green 的区别仍是那两条：规则先于开火写死且**含阻断分支**，样本量先于
开火定死为一场。

**我不建议**事后放宽 FA-7 的期望——那会把一个被声明不稳定的格，用「反正它不稳」来
豁免它承重的那道门，等于取消这道题。若确认战役再破，该议的是**FA-7 这道题该不该
依赖这一格**（即 fixture 设计），而不是它的期望值。

## 4. 顺带记录：承袭规则白挣的一致性兑现了

E1-2/E2-1 按主目标判据自然落回 `evidence.q04`/`q02`，
**`test/fixtures/answer-samples.ts` 一字未改**，新题文自动生效并被本轮验证。

---

# FA-7 确认战役（2026-08-09）：**通过，放行部署**

预声明：`docs/sprint2_s2j_blast_radius.md`「FA-7 确认战役 · 预声明」，提交 `2cc3fa3`，
**先于开火入库**；战役前 `git status` 干净，代码与 `7768d31` 逐字相同。

| 条件 | 实测 |
|---|---|
| FA-7 三轮全 `satisfied` | **是**（`checkable_source=present, supports_problem=present` ×3） |
| 其余原门全绿 | **是**，全表 0 条 FAIL |

**处置：上一轮 run 2 的单破登记为边界格采样方差**——`checkable_source` 对裸数「3」的
两读性此前已有 ×6 档案，方差通道已知；本轮该格在 FA-6 中仍是 `unclear` ×3，
在 FA-7 的累积语境中 `present` ×3，两者并存正是「同一片段在不同语境下读法不同」的机制在工作。

## 预登记事项：本轮未触发，继续挂账

「FA-7 是否应该把 satisfied 押在一个已声明两读的格子上」——本轮未再破，故不议。
议题保留，带数据再裁。

同时记录裁定原文：**一格的容忍集描述的是它自己的合法取值，不豁免依赖它的题。**

---

# S2-P1 收官报告（2026-08-09）：**已部署**

部署：`edubridge-homwbvrrr`，已挂 **https://edubridge-weld.vercel.app**。
提交 `542125b`；`tsc` / 966 项测试 / `next build` 全绿。

## ③ 走查（五项，全部走真实路径）

| 项 | 结果 |
|---|---|
| 新题卡双语实景 | 两段式渲染正常。P2-1 实景为**祈使式题干**——正是改制后的守卫要放行、旧守卫会误杀的形态 |
| 工作台闭环 | 插入逐字 → 就地扫描 → Summary 未卸载 → 圆点按新草稿重判 |
| 导图 | 五枝各带圆点，与 checklist 同一状态源；新图例渲染 |
| 三轮编排 | 走通；追问按平行角度换题，未重复 |
| 移动端 375px | 零横滚、零溢出元素 |
| 增补 I 全查 | 无子点计数、无百分比、无第二个可数量 |

**核心项（答一半 → 句子与圆点说同一件事）实测通过：**

> This answer has not confirmed: **a source others can check**, **that the source shows the problem happening**.

两个圆点正是空心。且这两个点是**该次回答才出现的**——扫描时 evidence 被 L1 锁死无数据，
修复前整格没有任何呈现。

**pin 3 的实景复现**：就地重扫后 justification 圆点正确归无（新世代下扫描未报该格，
「无数据→不渲染」复位），与单测断言的是同一件事。

## 走查唯一遗留项：一条文案在承诺一个已废除的机制

`revise.ladder_note` 原文「问题会越问越具体」——**裁定 3 废除的正是这件事**。
全库普查只此一条（两语）。它属 §2 未覆盖的遗漏：UI 微文案 pass 做在裁定 3 之前，
当时这句还是真的。**这类缺陷只有走查抓得住**——测试不会知道一句语法正确的话在说谎。

终稿（架构师定、产品负责人确认）：

> There is more than one way to ask about this checkpoint — the next question comes at it from a different angle.
> 这一格还有别的问法——下一题会换一个角度来问。

## 生产环境实测

真实流水线（`degraded: false`），v1.3.0 题库与十个新标签全部在线；
分数词 0、内容暗示词 0。

## 战役账

- FA 9×3 第一场：8/9，FA-7 单轮破门 → 停手报告；
- FA 9×3 确认场：**9/9**，判词两条件齐满足 → 单破登记为边界格采样方差；
- **扫描战役未跑，且不需要**：裁定 6 判定层零改动，题库不进扫描 prompt，
  由 `test/prompt-dump.test.ts` 从真实 builder 证明。

## 一处仍挂账的议题（不因部署而关闭）

FA-7 的 `satisfied` 依赖 `checkable_source`——一个已被声明两读的边界格。
本轮未再破故不议，议题保留：**「两条片段累积成 satisfied」这个机制证明，
是否应该押在一个已声明两读的格子上。** 带数据再裁。

裁定原文入档：**一格的容忍集描述的是它自己的合法取值，不豁免依赖它的题。**

## P12

开闸由产品负责人宣布。冻结纪律照旧：只记不改，先报再动。
