# S2-J step 0 · 基线战役简报（2026-08-08）

> 现行代码原样（`f30c110`，Batch 0 已合入），扫描 17×3 全量门槛照旧。
> 原始数据：`test/results/regression-2026-08-08T05-41-09-031Z.json`。用时 5 分 51 秒，51 次调用，估 $0.6–1.2。

## 1. 结论：**未通过** —— run 2 一条硬门破，其余全绿

| 门 | run 1 | run 2 | run 3 |
|---|---|---|---|
| 85 点得分（≥77） | **84** | **82** | **81** |
| 假阳性 satisfied | 0 | 0 | 0 |
| F2 精确 / F8 精确 | 5/5 · 5/5 | 5/5 · 5/5 | 5/5 · 5/5 |
| priority（F1-F10） | 10/10 | 10/10 | 10/10 |
| 硬门失败 | NONE | **2 条（同一格）** | NONE |

破的两条都指向同一格 —— `F11_narrative_consequence.justification`：

```
F11_narrative_consequence.justification hit banned status missing
F11_narrative_consequence.justification resolved forbidden copy key
  justification.missing.anchor_satisfied
```

按 ★2 口径，越门翻转在任一轮出现即全场不成立。**这是真失败，不是擦边。**

## 2. F11 到底发生了什么 —— J1.8 的一个未覆盖形态

三轮的该格明细：

| 轮 | status | reason_code | cause | rationaleKey |
|---|---|---|---|---|
| 1 | uncertain | null | model_uncertain | `by_cause.justification.model_uncertain` |
| **2** | **missing** | **null** | **null** | **`justification.missing.anchor_satisfied`** |
| 3 | uncertain | null | model_uncertain | `by_cause.justification.model_uncertain` |

机制链条：

1. L2 直接给出 `missing`，且**不带 reason_code**。
2. J1.8 的 L1 否决只处理**被反驳的 reason_code**（`restates_cause` / `restates_problem`）——这里没有 code 可否决，否决不触发。
3. `model_uncertain` 这条兜底 cause 的条件是 `status === "uncertain"`（`lib/merge.ts`），`missing` 拿不到它。
4. cause 保持 null → 文案落回 anchor 分支：status=missing + anchor(problem)=satisfied → `justification.missing.anchor_satisfied`。
5. 该串断言「没有检测到后果」。而 F11 的文本里医生那句就是后果，L1 的 CONSEQUENCE 词表**明确命中**。

即：**流水线一边（L1）确认后果存在，一边（文案层）告诉学生没检测到后果。** 这正是 invariant 8 的定义域，也正是 J1.8 当初要根除的缺陷类——只是当时只堵了 reason_code 那个形态，没堵「裸 missing」这个形态。

`justification.missing.anchor_satisfied` 本就登记在 `forbidden_copy_keys` 的九条说谎键里，所以两条门是同一个事实的两种表现，不是两个独立问题。

## 3. 这是 Batch 0 造成的吗 —— 不是

三条独立证据：

1. **机制上不可能**：Batch 0 对 `lib/merge.ts` 的改动是在返回对象新增一个字段，取值来自**已经算好的** `frameSpansOk`；`SCHEMA_VERSION` 与扫描 prompt 未动，故 J3① 缓存键不变、L2 调用逐位相同。装配路径（statuses / assessments / priority）一行未碰。
2. **F11 该格本就在已知不稳定集内**：Sprint 1 变异分析测得 17 个点至少翻转一次，F11 的 justification 正是整个 J1.8 否决机制围绕建立的那一格。round 14 三轮均为 `uncertain`，本轮采到了 round 14 没采到的一档。
3. **漂移分布与已知不稳定集重合**，无一例外：

| fixture | 基线 08-08 | round 14 | 差异所在 |
|---|---|---|---|
| F3_selfrating_persona | susmm\|susmu\|suumu | suumu\|susmu\|suumu | context / evidence（Sprint 1 测得翻转率 70% / —） |
| F7_sourced_but_faceless | muums\|muumu\|muums | muumu\|muums\|muums | evidence（50%） |
| F8_second_language | sssuu\|sssus\|sssus | sssus ×3 | evidence（40%，且在声明容忍集 `{satisfied, uncertain}` 内） |
| F9_real_lowband_A | ssumm\|ssuum\|ssumm | ssumm ×3 | justification（未越门：F9 的硬门是「J/E 永不 satisfied」） |
| F11_narrative_consequence | sssus\|**sssms**\|sssus | ussus\|sssus\|sssus | **justification —— 越门** |
| FE_R2_role2_only | sssuu ×3 | sssuu\|ssssu\|ssssu | justification（60%） |
| FE_BOTH_dual_role | sssss\|sssss\|sssus | sssuu\|sssss\|sssss | justification |
| 其余 10 题 | 与 round 14 逐轮逐格相同 | | |

10/17 题三轮完全复现 round 14；7 题的漂移全部落在 Sprint 1 已量化的不稳定点上。**Batch 0 §6 的惰性声称由此从「报告里的论证」变成「被采样检验的声明」——检验通过。**

## 4. 只有一格越门，其余都是容忍内的分数波动

三轮的 miss 清单（共 8 条）里，只有 F11 那条撞硬门；其余为分数扣分，三轮均远高于 77 线：

- run 1（84）：F9.justification
- run 2（82）：F3.evidence、F7.evidence、**F11.justification**
- run 3（81）：F3.context、F3.evidence、F9.justification、FE_BOTH.justification

## 5. 待裁定：修复方向

**不自行动手** —— 这是 merge 政策改动＝判定行为，超出 Sprint 2 规格预批范围。按 Sprint 1 立的修复优先序，我的建议是第 2 档（merge 里的确定性调和，而非模型自律）：

> 把 J1.8 的 L1 否决从「否决被反驳的 reason_code」扩展到「否决被反驳的**裸 missing 判决**」：
> 当 justification 落 `missing`、无 reason_code、而 L1 的 CONSEQUENCE 词表命中时，调和为
> `uncertain` + `model_uncertain`（**封顶，永不上抬到 satisfied**）——与 J2 role-2 自相矛盾
> 调和同构：模型与流水线的检测事实相抵触时，向检测事实收敛，且只收敛到「未确认」。

这样做的连带效果：文案自动从说谎键切到 `by_cause.justification.model_uncertain`（诚实串），两条门一起关上，且不新增任何文案。

**若采纳，需要一场修复后的重新基线**（同为 8 月内，约 $0.6–1.2）；S2-J 实现在那之后开始。

**不建议**放宽 F11 的 `neverStatus` —— 那是调门就绿，规格明令禁止；也不建议带病进 S2-J，否则验收战役会继承一条已知的说谎路径，且再次污染归因。

---

# 附录 A · J1.8-b 边界普查与波及面预测（写于新基线开火**之前**）

裁定已批准 J1.8-b，并要求触发条件扩到「否决后残留的裸判决」。实现见 `lib/merge.ts`
（code-veto 之后），条件 = `justification` 且存活状态 missing 且 CONSEQUENCE 命中 →
`uncertain + model_uncertain + span=null`。

## A.1 边界普查（前提不许默认成立）

CONSEQUENCE 词表 60 条，对 17 题逐条跑（`test/results/lexicon-survey.txt`，
由 `test/lexicon-survey.test.ts` 生成）：

| 命中 | fixture | justification 期望 |
|---|---|---|
| — | F1 / F2 / F3 / **F5** / **F10** | missing |
| — | F13 / FE_R1 | missing\|uncertain |
| ✓ | F4 / F14 / F15 / FE_BOTH | satisfied |
| ✓ | F6 / F8 / F9 | uncertain |
| ✓ | FE_R2 | satisfied\|uncertain |
| ✓ | **F7** | missing\|uncertain |
| ✓ | **F11** | uncertain\|satisfied |

**裁定点名的 F5 与 F10：均无命中**，边界钉的前提成立，不是默认成立。更强的结论是：
**所有「唯一合法判决就是 missing」的题（F1/F2/F3/F5/F10）全部无命中**——J1.8-b 结构上
够不到它们。这条已固化为单测（词表日后被加宽而破坏此性质，会在该处报红，而不是变成一次
无法解释的战役回退）。

## A.2 波及面预测（三处，其余不动）

由普查推出，非事后拟合：

1. **F11.justification**：`missing` → `uncertain`。目标格，两条硬门一起关。
2. **F9.justification**：`missing` → `uncertain`。上一场基线 run 1 与 run 3 该格均为
   `missing`、记为扣分（期望 uncertain）。**预测分数上升。**
3. **F7.justification**：`missing` → `uncertain`。落在其声明容忍集 `{missing, uncertain}`
   **之内**，分数与门槛均不受影响；但 `missing` 对该格从此不可达，需登记。
4. 其余 14 题不受影响（规则只在 justification × missing × 词表命中三条同时成立时开火）。

若实测出现第 4 处变化，即为预测之外，按裁定停手出报告，不叠加修复。

## A.3 同类缺陷第二实例（只报不修，待单独裁定）

答题路径的 justification 兜底文案：

> EN: Your answer was read, and **no consequence of leaving the problem unsolved was
> detected in it**. The checkpoint stays open.
> ZH: 已读取你的回答，**其中未检测到问题不解决会带来的后果**。该检查点保持未完成。

这是一句**无条件的缺席断言**，与扫描路径 `justification.missing.anchor_satisfied` 同形。
差别在于：扫描路径上 L1 会对草稿跑 CONSEQUENCE 词表，所以矛盾是**可证的**（本次基线就证了）；
答题路径**根本没跑过任何词表**，所以矛盾目前不可证——但也无从被证伪。学生若在回答里写下
一句明白的后果而 L2 判 missing，系统仍会说「未检测到后果」。

即：同一缺陷类的第二实例，性质为**潜在**而非**已显形**。J1.8-b 不覆盖它（答题路径不走
`lib/merge.ts`）。按裁定只报不修，单独裁。

---

# 附录 B · 修后新基线（2026-08-08，`1251de0`）

原始数据：`test/results/regression-2026-08-08T06-25-38-974Z.json`。6 分 50 秒，51 次调用。

## B.1 J1.8-b 生效，三条预测逐条命中，无第四处变化

| 预测（附录 A.2，开火前已提交） | 实测 | |
|---|---|---|
| F11.justification `m`→`u` | 三轮均 `uncertain` + `model_uncertain` + 诚实串 | ✔ |
| F9.justification `m`→`u` | 三轮均 `uncertain`；F9 从此不再出现在任何扣分清单 | ✔ |
| F7.justification `m`→`u` | 三轮均 `uncertain`，落在声明集内 | ✔ |
| 其余 14 题不受影响 | 未出现任何第四处由本规则引起的变化 | ✔ |

F10 的 justification 三轮仍为 `missing`（无 CONSEQUENCE 命中，规则够不到）——边界钉的
预测在真实采样里成立。

## B.2 门槛：硬门全清，分数上升，确定性干净

| 门 | run 1 | run 2 | run 3 |
|---|---|---|---|
| 85 点 | 81 | 82 | **85** |
| **硬门失败** | **NONE** | **NONE** | **NONE** |
| 假阳性 satisfied | 0 | 0 | 0 |
| F2 / F8 精确 | 5/5 · 5/5 | 5/5 · 5/5 | 5/5 · 5/5 |
| priority（F1-F10） | **9/10** | 10/10 | 10/10 |
| 非法翻转（★2） | `disallowedFlips: []` —— 三轮之间零越门翻转 |

**F11 关闭**：`neverStatus` 与 forbidden-key 两条门在三轮均不再触发。
run 3 拿到 **85/85 满分**——此前从未出现过（round 14 最好 83）。

## B.3 唯一失败：run 1 的 priority 9/10 —— 与 J1.8-b 无关

失败点：`F10_survey_attribution` run 1 的 **persona 由 `uncertain` 漂到 `satisfied`**
（同轮 context 由 `satisfied` 漂到 `uncertain`）。F10 的 `expectedPriority` 是 `persona`；
persona 一旦 satisfied 就不可能再是优先项，于是计算出的 priority 与期望不符，10 → 9。

**归因：不是 J1.8-b。** 三条独立证据：

1. **范围**：规则只在 `justification` 上开火，range 由范围钉锁死。漂的是 persona 与 context。
2. **触发条件**：F10 **无 CONSEQUENCE 命中**（附录 A.1 的普查，开火前已提交）——规则对 F10
   结构上不可能触发。
3. **观测**：F10 的 justification 修前修后都是 `missing`，一格未动。

结论：**模型在 F10.persona 上的采样漂移**。该格在此前 6 轮（round 14 ×3 + 修前基线 ×3）
均稳定为 `ussms`，本次 1/3 漂移，累计观测 1/9。

## B.4 停手，不叠加修复 —— 并附两点供裁定

按裁定「F11 之外其他格破门 → 停手出报告」，已停手。不动 F10、不重跑。两点观察：

**① F10.persona 的 satisfied 在语义上属于假阳性人群类。**
F10 文本是「In the survey of 50 students… Most respondents…」——典型的泛化受众，没有具体
的人。判 satisfied 与 F1/F3 被 FP 门盯住的那类错误同型。但 **F10 不在 FP 门集合内**
（FP_GATE = F1/F3/F5/F6/F7）。这次采样提示 F10.persona 可能也该进那个集合；是否补，请裁。

**② priority 门没有与 ★2 对应的容忍机制，这是结构性的。**
priority 在战役里由**实测状态**算出，却与**由期望状态向量推出的单一值**做硬相等比较。
于是任何一次 F1-F10 范围内的状态漂移都会机械地把 priority 打破——即便 ★2 判定该次翻转
合法（本轮 `disallowedFlips` 为空，F10.persona 的 u→s 属相邻、未越门）。

也就是说：同一次翻转，★2 判它合法，priority 门判它致命。两套口径在同一份数据上给出相反
结论。这是门的设计问题，不是产品缺陷——但按纪律我不自行调门。请裁：是给 priority 门配
容忍（例如期望状态存在集合时，priority 期望随之成为集合），还是维持硬相等并接受它对采样
更敏感。

---

# 附录 C · priority 门改制与基线二重评（2026-08-08 裁定后）

## C.1 裁定

硬相等废除。根因是 priority 门把状态漂移**重复计费**了一次——漂移已由分数轴（-1）、FP 门、
硬门、★2 四条轴管辖，priority 门再对它出致命判，是一事二罚；且与 ★2 直接矛盾。改为两条：

- **(A) 函数一致性**，每轮每题（全 17 题）：报告的 priority 必须等于 `priorityOf(实测状态)`。
- **(B) 语义检查**，条件生效：仅当该轮该题 F1-F10 全部格子落在声明期望/容忍集内时，
  priority 必须等于期望值。声明之外的漂移由其他轴管辖，priority 照常记录、不出门判。

**防呆记录**（架构师原话要旨）：此改革若在全绿的战役后提出同样会批——论证不依赖这次失败；
且它对硬门、FP 门、★2 无任何松动，反而新增了每轮全 17 题的函数一致性检查。**不是调门就绿。**

## C.2 前置验证：断言 (A) 在既有记录上成立

重评前必须排除「miss 其实来自 `priority.ts` 接线 bug」这一可能。对基线二的
**51 条记录**逐条重算 `priorityOf(实测状态)` 并与当时报告的 priority 比对：

**51/51 相符，零不符**（`test/priority-consistency.test.ts`）。故 run 1 的 miss 纯由
F10.persona 的采样漂移引起，与函数和接线无关。

## C.3 重评结果：基线二 **GREEN**

用既有记录数据重评，**未重新采样**——对同一批已录样本换一套自洽的评分规则不是
rerun-until-green，重掷骰子才是。重评逻辑单列于 `test/baseline2-regrade.test.ts`，
该文件结构上不可能发起 API 调用。

| 门 | run 1 | run 2 | run 3 |
|---|---|---|---|
| 85 点（≥77） | 81 | 82 | **85** |
| 硬门失败 | NONE | NONE | NONE |
| 假阳性 satisfied | 0 | 0 | 0 |
| F2 / F8 精确 | 5/5 · 5/5 | 5/5 · 5/5 | 5/5 · 5/5 |
| **priority (A)** | clean 17/17 | clean 17/17 | clean 17/17 |
| **priority (B)** | 8/8 in scope | 8/8 in scope | 10/10 in scope |
| 非法翻转（★2） | `disallowedFlips: []` |

(B) 的作用域外题目及原因（记录而不出门判）：run 1 = F3、F10；run 2 = F3、F7；run 3 = 无。

**基线二 GREEN。J1.8-b 是本周期唯一被验证的修复。**

## C.4 F10.persona 的裁定去向

定性为真假阳性类（调查样本 ≠ 指定用户），采纳入 FP 门，但**门与机制同批落地**，折进
S2-J，不单开战役。机制为 persona 定义边界句，工项与波及面预测见
`docs/V1_SPRINT2_SPEC.md` §S2-J4。
