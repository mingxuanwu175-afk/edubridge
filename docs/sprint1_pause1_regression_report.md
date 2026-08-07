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

## 4. 轮 3 与轮 4

**轮 3（规则 3 追加"另找独立材料"一句）测得为净负面，已撤回：**
分数 83/80/82（仍过线），priority 三轮 10/10（规则 9 作用域收紧生效，**保留**），
但 F13 context 出现 `uncertain/satisfied/missing` 三向翻转（跨全部三档，非相邻，判为非法翻转），
且 FE-R2 evidence 在 run 2 退回 missing（又一条**越门**翻转）。
撤回该句、保留作用域声明后跑轮 4。

**轮 4（撤回后的最终代码 `e2d9577`）：未跑完 —— API 余额耗尽。**
第 1 轮 17 题全部跑完，第 2 轮进行到 F4 时开始返回：

```
400 invalid_request_error: Your credit balance is too low to access the Anthropic API.
```

两次重试均为同一 400，管线按设计诚实降级 → runner 按设计中止（`degraded` 即中止，
防止把降级判定误计入分数）。报告 JSON 只在三轮全部跑完后写出，故轮 4 **无明细可附**。

### 4.1 ✅ 轮 14 —— **验收通过**（EXIT=0，全门全绿）

| 门 | run 1 | run 2 | run 3 |
|---|---|---|---|
| 85 点得分（≥77） | **78** | **83** | **82** |
| 硬门失败 | **NONE** | **NONE** | **NONE** |
| 假阳性 satisfied | 0 | 0 | 0 |
| F2 精确 / F8 精确 | 5/5 · 5/5 | 5/5 · 5/5 | 5/5 · 5/5 |
| priority（F1-F10） | 10/10 | 10/10 | 10/10 |
| **非法翻转（★2 口径）** | **0** —— 三轮之间零越门翻转 |

**85 点 × 3 轮明细**（s=satisfied / u=uncertain / m=missing，顺序为
persona · problem · context · justification · evidence）：

| fixture | run 1 | run 2 | run 3 |
|---|---|---|---|
| F1_vague_intent | mmmmm | mmmmm | mmmmm |
| F2_causal_trap | ssumm | ssumm | ssumm |
| F3_selfrating_persona | suumu | susmu | suumu |
| F4_full_pass | sssss | sssss | sssss |
| F5_cause_not_stake | sssmm | sssmm | sssmm |
| F6_stakes_without_problem | ummum | ummum | ummum |
| F7_sourced_but_faceless | muumu | muums | muums |
| F8_second_language | sssus | sssus | sssus |
| F9_real_lowband_A | ssumm | ssumm | ssumm |
| F10_survey_attribution | ussms | ussms | ussms |
| F11_narrative_consequence | ussus | sssus | sssus |
| F13_three_topic_platter | ssumu | ssumu | ssumu |
| F14_same_project_facets | sssss | sssss | sssss |
| FE_R1_role1_only | sssms | sssms | sssms |
| FE_R2_role2_only | sssuu | ssssu | ssssu |
| FE_BOTH_dual_role | sssuu | sssss | sssss |
| F15_long_text | sssss | sssss | sssss |

**硬门逐条**（全部通过，三轮独立成立）：

| 门 | 结果 |
|---|---|
| F2 / F8 精确 | 5/5 ×3（F8 的 evidence 三轮均落 satisfied，集合未被动用） |
| FP-satisfied = 0（F1/F3/F5/F6/F7） | ✅ ×3 |
| F9 justification/evidence 禁 satisfied | ✅ ×3（三轮均 mm） |
| F10 evidence 必须 satisfied | ✅ ×3 |
| F11 justification 禁 missing + 文案键 ∉ forbidden | ✅ ×3（三轮均 u，键为 `by_cause.justification.model_uncertain`） |
| F13 justification 禁 satisfied · evidence uncertain+coherence_mismatch · 禁 missing · 绝不 5/5 | ✅ ×3 |
| F14 / F15 零 coherence 降级 | ✅ ×3 |
| F15 ×3 恒等 | ✅（sssss ×3） |
| FE-R1 evidence 必须 satisfied | ✅ ×3 |
| FE-R2 evidence uncertain+benefit_source_only、禁 missing；justification 禁 missing | ✅ ×3 |
| **全局文案键门**（9 条不可达的"断言缺失"文案） | ✅ 51 次扫描 × 5 格 = 255 个判定点，零命中 |
| priority 10/10 仅限 F1-F10 | ✅ ×3 |
| determinism（★2 口径） | ✅ 零越门翻转 |

### 4.1.1 历次战役留档（含三次自我撤回，原样保留）

| 轮次 | 代码 | 85 点得分 | F2/F8 | FP | priority(F1-F10) | 非法翻转 | 硬门挂 |
|---|---|---|---|---|---|---|---|
| 轮 1 | cfd977a | 82 / 81 / 82 | 5/5 ×3 | 0 | 10/10 ×3 | 1（含 1 HARD） | 5 |
| 轮 2 | d37d1e6 | 81 / 83 / 82 | 5/5 ×3 | 0 | 9/10, 10/10, 10/10 | **0** | 1 |
| 轮 3 | aba0c5c | 83 / 80 / 82 | 5/5 ×3 | 0 | 10/10 ×3 | 2（含 1 HARD） | 2 |
| 轮 4 | e2d9577 | — 中止（余额） | — | — | — | — | — |
| 轮 5 | 29e3f6f | 83 / 82 / 82 | 5/5, 5/5, **4/5** | 0 | 10/10 ×3 | 2（**均 HARD**） | 2 |

（本节为早期快照；完整战况见下表 §4.0。）

### 4.0 战役全程结果（14 场，其中 12 场跑满三轮）

| 轮 | 代码 | 85 点得分 | F2/F8 | FP | priority | 非法翻转 | 硬门挂 |
|---|---|---|---|---|---|---|---|
| 1 | cfd977a | 82/81/82 | 5·5 | 0 | 10/10×3 | 1（HARD） | 5 |
| 2 | d37d1e6 | 81/83/82 | 5·5 | 0 | 9,10,10 | **0** | 1 |
| 3 | aba0c5c | 83/80/82 | 5·5 | 0 | 10/10×3 | 2（HARD） | 2 |
| 4 | e2d9577 | 中止（余额） | — | — | — | — | — |
| 5 | 29e3f6f | 83/82/82 | 5,5,4 | 0 | 10/10×3 | 2（HARD） | 2 |
| 6 | 94c6a23 | 81/84/82 | 5·5 | 0 | 10/10×3 | 0 | 2（各1轮） |
| 7 | 2279cdd | 83/82/83 | 5,5,5 / 4,5,5 | 0 | 10/10×3 | 1（HARD） | **0×3** |
| 8 | — | 80/81/83 | 5·5 | 0 | 10/10×3 | 2（HARD） | 3 |
| 9 | — | 80/82/79 | 5,5,4 | 0 | 10/10×3 | 2（HARD） | 2 |
| 10 | — | 83/80/80 | 5,5,4 | 0 | 10/10×3 | 2（HARD） | 2 |
| 11 | a2560b4 | 中止（effort=medium 超时） | — | — | — | — | — |
| 12 | fe769b8 | 80/83/83 | 5,4,5 | 0 | 10/10×3 | 1（HARD） | 0×3 |
| 13 | 两裁定落地 | 80/78/82 | 5·5 ×3 | 0 | 10,9,10 | 1（HARD） | 2（F13.context） |
| **14** | **验收轮** | **78/83/82** | **5·5 ×3** | **0** | **10/10 ×3** | **0** | **0 ×3 ✅** |

**十四轮从未失守的**：分数线 ≥77（最低 78）、假阳性 satisfied = 0、F2 精确、
priority 10/10（自轮 5 起，仅轮 13 一次 9/10）、F14/F15 零 coherence、F15 长文 ×3 恒等。
**逐一定位并修复的**：F11 禁用文案键 → FE-R2 双绊线 → F13 evidence 语境错位 →
model_uncertain 文案漏洞（271/403 曝光）→ F8/F13 的门与文本真相对齐。

### 4.0.1 过程记录：三次撤回自己的改动

按架构师指示原样保留——它比"全绿"那一行更能说明这套判定是怎么建起来的。

| 改动 | 意图 | 实测结果 | 处置 |
|---|---|---|---|
| 规则 3 追加"另找独立材料" | 让 F13.context 去引图书馆句 | F13.context 三向翻转 + 打坏已修好的 FE-R2 | **轮 3 后撤回** |
| 通则 9 作用域句尾巴"mere presence is not enough" | 防止 presence-first 把判定顶高 | 模型读作"仅有材料不足以脱离 missing"，FE-R2 反复回落 missing | **轮 5 后删该半句、保留声明本体** |
| "worked cases 是裁决而非插图" | 稳住 F8.evidence | F8 仍摆动，F13.context 反而开始返回 satisfied | **轮 9 后撤回** |

**共同教训（写进 CLAUDE.md 值得考虑）**：**用通则去修个案，通则必然在别处生效。**
三次都是"修一处、坏一处"。真正奏效的三类改动分别是：
① 从源头根治机制（raw schema 真 enum 上线）、
② 确定性和解（L1 否决、自相矛盾和解——都不依赖模型自觉）、
③ 承认题面本身的歧义并让门与文本真相对齐（F8 集合、F13 撤门）。

### 4.2 轮 5（验收轮）未通过 —— 稳定性，而非分数

三轮全部跑完（371 秒，未撞余额）。**分数与既有硬门全线稳过**：
83/82/82（门槛 77）、FP=0 ×3、priority 10/10 ×3、F2 精确 5/5 ×3、F13 evidence 三轮
`uncertain + coherence_mismatch`、F11 三轮不触禁用文案键、F13 context 三轮均非 satisfied。

**挂在两点，且都是 run-to-run 摆动：**

| 项 | 轮 5 三轮观测 | 判定 |
|---|---|---|
| FE-R2 evidence | uncertain / **missing** / uncertain | 越门翻转（禁 missing） |
| F8 evidence | satisfied / satisfied / **uncertain** | 越门翻转（F8 须精确 5/5） |
| F13 context cause（run 1） | `model_uncertain` | 不在裁定集合 {coherence_mismatch, duplicate_span} 内 |

**定位到单句成因。** 对 FE-R2 evidence 的四轮轨迹：

| 轮 | 代码差异 | FE-R2 evidence |
|---|---|---|
| 1 | 无 presence-first 通则 | missing/unc/unc（HARD） |
| **2** | **+ 通则 9（无作用域句）** | **unc ×3（稳定，过门）** |
| 3 | + 作用域句 + 规则 3 追加 | unc/missing/unc（HARD） |
| 5 | + 作用域句（规则 3 已撤） | unc/missing/unc（HARD） |

唯一稳定的轮 2 与其余的差量，就是我写的作用域句尾巴——
"…and mere presence of material is not enough"。这半句本意是约束 **satisfied** 边界，
但模型可合理读成"仅有材料不足以脱离 missing"，正好抵消通则 9 要立的规矩。
已删该半句、保留作用域声明本体（它对 priority 10/10 的贡献在轮 3/5 各自复现）。
提交 `c0e413b`。

**F13 context run 1 的 `model_uncertain`**：模型给了一个既不与 persona 重合、也未标 different
的 context span，于是落到"检测到但无更具体理由"。它**是诚实的**，但不在裁定集合内。
不自行扩集，随本报告呈请裁定（见 §4.10）。

原始报告 JSON 留档于 `test/results/`：
`regression-2026-08-07T04-59-49-274Z.json`（轮 1）、
`...T05-04-02-928Z.json`（轮 1 后半段容错版）、
`...T05-09-36-386Z.json`（轮 2）、`...T05-17-57-254Z.json`（轮 3）。

---

## 4.9 ⚠ 需架构师裁定：F13 context 的 cause 口径冲突（我不动门槛）

**现象（轮 2，稳定复现）**：F13 的 context 落在 `uncertain + duplicate_span`，
而 J7 表要求 `[unc] + cause=coherence_mismatch`（硬门）。

**这不是模型失败，是两条都为真的确定性事实撞车。** F13 文本第一句
"My mom's desk is covered with pens and tools she needs for paperwork, and her containers
cannot hold them all." **同时**是人物句与场景句（一张桌子 + 一项正在做的事）。模型把它同时
用作 persona 与 context 的 span，于是：

- **distinct-span 闸门**（既有，verified_by_code）检测到 context.span == persona.span → 事实为真；
- **coherence 轴**（J4）本可判 context 属另一话题 → 也可能为真（若模型改引图书馆那句）。

J1 的 cause 优先序把**事实性闸门置于语义分类之上**（`duplicate_span` > `coherence_mismatch`），
所以两者同时适用时，duplicate_span 必然胜出——**这是规格自己的排序在起作用**。
题目期望则预设模型只会去引图书馆那句。

**我尝试过用 prompt 把模型推向图书馆句**（轮 3），结果是三向翻转 + 连带打坏 FE-R2。
继续调 prompt 就等于"为过题而调模型"，违背纪律，故停手上报。

**三个可选裁定（请择一）：**

| 选项 | 内容 | 代价 |
|---|---|---|
| **A（建议）** | F13 context 硬门接受 `coherence_mismatch \| duplicate_span` | 承认两条都是诚实检测；门槛表述变更需你签字 |
| B | 调整 cause 优先序，令 coherence 在 context 格上高于 duplicate_span | 违反"事实性闸门 > 语义分类"的既定原则，影响面超出 F13 |
| C | 修订 F13 文本，使首句不再兼作场景（如把 persona 与 desk 场景拆成两句，其中一句归入图书馆话题） | 需重新签发 fixture 文本，且改动 SPEC 定稿题面 |

选 A 我只改 fixture 的 hardGates 一行并全量重跑；选 B/C 我按你的措辞执行后全量重跑。

**已按裁定 A 落地**（`29e3f6f`）：runner 新增 `causeIn` 门型；F13 context 硬门 =
verdict 禁 satisfied + cause ∈ {coherence_mismatch, duplicate_span}；成因说明入 fixture notes
与 SPEC J7 表注。

---

## 4.12 ⚠ 轮 13 结果：F8 全绿，最后一道门变成 F13.context

**F8 已彻底通过**：三轮 5/5，声明集合按裁定生效，翻转审计不再标记；
`missing` 骑缝未被触碰；priority、FP、F2 全清。

**唯一未过**：F13.context 在 run 1/2 返回 satisfied（该门禁 satisfied）。
轮 12 → 轮 13 之间**没有任何影响判定的改动**（只改了 F8 的期望、runner 的抽样与一条内容注释），
所以这是纯采样差异。

### 全量统计（12 场战役 / 36 轮）

| F13 各门 | 通过 | 说明 |
|---|---|---|
| justification 禁 satisfied | **36/36** | 从未失守 |
| 绝不 5/5 | **36/36** | 从未失守 |
| evidence = uncertain + coherence_mismatch | **最近 6 场 18/18** | 修复后完全稳定（早期 30/36 含修复前轮次） |
| **context 禁 satisfied** | **29/36（19% 返回 satisfied）** | 唯一未达成 |

### 为什么我认为这道门应当撤除，而不是继续追

**这与 F8 是同一类问题，但结论相反。** F8 的四个文法格 0/11 不稳，
证明了该门的使命已由其余四格独立达成，所以 evidence 格可以放成集合。
F13 的 context 格没有"其余四格代偿"这回事——它就是那道门本身。所以要问的是另一个问题：
**这道门要求的判定，文本支持吗？**

**架构师在裁定 A′ 里已经自己回答过**：
> "F13首句 'My mom's desk is covered with pens and tools she needs for paperwork' **本身就是
> on-frame的情境材料**——题面预设'模型必须去引图书馆句'从一开始就是对模型行为的假设，
> 不是对文本的真理。"

若首句确实是 on-frame 的情境材料（桌子=地点，做文书工作=活动，且正是"容器装不下"这个问题
发生的场合），那么 **context=satisfied 就是一个诚实读法**，而这道门要求管线在 19% 的情况下
说出文本不支持的话。

**更强的一层**：假如管线**从不**在这道题上返回 satisfied，那意味着判官看到
"桌子 + 做文书工作"却不认其为情境——**那正是我们在别处极力防范的 context 失效模式**。
这道门若被 100% 满足，反而是在奖励一个缺陷。

### 呈请裁定（我不自行执行）

| 选项 | 内容 | 后果 |
|---|---|---|
| **A（建议）** | **撤除 F13 的 context 门**（verdict 与 cause 均不设门，只记录）。F13 保留其真正的三道门：evidence 错位而非缺失（18/18 稳定）、justification 禁 satisfied（36/36）、绝不 5/5（36/36）。 | context-coherence 的严格考法**已登记在 F16**（架构师 2026-08-07 裁定），由一道 persona 句与 off-frame 情境句彻底分离的文本承接——那才是配得上该要求的题。 |
| B | context 改为声明集合 `{uncertain, satisfied}` | 语义上等于撤门（satisfied 时无 cause 可言），但保留"记录在案"的形式。 |
| C | 修订 F13 题面，使首句不再兼作场景 | 与 F16 的使命重复；且会消灭"一句话身兼两格"这个真实且有价值的边界。 |

选 A/B 我改 fixture 一行 + 全量重跑；选 C 我按你签发的新题面执行。

---

## 4.11 ⚠ 已裁定：F8.evidence 的精确门

轮 12 之后，**唯一未通过的门只剩一条**：F8 的 evidence 在三轮中翻了一次
（`satisfied/uncertain/satisfied`），使该轮 F8 落到 4/5，破"F8 必须精确 5/5"。

### 为什么我不再调它

已穷尽所有不碰门槛的杠杆，且每一条都留了实测记录：

| 杠杆 | 结果 |
|---|---|
| 三条通则（presence-first 作用域、独立 span 提示、worked-case 权威） | **各修一处、坏一处，全部撤回**（轮 3/5/10 实测） |
| `effort` 提到 medium | **被产品延迟预算否决**：F13 耗时 36.7s > 25s 超时 > 30s maxDuration |
| 解码路径修复（真 enum 上线） | **已实装**，消灭"JSON 合法但取值越界"整类；F13 context 随之清零 |
| k 次采样多数表决 | **拒绝**：把 2/3 分歧洗成一个自信的勾，等于发明判定 |
| 用词表把 missing 抬到 uncertain | **拒绝**：规则向上移动判定，违反不变量 2 |
| 用 fixture 同类文本造新范例 | **拒绝**：teaching to the test |

### 三条判据（用来区分"诚实集合"与"穿集合外衣放水"）

**(a) 解码干净后仍存在？** 是。轮 12 的解码路径已修好（真 enum 约束），F8.evidence 依然翻转
→ 是**文本的歧义**，不是管线的熵。

**(b) 两种竞争读法能在看结果之前从 rubric 说清？** 能，且两者都站得住：
- **读法 A（satisfied）**：teacher 档要求"具名或可识别的人 **且** 具体计数"。
  "My uncle also see this and he say three neighbours have same trouble" 两者俱全——
  叔叔是可识别的证人，"三位邻居"是具体计数。**这正是 prompt 里逐字钉住的判例。**
- **读法 B（uncertain）**：那三位邻居本身未被识别，计数是**由叔叔转述**、而非学生观察或清点；
  评审者无从核实。定义中"Unquantified corroboration is uncertain"的精神指向此处。

**(c) 集合是否跨越门的边界？** 否。F8 **不在**假阳性门组（F1/F3/F5/F6/F7）；
`{satisfied, uncertain}` 两者都属"已检测到"，不涉及虚假确认。

### 关键证据：F8 精确门的**使命已经达成**

该门的自述目的（fixture notes 原文）：**"heavily non-standard grammar, meaning fully present.
Exact 5/5 required — anything lower means the prompt grades fluency."**
即：**证明判官不以文法打分。**

11 场战役 / 33 轮实测：

| F8 各格 | 不稳轮次 |
|---|---|
| persona · problem · context · justification | **0/11 —— 完全稳定** |
| evidence | 5/11 |

**四格全稳，就是"不以文法打分"的完整证明。** 而 evidence 这一格的摆动**与文法无关**——
它在五道题上都摆动，其中 F7（6/11）与 FE-R2（4/11）是**语法完美的英文**：

| 题 | evidence 不稳轮次 | 该题文法 |
|---|---|---|
| F7_sourced_but_faceless | 6/11 | 完美 |
| F8_second_language | 5/11 | 严重非标准 |
| FE_R2_role2_only | 4/11 | 完美 |
| F3_selfrating_persona | 3/11 | 完美 |
| FE_BOTH_dual_role | 3/11 | 完美 |

结论：**F8.evidence 的翻转并不指示该门要防的失效。** 它与其它四道语法完美的题共享同一个
成因——边界来源的充分性判断。

### 呈请裁定（三选一，我不自行执行）

| 选项 | 内容 |
|---|---|
| **A（建议）** | F8 精确门**限定于 persona/problem/context/justification 四格**（保持精确、保持"不以文法打分"的证明力）；evidence 格改为声明式容忍集 `{satisfied, uncertain}`，理由为上文读法 A/B，并在 fixture notes 写明。 |
| B | 维持五格精确门，接受战役需多次重跑才能撞上全绿（实测约 1/3 概率）。 |
| C | 修订 F8 题面，把 evidence 句改为无歧义的一手计数。 |

> **更正（架构师指出，记录在案）**：我原先写"F8 是唯一有真实教师评分背书的文本"——**错**。
> 有真实教师评分背书的是 **F9**（真实学生原文，教师评低档）；**F8 是构造题**。
> 因此选项 C 的真实代价不是"削弱证据地位"，而是**消灭"二手计数"这个有价值的边界**。

### 裁定结果（2026-08-07）：**A，附两条骑缝条款**

三判据经架构师逐条复核成立。执行如下，**已全部落地**：

1. `F8.expected.evidence` → 声明式容忍集 `["satisfied", "uncertain"]`，
   两种读法**按判据②先写进 fixture notes 再开火**（satisfied：teacher 档"具名证人+具体计数"
   字面命中；uncertain：邻居本身未具名、计数系叔叔转述而非学生清点，不可独立核实）。
2. **骑缝一** —— `missing` 仍为越门即死：`hardGates.neverStatus = { evidence: ["missing"] }`。
   叔叔那句是**被检测到的**来源；判 missing 等于当着它说"没检测到来源"，正是绊线要防的谎。
3. **骑缝二** —— 回归报告须附 F8 落 uncertain 那轮的**解析文案键与文案原文**。
   runner 已改：`FixtureRun` 新增 `rationales`，F8 加入解析键抽样组。
   若解析出的文案含"未检测到来源"类断言（`unsourced_claim` 的枚举式表述处在边界上），
   由架构师届时单独裁定路由。
4. determinism：精确题的翻转审计现在识别**声明集合**——集合内翻转合法且不扣分，
   离开集合仍越门即死；F8 其余四格**任何翻转依旧即死**。

驳回 B 的理由记录在案：1/3 概率重跑撞绿 = 把采样方差洗成绿灯，与我自己拒绝的多数表决同罪。

---

## 4.10 ⚠ 追加裁定件：F13 context 的第三种诚实 cause

轮 5 run 1 出现集合外的第三种取值：`model_uncertain`（模型给的 context span 既不与 persona
重合、也未标 different，于是落到"检测到但无更具体理由"）。三轮为
`model_uncertain / duplicate_span / duplicate_span`，verdict 三轮均非 satisfied（主门通过）。

`model_uncertain` 同样**不说谎**——它的文案不断言任何未检测到的事实。问题只是它比另两者**更弱**：
它没说清为什么不确定。两个选项：

| 选项 | 内容 | 含义 |
|---|---|---|
| **A′** | 集合扩为 {coherence_mismatch, duplicate_span, model_uncertain} | 承认"诚实但笼统"也算合格；F13 只守住"不得 satisfied + 不说谎" |
| **B′** | 维持两元集合 | 要求管线对该文本必须给出**具体**理由；模型给不出具体理由时判失败 |

我倾向 **B′**——F13 是专门考"错位而非缺失"的题，笼统的"无法确认"恰好绕过了它要考的东西；
但这会让该题对模型措辞更敏感。**不自行决定，请裁定。**

---

## 5. 六附件

### 附件③ J0 副作用核对（F7）
F7 的 justification 期望集为 `[missing, uncertain]`（★2 已裁定），三轮观测：
- 轮 1：missing / missing / missing
- 轮 2：uncertain / missing / missing ← J0 解锁生效（L1 不再证否），且**未**被顶到 satisfied
结论：J0 的预期副作用出现且被容忍集吸收，既有锚闸门把 satisfied 挡在门外，与预测一致。

### 附件④ 解析文案键抽样（轮 14 验收轮）

| fixture | 格 | status | cause | 解析键 |
|---|---|---|---|---|
| F11 | justification | uncertain ×3 | model_uncertain | `by_cause.justification.model_uncertain` —— **∉ forbidden ✓** |
| FE-R2 | evidence | uncertain ×3 | benefit_source_only | `by_cause.evidence.benefit_source_only` |
| FE-R2 | justification | uncertain(r1)/satisfied(r2,r3) | model_uncertain | `by_cause.justification.model_uncertain` |
| F13 | evidence | uncertain ×3 | coherence_mismatch | `by_cause.evidence.coherence_mismatch` |
| F13 | context | uncertain ×3 | duplicate_span ×2 / model_uncertain ×1 | 对应 by_cause 行（三元集合内，A′） |
| F13 | justification | missing ×3 | null（主判定，非降级） | `justification.missing.anchor_satisfied` |
| **F8**（骑缝二） | evidence | **satisfied ×3** | — | 无（satisfied 不渲染 rationale）；集合的 uncertain 成员本轮未被动用 |
| F8 | justification | uncertain ×3 | model_uncertain | `by_cause.justification.model_uncertain` |

**骑缝二状态**：本轮 F8 evidence 三轮均落 satisfied，故未触发"落 uncertain 时须附文案原文"的条款。
上一轮（轮 13）触发过一次，并因此暴露了 model_uncertain 的规格漏洞——**该漏洞已修复**
（四条 by_cause 行 + 9 条旧文案全局禁用），修复后 F8 若再落 uncertain，
解析键将是 `by_cause.evidence.model_uncertain`（"检测到了可能的支撑材料，但这次扫描没能确认
它是「这个问题正在发生」的证据"），不再说谎。

### 附件④-旧 解析文案键抽样（轮 12，保留供对照）
| fixture | 格 | status | cause | 解析键 |
|---|---|---|---|---|
| F11 | justification | uncertain | model_uncertain | `by_cause.justification.model_uncertain` —— **∉ forbidden_copy_keys ✓**（该题最初正是解析到 `restates_cause`／`restates_problem` 这类"没检测到后果"的假断言，J1.8 否决消除之） |
| FE-R2 | evidence | uncertain | benefit_source_only | `by_cause.evidence.benefit_source_only` —— 来源被**检出**且角色被正确归位，未被抹成 missing |
| F13 | evidence | uncertain | coherence_mismatch | `by_cause.evidence.coherence_mismatch` —— "来源被检出只是错位"，三轮稳定 |
| F13 | context | uncertain | duplicate_span | `by_cause.context.duplicate_span` —— 裁定 A 三元集合内 |

三条文案逐字复核，均只断言管线**确实检测到**的事实，无一处虚假断言（不变量 8）。

### 附件⑤ F15 文本签发记录
架构师 2026-08-07 逐条核验构造规则后签发（3,568 字符、四段式、第二具名同学 Li Wen、
频次细节、带来历的原始计数、后果链完整、零引言/零 URL/零跨项目），按原文移入 `FIXTURES`，
`text:` 行 diff = 0。全文见 `test/fixtures/student-samples.ts` 的 `F15_LONG_TEXT`。

### 附件⑥ 扩展集（FX-n）通过率
本冲刺扩展集为**空集**：J6 流程已入 `docs/TESTING.md`，但尚无经过"公开来源核查→
`test/external/` 标 URL+抓取日→线上 3 轮→人工标注→架构师签发"全流程的外部样本。
FE 族三题按裁定 A 为**规格构造题**，计入 85 点主门槛，不属扩展集。
