# S2-J 验收战役 · 波及面预测（写于开火**之前**）

> 按 J1.8-b 先例：每一项触判定的改动，开火前分别声明预测。出现预测之外的变化 → 停手出
> 报告，不叠加修复。基线对照 = `docs/sprint2_s2j_baseline_report.md` 附录 B/C
> （81 / 82 / 85，硬门三轮全清，`disallowedFlips: []`）。

战役范围：**扫描 17×3 + FA 族 1-9 ×3**。

---

## S2-J1 · 子点模型（触扫描路径）

**改了什么**：扫描 prompt 增加规则 11（约 20 行 + 五格的子点 id 清单）与 EXAMPLES 下一条
说明；raw schema 每个 verdict 新增 **required** 的 `sub_elements` 对象（10 个真 enum）；
`SCHEMA_VERSION` 6 → 7。

**为什么预期不动 verdict**：严格非门控，六条钉子已证明（全 absent 与全 present 两个方向
都不改变任何 verdict / cause / span / priority）。

**但诚实的风险在别处，必须说明**：prompt 变长、每次响应多产出 10 个字段——这是**间接**
影响判定分布的通道（注意力预算、生成长度）。非门控保证的是「子点的**取值**不影响 verdict」，
**不**保证「让模型多做一件事不影响它做另一件事」。

**预测**：
1. 三轮分数仍在基线包络内（**每轮 ≥77**，硬门全清，`disallowedFlips` 为空）；
2. 漂移仍落在 Sprint 1 已量化的不稳定集内（F3.context/evidence、F7.evidence、
   F8.evidence、F9/FE-R2/FE-BOTH 的 justification）；
3. **越界判据**：某一格在 round 14 + 基线一 + 基线二共 9 轮中**从未翻转**，本次却翻转
   → 属预测之外，停手出报告。
4. F4/F9/F13/FE-R1 的子点期望 **soft 记录**，不设门；报告逐轮列出 observed vs expected。

## S2-J4 · persona 边界句（触**两条**路径）

已声明于规格 §S2-J4，此处复述备查：

- `F10.persona` 的 `satisfied` **不可达**（期望值 `uncertain` 不变，且已入 FP 门）；
- **F8 必须仍 5/5** —— 其各格锚定的是亲缘群体而非调查框架。**此句若伤到 F8 即为越界，
  撤回重写**，不调门；
- `F7.persona` 仍在 `{missing, uncertain}`；
- `F3` / `F9` 的 persona 不动；
- 边界句写在 `CHECKPOINT_DEFINITIONS`，答题路径共享 → **FA-8 效力 / FA-9 边界**同批验，
  FA-9 为「撤回重写」级硬保护，独立断言、失败自报家门。

## S2-J2 · 编排（不触判定输出）

**门面无差异**：priority 函数未动；战役 runner 读 `AnalysisResult`，**根本不经过视图层
的选题**。故本项在扫描战役里**不产生任何可观测差异**。选题正确性的仪器是
`test/orchestration.test.ts` + `test/targeting.test.ts`（穷举单测），不是战役。

**越界判据**：若战役出现任何可归因于选题的差异，说明有东西不该被战役看见却被看见了 —— 停手。

## S2-J3 · 三元组 + 累积（只触答题路径）

**扫描路径零影响**：`lib/ai/answer.ts` / `lib/answer-merge.ts` 不在扫描链上。故
**扫描 17×3 的任何变化都不得归因于 S2-J3**——若有人想这么归因，先看 S2-J1。

**答题路径的真实风险，点名说明**：新增规则 5「把回答当作对它自己那道题的应答来读」是一条
**放宽解读**的指令。它最可能的副作用是让模型更慷慨，而慷慨正是 FA-1 / FA-3 / FA-5 三题
要挡的东西。规则 5 里写了对冲句（"This is interpretation of what the student said, NOT
generosity about what they meant"），但对冲是 prompt 层的，**不是保证**——真正的保证是
宿主侧的三道否决（artifact / coherence / span），它们不读规则 5。

**预测**：

| 题 | 预测 | 越界即停 |
|---|---|---|
| FA-1 / FA-5 | 仍 `missing` + `artifact_reference` | 出现 `satisfied` = 规则 5 把慷慨带进来了 |
| FA-3 | 仍 `missing` + `coherence_mismatch` | 同上；若落 `artifact_reference` 则是优先序回退 |
| FA-2 | 仍 `satisfied` | 变 missing = 新规则把判定收紧了，方向相反的失败 |
| FA-4 | 记录（无门） | — |
| **FA-6** | `missing`，且 `sub:evidence.checkable_source` = **present** | 子点仍 absent = 片段未被按语境读，S2-J3 的核心主张不成立 |
| **FA-7** | `satisfied`，span 落在**第二条**回答内 | span 跨接缝 → 必被增补 A 拒；×3 稳定不 satisfied → **出报告，禁止静默改回答文本** |
| FA-8 | `missing` | `satisfied` = 边界句在答题路径没生效 |
| FA-9 | `satisfied` | 任何其它值 = **撤回重写**级越界 |

**FA-7 的题干按 id 从题库读取**，无副本：S2-P1 重写 q02 后，FA 族复跑（已定为该重写的
部署前置）会自动以新题文重验。

---

## 记录：本轮全部预测的共同越界处置

出现任一预测之外的变化 → **停手出报告**，不叠加修复、不重跑到绿、不调门。
一场战役只验证一批已声明的改动。

## 账

扫描 17×3 = 51 次调用（约 $0.6–1.2）；FA 9×3 = 27 次调用（约 $0.2–0.4，答题路径提示词
已增长，按上限估）。合计约 **$0.8–1.6**，与规格的「每场 $1–1.5」同量级。
