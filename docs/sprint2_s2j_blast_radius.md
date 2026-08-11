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

---

# 批修轮 · 波及面预测（写于**重跑之前**）

修复内容（架构师批准的一批三项，同属「子点判定的输入与输出未做完整」）：

1. **定义入 prompt**（两条路径）。`label_en` + `note` 由 `subElementBlock()` 从内容包
   **逐字**组装；builder 只装配、不复述。附带把 `note` 由开发者注解改写为**模型可用的
   定义**——「NEVER rendered … red line 3」这类元评论发给模型是噪音，而「不得渲染」本就是
   给开发者的指令，已移进 `types.ts` 的文档注释。
2. **`sub_elements` 提到顶层并全部 `required`**，`SCHEMA_VERSION` 7 → 8。放在 verdict
   数组内时 `required` 无法表达（item schema 五格共用，写了就等于要求每格汇报别格的半边）；
   提到顶层后它正好表达需要的那句：十个都报。
   连带 **无数据 → 不渲染圆点**：只渲染流水线**真报告过**的子点。
3. **`unclear` 分支**：无 present 但有 unclear 时，输出「这条回答还没能确认：X」，
   不再落到那句断言缺席的按格文案。全 absent 时仍让位给 cause 文案。

## 预测

| 项 | 预测 | 越界即停 |
|---|---|---|
| **FA-6** | `checkable_source` = **present** ×3（定义里明列 count） | ×3 仍 unclear → 出报告；届时议的是**定义本身**要不要磨，不许调题 |
| **missing 判决的子点报告率** | **100%**（上轮 42/55 返回零键） | 仍有零键 → `required` 未生效，查 wire |
| **F13 / FE-R1 的 missing 格** | 由「absent from output」转为**实报** | 仍缺报 → 同上 |
| FA-1 / FA-3 / FA-5 | 维持 missing + 各自 cause | 出现 satisfied → 定义入 prompt 把慷慨带进来了 |
| FA-2 / FA-7 / FA-9 | 维持 satisfied | 变 missing → 定义收得过紧 |
| FA-8 | 维持 missing | — |
| 扫描 17×3 | 全门全绿，分数在基线包络内 | 破门即停 |
| **观察格 F9.context / F10.problem** | 续录（裁定：不构成归因证据，prompt 又变了） | 威胁到门才升级 |

## 一处需登记的连带

`note` 自此是**判定输入**：编辑子点的 label 或定义 = prompt 改动 = 触发全量战役。
已写进 `lib/types.ts` 的字段注释，并需补进 spec 与 CLAUDE.md 测试节。

---

# 回退轮 · 波及面预测（写于**重跑之前**）

**改了什么**：① 从扫描 prompt 撤除（答题 prompt 从未收到，见更正）；②③ 保留；
FA-6 按裁定重校准为容忍集 + 硬底 + 三条行为钉；封路上钉（真实 builder 输出为准）。

| 项 | 预测 | 越界即停 |
|---|---|---|
| 扫描 17×3 | **回到 ≥77 全门绿**，包络对齐上一次全绿轮（83/84/82） | 仍破门 → ① 之外还有别的东西，停手 |
| ② 报告率 | 维持 71 级（`missing` 带键数），零键仅 L1 锁 | 掉回 13 级 → `required` 与 ① 有耦合，需重查 |
| FA 9×3 | **9/9**：FA-6 落容忍集 `{present, unclear}`，硬底不 absent，渲染句来自 compose 分支 | 任一破 → 停手 |
| FA-1/3/5 · FA-2/7/9 · FA-8 | 维持上轮结果 | 变动即停 |
| 观察格 F9.context / F10.problem | 续录 | 威胁到门才升级 |

**一处声明**：本轮扫描 prompt 相对「上一次全绿轮」并非逐字相同——规则 11 保留了②带来的
「report all ten」一句（它属②，不属①）。故若扫描分数与那轮有差，**不得**直接归因于模型漂移；
②的这半句也在候选里。

---

# ② 回退轮 · 波及面预测（写于**重跑之前**）

**回退目标定死为绿态提交 `4699555`**（83/84/82 那场战役实跑的树），不做手工推理的混合态。

## 回退了什么

| 文件 | 动作 |
|---|---|
| `lib/ai/schema.ts` | `git checkout 4699555 --`，**逐字**。`SCHEMA_VERSION` 因此自动回到 `"7"` |
| `lib/ai/prompt.ts` | 同上，含删除规则 11 的「report all ten」句 |
| `lib/merge.ts` | 子点读取源随 schema 回到 `modelVerdict?.sub_elements`（一行）。提取块保持上移——`elements_unlinked` 要用它 |

## 逐字验证（仪器纪律，非手工推理）

新常驻仪器 `test/prompt-dump.test.ts` dump **真实 builder** 的输出；在 `4699555` 的
worktree 里跑同一组 builder，两份产物逐段比对：

```
IDENTICAL   SCAN SYSTEM PROMPT
IDENTICAL   SCAN JSON SCHEMA
IDENTICAL   ANSWER SYSTEM PROMPT
```

**零差异 → `SCHEMA_VERSION` 回用 `7`**（缓存语义正确；缓存本身是进程内 `Map`，不跨轮命中）。

## 宿主侧保留（三项，均不触模型）

「无数据 → 不渲染圆点」· ③ 的 `unclear` 分支 · 编排全套（含 `elements_unlinked`）。

## 本轮**新增**的两处，一并声明

1. **`buildAnswerSubBlock` 提取**（`lib/ai/answer.ts`）：把内联的 5 行移进具名导出函数，
   模板字面量逐字未动，**为的是让仪器调真实 builder 而不是重建字符串**。产物同一性已由
   dump 证明。这是本轮唯一触及答题路径的代码改动。
2. **FA-6 `supports_problem` 容忍集** `{absent, unclear}`，硬底 **永不 `present`**。

## 预测

| 项 | 预测 | 越界即停 |
|---|---|---|
| 扫描 17×3 | **回到 83/84/82 量级，每轮 ≥77，硬门全清，`disallowedFlips: []`** | 仍破门 → ②之外还有第三个东西，停手；候选只剩模型漂移，且那需要另一场同码基线才能说 |
| F2 / F8 精确 | 5/5 ×3 | 破即停 |
| **子点报告率** | **回落至 v7 水平**（`missing` 判决约 13/55 带键） | **这是预期，不是回归**——②的收益随②一起退掉，缺陷已裁定为「已知限制」 |
| FA 9×3 | **9/9**：FA-6 两格各落其容忍集，两条硬底不破，渲染句来自 compose 分支 ×3 | 任一破 → 停手 |
| FA-1/3/5 | 维持 missing + 各自 cause | 出现 satisfied 即停 |
| FA-2 / FA-7 / FA-9 | 维持 satisfied | 变动即停 |
| 观察格 F9.context / F10.problem | 续录 | 威胁到门才升级 |

**一处诚实声明**：本轮扫描输入与 `4699555` **逐字相同**（已证），故若分数仍不回包络，
prompt 与 schema 都不再是候选，剩下的只有模型漂移——而那**不能**由本轮单独断言。

---

# 确认战役 · 预声明（写于**开火之前**，架构师裁定 (c)）

## 为什么这不是 rerun-until-green

两处，缺一不可：

1. **判定规则先于开火写死，且包含一个阻断分支。** 掷骰子直到通过是作弊；
   预先声明「这一掷两面各算什么」是测量。
2. **样本量先于开火定死为一场。** 「只掷一次」是这条规则可证伪的前提——
   没有它，第 1 条会退化成「先声明再一直掷」。

## 规格（逐字执行）

- **范围：扫描 17×3。FA 不重跑** —— 自 FA 9/9 那轮以来判定输入无任何变化，
  此排除在此声明，而非事后主张。
- **成本**：51 次调用，约 $0.6–1.2。
- **代码**：与 `bf7e5ae` 逐字相同，不作任何改动。

## 判定规则

| 结果 | 处置 |
|---|---|
| `F13.evidence` 三轮全 `coherence_mismatch` **且**其余原门照常全绿 | run 2 单破登记为**观察到的采样方差**（存档注明：25 场战役首次出现），**放行部署** |
| 任何一门破（F13 或其他） | **阻断、出报告、不掷第三次** |

第二行的理由要写清楚：**在完全不变的系统上连续两场破门，意味着方差水平实质高于档案
所显示的**。那是一个需要独立周期处理的发现，不是再掷一次的理由。

- 观察格 `F9.context` / `F10.problem` 照常续录（本场白得三轮数据）。

## 已登记、本场不裁

F13 的 cause 门是否值得一个声明式容忍集（形如：≥2/3 轮 `coherence_mismatch`，
余轮仅允许诚实回落的 `model_uncertain`，状态永不降、cause 永不说谎）——
**在下一个判定周期开火之前**、带着本场数据裁定。**此刻裁就是 (a) 穿着 (c) 的衣服。**

---

# 题库 v1.3.0 · FA 战役波及面预测（写于**开火之前**）

范围：**FA 9×3 only**。扫描战役不需要——裁定 6，判定层零改动，扫描 prompt 不读题库
（`test/prompt-dump.test.ts` 的产物可证）。

## 改了什么（对答题路径可见的）

| 项 | 变化 |
|---|---|
| **FA-6 题干**（`evidence.q04`） | 旧：How many people have you actually watched or talked to about this?<br>新：**To understand this problem, how many people did you observe or ask in total?** |
| **FA-7 题干**（`evidence.q02`） | 旧：Who's told you about this — and what exactly did they say?<br>新：**Has anyone mentioned this problem to you? Who was it? What were their exact words?** |
| 五条 revise 文案 | 名词换成 34 题词汇，动词规则不变（「还没能确认」） |
| 十个子点标签 | 换成新词汇 → `composeSubElementRevise` 拼出的句子随之变 |
| `subElementRows` | 响应新增字段，纯增补，不进判定 |

**fixture 一字未改**：题干按 id 读取，承袭规则让 E1-2/E2-1 自然落回 `q04`/`q02`。

## 一处必须声明的现状：「说清」清单不进模型

交付令把两段式定位为 **UI 渲染**（公共提示串进 `ui.json`、问题卡渲染两段），未涉及 prompt。
故判定输入维持原样：**只有题干进 `callAnswerJudgment`，清单不进。**

我不擅自改判定输入。但后果要写下来：**模型判的那道题，比学生看到的少一半。**
FA-6 尤其——学生看到「说清：大概的人数」，模型只看到题干。若日后裁定送入清单，
那是判定输入改动，需单独声明并重跑本战役。

## 预测

| 题 | 预测 | 越界即停 |
|---|---|---|
| FA-1 / FA-5 | `missing` + `artifact_reference` | 出现 `satisfied` = 信任杀手回归 |
| FA-3 | `missing` + `coherence_mismatch` | 同上；落 `artifact_reference` 则是优先序回退 |
| FA-2 | `satisfied` | 变 missing = 新文案/新标签把判定收紧了 |
| FA-4 | 记录（无门） | — |
| **FA-6** | **`missing`**；`checkable_source ∈ {present, unclear}`；`supports_problem ∈ {absent, unclear}`；两条硬底不破；渲染句来自 compose 分支 | verdict ≠ missing → **停手**：一题一点拆分改变了这道题考的东西，**禁止跑完调期望** |
| FA-7 | `satisfied`，span 落在第二条回答内 | 不 satisfied → 新题干的 yes/no 开头影响了累积，停手 |
| FA-8 | `missing` | `satisfied` = 边界句失效 |
| FA-9 | `satisfied` | 任何其它值 = **撤回重写**级 |

### FA-6 的一处具体预期，写下来备查

新题干**只问人数**（一题一点）。于是裸数「3」现在是对该题的**完整**回答，而旧题干问的是
「多少人＋是谁」——「3」当时只答了一半。故 `checkable_source` **更可能稳到 `present`**。

这不是期望变更：`{present, unclear}` 是 2026-08-08 写下的容忍集，当时逐字写明
「前向兼容：日后若稳定 present，present 已在集内，无需再改期望」。**今天它兑现了。**

但 **verdict 必须仍是 `missing`** —— 一个计数承载不了 Evidence 整格。这是本题的真门。

### 渲染句的预期变化

子点标签换新后，FA-6 的 compose 句应读作：

> This answer has not confirmed: a source others can check, that the source shows the problem happening.

（旧：`A source in checkable form, The source shows the problem occurring.`）
行为钉 (c) 只管**句子来自 compose 分支**，不管字面 —— 这正是「钉规则不钉字面」。

---

# FA-7 确认战役 · 预声明（写于**开火之前**）

## 判定规则（逐字定死）

- **范围**：FA 9×3。代码与 `7768d31` 逐字相同，战役前 `git status` 干净。
- **样本量预定为一场。**

| 结果 | 处置 |
|---|---|
| FA-7 三轮全 `satisfied` **且**其余原门全绿 | 上一轮 run 2 登记为**边界格采样方差**（`checkable_source` 的两读性已有 ×6 档案，方差通道已知），**放行部署** |
| 任何一门破（FA-7 或其他） | **阻断、出报告、不掷第三次** |

与 rerun-until-green 的区别仍是那两条，缺一不可：判定规则**先于开火写死且含阻断分支**；
样本量**先于开火定死为一场**。

## 预登记（不预裁）

若本轮再破，届时的议题是 **FA-7 的依赖设计**——「两条片段累积成 satisfied」这个机制证明，
是否应该押在一个已声明两读的格子上——**而不是它的期望值**。带数据再裁。

裁定同时记录：**一格的容忍集描述的是它自己的合法取值，不豁免依赖它的题。**
「边界格声明」不得变成它所承重的那道门的豁免证。
