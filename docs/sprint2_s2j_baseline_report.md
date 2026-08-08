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
