# 暂停点① · J 轨回归战役报告（V1 Sprint 1）

> 验收口径：`docs/V1_SPRINT1_SPEC.md` J7 —— 固定 17 题 / 85 判定点，每轮 ≥77 且全部硬门独立成立，
> priority 10/10 仅限 F1-F10，determinism 按 ★2 口径（容忍集内/相邻非硬门翻转合法，越门翻转即整体失败）。
> 纪律：任何 prompt/merge/schema 改动 → 全量重跑，**禁止单题重跑到绿、禁止私调门槛**。
>
> 本报告附六件：①85点×3轮明细 ②硬门逐条 ③J0 副作用核对（F7） ④解析文案键抽样（F11/FE-R2/F13）
> ⑤F15 文本签发记录 ⑥扩展集通过率（本轮为空集，见 §6）。

---

## 0. 战役编年（为什么不是一次跑完）

一次交付一场战役，但战役内部的"修→全量重跑"是纪律允许且要求的。本轮共四次全量运行，
每次都是 17 题 ×3 轮完整跑，无单题重跑：

| # | 代码 | 结果 | 触发的修复 |
|---|---|---|---|
| 中止 A | J0-J6 + P1-P8 初版 | F3 第 1 轮管线降级中止 | 结构化输出解析失败 → 见 §1 |
| 中止 B | max_tokens 8000 + 重试修复 | F8 第 1 轮降级中止（两次重试均失败） | 深挖至根因 → 见 §1 |
| 轮 1 | 移除 confidence + create/逐块解析 | 82/81/82，**5 条硬门挂** | 根因 A/B → 见 §2 |
| 轮 2 | + presence-first 通则 + L1 否决 | 81/83/82，**1 条硬门挂**，determinism 全清 | 两项收敛 → 见 §3 |
| 轮 3 | + 规则作用域收紧 + 独立 span 要求 | 见 §4 | — |

---

## 1. 中止的根因：`z.enum` 从未上线（新事实，已入 CLAUDE.md）

40 次带仪器的真实调用 + SDK 源码核读确立：

- `zodOutputFormat` → `transformJSONSchema` 的关键字允许列表**不含 `enum`**。所有枚举被降级成
  `description` 里的一句散文，线上 grammar 只强制 `type:"string"` 与 `required`；
  枚举是**客户端事后**由 `safeParse` 校验的。
- 实测：F8（重复、非标准语法）上，20 次相同调用中 **10 次**在生成末尾退化，把学生原文碎片
  吐进最后一个字段——`"confidence":"medium old old peoples in my grandmother building"`。
  JSON 合法、枚举越界、整份扫描降级为 rules-only。
- max_tokens 3000→8000 只把失败点后移：成功样本仅用 560–770 token / 8000。**不是预算问题。**
- 另一形态：响应偶尔带一个**空的**第二 text block；`messages.parse()` 遍历每个 block，
  一个空块即令整份完好响应抛错。该抛错同时使文档所写的"修复重试"成为死代码
  （`if (!response.parsed_output)` 永不触发）。

**修复**（SCHEMA_VERSION → 5）
1. `confidence` 直接移除：内部字段（不变量 6）、永不渲染、不影响任何判定——不渲染的字段
   不得有能力毁掉学生的一次扫描。
2. **字段顺序成为契约**：最后一个字段必须是可丢弃的可空字符串（现为 `next_question_id`，
   不变量 7 本就丢弃它），让末尾退化落在无害处且 JSON 保持合法。
3. **按字段角色的容错政策**：判定本身（`verdict`/`checkpoint_id`）**严格**——越界即重试、
   再失败即诚实降级，绝不给默认值（默认的判定就是编造的判定）；仅起引导作用的
   （`frame_link`/`evidence_role`）回退到**中性**值 `unclear`（不封顶任何东西）；
   宿主本就丢弃的（咨询 id、汇总数组、`layer1_agreement`）宽松。
4. `messages.parse()` → `create()` + 自行逐块解析，取第一个通过校验的块。修复重试首次真正生效
   （扫描与答题两条路径）。答题路径同步 max_tokens 1500→4000。
5. 验证：F8 连打 `callAnalysis` **12/12 通过，判定形态 12 次完全一致**。

---

## 2. 轮 1 暴露的两个判定根因

轮 1 分数线宽松通过（82/81/82，门槛 77；F2/F8 三轮精确满分；FP=0；priority 10/10），
但 5 条硬门挂，归结为两个根因：

**根因 A — 模型把"检测到但不契合"的材料抹成 `missing`。**
F13 的食堂调查、FE-R2 带 URL 的 Ortiz 文章都被判 evidence=missing。这正是 FE-R2 绊线所防的
"当着 URL 说 no source"。修复写进 prompt 通则 9：**存在性与契合度是两个问题**，先判存在；
不同话题的调查仍是调查、带链接的具名文章仍是来源、关于另一活动的情境仍是情境；
错位记入 `frame_link`/`evidence_role`，**绝不用降为 missing 来表达**。

**根因 B — 已被确定性层证伪的解释仍在渲染。**
F11 的 justification 解析到 `restates_cause`（文案称"只找到成因、没找到后果"），
而 CONSEQUENCE 词表明明命中 `strain`/`hurt`。修复：**L1 否决**——规则不能证明存在，
但可以证伪一个宣称不存在的解释；词表命中时丢弃该 reason_code，让诚实的 cause 文案接管。
两条单测钉住（否决生效 / 否决够窄：F5 类无后果词文本上 `restates_cause` 仍成立）。

---

## 3. 轮 2 结果与两项收敛

分数 **81/83/82**（门槛 77）；F2/F8 三轮 5/5；FP=0；**determinism 越门翻转 0**
（轮 1 的 1 条 HARD 翻转 `FE_R2.evidence: missing/uncertain/uncertain` 已消除）。
根因 A/B 确认修复：F13 与 FE-R2 的 evidence **三轮全部**落在 `uncertain + coherence_mismatch`
/ `uncertain + benefit_source_only`，F11 不再解析到禁用文案键。

残留两项及其收敛：
- **F13 context 拿了与 persona 相同的 span**（"我妈的桌子…做文书工作"一句身兼人物与场景）
  → duplicate_span 抢在 coherence 之前。规则 3 补一句：若可引的只剩基格已用的词，
  先到文本其余部分找能独立成立的材料；确实没有则至多 uncertain。
- **F10 persona 在 run 1 被顶到 satisfied**（→ priority 9/10 破门）。通则 9 补作用域声明：
  **只管 missing↔uncertain 边界，永不把任何东西抬到 satisfied**，satisfied 边界仍由规则 6 的
  平局裁决决定。

---

## 4. 轮 3：最终结果

（战役完成后填入：85点×3轮明细表、硬门逐条、翻转审计。）

---

## 5. 六附件

### 附件③ J0 副作用核对（F7）
F7 的 justification 期望集为 `[missing, uncertain]`（★2 已裁定），三轮观测：
- 轮 1：missing / missing / missing
- 轮 2：uncertain / missing / missing ← J0 解锁生效（L1 不再证否），且**未**被顶到 satisfied
结论：J0 的预期副作用出现且被容忍集吸收，既有锚闸门把 satisfied 挡在门外，与预测一致。

### 附件④ 解析文案键抽样（轮 2）
| fixture | 格 | status | cause | 解析键 |
|---|---|---|---|---|
| F11 | justification | uncertain | model_uncertain | `by_cause.justification.model_uncertain`（∉ forbidden 清单 ✓） |
| FE-R2 | evidence | uncertain | benefit_source_only | `by_cause.evidence.benefit_source_only` |
| F13 | evidence | uncertain | coherence_mismatch | `by_cause.evidence.coherence_mismatch` |

### 附件⑤ F15 文本签发记录
架构师 2026-08-07 逐条核验构造规则后签发（3,568 字符、四段式、第二具名同学 Li Wen、
频次细节、带来历的原始计数、后果链完整、零引言/零 URL/零跨项目），按原文移入 `FIXTURES`，
`text:` 行 diff = 0。全文见 `test/fixtures/student-samples.ts` 的 `F15_LONG_TEXT`。

### 附件⑥ 扩展集（FX-n）通过率
本冲刺扩展集为**空集**：J6 流程已入 `docs/TESTING.md`，但尚无经过"公开来源核查→
`test/external/` 标 URL+抓取日→线上 3 轮→人工标注→架构师签发"全流程的外部样本。
FE 族三题按裁定 A 为**规格构造题**，计入 85 点主门槛，不属扩展集。
