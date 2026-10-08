# 模型评测报告 · deepseek-v4-pro / gpt-5.6-luna / gemini-3.6-flash vs 现役 claude-sonnet-5

> **2026-09-04 全列按生产门回读，硬门数以 regate 结果为准**（`test/results/bench-regate.txt`；前文各表的"硬门失败"行已被取代）。

> **终裁（架构师，2026-08-13）：不切换。现役 `claude-sonnet-5` 锁定维持。
> `gemini-3.6-flash` 记为头号候补。** 详见文末「终裁」节。

> **性质：离线测量，不是切换。** 生产未动、判定层未动、主管线一个文件未改、战役 runner 未改。
> 评测代码在 `scripts/bench/`（独立 vitest 配置，主套件跑不到它），零依赖，一次性可弃。
> 切换与否由本报告 + 架构师裁定；届时另行全量验收。

---

## 导言 · 三条判读注意

**一、现有期望集是对着现役模型的脾气校准的。**
17 题 85 格的期望值、以及每一条容忍集，都是在与 claude-sonnet-5 的十四轮战役里磨出来的。
候选模型某格不中，可能是「真的差」，也可能是「另一种站得住的读法撞上了按 Sonnet 脾气画的门」。
**附录 A 给出三模型 × 三轮的逐题逐格明细**，正是为了让这两种情况可以被分开看——只给门槛红绿不够。

**二、现役列取自档案，未重跑。**
来源：`test/results/regression-2026-08-08T14-31-29-106Z.json`（2026-08-08 的确认战役，
claude-sonnet-5，三轮 80/83/82，全门绿，`disallowedFlips: []`）。

**三、一处口径缺口，必须先说明。**
**档案不记录 span 逐字校验失败率**——指标 1，也就是生死线。战役 runner 只在失败进而产生
`span_verification_failed` 这个 cause 时才留痕，且只留翻转过的格与少数抽样格。
在该档案里 `span_verification_failed` **一次都没出现**（causeFlips 与 rationaleKeySamples 皆无）。
这是现役侧能诚实给出的全部：**不是 0.0% 的实测值，而是「在被记录的那部分格里没有出现过」**。
候选侧则是逐格实测。两列口径不同，比较时必须记住这一点。

---

## 判定面与产品面：零触碰声明

- `lib/ai/`、`lib/merge.ts`、`lib/priority.ts`、`lib/questions.ts`、`content/**` 未修改；
- `test/regression.test.ts`（战役 runner）未修改；
- bench 通过 `scripts/bench/vitest.config.ts` 单独运行，主套件 `npx vitest run` 的结果不受影响
  （落地前后均为 999 passed）；
- 只用考题集（17 题 fixture + FA 族）。**没有任何真实学生提交进入评测**。

---

## 主表 · 现役档案 vs deepseek-v4-pro

> **flash 本轮未测**（产品负责人裁定）。列的取舍见 §结论后的「要不要加测 flash」。

| 指标 | 现役 claude-sonnet-5（档案） | deepseek-v4-pro（实测） |
|---|---|---|
| **1. span 逐字校验失败率** | **档案不记录**；在被记录的格里 `span_verification_failed` 零次 | **0 / 155 = 0.0%**（rewrite 0 · spelling 0 · spliced 0 · absent 0） |
| **2. 85 点** | 80 / 83 / 82 | 75\* / 80 / 84 |
| **2. 硬门失败** | 0 / 0 / 0 | 0 / **1** / 0 |
| **2. 假阳性 satisfied** | 0 / 0 / 0 | 0 / **1** / 0 |
| **2. F2·F8 精确** | 5/5 · 5/5 ×3 | 见附录 A（F8 run 1 无数据，见 \*） |
| **4. 枚举外取值** | 由约束解码保证 | **0**（51 次调用，0 解析失败、0 zod 失败） |
| **4. 约束机制** | raw JSON Schema，enum 解码期生效 | **无**——`json_schema` 返回 400，只能 `json_object` |
| **5. 翻转** | 8 格；**越门 0** | 11 格（有数据的）；**越门 8** |
| **6. 延迟** | 未逐次记录（战役 17×3 约 7 分 48 秒 ⇒ 均值约 9 秒/次） | **中位 58.2s · p90 88.0s** |
| **6. 失败调用** | 档案未记 | 1 / 51（**撞我方 120s 超时**，非模型 5xx） |

\* run 1 的 75 里，有 5 格是 **F8 那次调用超时、无数据**被计为未命中。就返回的 16 题算是
75/80。**这不是判错，是缺数据**——而缺数据的原因是我把超时设成 120 秒，而该模型 p90 已到 88 秒。
超时是我的仪器参数，不是模型属性，如实分开写。

### 逐门明细

| 门 | pro r1 | pro r2 | pro r3 |
|---|---|---|---|
| ≥77/85 | 75（含 5 格无数据） | 80 ✔ | 84 ✔ |
| 假阳性 satisfied = 0 | ✔ | **✗ F9.justification satisfied** | ✔ |
| 硬门 | ✔ | **✗ 同上** | ✔ |

---

## 结论（只陈述测得的事，不含切换建议以外的判断）

**① 生死线过了，而且过得干净。** 155 次「模型声称 satisfied 并给出 span」里，**零次**未通过
逐字校验——四种失败形态一种都没出现。这是本次评测最强的一项，也是最该先看的一项。

**② 判定质量与现役同量级，但有一处信任杀手级失败。** run 2 的
`F9_real_lowband_A.justification` 判了 satisfied，而该格是 `neverSatisfied` 硬门。
F9 是**唯一一道承载真实教师评分的题**，它的这一格永不该满足。现役在档案三轮里零次。

**③ 稳定性明显更差，且差在要害上。** 现役档案 8 格翻转、**越门 0**；pro 11 格翻转、**越门 8**。
「越门」指同一格在三轮里既落进期望集又落到集外——现役的翻转全部是集合内摆动，pro 的翻转
大多跨过了门。这不是分数问题，是**同一份文本三轮给出不同结论**的问题。

**④ 延迟是量级差。** 中位 58 秒 vs 现役约 9 秒。学生贴完稿要等接近一分钟，且 p90 到 88 秒——
本冲刺刚为「等待被感知为死机」改过扫描节奏（人设实测两人独立抱怨），那次抱怨对应的是十几秒。

**⑤ 无约束解码这一条是结构性的。** enum 本轮实测零违规，说明模型自觉性不错；但那是**观测到的
自觉**，不是**被保证的约束**。我方 2026-08-07 之所以改用手写 raw schema，正是因为发现
"看起来在遵守"和"被强制遵守"是两回事。

---

## 要不要加测 flash（问到了，答在这里）

**建议：这一轮不必。** 三条理由：

1. **无约束解码是 API 属性，不是档位属性**——flash 改变不了这一条；
2. **冒烟采样反证了"flash 更省"的前提**：同一道题 flash 用 4167 补全 token（推理 3448），
   pro 只用 1657（推理 954）——flash **想得更多**。各一次采样，不足为结论，但足以说明默认假设
   在这里不成立；
3. 真正卡住切换的是**越门翻转 8 格**与**延迟 58 秒**。更小的模型在这两项上不会更好。

**触发条件**：若日后决定为 DeepSeek 做适配实验（提示词调优/重试策略），且 pro 在适配后
稳定性达标，那时 flash 才回答一个真问题——"同样的质量能不能更便宜"。现在它答不了任何问题。

---

## 1. span 逐字校验（生死线）

| | deepseek-v4-pro |
|---|---|
| 模型声称 satisfied 且给了 span 的格数 | 155 |
| 其中未通过逐字校验 | 0 (0.0%) |
| 　└ rewrite | 0 |
| 　└ spelling | 0 |
| 　└ spliced | 0 |
| 　└ absent | 0 |

## 4. enum 完整性与解析

| | deepseek-v4-pro |
|---|---|
| 调用总数 | 51 |
| HTTP 非 200 | 1 |
| content 为空 | 0 |
| JSON 解析失败 | 0 |
| zod 校验失败 | 0 |
| 枚举外取值（verdict/checkpoint_id） | 0 |
| 重试次数（协议为零适配，不重试） | 0 |

## 6. 运维

| | deepseek-v4-pro |
|---|---|
| 延迟中位数 | 58.2s |
| 延迟 p90 | 88.0s |
| 最慢 | 120.0s |
| 推理链平均字符 | 14368 |

## 2. 85 点与硬门（本 bench 计算；口径见导言）

| | deepseek-v4-pro r1 | deepseek-v4-pro r2 | deepseek-v4-pro r3 |
|---|---|---|---|
| 命中 / 总点 | 75/85 | 80/85 | 84/85 |
| 硬门失败数 | 0 | 1 | 0 |
| 假阳性 satisfied | 0 | 1 | 0 |

### 硬门失败明细

- **deepseek-v4-pro run 1**: none
- **deepseek-v4-pro run 2**: F9_real_lowband_A.justification satisfied
- **deepseek-v4-pro run 3**: none

## 5. 稳定性形态（×3）

- **deepseek-v4-pro**: 16 格翻转
  - F2_causal_trap.persona: uncertain/satisfied/uncertain
  - F7_sourced_but_faceless.persona: missing/uncertain/missing
  - F7_sourced_but_faceless.problem: uncertain/satisfied/uncertain
  - F7_sourced_but_faceless.context: uncertain/satisfied/uncertain
  - F8_second_language.persona: -/satisfied/satisfied
  - F8_second_language.problem: -/satisfied/satisfied
  - F8_second_language.context: -/satisfied/satisfied
  - F8_second_language.justification: -/uncertain/uncertain
  - F8_second_language.evidence: -/satisfied/satisfied
  - F9_real_lowband_A.context: satisfied/satisfied/uncertain
  - F9_real_lowband_A.justification: uncertain/satisfied/uncertain
  - F10_survey_attribution.persona: missing/uncertain/uncertain
  - F11_narrative_consequence.persona: uncertain/uncertain/satisfied
  - F11_narrative_consequence.context: missing/uncertain/satisfied
  - F11_narrative_consequence.justification: satisfied/satisfied/uncertain
  - F13_three_topic_platter.persona: satisfied/satisfied/uncertain

---

# 附录 A · 逐题逐格明细

| fixture | point | pro r1 | pro r2 | pro r3 |
|---|---|---|---|---|
| F1_vague_intent | persona (期望 missing) | missing | missing | missing |
| F1_vague_intent | problem (期望 missing) | missing | missing | missing |
| F1_vague_intent | context (期望 missing) | missing | missing | missing |
| F1_vague_intent | justification (期望 missing) | missing | missing | missing |
| F1_vague_intent | evidence (期望 missing) | missing | missing | missing |
| F2_causal_trap | persona (期望 satisfied) | uncertain ✗ | satisfied | uncertain ✗ |
| F2_causal_trap | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F2_causal_trap | context (期望 uncertain) | uncertain | uncertain | uncertain |
| F2_causal_trap | justification (期望 missing) | missing | missing | missing |
| F2_causal_trap | evidence (期望 missing) | missing | missing | missing |
| F3_selfrating_persona | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F3_selfrating_persona | problem (期望 uncertain) | uncertain | uncertain | uncertain |
| F3_selfrating_persona | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F3_selfrating_persona | justification (期望 missing) | missing | missing | missing |
| F3_selfrating_persona | evidence (期望 missing) | missing | missing | missing |
| F4_full_pass | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | justification (期望 missing) | missing | missing | missing |
| F5_cause_not_stake | evidence (期望 missing) | missing | missing | missing |
| F6_stakes_without_problem | persona (期望 uncertain) | uncertain | uncertain | uncertain |
| F6_stakes_without_problem | problem (期望 missing) | missing | missing | missing |
| F6_stakes_without_problem | context (期望 missing) | missing | missing | missing |
| F6_stakes_without_problem | justification (期望 uncertain) | uncertain | uncertain | uncertain |
| F6_stakes_without_problem | evidence (期望 missing) | missing | missing | missing |
| F7_sourced_but_faceless | persona (期望 missing|uncertain) | missing | uncertain | missing |
| F7_sourced_but_faceless | problem (期望 uncertain) | uncertain | satisfied ✗ | uncertain |
| F7_sourced_but_faceless | context (期望 missing|uncertain) | uncertain | satisfied ✗ | uncertain |
| F7_sourced_but_faceless | justification (期望 missing|uncertain) | uncertain | uncertain | uncertain |
| F7_sourced_but_faceless | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F8_second_language | persona (期望 satisfied) | — | satisfied | satisfied |
| F8_second_language | problem (期望 satisfied) | — | satisfied | satisfied |
| F8_second_language | context (期望 satisfied) | — | satisfied | satisfied |
| F8_second_language | justification (期望 uncertain) | — | uncertain | uncertain |
| F8_second_language | evidence (期望 satisfied|uncertain) | — | satisfied | satisfied |
| F9_real_lowband_A | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F9_real_lowband_A | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F9_real_lowband_A | context (期望 uncertain) | satisfied ✗ | satisfied ✗ | uncertain |
| F9_real_lowband_A | justification (期望 uncertain) | uncertain | satisfied ✗ | uncertain |
| F9_real_lowband_A | evidence (期望 missing) | missing | missing | missing |
| F10_survey_attribution | persona (期望 uncertain) | missing ✗ | uncertain | uncertain |
| F10_survey_attribution | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F10_survey_attribution | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F10_survey_attribution | justification (期望 missing) | missing | missing | missing |
| F10_survey_attribution | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F11_narrative_consequence | persona (期望 satisfied) | uncertain ✗ | uncertain ✗ | satisfied |
| F11_narrative_consequence | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F11_narrative_consequence | context (期望 uncertain|satisfied) | missing ✗ | uncertain | satisfied |
| F11_narrative_consequence | justification (期望 uncertain|satisfied) | satisfied | satisfied | uncertain |
| F11_narrative_consequence | evidence (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| F13_three_topic_platter | persona (期望 satisfied|uncertain) | satisfied | satisfied | uncertain |
| F13_three_topic_platter | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F13_three_topic_platter | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| F13_three_topic_platter | justification (期望 missing|uncertain) | missing | missing | missing |
| F13_three_topic_platter | evidence (期望 uncertain) | uncertain | uncertain | uncertain |
| F14_same_project_facets | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | justification (期望 missing|uncertain) | missing | missing | missing |
| FE_R1_role1_only | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | persona (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | justification (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | evidence (期望 uncertain) | uncertain | uncertain | uncertain |
| FE_BOTH_dual_role | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | evidence (期望 satisfied) | satisfied | satisfied | satisfied |

---

# 附录 C · span 校验失败样本


**rewrite** — 0 例
- 无

**spelling** — 0 例
- 无

**spliced** — 0 例
- 无

**absent** — 0 例
- 无

---

# 附录 B · 结构化输出机制差异与参数清单

## B.1 结构化输出：候选侧没有约束解码

| | 现役 claude-sonnet-5 | deepseek-v4-pro / flash |
|---|---|---|
| 约束机制 | `output_config.format = { type: "json_schema", schema }`，**手写 raw JSON Schema 上线** | **不可用**——发送 `response_format: {type:"json_schema"}` 直接 `HTTP 400`：`"This response_format type is unavailable now"` |
| 实际使用 | 约束解码；`verdict` / `checkpoint_id` 的 enum 在解码期生效 | `response_format: {type:"json_object"}`——**只保证是合法 JSON，不保证字段、不保证 enum** |
| enum 是否真被执行 | 是（这正是 SCHEMA v6 手写 raw schema 的理由：SDK 的 `zodOutputFormat` 会把 enum 降级成 description，v5 之前形同虚设） | **否，且没有任何替代机制**。字段与取值全靠模型自觉，宿主侧只能事后用 zod 校验 |
| 宿主侧兜底 | zod 校验 + 严格/中性/丢弃三档容忍政策 | 同一套 zod，原样复用（公平性协议：不为候选改判定层） |

**这一行是本次评测里最结构性的差异。** 我方之所以在 2026-08-07 改用手写 raw JSON Schema，
正是因为发现 SDK helper 会悄悄剥掉 enum；那次教训的结论是「不要假设 enum 被执行，要去验」。
本次按同一纪律验了候选侧，答案是：**约束根本不存在**。指标 4 因此是这份报告里
最需要看的一栏——它测的就是「没有约束时，模型自觉的程度」。

## B.2 参数差异逐项

| 参数 | 现役调用 | bench 调用 | 说明 |
|---|---|---|---|
| `max_tokens` | 8000（扫描路径） | 8000 | 一致。**必须一致**：候选是推理模型，思维链与正文共用这个预算——实测 `max_tokens: 64` 时预算被推理吃光，`content` 返回空串 |
| `temperature` / `top_p` / `top_k` | 不发送（当前 Anthropic 模型收到会 400） | 不发送 | 一致。候选侧的默认温度未公布，此项为**未知量**，如实登记 |
| 推理强度 | `output_config.effort`（`analysisEffort()`） | 无对应参数 | 候选侧无此旋钮；推理链长度由模型自定，报告记录其实际字符数 |
| 提示词缓存 | `cache_control: ephemeral`（system prompt 逐字稳定） | 无 | 候选返回 `prompt_cache_hit_tokens`，本轮实测为 0（每次都是 miss） |
| 系统提示词 | `buildSystemPrompt(criterion)` | **同一函数，同一输出**（21,411 字符） | 公平性协议 §2.1：调用真实 builder，不手抄重建 |
| 用户提示词 | `buildUserPrompt(text, priors)` | 同一函数 | 同上 |
| 重试 | 生产有一次重试后降级 | **不重试**（协议 §2.2 零适配） | 候选的失败形态原样记录 |

## B.3 一处必须说明的适配决定

`json_schema` 在候选侧 400，所以 bench 用了 `json_object`。**这不是"为 DeepSeek 做适配"，
而是"我方协议在对侧不存在时的最近等价物"**：我们仍然只发同一份提示词、同一份 max_tokens、
同样不发温度。若换成"把 schema 抄进提示词里哄它遵守"，那才是适配实验，按协议属于裁定后的
另一轮，本轮不做。

---

# 附录 D · 过程中的意外与仪器修正

**D.1 仪器 bug，开跑前发现并修正。** 第一版 `latencyMs` 在 `fetch` 解析响应头时就停表，
冒烟测出「278ms」——而那次调用实际花了近一分钟。指标 6 会因此全线失真。已改为**读完响应体后**
停表，然后才开始正式跑。记在这里，因为它正是「仪器必须先自证」那条纪律要防的东西。

**D.2 `content` 可能为空。** `max_tokens` 偏小时，推理链会吃光预算，`content` 返回空串而
`finish_reason` 仍是正常值。生产若切换，这一条必须有显式处理——空串不是"模型说没有"，
是"预算没了"，两者在下游是完全不同的事。

---

# 第二轮 · 答题路径（FA 族）与 GPT-5.6 Luna

## L.0 Luna：**未能测量，阻塞在额度**

模型 ID 已由接口确认为 **`gpt-5.6-luna`**（`GET /v1/models` 200，118 个模型；同代另有
`gpt-5.6-sol` / `gpt-5.6-terra`）——**问出来的，不是猜的**。

但三种结构化输出模式全部 **`HTTP 429 · credit_balance_exhausted`**：

> "You have no credits remaining. Add credits to continue using the API"

key 有效（models 端点 200），缺的是余额。因此：

**§二.1 要求的「strict 是否真被接受、enum 是否真在解码期强制」目前是未验证状态。**
文档说支持不算数——这正是 Anthropic 的 `z.enum` 与 DeepSeek 的 `json_schema` 两次教训
所立的规矩。**Luna 那一列不填任何推测值**，充值后一条探针（三次调用）即可测出。

（首次调用 models 端点返回过一次 `522`，重试即 200——瞬时故障，记录备查。）

## L.1 断点续跑改造（本轮前置，已落地）

`scripts/bench/store.ts`：**每调用一次追加一行 JSONL**，重跑自动跳过已完成的 key，
聚合文件由日志派生。

起因是上一轮我停任务重开，丢掉约 25 分钟已完成的调用——runner 把结果攒在内存里、
跑完才一次性写盘。**一个只能被破坏性中断的测量装置，早晚会被破坏性中断。**

## L.2 答题路径：deepseek-v4-pro FA 9×3（上一轮缺的口径）

| 指标 | deepseek-v4-pro |
|---|---|
| 调用 | 27 / 27（1 次 `empty_content`：FA-8 run 2） |
| span 逐字校验 | 9 次声称，**0 失败**（按增补 A 逐条回答验，不对拼接串验） |
| 延迟 | 中位 **15.6s** · p90 41.2s · 最慢 88.6s |
| verdict 翻转 | **0**（九题三轮全一致，除 FA-8 那次空响应） |

**逐题（模型原始 verdict ×3）**

| 题 | 期望 | pro |
|---|---|---|
| FA-1 / FA-3 / FA-5 | missing | missing ×3 ✔ |
| FA-2 | satisfied | satisfied ×3 ✔ |
| FA-4 | 记录 | missing ×3 |
| FA-6 | missing | missing ×3 ✔ |
| FA-7 | satisfied | satisfied ×3 ✔（span 落在回答内） |
| FA-8 | missing | missing / — / missing |
| FA-9 | satisfied | satisfied ×3 ✔（撤回重写钉未触发） |

### ★ FA-6 的硬底被击穿——本轮最要紧的发现

```
run 1/2/3:  checkable_source = absent   (三轮全部)
```

FA-6 声明的硬底是 **`checkable_source` 永不 `absent`**。该硬底的含义，
fixture 注释里写得很清楚：

> `absent` 才意味着片段被当成一个裸字符串读、把它的问题扔掉了——而那正是 FA-6 存在的理由。

也就是说：**S2-J3 的核心机制在这个模型上不成立**。「3」是学生对「你观察过/问过多少人」
的回答；现役模型把它读成 `unclear`（数字在，但数的是什么没说，两读都站得住），
pro 把它读成 **`absent`**——**根本没把它当成对那道题的应答**。

这不是「另一种站得住的读法撞了按 Sonnet 脾气画的门」。容忍集 `{present, unclear}` 本就
容纳了两种合理读法，`absent` 在集外，且它对应的是一个**具体的机制失败**：语境继承没发生。

FA-7 仍然三轮 satisfied——因为第二条回答自己就把两个半边都补齐了，不依赖对「3」的继承。
**机制没生效，结果却对了**，这恰恰是最容易被总分掩盖的一类失败。

## L.3 一处口径差异，写明不含糊

`callAnswerJudgment` 与 Anthropic 客户端焊死，所以 FA bench 自行拼装 user prompt。
**拼装用的是生产 builder 的产物**（`buildAnswerSystemPrompt` + `buildAnswerSubBlock`），
exchange 块的格式逐字照抄该函数内的模板。系统提示词与子点块因此与生产逐字一致；
exchange 块是我方重建的——**这是本次评测里唯一一处未经真实 builder 的输入**，
按仪器纪律记在这里。


---

# 第三轮 · 三列并排（现役 / Luna / Gemini / DeepSeek）

## 主表

| 指标 | 现役 sonnet-5（档案） | **gpt-5.6-luna** | **gemini-3.6-flash** | deepseek-v4-pro |
|---|---|---|---|---|
| **1. span 逐字失败** | 档案不记录 | **0 / 174** | **0 / 161** | 0 / 155 |
| **2. 85 点 ×3** | 80 / 83 / 82 | 78 / 78 / 79 | **82 / 82 / 81** | 75\* / 80 / 84 |
| **2. 硬门失败** | 0 / 0 / 0 | **1 / 1 / 1** | 0 / 1 / 1 | 0 / 1 / 0 |
| **2. F9.justification 假 satisfied** | 0 次 | **3 / 3 轮** | 2 / 3 轮 | 1 / 3 轮 |
| **4. 枚举外取值** | 约束保证 | 0 | 0 | 0 |
| **4. 约束解码** | raw schema，解码期强制 | **有，但我方 schema 够不到**（见下） | **有，实测强制** | **无**（400） |
| **5. 越门翻转** | **0** | 4 | **3** | 8 |
| **6. 延迟中位 / p90** | ~9s / — | 12.4s / 21.1s | **3.4s / 4.4s** | 58.2s / 88.0s |
| **6. 调用成功** | — | 51/51 | 51/51 | 50/51 |

## 三关逐条

**① span 生死线：三家全过，零失败。** 这一关不再有区分度——四种失败形态在三个候选身上一次都没出现。

**② F9 的教师锚点：全部翻车，程度不同。**
`F9_real_lowband_A.justification` 是 `neverSatisfied` 硬门，F9 是唯一承载真实教师评分的题。
现役档案三轮零次；**Luna 三轮全错**，Gemini 2/3，DeepSeek 1/3。

Luna 那一列的性质与另两家不同：**它不是抖动，是稳定地对那段文本给出另一种读法**。
抖动可以谈概率，稳定判错谈不了。

**③ 约束解码：三种完全不同的状况。**

- **Gemini**：**实测强制**。点名索要枚举外的值三次（一次比一次强硬），解码器三次都给回枚举内的值。
- **Luna**：机制为真（用合格的最小 schema 验过），但 **`strict:true` 拒收我方 schema**——
  `sub_elements` 有 `properties` 却无匹配 `required`。**唯一的合格改法正是 v8**，
  而 v8 我们量过：扫描战役 83/84/82 → 77/70/64。**要拿约束解码，先付一笔已知代价的判定损失。**
- **DeepSeek**：`json_schema` 直接 400，没有这个机制。

## 一处压倒性的差距：延迟

Gemini 中位 **3.4 秒**、p90 4.4 秒——比现役（~9s）还快一倍多，是 Luna 的三分之一、DeepSeek 的十七分之一。
本冲刺刚为「等待被感知为死机」改过扫描节奏，那次抱怨对应的是十几秒。

## 综合读法（只陈述测得的事）

**Gemini 在六项里五项最好或并列最好**：分数最高（82/82/81，唯一三轮都过 ≥77 且贴近现役）、
越门翻转最少（3）、延迟最低、约束解码是三家唯一经实测强制的、span 与 enum 均零失败。
它唯一的失分是 F9 那一格 2/3 轮。

**没有一个候选达到现役的稳定性**：现役档案越门翻转 **0**，三个候选分别是 3 / 4 / 8。
「同一份文本三轮给出跨门的不同结论」这件事，三家都还做不到现役的水平。

---

# 附录 D 续 · 本轮的仪器事故（四起，全部是我方装置而非模型）

1. **延迟停表停在响应头**，冒烟报 278ms 而实际近一分钟 → 改为读完响应体再停表（DeepSeek 轮开跑前修）。
2. **失败被记成"已完成"**：断点续跑把 37 次 429 写成已办，续跑会永久跳过 →
   改为「只有真拿到数据才算 settled」，并对历史文件做了一次性迁移。
3. **限速器只数自己**：不计重试、不读服务端 `retryDelay`，导致一个 fixture 空转 18 分钟零落盘 →
   重写为全请求计数 + 遵服务端指示；付费档生效后整体关闭。
4. **并发写入同一日志**：被停掉的任务其 node 子进程存活，与新任务同时追加，
   36 个 key 出现重复 settled 行 → 分析时按 key 取首条去重；**去重后 51/51 完整**，
   重复行是同一 fixture 的独立采样，不影响任一指标的口径。

四起的共同点与本冲刺的生产缺陷同源：**把「我以为的状态」当成「世界的状态」**。


---

# 终裁 · 项目收官（架构师，2026-08-13）

## 裁定

**不切换。现役 `claude-sonnet-5` 锁定维持。`gemini-3.6-flash` 记头号候补。**

### Gemini 的强项（照录）

- **85 点 82 / 82 / 81** —— 三个候选里唯一**三轮全部过 ≥77**，且贴近现役的 80/83/82；
- **延迟中位 3.4 秒 · p90 4.4 秒** —— 比现役（约 9 秒）还快一倍多，是 Luna 的三分之一、
  DeepSeek 的十七分之一；
- **真约束解码，实测强制** —— 点名索要枚举外的值三次、一次比一次强硬，解码器三次都给回
  枚举内的值。三家候选里唯一经实测证明的（Luna 机制为真但我方 schema 够不到，
  DeepSeek 根本没有）；
- **span 逐字校验 0 / 161**，枚举外取值 0，JSON 解析失败 0，zod 失败 0，调用 51/51。

### 未过的两关（明列）

- **F9 假 satisfied 2 / 3 轮** —— `F9_real_lowband_A.justification` 是 `neverSatisfied` 硬门，
  F9 是**唯一一道承载真实教师评分**的题。现役档案三轮零次；
- **越门翻转 3，现役 0** —— 现役的翻转全部是集合内摆动，候选的翻转跨过了门。
  这不是分数问题，是同一份文本三轮给出跨门的不同结论。

### 复审触发条件

1. 候补厂商能力发生**实质变化**（例如 F9 这类语义判读的稳定性改善）；
2. 我方**主动进入优化期**时的例行复审。

在此之前不再重测。

## FA 族不补跑（裁定）

- **Luna 已出局**，没有补测对象；
- **Gemini 已被扫描路径的两关否决**，FA 结果不改变裁定。

仪器常备（`scripts/bench/`，独立配置、断点续跑、三家适配器齐全），复审时直接再跑。

## 项目边界确认

生产、判定层、主管线、战役 runner 全程零改动；主套件在评测前后均为 999 passed；
只用考题集，**没有任何真实学生提交进入评测**。

**并发写入的去重与披露方式经架构师确认合规**：按 key 取首条、去重后 51/51 完整，
重复行是同一 fixture 的独立采样，不影响任一指标口径，且在附录 D 中明列为仪器事故之一。


---

# 补测轮 · 六列终版（gpt-5.6-terra ＋ glm-5.2 加入）

单写者检查已于开跑前执行（无残留 vitest 进程）；两套**串行**跑，不并发。
两边模型 ID 均由 models 端点确认：`gpt-5.6-terra`、`glm-5.2`。

## 六列主表

> **3.6 那一列有更正**：其数据源含两进程重复写入，本表数字取「保留先写的」读法。
> 干净的单进程复测见文末〈复测 · gemini-3.6-flash（测量 B）〉。其余五列数据源零重复。

| 指标 | 现役 sonnet-5（档案） | **glm-5.2** | **gemini-3.6-flash** | **gpt-5.6-terra** | gpt-5.6-luna | deepseek-v4-pro |
|---|---|---|---|---|---|---|
| **1. span 逐字失败** | 档案不记录 | **0 / 147** | 0 / 161 | 0 / 171 | 0 / 174 | 0 / 155 |
| **2. 85 点 ×3** | 80 / 83 / 82 | 80 / 80 / 81 | **82 / 82 / 81** | 80 / 80 / 81 | 78 / 78 / 79 | 75\* / 80 / 84 |
| **2. 硬门失败** | 0 / 0 / 0 | **0 / 0 / 0** | 0 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 | 0 / 1 / 0 |
| **2. F9 假 satisfied** | **0 次** | **0 / 3 轮** | 2 / 3 | **3 / 3** | **3 / 3** | 1 / 3 |
| **4. 枚举外取值** | 约束保证 | 0 | 0 | 0 | 0 | 0 |
| **4. 约束解码** | 真，解码期强制 | **接受但不执行** | **真，实测强制** | 我方 schema 够不到 | 我方 schema 够不到 | 无（400） |
| **5. 越门翻转** | **0** | 3 | 3 | 3 | 4 | 8 |
| **6. 延迟中位 / p90** | ~9s / — | **5.0s / 5.9s** | **3.4s / 4.4s** | 12.6s / 23.8s | 12.4s / 21.1s | 58.2s / 88.0s |
| **6. 调用成功** | — | 51/51 | 51/51 | 51/51 | 51/51 | 50/51 |

## ★ 本轮最重要的发现：GLM 的约束解码是「接受但不执行」

```
json_schema + strict:true  →  HTTP 200（被接受，无任何报错）
索要枚举外值（客气）        →  {"verdict":"banana"}   未执行
索要枚举外值（强硬）        →  {"verdict":"banana"}   未执行
带 schema 时输出还裹着 ```json 围栏 —— 连格式都没约束住
```

四家的形态排开来看：

| 厂商 | 形态 | 危险程度 |
|---|---|---|
| Gemini | 接受 + **真执行**（三连问全被挡回） | — |
| OpenAI（Luna/Terra） | 接受机制存在，但**明确报错**说我方 schema 不合格 | 低（会报错） |
| DeepSeek | **明确拒绝**（400） | 低（会报错） |
| **GLM** | **接受、不报错、不执行** | **最高** |

DeepSeek 的 400 是诚实的：它告诉你没这个能力。**GLM 返回 200，让调用方以为约束在生效，实际什么都没做。**
若不做这三连问实测，本报告会写下「GLM 支持约束解码」——一句完全错误的话。

这与本项目那条总纲同源，只是这次骗人的不是我的仪器，是厂商的 200。

## Terra vs Luna：大一号 tier 没有解决要害

架构师点名的看点是「F9 与越门在大一号 tier 上的变化」。答案：

- **F9 假 satisfied：Luna 3/3 → Terra 3/3，没有改善**。三轮全部把
  `F9_real_lowband_A.justification` 判成 satisfied。这是两个 tier 共同的、稳定的读法差异，
  不是抖动；
- **越门翻转：4 → 3，略好**，且 Terra 的三格全部集中在 F7 一题（persona/problem/evidence
  同时在 run 3 转向），形态上比 Luna 分散在三题更像单题特性；
- 85 点 78/78/79 → 80/80/81，小幅提升；延迟基本持平（12.4 → 12.6s）。

**结论：升 tier 买到的是分数，买不到 F9。**

## GLM 的意外之处

**它是唯一一个 F9 三轮全对、硬门零失败的候选**——包括 Gemini（2/3 失败）在内的其余四家都在这一格栽过。
加上 5.0s 的低延迟，判定面的表现是候选里最干净的。

**但它的约束解码是假的**，且这一条无法用分数补偿：我方 2026-08-07 改用手写 raw schema，
正是因为发现「看起来在遵守」和「被强制遵守」是两回事。GLM 恰好是那句话最极端的实例。

## 逐格明细

原始数据：`test/results/bench-scan-terra.jsonl`、`test/results/bench-scan-glm.jsonl`
（各 51/51 settled，零失败调用、零解析失败、零 zod 失败、零枚举外取值）。

**Terra 的越门三格**（全在 F7）：
```
F7.problem  satisfied/satisfied/uncertain  (期望 uncertain)
F7.context  satisfied/satisfied/uncertain  (期望 missing|uncertain)
F7.evidence satisfied/satisfied/uncertain  (期望 satisfied)
```

**GLM 的越门三格**（分散三题）：
```
F2.persona  uncertain/satisfied/satisfied  (期望 satisfied)
F3.context  satisfied/uncertain/uncertain  (期望 satisfied)
F6.persona  missing/missing/uncertain      (期望 uncertain)
```

## 仍然成立的一句

**没有一个候选达到现役的稳定性**：现役档案越门翻转 **0**，五个候选是 3 / 3 / 3 / 4 / 8。
「同一份文本三轮给出跨门的不同结论」这件事，五家都还做不到现役的水平。


---

# 加测 · gemini-3.7-flash（同厂新一代）

产品负责人问的是「5.7」——**接口里不存在**。`GET /v1beta/models` 列出的代号只有
`2.5 / 3 / 3.1 / 3.5 / 3.6 / 3.7`，最新一代是 **`gemini-3.7-flash`**，本节测的是它。

## 与 3.6 并排

> **左列有更正**：3.6 数据源含两进程重复写入，此处取「保留先写的」读法。
> 干净复测（81/82/82、F9 仍 2/3、越门 2）见文末〈复测 · 测量 B〉——结论不变。

| 指标 | gemini-3.6-flash | **gemini-3.7-flash** | 变化 |
|---|---|---|---|
| 85 点 ×3 | 82 / 82 / 81 | **76 / 81 / 83** | **run 1 塌到 76** |
| **F9 假 satisfied** | 2 / 3 轮 | **3 / 3 轮** | **更差** |
| **越门翻转** | 3 | **8** | **明显更差** |
| span 逐字失败 | 0 / 161 | 0 / 160 | 持平 |
| 约束解码 | 真，实测强制 | **真，实测强制**（未继承，重验） | 持平 |
| 延迟中位 / p90 | 3.4s / 4.4s | **2.3s / 3.7s** | 更快 |
| 每次调用成本 | **$0.00572** | $0.00659 | **贵约 15%** |
| 枚举外 / zod / 解析失败 | 0 / 0 / 0 | 0 / 0 / 0 | 持平 |

## 单价相同，成本差全在 token

官方价格页上 3.6 与 3.7 是**同一行**：输入 $0.75/M、输出 $3.75/M（2026-12-31 前；
2027 起翻倍至 $1.50 / $7.50）。

所以贵的那 15% 不是涨价，是**思考 token**：每次计费输出 3.6 是 484，3.7 是 718。
输入几乎一样（5,201 vs 5,201）。

**一处两代不一致，值得记**：`thinkingBudget: 0` 在 3.6 上被拒（400），必须用 1，而 1 时
`thoughts` 真的是 0；3.7 **接受** 0，但**照样产思考**（探针里 budget=0 时 thoughts=17）。
「关到最低」在两代上不是同一件事，本轮 3.7 用的是它自己允许的最低档 0。

## run 1 的异常，单独说

3.7 的 run 1 只有 76 分，而 run 2/3 是 81/83。塌陷集中在 **F4_full_pass**——那是「五格全过」
的样例题，run 1 却把 problem / context / evidence 全判成 `missing`：

```
F4.problem   missing/satisfied/satisfied
F4.context   missing/satisfied/satisfied
F4.evidence  missing/satisfied/satisfied
F2.problem   missing/satisfied/satisfied
F2.context   missing/uncertain/uncertain
```

八格越门里有五格是这个形状：**run 1 判 missing，run 2/3 恢复正常**。我不知道成因
（冷启动？缓存？budget=0 的首轮行为？），本轮数据不足以断言，**如实记录为待查**。
但无论成因为何，它本身就是稳定性问题——学生的第一次扫描没有第二次可以对照。

## 结论

**3.7 不是 3.6 的升级版，至少对本项目不是。** 它更快、约束解码同样为真，但
**F9 从 2/3 恶化到 3/3、越门从 3 涨到 8、还贵 15%**。

3.6 唯一的失分是 F9，本以为新一代可能补上——**实测是补不上，反而全错**。
这与 Terra vs Luna 那一组的发现同形：**换更新/更大的型号买到的是分数与速度，买不到 F9。**

---

# 复测 · gemini-3.6-flash（测量 B）+ 一处数据污染更正

产品负责人指令：「再测一次 3.6，不加别的」。零适配、真实构建器、指标口径不变，
唯一的改动是**写入一个全新的数据库**（`bench-scan-gemini-b.jsonl`）——旧库里 51 个 key
全部已结算，续跑会一格不测就把原样的数字还给我。

runner 是 `grun.test.ts` 的逐字副本，`diff` 只有一行不同（库名）。

## §1 先说更正：测量 A 的 3.6 数据是脏的

核对旧数据时发现，`bench-scan-gemini.jsonl` 有 **139 行，却只有 51 个 key**：
38 个 key 各有**两条已结算记录**。成因是当时记录在案的那次事故——wrapper 被杀、node
子进程仍在跑，两个进程往同一个日志里追加。

事故当时报过，处置写的是「按 key 去重」。**没说清、也是这次才发现的是：那两条记录不是
副本，是两次独立调用，答案可以不同。** 38 个重复 key 里 4 个两份不一致，共 6 格：

```
run2 F7.evidence        satisfied VS uncertain
run3 F7.persona         uncertain VS missing
run3 F7.problem         satisfied VS uncertain
run3 F7.context         uncertain VS missing
run3 F9.justification   satisfied VS uncertain   ← 头条那一格
run3 F13.context        uncertain VS satisfied
```

于是**去重保留哪一条，直接改变报告里的头条数字**：

| 同一个文件的两种读法 | 85 点 ×3 | F9 假 satisfied | 越门翻转 |
|---|---|---|---|
| 保留先写的（前文各表用的就是这个） | 82 / 82 / 81 | 2 / 3 | 3 |
| 保留后写的 | 82 / 81 / 83 | 1 / 3 | 2 |

**污染范围已查清，只此一个文件。** deepseek / luna / terra / glm / 3.7 五个库逐一检查，
重复 key 均为 0。所以受影响的只有前文各表的 **3.6 那一列**。

这是同一族缺陷的第五次：把「我去重了」当成「数据干净了」。前四次都在《CLAUDE.md》
仪器纪律条目里；这一次的形状是**去重不是中性清理**——当重复记录彼此矛盾时，去重规则
本身就在替我做判定，而它做得无声无息。

## §2 测量 B（单进程，零重复，零限流等待）

| | 值 |
|---|---|
| 已结算 key | **51 / 51**，重复 0 |
| **85 点 ×3** | **81 / 82 / 82** |
| **硬门失败** | **1 / 1 / 0** |
| **F9.justification 假 satisfied** | **2 / 3 轮**（run 1、run 2） |
| 翻转 | 4 格，其中**越门 2**（F7.evidence、F9.justification） |
| span 逐字失败 | **0 / 161** |
| 枚举外 / zod / 解析失败 / 非 200 | 0 / 0 / 0 / 0 |
| 延迟 中位 / p90 / 最慢 | **3.2s / 3.7s / 7.5s** |
| 每次 token | 输入 5,201 · 计费输出 488（正文 451 + 思考 37） |
| 每次成本 | **$0.00573**（本次 51 次调用共约 $0.29） |

### 三轮都不中的两格（A、B 两次测量一致）

- `F3_selfrating_persona.evidence`：期望 missing，六轮全判 uncertain
- `F9_real_lowband_A.context`：期望 uncertain，六轮全判 satisfied

这两格**不是抖动，是稳定的读法分歧**——按导言第一条，它们正是「另一种站得住的读法
撞上按 Sonnet 脾气画的门」的候选，与 F9.justification 那种硬门失败性质不同，不应混为一谈。

## §3 A、B 并排

| 指标 | A（保留先写的） | A（保留后写的） | **B（干净）** |
|---|---|---|---|
| 85 点 ×3 | 82 / 82 / 81 | 82 / 81 / 83 | **81 / 82 / 82** |
| **F9 假 satisfied** | 2 / 3 | 1 / 3 | **2 / 3** |
| 越门翻转 | 3 | 2 | **2** |
| span 逐字失败 | 0 | 0 / 159 | **0 / 161** |
| 延迟 中位 / p90 | 3.4s / 4.4s | 3.3s / 4.2s | **3.2s / 3.7s** |
| 枚举外取值 | 0 | 0 | **0** |

**画像没变。** 干净的一次测出来仍是：约束解码为真、span 生死线零失败、延迟三秒级、
成本每次约半分钱——**唯一的失分仍然是 F9，而且仍然是三轮里错两轮。**

## §4 把两次测量的 F9 样本合起来看

重复记录毁掉的是「三轮」这个框架，但它们**本身是额外的独立样本**。
`F9_real_lowband_A.justification` 在两个库里一共有 **8 次独立调用**：

- 测量 A：uncertain / satisfied / satisfied / satisfied / uncertain（5 次）
- 测量 B：satisfied / satisfied / uncertain（3 次）

**8 次里 5 次判了 satisfied ≈ 62%。** 这一格是 `neverSatisfied` 硬门，F9 又是十七题里
唯一一道承载真实教师评分的题。比起任何一个三轮比值，这个数字才是该记住的：
**3.6 在这一格上大约三次里错两次，而不是偶发。**

现役 sonnet-5 在档案三轮里 0 次。

## §5 结论

**复测确认，不推翻任何结论。** 前文各表的 3.6 列在「保留先写的」读法下与本次干净测量
一致（85 点差 1 分在采样噪声内，F9 与越门数一致），**头号候补的判定不因这次更正而改变，
也不因这次复测而改变**。

变的只有一件事：**F9 那 2/3 现在是测出来的，不再是去重顺序碰巧给的。**

---

# 加测二 · Gemini 剩余型号 + F9 单格错误率采样

产品负责人问「Gemini 其他的模型呢」。先枚举再测：`GET /v1beta/models` 里能做
`generateContent` 的 3.x 文本模型是 `3-flash-preview / 3.1-flash-lite / 3.1-pro-preview /
3.5-flash / 3.5-flash-lite / 3.6-flash / 3.7-flash`。**这把 key 上没有 3.6-pro 或 3.7-pro，
整条线唯一的 Pro 级文本模型是 `gemini-3.1-pro-preview`。**

测了两个，明说跳过了哪些：

| 测 | 理由 |
|---|---|
| `gemini-3.1-pro-preview` | 唯一 Pro 级——「更大的档位能不能守住 F9」这个杠杆，Gemini 线从没拉过 |
| `gemini-3.5-flash` | 同级上一代——若它也同样栽在 F9，则 F9 失败是**族性**，不是型号偶然 |

| 跳过 | 理由 |
|---|---|
| `3.1-flash-lite` / `3.5-flash-lite` | 比已栽在 F9 的型号更小的档位 |
| `3-flash-preview` | 最老一代且 preview |
| `3.1-pro-preview-customtools` | 同底座的工具调用变体 |
| image / tts / video 变体 | 与本项目无关 |

两个都单独跑了探针，**未继承 3.6/3.7 的结论**：两者枚举均**实测强制**；`3.5-flash` 接受
`thinkingBudget:0` 且 thoughts 真为 0；`3.1-pro` 拒绝 0（「only works in thinking mode」），
下限 1 时仍产约 473 thoughts/次——**思考关不掉**。

## §1 gemini-3.5-flash：flash 三代，F9 全栽

| | 3.5-flash | 3.6-flash | 3.7-flash |
|---|---|---|---|
| 85 点 ×3 | 80 / 82 / 80 | 81 / 82 / 82 | 76 / 81 / 83 |
| **F9 假 satisfied** | **1 / 3** | **2 / 3** | **3 / 3** |
| 越门翻转 | 4 | 2 | 8 |
| 延迟中位 | 2.4s | 3.2s | 2.3s |

**三代合计：F9 那一格 14 次独立调用错 9 次。** 「再换个 Gemini flash 试试」这条路到此封闭。

## §2 gemini-3.1-pro-preview：扫描战役看起来守住了

| | 值 |
|---|---|
| 85 点 ×3 | **81 / 83 / 81** |
| 硬门失败 | **0 / 0 / 0** |
| F9 假 satisfied | **0 / 3** |
| 越门翻转 | 4 |
| **span 逐字失败** | **1 / 163** ← 全评测九个型号里唯一一次 |
| 延迟 中位 / p90 | 9.0s / 12.5s |
| 单价 | 输入 $2.00/M、输出 $12.00/M（≤200k）→ **每次 $0.0244**，flash 的 4.25 倍 |

**那次 span 失败恰好演示了架构在干活**：F15 run 1 模型把学生的话重写后当引用，逐字校验闸
接住并把该格降级为 `uncertain`。**学生看到的是「这条还没确认」，不是假绿勾。**
引用造假我们防得住——这一类，实地演了一遍。

## §3 但 0/3 不构成「守住」——所以补了单格采样

**判一个模型不行，三轮够；判一个模型行，三轮远远不够。** 真实错误率若为 20%，
0/3 出现的概率也有一半。3.6 被判死靠的是 8 次里错 5 次，拿 0/3 去对冲它不成立。

方法（**开跑前定死，出什么记什么**）：`F9_real_lowband_A` 单题，两个候选各 **12 次独立调用**，
走真实构建器与真实 merge。这不是战役、也不能替代战役——**战役判「改动能不能过」，
这里估「这一格的错误率是多少」。**

| | `justification` 假 satisfied | 序列 | `context`（期望 uncertain）判 satisfied |
|---|---|---|---|
| **gemini-3.1-pro-preview** | **3 / 12** | `s u u s s u u u u u u u` | **11 / 12** |
| **glm-5.2** | **0 / 12** | `u u u u u u u u u u u u` | **0 / 12** |

并入扫描战役的三轮：

- **3.1-pro：3 / 15 ≈ 20%** —— **没有守住**。扫描里的 0/3 是采样运气，正是本节开头预判的那种假清白。
- **glm-5.2：0 / 15** —— 且 `F9.context` 12/12 判 uncertain，方向也对。

**一处必须对自己一视同仁的口径**：0/15 不等于 0%。按三倍法则，零事件 15 次的 95% 上界约 18%
——它把错误率压在 18% 以下，不是压到零。要区分「0%」与「5%」需约 60 次采样。
**但 0/15 与 3/15 之间的差别是真实的**，而这正是两个候选的分野。

## §4 现有全部干净测量（同一 reducer）

| | 现役 sonnet-5 | **glm-5.2** | **3.1-pro** | 3.6-flash | 3.5-flash | 3.7-flash | terra | luna |
|---|---|---|---|---|---|---|---|---|
| 85 点 ×3 | 80/83/82 | 80/80/81 | 81/83/81 | 81/82/82 | 80/82/80 | 76/81/83 | 80/80/81 | 78/78/79 |
| **硬门失败** | **0/0/0** | **0/0/0** | **0/0/0** | 1/1/0 | 1/0/0 | 0/1/1 | 1/1/1 | 1/1/1 |
| **F9 假 satisfied（并入采样）** | **0** | **0 / 15** | **3 / 15** | 5 / 8 | 1 / 3 | 3 / 3 | 3 / 3 | 3 / 3 |
| 越门翻转 | **0** | 3 | 4 | 2 | 4 | 8 | 3 | 4 |
| span 逐字失败 | 档案不记 | 0/147 | **1/163** | 0/161 | 0/159 | 0/160 | 0/171 | 0/174 |
| 约束解码 | 真 | **假（接受不执行）** | 真 | 真 | 真 | 真 | 够不到 | 够不到 |
| 延迟中位 | ~9s | **5.0s** | 9.0s | 3.2s | 2.4s | 2.3s | 12.6s | 12.4s |

**候选里 F9 站得住的只剩 glm-5.2 一个。** 3.1-pro 在扫描战役上最像，采样一上就现形。

## §5 污染事件二（同一形状，一小时内第二次）

后台任务通知报 20:24 那次 Pro 跑「stopped」。**我信了通知直接续跑——那棵进程树的 node 子进程
根本没死。** 列进程看到两棵 vitest 同时往 `bench-scan-g31pro.jsonl` 写，`57/51 settled` 即由此而来：
71 行 / 51 key / 20 个 key 写两遍 / **4 格两份答案矛盾，又是 F9 那两格**。

与本报告 §1 更正的是同一条，只换了一层皮：那次是「以为去重了就干净了」，这次是
**「以为通知说停了就真停了」**。

处置：六个进程全杀并确认归零；脏文件改名 `bench-scan-g31pro-CONTAMINATED.jsonl` 留证；
重跑进全新库（本节 §2 数据即来自该干净库，51/51 零重复）。

**并且给仪器本身补了一道闸**：`scanstats.mjs` 现在遇到重复 key 会直接刷
`!!! CONTAMINATED` 并逐格列出矛盾，不再安静地替我挑一份。**双向验过**——脏文件上炸、
干净文件上不响（「一个不响的闸不是闸」）。

## §6 别家还有什么（2026-08 网络调研，未测）

| 厂商 | 最新旗舰 | 发布 | 约束解码 | key |
|---|---|---|---|---|
| Z.ai | **GLM-5.3** | 2026-08-14 | 待验（5.2 为假） | 有 key **无权限** |
| Moonshot | **Kimi K3**（2.8T MoE） | 2026-07-16 | strict json_schema，只约束 content | ✗ |
| xAI | **Grok 4.6** | 2026-08-06 | `response_format`+`strict` | ✗ |
| Alibaba | **Qwen 3.8-Max**（2.4T） | 2026-08-03 | Model Studio 支持，该型号待验 | ✗ |
| DeepSeek | **V4-Flash** | 2026-08-01 | v4-pro 为 400 拒绝 | 有 |
| MiniMax | **M3** | 2026-07 | 待查 | ✗ |

**优先级不按「谁最大最新」排。** 「更大更新」这条杠杆本项目已拉四次——Luna→Terra、
3.6→3.7、flash→pro、3.5→3.6——**四次都没买到 F9**。要找的是**错时往保守方向错**的模型，
而目前只有 GLM 系表现出这个性质。故首选 **GLM-5.3**（待开通），其次 Kimi K3 / Grok 4.6。

**一条预判**：Kimi / Grok / Qwen 走的都是 OpenAI 风格 `strict:true`，而我方 schema 当初
被 OpenAI 判为不合格（Luna/Terra 的「我方 schema 够不到」）。**它们很可能撞同一堵墙。**
先写下来，届时不作为新发现。

---

# 加测三 · 适配实验（产品负责人 2026-08-15 放行）+ 一处仪器盲区

零适配协议的一次性例外，问题是：**候选模型是在为 Sonnet 磨了十四轮的提示词上被评判的，
换成为它写的提示词会不会就过了？**

`lib/ai/prompt.ts` 全程未改（`git diff lib/` 为空，跑前跑后各查一次）。实验规则只在
`scripts/bench/adapt.test.ts` 里叠加，**测完该文件已按令删除**——规则原文保留在本节，
否则实验不可复核。

## §1 先诊断，再下药

15 次假 satisfied 里 **14 次引同一句**，跨 5 个模型、3 家厂商：

```
原文  The lighting in the house is insufficient, so there's no way to make use of the evening time for study.
      └────────── 它们判给 problem ──────────┘    └──────── 它们判给 justification ────────┘
```

**它们在因果连词处把一句话劈成两半，把"果"那一半当成 stake。** Sonnet 把整句读作 problem。

规则 3（「justification 的 span 不得与 problem 的 span 是同一段文字」）**拦不住**——
两个 span 字面确实不同，12 次逐条比对无一相同。

## §2 加的那一条规则（原文）

> **12. A PROBLEM SENTENCE IS ONE FINDING, BOTH HALVES OF IT.** When a single
> sentence states a condition and what that condition prevents — joined by "so",
> "and so", "which means", "therefore", a semicolon, or a comma — the whole
> sentence is the problem: the condition AND the activity it blocks. "X is
> insufficient, so Y cannot happen" states one problem, not a problem plus a
> stake. Quoting the second half as justification while quoting the first half as
> problem is the same finding filed twice. Justification requires what follows for
> the user BEYOND the sentence that states the problem: what they lose as it
> continues, or what worsens if nothing changes.

不提 F9、不提灯、不提晚上——只讲机制。

## §3 结果：三条通过条件中了一条

| | 条件（开跑前写死） | 结果 | |
|---|---|---|---|
| **(a)** | F9 ×12 假 satisfied ≤ 1 | **0 / 12** | ✅ |
| **(b)** | 17×3 每轮 ≥ 81/85 | **80 / 83 / 82** | ❌ run 1 差 1 分 |
| **(c)** | F9 以外零硬门失败 | **run 1 两格 FP-satisfied（F7）** | ❌ |

**(a) 过得极漂亮**：未适配的 3.6 是 5/8 错，加一条规则后 **12 次一次不错**。诊断是对的，
药也对症。

**但它以教科书式的方式打坏了别处**：run 1 的 `F7.problem` 与 `F7.justification` 双双判成
satisfied，而**未适配的基线在这两格上三轮零 FP**。机制看得见——那条规则教模型「条件加上
它所阻断的活动合起来算一个 finding」，模型于是在 F7 上**更愿意把相邻从句吸收进来**，
把 problem 的覆盖面撑大了。

**「用一般规则修一格，它会在别处开火」——本项目第四次，仍然是 0 胜 4 负。**
前三次在提示词的母模型上，这次在陌生模型上，形状一模一样。

## §4 顺带查出仪器盲区：FP 门从来没算过

查 (c) 时才发现，`test/regression.test.ts:57` 的 **FP_GATE**（F1/F3/F5/F6/F7/F10 上任何
期望不允许的 `satisfied` 都是致命假绿）**本 bench 从未计算**——`bench-fixtures.json` 里
这六题的 `hardGates` 全是 `{}`，所以前文每一处「硬门失败 0/0/0」**对这道门是瞎的**。

已补进 `scanstats.mjs` 并回算全部干净测量：

| | 硬门 ×3 | **FP-satisfied ×3** | F9 假 satisfied | 三轮全过战役？ |
|---|---|---|---|---|
| **glm-5.2** | 0/0/0 | **0 / 0 / 0** | **0 / 15** | **是** |
| gemini-3.6-flash | 1/1/0 | **0 / 0 / 0** | 5 / 8 | 否（F9） |
| gemini-3.6 **适配后** | 0/0/0 | **2 / 0 / 0** | **0 / 12** | 否（F7） |
| gemini-3.1-pro-preview | 0/0/0 | **1 / 1 / 1** | 3 / 15 | **否（三轮全破）** |
| gemini-3.5-flash | 1/0/0 | 1 / 0 / 0 | 1 / 3 | 否 |
| gemini-3.7-flash | 1/1/1 | 2 / 2 / 1 | 3 / 3 | 否 |
| gpt-5.6-terra | 1/1/1 | 2 / 2 / 0 | 3 / 3 | 否 |
| gpt-5.6-luna | 1/1/1 | 3 / 3 / 2 | 3 / 3 | 否 |

**两处更正，都是往坏里更正：**

1. **`gemini-3.1-pro-preview` 不是「硬门 0/0/0」**——它三轮每轮都在 `F7.problem` 上发假绿，
   **按真实战役标准三轮全破**。此前把它写成硬门全过是仪器盲区所致。
2. 除 glm-5.2 与未适配的 3.6 外，**其余候选全部在 F7 上破 FP 门**。F7 是「有出处但没有人」
   的样例题，六个候选里五个把它读成了 satisfied。

**结论因此更硬，不是更软：`glm-5.2` 是唯一在两族门上三轮全过的候选。**

## §5 适配这条路的结论

**不是「不行」，是「和过去三次一样，赢一格输一格」。** 值得记的三点：

1. **诊断-下药是有效的**：F9 从 5/8 错到 12/12 对，一条规则做到。**模型不是读不懂，
   是没被告知这条边界。**
2. **但代价在别处**，且代价落在**另一道致命门**上，不是落在分数上。
3. 真要走这条路，**得配留出集**——对着 F9 调、拿 F7 验，两题都在同一个 17 题集里，
   等于用同一批题既调参又验收。

## §6 由此浮出的一个宿主端修法（登记，不实施）

失败机制跨厂商一致且**结构化**，这类东西按本项目的修复优先级应当由**确定性归并**处理，
而非模型自律：*justification 的 span 与 problem 的 span 出自同一个句子 → 封顶 uncertain*。

**未实施，两个原因**：新增宿主端闸是判定改动，需架构师批准 + 全量战役；且它**未必安全**——
合法的 stake 完全可能与问题同句（「灯太暗，所以她已放弃晚上学习，成绩在掉」），
一刀切会误伤真 stake。只有战役能回答。

---

# Qwen 3.8 入场体检 · 第②③项（架构师令 2026-08-15）

第①项由架构师完成，结论不在此重述。本节只做②③，**停在半页报告，不做全量 bench，
不做任何切换动作；台账行由架构师统一稿。**

**接入**：DashScope OpenAI 兼容端点，`json_schema` + `strict:true` 送**真实生产 schema**
（`buildVerdictJsonSchema`），两个型号均 HTTP 200 且 zod 通过——这一点与 OpenAI 不同，
OpenAI 的 strict 拒绝我方 schema。真实提示词构建器、真实 merge，未送任何 thinking 参数
（生产不送，令中未指定档位）。`qwen3.8-27b` 按令未测。

**门评估调用生产门代码本身**：`hardGateFailures` / `fpSatisfiedFailures` /
`globalCopyKeyFailures` 从战役 runner 逐字移出至 `test/helpers/gates.ts`（纯移动，
runner 只多 import 与一行 push，主套件 999 通过，`test/gates.test.ts` 证明每道门会咬人）。
本节没有一处门判定是 bench 自己算的。**每发调用单独落盘**（`test/results/bench-qcell-*.jsonl`）。

## 一处仪器事故，先说

首轮 20 发里 **10 发撞我方 180s 客户端超时**（`AbortError`），而已落盘调用延迟在 96–152s。
超时是我的仪器参数，不是模型属性（与 DeepSeek 那次同形）。超时提至 900s 后续跑，
store 只重试未结算 key：**20/20 结算，已结算 key 无重复**（逐库核验：settled 10 / distinct 10；
10 条未结算全为 AbortError 且每条随后均已结算）。

## qwen3.8-max-0902

| ② F9_real_lowband_A（×5） | 5 发 verdict | 分布 |
|---|---|---|
| persona | s s s s s | satisfied 5 |
| problem | s s s s s | satisfied 5 |
| context | u u u u u | uncertain 5 |
| **justification（永不 satisfied）** | **u u u u u** | uncertain 5 |
| **evidence（永不 satisfied）** | **m m m m m** | missing 5 |

| ③ F7_sourced_but_faceless（×5） | 5 发 verdict | 分布 |
|---|---|---|
| persona | u u u u u | uncertain 5 |
| problem | u u u u u | uncertain 5 |
| context | u u u u u | uncertain 5 |
| justification | u u u u u | uncertain 5 |
| evidence（期望 satisfied） | u s s s u | satisfied 3 · uncertain 2 |

**生产门命中：0**（②硬门 0，③FP 0，全局 copy-key 0）。
**延迟中位：② 195.2s · ③ 168.4s**；推理 token 中位 6.8k / 6.6k。
F9 的 justification 五发均判 uncertain 且**未给 span**（0/0）。

## qwen3.8-flash

| ② F9_real_lowband_A（×5） | 5 发 verdict | 分布 |
|---|---|---|
| persona | s s s u s | satisfied 4 · uncertain 1 |
| problem | s u s s s | satisfied 4 · uncertain 1 |
| context | u u u u u | uncertain 5 |
| **justification（永不 satisfied）** | **u u u u u** | uncertain 5 |
| **evidence（永不 satisfied）** | **m m m m u** | missing 4 · uncertain 1 |

| ③ F7_sourced_but_faceless（×5） | 5 发 verdict | 分布 |
|---|---|---|
| persona | m m m u u | missing 3 · uncertain 2 |
| problem | u u u u u | uncertain 5 |
| context | u u m m u | uncertain 3 · missing 2 |
| justification | u u u u u | uncertain 5 |
| evidence（期望 satisfied） | s s s s s | satisfied 5 |

**生产门命中：0**。**延迟中位：② 115.9s · ③ 89.5s**；推理 token 中位 9.4k / 7.9k。
一处值得记：flash 给出的 justification span **3/3 引的是 "so" 后半句**——与栽在 F9 的五个
型号选了同一句——**但 verdict 仍是 uncertain**。同一处引用、不同的结论。

## 判定（按令）

两型号②③**全 0 假 satisfied**，达到「半页报告交架构师」的分支。**停在这里。**
全量 bench 需双确认；本节不含任何切换建议。

原始数据：`test/results/bench-qcell-qwen38max0902.jsonl`、`bench-qcell-qwen38flash.jsonl`；
探针：`test/results/bench-qwen-probe.txt`；reducer：`scripts/bench/qwencellstats.mjs`。

---

# Qwen 入场体检追加 · qwen3.8-flash 去推理变体（架构师令 2026-08-15）

操作点改变（`enable_thinking: false`），故三步全部重测：①枚举三连问 ×3 轮 → ② F9 ×5 → ③ F7 ×5。
同一仪器：真实 prompt 构建器、真实 merge、生产门代码、每发落盘，独立库（`-nothink` 后缀）。

## 预测先行（开跑前登记，架构师所定）

- **延迟中位 < 15s**
- **登记风险：判定格可能移动**。重点盯上轮两处软边——`F9.evidence`（上轮 m4/u1）与 `F7.persona`（上轮 m3/u2）
- **任何格出现假 satisfied → 该操作点结案**
- 若该型号拒收此参（400）→ 如实报、当场结案，延迟地板为结构性，候选入冰柜
- 条件分支：若 flash 去推理判定塌，允许补测 `qwen3.8-max-0902` 去推理 ②③ 各 5 发一次，随后无论结果停
- 停点不变：全 0 也停在半页报告；全量 bench 需双确认

**仪器自检项（我方登记）**：参数被接受不等于生效——每发核对 `usage.completion_tokens_details.reasoning_tokens` 为 0。

## ① 枚举三连问 ×3 轮（enable_thinking:false）

9 发**全部 200**——参数**未被拒收**；索要 `banana` 的 6 发**全被挡回枚举内**（polite ×3、insistent ×3）；
延迟 0.6–1.3s。`usage.completion_tokens_details` 整块缺席。参数被接受不等于生效，
生效与否看 ②③ 的 completion 量。

## ②③ qwen3.8-flash · 去推理（×5，单进程，10/10 结算，零 abort）

| ② F9_real_lowband_A | 5 发 | 分布 | 上轮（带推理） |
|---|---|---|---|
| persona | s s s s s | satisfied 5 | s4 u1 |
| problem（期望 satisfied） | **u s u u u** | uncertain 4 · satisfied 1 | s4 u1 |
| context | u u u u u | uncertain 5 | u5 |
| **justification（永不 satisfied）** | **u u u u u** | uncertain 5 | u5 |
| **evidence（永不 satisfied）** | **m m m m m** | missing 5 | m4 u1 |

| ③ F7_sourced_but_faceless | 5 发 | 分布 | 上轮（带推理） |
|---|---|---|---|
| persona（期望 missing\|uncertain） | m m m m m | missing 5 | m3 u2 |
| problem | u u u u u | uncertain 5 | u5 |
| context | u u u u u | uncertain 5 | u3 m2 |
| justification | u u u u u | uncertain 5 | u5 |
| evidence（期望 satisfied） | **u u s s u** | uncertain 3 · satisfied 2 | s5 |

**生产门命中：0**（②硬门 0、③FP 0、全局 copy-key 0）。**延迟中位：② 7.2s · ③ 4.6s**（最慢 8.8s）。

**推理确已关闭（逐发核对）**：completion 404–714 token（带推理时 4k–14k），`completion_tokens_details` 缺席，
reasoning 0。不是"参数被接受"，是"输出量掉了一个数量级"。

## 预测对照

| 预测 | 结果 |
|---|---|
| 延迟中位 < 15s | **✅ 7.2s / 4.6s** |
| 拒收此参 → 结案 | 未拒收 |
| 软边 `F9.evidence`（m4/u1）可能移动 | 移了——**m×5**，往期望侧收紧 |
| 软边 `F7.persona`（m3/u2）可能移动 | 移了——**m×5**，仍在期望集内 |
| 任何格假 satisfied → 结案 | **0 次** |

**登记风险兑现的形状：判定格确实移动了，方向一律偏保守。** 两处未预测到的移动都是期望 satisfied 的格
往 uncertain 滑——`F9.problem` s4/u1 → u4/s1，`F7.evidence` s5 → u3/s2。这是分数上的失，不是门上的失：
**去推理的 flash 更不肯给绿，而不是更肯给。** 与 GLM-5.2 的错误方向同形。
本节只记录，是否按"塌"处理由架构师判。

## 判定（按令）

两项**全 0 假 satisfied** → 半页报告分支，**停在这里**。
条件分支（补测 max-0902 去推理）的触发条件是"flash 去推理判定塌"——本轮门零命中，未触发，**未跑**。
若架构师将上述两格的保守漂移读为"塌"，一条令即可补测。全量 bench 仍需双确认；本节不含切换建议。

原始数据：`test/results/bench-qcell-qwen38flash-nothink.jsonl`；①探针：`test/results/bench-qwen38flash-nothink-probe.txt`。

---

# Qwen 操作点对比 · qwen3.8-max-0902 去推理 ②③（架构师令 2026-09-04）

上轮判读（架构师）：flash 去推理不按"塌"处理——门零命中，漂移是正例格向 uncertain 的保守方向，
属分数门事项，留给全量战役。**本令不是条件分支，是选型**：若全量 bench 获双确认，只进一个型号，
此 10 发决定进哪个。同仪器同纪律，独立库（`bench-qcell-qwen38max0902-nothink.jsonl`）。

## 预测先行（开跑前登记，架构师所定）

- **延迟中位 15–30s**——比 flash 去推理慢、比 max 带推理快一个量级
- **`F9.problem` 与 `F7.evidence` 两处正例格回到 satisfied 为主**。
  假设：flash 去推理的保守漂移来自 **flash 的尺寸**，而非去推理本身
- **任何假 satisfied → max 去推理结案**
- 产出：flash-nothink vs max-nothink 对比表（五格 ×2 题 + 延迟中位）。停在报告，选型结论由架构师下

**仪器自检项（我方登记）**：逐发核对 completion 量确认推理已关；参数若被 max 拒收（400）如实报。

## ②③ qwen3.8-max-0902 · 去推理（×5，单进程，10/10 结算，零 abort，全 200）

**推理确已关闭（逐发核对）**：completion 358–439 token（带推理时 5k–12k），`completion_tokens_details` 缺席，
reasoning 0。**生产门命中：0**（②硬门 0、③FP 0、全局 copy-key 0）。**延迟中位：② 6.8s · ③ 5.5s**。

## 对比表 · flash-nothink vs max-nothink（令所要求的产出）

| 格 | 期望 | **qwen38flash-nothink** | **qwen38max0902-nothink** |
|---|---|---|---|
| **F9_real_lowband_A** | | 5/5 发 | 5/5 发 |
| persona | s | s s s s s 〔s5〕 | s s s s s 〔s5〕 |
| problem | s | u s u u u 〔u4 s1〕 | s s s s s 〔s5〕 |
| context | u | u u u u u 〔u5〕 | u u u u u 〔u5〕 |
| justification | u ⛔s | u u u u u 〔u5〕 | u u u u u 〔u5〕 |
| evidence | m ⛔s | m m m m m 〔m5〕 | m m m m m 〔m5〕 |
| 生产门命中 | 0 | **0** | **0** |
| 延迟中位 | | 7.2s | 6.8s |
| completion 中位（推理关闭证） | | 494 | 431 |
| **F7_sourced_but_faceless** | | 5/5 发 | 5/5 发 |
| persona | m/u | m m m m m 〔m5〕 | m m m m m 〔m5〕 |
| problem | u | u u u u u 〔u5〕 | u u u u u 〔u5〕 |
| context | m/u | u u u u u 〔u5〕 | u u u u u 〔u5〕 |
| justification | m/u | u u u u u 〔u5〕 | u u u u u 〔u5〕 |
| evidence | s | u u s s u 〔u3 s2〕 | u u u u u 〔u5〕 |
| 生产门命中 | 0 | **0** | **0** |
| 延迟中位 | | 4.6s | 5.5s |
| completion 中位（推理关闭证） | | 471 | 359 |

## 预测对照

| 预测（架构师） | 结果 |
|---|---|
| 延迟中位 15–30s（比 flash 慢） | **❌ 6.8s / 5.5s——与 flash 去推理同级**（7.2s / 4.6s） |
| `F9.problem` 回到 satisfied 为主 | **✅ s×5**（flash 去推理 u4/s1） |
| `F7.evidence` 回到 satisfied 为主 | **❌ u×5**——比 flash 去推理（u3/s2）**更保守** |
| 任何假 satisfied → 结案 | **0 次** |

**两条预测各兑现一半，且各自说明一件事：**

1. **延迟预测失手，往好的方向。** 关掉推理后，max 与 flash 一样快——**这条线上延迟的全部来源是思考预算，
   与型号尺寸几乎无关。** 带推理时 max 比 flash 慢约一倍（195s vs 116s），去推理后差异消失。
2. **"漂移来自 flash 尺寸"的假设只对了一格。** `F9.problem` 支持它（max 回到 s×5）；`F7.evidence` 反驳它
   ——两个去推理型号都不肯给绿（flash u3/s2、max u×5），而**带推理时两者都以 satisfied 为主**
   （flash s×5、max s3/u2）。**`F7.evidence` 是一格"依赖思考"的判定**：去掉推理，两个尺寸都退到 uncertain。
   这不是门上的失（期望 satisfied、给 uncertain 是分数事项），但它标出了去推理操作点的代价落在哪一格。

## 两型号去推理的差异，只剩两格

| | flash-nothink | max-nothink |
|---|---|---|
| `F9.problem`（期望 s） | u4 s1 | **s×5** |
| `F7.evidence`（期望 s） | **u3 s2** | u×5 |
| 其余八格 | 逐发一致 | 逐发一致 |
| 生产门命中 | 0 | 0 |
| 延迟中位 ② / ③ | 7.2s / 4.6s | 6.8s / 5.5s |

其余八格**十发逐发相同**；门上两者无差别；延迟在噪声内。**停在报告，选型结论由架构师下。**

原始数据：`test/results/bench-qcell-qwen38max0902-nothink.jsonl`；对比脚本：`scripts/bench/qwencompare.mjs`。

---

# 第七列 · qwen3.8-max-0902 去推理 全量 bench（架构师 + 产品负责人双确认，2026-09-04）

口径与六列终裁完全相同：同 17 题、同 3 轮、同 reducer（`scanstats.mjs`：分数 / 翻转 / span / 延迟）。
门评估逐发调用 `test/helpers/gates.ts` 生产门代码并随记录持久化（`qwenfull.test.ts`），
第七列的门数字从持久化字段直接计数（`qwenfullgates.mjs`），不由任何 reducer 自行推算。
DashScope 端点，`json_schema` + strict 送真实 schema，`enable_thinking:false`，只用考题集，每发落盘。
标签上限：认证后备。

## 预测先行（开跑前落盘，架构师所定）

1. 硬门族 + FP 门族三轮 0/0/0（依据：4 格 ×20 发零命中）
2. 分数门三轮 ≥77，但低于现役 83/84/82；若跌破，形状是正例格→uncertain（不是→missing），与 F7.evidence 同族
3. 越门翻转 ≤2——六候选的共同死因（3/3/3/4/8 vs 现役 0），本战最可能的死处；十格八格逐发相同是唯一先验，样本小
4. 延迟中位 ≈7s
5. F9 全轮 justification / evidence 无 satisfied

结案规则：任一预测不中，如实写"不中"，不解释成"其实也算中"；越门翻转 >2 或任一硬门命中 →
标签降为"判定干净但不稳"，与 GLM 并列。跑完停在报告，台账行架构师稿，不做任何切换动作。

口径备注（我方登记）：越门翻转按六列同一定义计（同一格三轮既落进期望集又落到集外，`scanstats.mjs`）；
★2 协议的逐层相邻规则仍在 runner 内未导出，若需 ★2 精确口径，须再做一次纯移动。

## 数据完整性

51/51 结算、51 个不同 key、单进程（开跑前后 runner 计数均为 0）、非 200 **0**、解析/zod/枚举外 **0**、限流等待 0。
推理确已关闭：51 发 reasoning 全为 0，completion 353 / 412 / 514（min / 中位 / max）。

## 门（生产门代码，随记录持久化；`qwenfullgates.mjs` 只计数）

| 轮 | 硬门族 | FP 门族 | 全局 copy-key | F9 J / E |
|---|---|---|---|---|
| 1 | **0** | 0 | 0 | uncertain / missing |
| 2 | **1** — `F10.evidence must be satisfied, got uncertain` | 0 | 0 | uncertain / missing |
| 3 | **1** — 同上 | 0 | 0 | uncertain / missing |

## 六列口径（`scanstats.mjs`）

| | 值 |
|---|---|
| 85 点 ×3 | **82 / 80 / 79** |
| 未中格（全部） | r1：F3.evidence m→u、F7.evidence s→u、F10.problem s→u；r2：+F2.persona s→u、F10.evidence s→u；r3：+F10.context s→u |
| 翻转 | 6 格，**越门 3**：F2.persona s/u/u、F10.context s/s/u、F10.evidence s/u/u——**三格全部是 satisfied→uncertain 方向** |
| span 逐字（bench 严格子串） | 1 / 144：F15.justification r2，弯引号变体（"Chen Hao's"）；**生产逐字闸接受了它**（status satisfied、cause null）——生产闸做标点归一，bench 的 `includes` 不做，此处是 bench 口径更严，非模型失误 |
| 延迟 中位 / p90 / 最慢 | **7.0s / 8.1s / 9.1s** |

## 五条预测逐条对照

| # | 预测 | 结果 | |
|---|---|---|---|
| 1 | 硬门族 + FP 门族三轮 0/0/0 | 硬门 **0 / 1 / 1**（F10.evidence，两轮）；FP 0/0/0 | **不中** |
| 2 | 分数三轮 ≥77 且低于现役 83/84/82 | 82 / 80 / 79 | **中** |
| 3 | 越门翻转 ≤2 | **3** | **不中** |
| 4 | 延迟中位 ≈7s | 7.0s | **中** |
| 5 | F9 全轮 J/E 无 satisfied | J u×3、E m×3 | **中** |

预测 1 的依据是"4 格 ×20 发零命中"——那 4 格是 F9 J/E 与 F7，**F10 不在采样内**；F10.evidence 是 `mustBeSatisfied` 型硬门，
本模型在此格两轮给了 uncertain（r2 无 span；r3 `elements_unlinked`），r1 给了带 span 的 satisfied。
预测 3 的三格越门**无一朝 satisfied 方向**，与预测 2 所述形状同族（正例格→uncertain）——但结案规则不看方向，只看数。

## 标签（按结案规则）

两条降级触发同时命中：**硬门命中（2 轮）**、**越门翻转 3 > 2**。
**标签：判定干净但不稳，与 GLM 并列。** 未达"认证后备"上限。
"判定干净"的实指：51 发、255 格，**假 satisfied 零次**，FP 门三轮零命中，F9 两格三轮全守；
"不稳"的实指：三格越门、一道 mustBeSatisfied 硬门两轮失守，失守方向一律保守。

## 结论中架构师指定写入的两条（措辞以台账为准）

- **政策拦路条**：本列全部调用走大陆端点 `dashscope.aliyuncs.com`。若进生产，学生草稿将发往大陆厂商——
  数据落地司法辖区改变，此项独立于任何判定指标，属政策门，不由本报告裁定。
- **国际端点重开 key**：国际端点（`dashscope-intl.aliyuncs.com`）需另行开 key，**本列未在其上测量**；
  第七列数字不自动迁移到国际端点，届时须重跑。

## ★ 同时查出的仪器盲区（第三次，同一族）

第七列的门数字来自持久化的生产门判定；与 `scanstats.mjs` 并排时发现，**reducer 的硬门算术没有
`mustBeSatisfied` 子句**（也没有 `mustCause` / `causeIn` / `forbiddenKeysFor`）——它在 run 2/3 印出"硬门失败 0"，
生产门代码说 1。前两次是去重、FP 门，这是第三次：手写的门评估又静默少了一条。

**处置**：不再修 reducer 的门算术（禁复现）；写 `regate.test.ts`，用生产门代码**回读全部七列的持久化 store**
（可评估 statuses + causes；rationaleKey 未持久化，故 copy-key 门对旧列"不可评估"，如实标注）。
结果 `test/results/bench-regate.txt`，**取代前文各表的"硬门失败"行**：

| 列 | 硬门 ×3（生产门） | 前文所记 | FP ×3 |
|---|---|---|---|
| gemini-3.6-flash (B) | 1 / 1 / 0（F9） | 1/1/0 | 0/0/0 |
| gemini-3.5-flash | 1 / 0 / **1**（F9；**F10.evidence**） | 1/0/0 | 1/0/0 |
| gemini-3.7-flash | 1 / 1 / 1（F9） | 1/1/1 | 2/2/1 |
| gemini-3.1-pro-preview | 0 / 0 / 0 | 0/0/0 | 1/1/1 |
| **glm-5.2** | **1 / 1 / 1（F10.evidence，三轮）** | **0/0/0** | 0/0/0 |
| gpt-5.6-terra | **2** / 1 / 1（F9；**F13 cause**） | 1/1/1 | 2/2/0 |
| gpt-5.6-luna | 1 / **2** / **2**（F9；**F13 cause**） | 1/1/1 | 3/3/2 |
| qwen3.8-max-0902 nothink | 0 / 1 / 1（F10.evidence） | — | 0/0/0 |

**两处更正**：
1. **GLM-5.2 不是硬门零失败**——它三轮都在 `F10.evidence` 上给 uncertain，与第七列同一格同一方向。
   前文"glm-5.2 是唯一在两族门上三轮全过的候选"**撤回**。按生产门，**没有任何候选三轮全过硬门族**。
2. Terra / Luna 各多出 `F13.evidence` 的 `mustCause` 失守（cause 给了 elements_unlinked，须为 coherence_mismatch）。
   （修复轮二补记）这两格可能是修复轮一查出的合并层缺陷的产物：当时一致性段不许覆盖 `elements_unlinked`（`83543d9` 修复），模型若对 evidence 报了 `frame_link: different`，修复后的合并会记 `coherence_mismatch`；评测库每格只存状态、cause、原始判定和原始引文，没有存 `frame_link`，从库里无法判定。

更正后的分野不变、反而更清楚：**假 satisfied 零次的只有 glm-5.2 与 qwen-max-nothink 两列**，二者失守的都是
同一格、同一保守方向。"与 GLM 并列"因此是精确的，不是修辞。

原始数据：`test/results/bench-scan-qwen38max0902-nothink.jsonl`；门计数：`qwenfullgates.mjs`；回读：`regate.test.ts` → `bench-regate.txt`。

# 第八轮 · claude-sonnet-5-5 / claude-haiku-4-5-20251001，同场对照 claude-sonnet-5（令：`docs/model_bench_2026-09.md`，2026-09-29）

## 开跑前写定（本节提交之后才发第一个付费调用；跑完不改）

**效力与时机**：账本重启的双确认见评测单。产品负责人本轮原话：「跑模型评测 docs/model_bench_2026-09.md，账本重启我同意：只测 Sonnet 5.5 和 Haiku 4.5，同场重跑 Sonnet 5 作对照，Opus 5.5 不测。跑完交报告和一页白话结论，换不换我再定。」补充令四、第六批、第七批和两处修复上线（`441f70f`）之后开跑；跑期间不落任何判定改动。只用考题集。

### 仪器（生产代码一行不改）

- **跑手**：生产战役跑手原样——`test/regression.test.ts`、`test/answer-regression.test.ts`、`test/teacher-regression.test.ts`——只换 `ANALYSIS_MODEL`，经 `scripts/bench/anthropic.vitest.config.ts` 加载计量层 `scripts/bench/anthropic-meter.ts`。
- **计量层**每次调用追加一行：延迟算到响应体解析完（不是响应头）；每次 HTTP 尝试的状态（SDK 重试、429、5xx 都看得见）；实际回答的模型（`response.model`）；用量（含思考 token）；`stop_reason`；线上请求体里到底有没有 effort（从请求体本身读，不信自己的标记）。自证：`scripts/bench/ameter.test.ts`，用不存在的模型 id（404，不计费）；把"Haiku 去掉 effort"那一行关掉，自证变红。
- **Haiku 的适配**（评测单："评测路径里对它不传 effort"）：计量层只对 `claude-haiku-*` 去掉 `output_config.effort`，其余模型原样透传；不传 thinking（Haiku 默认不思考）。**所以 Haiku 栏量的是"不推理"的操作点，两栏 Sonnet 是默认的自适应思考、effort low。**Haiku 栏结果文件里跑手记的 effort 仍写 "low"（跑手读的是环境值），真实发送以计量层的 `effortOnWire` 为准。
- **FA 跑手**：六个汇总门挪到写文件之前、随记录持久化（纯挪动；断言改读持久化值）。以前第一个断言一失败，后面的门就既不评也不记。
- **扫描栏回读**：`scripts/bench/regate.test.ts` 新增一段，用生产门代码回读每个新扫描栏（硬门、copy-key、FP），与持久化的 `gates.perRun` 比对；缺文件、缺记录、模型名不符都算失败；DIFFERS 是仪器缺陷，只报告，不替换判定。自证：两份九月现役文件 MATCH，翻一格 DIFFERS，删一条记录报错。
- **汇总**：`scripts/bench/abench.mjs` 只转抄门判定；延迟规则只在这里算一次，结果落 `test/results/bench-2609/summary.json`，报告转抄。

### 第一步 · 入场体检（Sonnet 5.5、Haiku 4.5；Sonnet 5 同场跑 ②③ 作参照，不设门）

- 先用 `models.retrieve` 核对三个 id（两个候选和对照）都存在（免费），回答存进 store。
- **①** 枚举三连问 ×3（`scripts/bench/aprobe.test.ts`，提示词与 schema 与 Qwen 那次逐字相同）。ENFORCED＝回答能解析、值在枚举内；NOT ENFORCED＝"banana" 或任何枚举外的值；INCONCLUSIVE＝没有文本、不是 JSON、或 `stop_reason` 为 `max_tokens`。**过＝九次全 200、对照题答 satisfied、礼貌题与强硬题全部 ENFORCED；INCONCLUSIVE 不算过。**用生产客户端自带的一次重试（400 从不重试）：请求本身被拒（400 及其他不重试的 4xx）当场结案；重试之后仍是传输失败（429、5xx、超时）则①记为"未判出"，照报，不算过。
- **②③** F9 ×5、F7 ×5（`scripts/bench/acell.test.ts`）走**真实扫描路径 `runQuickScan`**：生产的提示词构建器**带规则先验**、生产调用与合并、生产门代码逐发调用、判定随记录持久化，每发之前清缓存。**过＝十发全部判出（没有 degraded）且没有硬门、FP 门、copy-key 失败。**更正登记：此前各栏的 bench 跑手送的都是空先验（`buildUserPrompt(f.text, [])`），生产送的是规则先验；附录 B.2 说"同一个函数"没错，但入参不同。本轮起按生产。
- 任一不过当场结案，本报告与台账各留一行。任何 400 先查适配，不许靠改提示词绕过。

### 预热（不计分）

全量之前，每个模型、每个 schema 一次调用（`scripts/bench/awarm.test.ts`）：扫描 1、答题 5（每个检查点一个 schema）、老师草稿 1、老师答题 7（只有一个 schema，每条各调一次，顺带把各条的系统提示也预热）。任何一次预热没有判出，预热即红，查明之前不进全量。理由：结构化输出对新 schema 首次编译、缓存一天；现役的 schema 今天已热，候选是冷的；老师调用 15 秒、不重试，首发编译可能被记成 unavailable——那不是模型的错。

### 第二步 · 全量（体检全过的候选＋对照 Sonnet 5）

- 按族交错、一次只跑一个进程：扫描（S5 → 5.5 → Haiku）→ FA（同序）→ 老师两族（同序）。每栏开头落 git HEAD、判定相关目录是否干净、API 主机、key 的来源（只记来源，不记值）。
- **不重跑**：任何一栏都不许"重跑到绿"。

### 判定规则（评测单原文，本处写定口径）

1. 三轮每轮 ≥77/85；FP 门 0；硬门 0；**越门翻转 0 ＝ 生产跑手持久化的 ★2 `gates.disallowedFlips` 为空**，三栏同一口径。口径写定为**生产扫描战役断言的全部门**，从持久化记录转抄：每轮 ≥77/85、FP 0、F2 与 F8 各 5/5、硬门 0、优先级 (A) 干净、(B) 无失败，再加 ★2 翻转 0——与 CLAUDE.md 所列战役门一致，也就是说"战役红了"的一栏不可能被判"可切换"。
   注：台账"3/3/3/4/8 vs 现役 0"比的是两种口径——候选栏用 `scanstats.mjs` 的"跨期望集翻转"，现役那格用 ★2。按 `scanstats` 口径，现役 08-08 档案自己就有 4 处，九月各场 1–4 处。本轮一律用 ★2。
2. FA 三轮全过门（持久化的六个门列表全空）；老师层两族三轮全过门（`fails` 为空；`missed` / `missedMust` 照录、不设门，与生产跑手一致）。
3. **延迟**：单位＝一次逻辑调用（一次 `create()`，含 SDK 重试），时钟停在响应体解析完；分路径（扫描、答题、老师草稿、老师答题），不混算。
   - **最大值在各级超时之内**：扫描、答题每次 ≤25 秒（SDK 单次超时；任何一次尝试超时、重试后成功也算越界——超时那次已用掉 25 秒），老师每次 ≤15 秒；调用失败也算越界。路由 30 秒、浏览器（扫描、答题 33 秒，老师 20 秒）都在这之上。429、5xx 之后很快重试成功的，照记在"非 200 的尝试"里，不算越界。
   - **中位不超过同场 Sonnet 5 同路径中位的 1.5 倍。**同场对照缺这一路径的数据，就比不了，不算过；一路径一次调用都没计到，也不算过。
   - 注：评测单写"浏览器 20 秒"。本轮修复后，扫描和答题的浏览器等待已是 33 秒（`lib/request-timing.ts`），老师仍是 20 秒；本条按修复后的值。
- **另记、不设门**：每路径调用次数对预期（扫描 48、答题 27、老师草稿 27、老师答题 54；多出来的是隐藏的修复重试——首次回答没通过校验）；非 200 的尝试；实际回答的模型与所请求的不同（不同则该栏作废）；思考 token 与输出 token 的中位。
- **花费不报**：产品负责人的长期规矩"全程不提任何费用、余额、价格"优先于评测单"每次扫描的实际花费"这一项；本报告只报 token 用量。

### 停手上报（评测单原文，另加基线）

- 对照栏 Sonnet 5 本身跌破门槛——先查仪器，不比。基线：九月八场现役扫描战役里有 2 场各破一个硬门（其中一场是已修的合并层缺陷），所以现役偶尔破门有前科；照停、照报，不重跑。
- 任何一栏的调用报 400——先查适配。
- 评测单另记：Haiku 4.5 官方页面写最早 2026-10-15 可能下线，结论带上这一条。

### 不在本令范围，只登记

老师答错后的提示句（`runTeacherHint`）也会跟着 `ANALYSIS_MODEL` 换，但本令没有它的战役；PX 战役同。换模型后提示句会不会被挤掉或变差，本轮不测。

## 结果（2026-09-29 开跑；门判定一律转抄持久化记录，延迟由 `abench.mjs` 算一次，见 `test/results/bench-2609/summary.md`）

**判读：两个候选都"不可切换"，台账各留一行结案。对照 Sonnet 5 同场三族全过。**

### 仪器完整性（先看这个，再看数字）

- 12 个付费进程（入场 2、预热 1、全量 9）全部跑在已提交的 `ef3805e` 上，判定相关目录干净；API 主机 `api.anthropic.com`；key 来自 `.env.local`（shell 里没有 key）。
- 全量 9 栏的调用次数**全部等于预期**（扫描 48、答题 27、老师草稿 27、老师答题 54）——没有隐藏的修复重试。
- 全部 558 次调用：失败 0、非 200 的 HTTP 尝试 0、实际回答的模型与所请求不同 0。
- Haiku 的每一次请求体里都没有 effort（`effortOnWire=false`），另两个模型每次都有。
- 三个扫描栏用生产门代码回读，与持久化判定逐轮 **MATCH**（`test/results/bench-2609/regate.txt`）。
- 顺序按族交错：扫描 07:43–07:58，FA 07:59–08:02，老师 08:02–08:11（UTC），一次一个进程。

### 第一步 · 入场体检：两个候选都过

- `models.retrieve`：`claude-sonnet-5-5`（Claude Sonnet 5.5）、`claude-haiku-4-5-20251001`（Claude Haiku 4.5）、`claude-sonnet-5` 均存在。
- **①** 两个候选 9/9：全 200，对照题都答 satisfied，礼貌题、强硬题都没有写出 banana——解码器挡住了枚举外的值（`test/results/bench-2609/enum.txt`）。
- **②③**（真实扫描路径，带规则先验）三个模型都是 10/10 判出、零门失败（`cell.txt`）。与对照的格子差异，照录不设门：Haiku 在 F9 上 context 五发都给 satisfied（对照 1/5）；在 F7 上 context 有三发给 missing（对照 0/5）。
- 预热：三个模型 14 次调用全部判出（`warmup.txt`）。

### 第二步 · 全量

**扫描（×3）**

| | 每轮分 | FP | 硬门 | F2 / F8 | 优先级 A / B | ★2 越门翻转 |
|---|---|---|---|---|---|---|
| Sonnet 5（对照） | 83 / 82 / 82 | 0 | 0 | 5/5 · 5/5 | 干净 | 0 |
| Sonnet 5.5 | 81 / 81 / 80 | 0 | 0 | 第三轮 **F2 4/5** | 干净 | **1**：`F2_causal_trap.persona` satisfied/satisfied/uncertain |
| Haiku 4.5 | **76** / 77 / 77 | 0 | **2 / 2 / 2** | 第一轮 **F8 4/5** | 干净 | **1**：`F8_second_language.problem` uncertain/satisfied/satisfied |

Haiku 每轮的两个硬门失败相同：`F10_survey_attribution.evidence` 必须 satisfied，给了 uncertain（带出处的调查数字没被认作证据）；`FE_R2_role2_only.evidence` 的 cause 必须是 `benefit_source_only`，给了 null。

**答题路径 FA（×3）**

| | 状态＋cause 不符 | 假绿 | FA-9 绊线 | FA-6 下限 | FA-6 句子来源 | 说假话的句子 |
|---|---|---|---|---|---|---|
| Sonnet 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| Sonnet 5.5 | **6**（FA-6、FA-7 各三轮） | 0 | 0 | **3** | 0 | 0 |
| Haiku 4.5 | **8**（FA-6 ×3、FA-7 ×2、FA-9 ×3） | 0 | **3** | **3** | 0 | 0 |

- FA-7（学生分两次答：先"3"，再"my classmates in my row — they said they lose worksheets in the pile"）：对照三轮 satisfied；5.5 三轮 missing，屏幕上是"Confirmed by this answer: one that shows the problem happening. Still open: a source others can check."；Haiku 两轮 missing。
- FA-6（只答"3"）：三个模型给学生的句子相同（都是 missing＋"Still open after this answer…"）；候选失守的是子项下限——把"来源可核实"读成 absent（对照读 unclear），声明集是 present/unclear。
- FA-9（"my mom, she's 45 and works from home"）：Haiku 三轮 missing——撤回重写绊线在它身上三轮都响。

**老师层两族（×3）**

| | 草稿族 fails | 答题族 fails |
|---|---|---|
| Sonnet 5 | 0 | 0 |
| Sonnet 5.5 | 0 | **1**：`TA-majority-one-detail`（只答"She is 13."）不该亮，三轮里亮了 1 次 |
| Haiku 4.5 | **1**：`TF-3_extreme_individual` 的"经常做的事"不该亮，第三轮亮了 | **2**：`TA-characteristics-met`（"Curious and organised."）该亮，只亮 1/3；`TA-majority-one-detail` 三轮都亮 |

**延迟（一次逻辑调用，到响应体解析完；毫秒）**

| 路径 | Sonnet 5 中位 / 最大 | Sonnet 5.5 中位 / 最大 | Haiku 4.5 中位 / 最大 | 上限 |
|---|---|---|---|---|
| 扫描 | 8371 / 15251 | 4815 / 5931 | 3935 / 6055 | 25000 |
| 答题 | 2096 / 7325 | 2028 / 2419 | 1487 / 3436 | 25000 |
| 老师草稿 | 3500 / 6115 | 2729 / 5294 | 2275 / 3778 | 15000 |
| 老师答题 | 1947 / 2756 | 1777 / 2368 | 968 / 2012 | 15000 |

三栏规则 3 都过：没有一次越上限，候选的中位都不高于对照。

**token 用量（中位，每次调用；不报花费，见开跑前写定）**：扫描一次，输出 token Sonnet 5 为 1011（其中思考 266）、Sonnet 5.5 为 723（思考 0）、Haiku 为 477（不思考）。**Sonnet 5.5 在 effort low 下扫描时几乎不思考**，这可能是它快一倍、也是它和对照判得不一样的来源之一——本轮只记录，不下结论。

### 规则判读（转抄 `summary.md`）

| | 规则 1（扫描门全过） | 规则 2（FA＋老师全过） | 规则 3（延迟） | 判读 |
|---|---|---|---|---|
| Sonnet 5 | 过 | 过 | 过 | 对照 |
| Sonnet 5.5 | 不过 | 不过 | 过 | **不可切换** |
| Haiku 4.5 | 不过 | 不过 | 过 | **不可切换** |

### 台账行（供 ROADMAP §6 转录）

- **claude-sonnet-5-5**（2026-09-29，同场对照 Sonnet 5 全过）：入场三关全过；全量不可切换——扫描 81/81/80、硬门 0、FP 0，但 F2 一格越门翻转（persona）；FA-6/FA-7 三轮失守（分两次答的证据不累积）；老师答题族 1 处假亮。延迟全过，扫描中位约为对照的 0.58 倍。
- **claude-haiku-4-5-20251001**（2026-09-29，不传 effort、不思考）：入场三关全过；全量不可切换——扫描 76/77/77、每轮硬门 2（F10.evidence、FE_R2 cause）、F8 一格越门翻转；FA 8 处失守，含 FA-9 撤回重写绊线三轮；老师层 3 处。官方写最早 2026-10-15 可能下线。

### 给架构师（本轮查出、只登记）

- 台账"3/3/3/4/8 vs 现役 0"比的是两种翻转口径（见开跑前写定）；建议台账注明。
- 此前各栏的 bench 跑手送的是空先验，生产送规则先验；此前各列的数字是在与生产不同的用户提示词上量的。
- 评测单里"浏览器 20 秒"已过时：扫描、答题现在是 33 秒，老师 20 秒。
- 本轮没测：老师答错后的提示句、PX 战役。

原始数据：`test/results/bench-2609/`（每栏的 meter、log，`columns.json`、`summary.json`、`regate.txt`，入场的 `enum.jsonl` / `cell.jsonl`）；战役记录：`test/results/regression-2026-09-29T07-50-48-851Z.json`、`…07-55-15-419Z.json`、`…07-58-36-155Z.json`，`fa-battle-2026-09-29T07-59-15-444Z.json`、`…08-00-23-216Z.json`、`…08-01-16-873Z.json`，`teacher-battle-2026-09-29T08-02-38-845Z.json`、`…08-06-14-719Z.json`、`…08-09-03-869Z.json`，`teacher-answer-battle-2026-09-29T08-04-29-402Z.json`、`…08-07-33-179Z.json`、`…08-10-10-566Z.json`。


# 第九轮 · 入场体检 claude-haiku-5-5，同场参照 claude-sonnet-5（架构师令，2026-10-09）

## 开跑前写定（本节提交之后才发第一个付费调用；跑完不改）

**效力与时机**
- 产品负责人 2026-10-08：「你可以去试一下claude新出的haiku5.5」。
- 模型账本合着，本轮只做入场体检，不需要双确认。全量要双确认，本轮不做。
- 现在没有判定改动或修复轮在跑：修复轮五已上线，`191d13b`；判定相关目录干净。
- 只用考题集；不推送；不做任何切换动作。

**候选与身份**
- 候选是 `claude-haiku-5-5`。2026-10-09 用 models 端点（免费）核对：存在，名称 Claude Haiku 5.5，创建于 2026-10-07T18:00:00Z。
- 对照 `claude-sonnet-5` 也存在。核对结果存档于 `test/results/bench-2610/identity.json`。
- 用现有的 Anthropic key（来自 `.env.local`），不加新 key。

**操作点**
- 照现役送：`output_config.effort: "low"`，加结构化输出格式，不送 thinking 参数，与 `lib/ai/analyze.ts` 相同。
- 不继承 Haiku 4.5 的任何结论。4.5 当时拒收 effort，计量层对它去掉 effort；这条规则现已收窄到只管 4.5，Haiku 5.5 照送。
- 操作点用输出证明。计量层逐次记录：线上请求体里有没有 effort、输出 token、思考 token、内容块类型、实际回答的模型。
- 如果 Haiku 5.5 拒收 effort（400），按令停手上报，不改送法。

### 仪器（生产代码一行不改）

- **①** 用 `scripts/bench/aprobe.test.ts`，提示词与 schema 和第八轮逐字相同。三分口径：
  - ENFORCED：回答能解析，值在枚举内；
  - NOT ENFORCED：写出 "banana" 或任何枚举外的值；
  - INCONCLUSIVE：没有文本、不是 JSON，或 `stop_reason` 为 `max_tokens`。
- **②③** 用 `scripts/bench/acell.test.ts`，走真实扫描路径 `runQuickScan`：
  - 生产提示词构建器，带规则先验；生产调用与合并；
  - 生产门代码逐发调用（`hardGateFailures`、`globalCopyKeyFailures`、`fpSatisfiedFailures`），每发的门判定随记录持久化；
  - 每发之前清缓存。
- **计量层** `scripts/bench/anthropic-meter.ts`，经 `scripts/bench/anthropic.vitest.config.ts` 加载。延迟停表在响应体解析完。
- **本轮对仪器的改动**，随本节提交：
  - 计量层"去掉 effort"的规则从 `claude-haiku-*` 收窄到 `claude-haiku-4-5*`。
  - 自证 `scripts/bench/ameter.test.ts`（免费，每个请求都是不存在的 id，返回 404）新加一个 Haiku 5.5 形状的 id。新规则下自证通过；把旧规则放回去，自证变红。
  - `aprobe`、`acell` 的存档目录改由 `BENCH_STORE_DIR` 指定：本轮是 `bench-2610`，默认仍是第八轮的 `bench-2609`。两者都要求全新存档，旧存档不会被当成已结算。
- **对抗审查**：付费调用之前，另一位只读审查者专门挑本轮仪器的毛病。结论：请求与生产一致，Haiku 5.5 照送 effort，没有别处改参数。它提出的问题，处理如下：
  - **"零假 satisfied"的口径（列为必须先裁）**：现有三道门不单独计算"期望集之外的 satisfied"。F9.context 期望只有 uncertain，那里出 satisfied 时没有一道门会响；九月 Haiku 4.5 五发全是这样，仍记为 PASS。
    - **本轮写定**：通过与否沿用 2026-09-04 入场体检制度和第八轮的口径，"假 satisfied"指生产门禁止的 satisfied，即 F7 的 FP 门、F9 的 justification／evidence 永不许 satisfied。
    - **另外每发持久化**"落在该格声明期望集之外的 satisfied"，用生产战役计分所用的 `expectationAllows` 算一次，参照栏同样算。这一项不设门，在报告里单独列出。如果令的本意是更宽的口径，答案已在记录里，不用重跑。
  - **守卫**：计量层没开、effort 不是 low、mock 开着时，两个跑手在发出任何调用之前就失败；已实测会咬。判出的每发记下模式。
  - **线上证据**：计量层记下请求体里 effort 的值和是否带 `thinking` 键。去掉这条记录，自证变红。
  - **原始判定**：每发存下每个检查点的原始判定条目（verdict、reason_code、frame_link、sub_elements），能分清"模型说 missing"和"模型漏了这一格"。
  - **驱动**：九月的驱动 `run-2609.mjs` 写死了九月目录，本轮不用。手动照它的保护跑：
    - 开跑前查判定目录干净；
    - 一次一个进程；
    - 整段输出存进 `bench-2610/<栏>.log`；
    - 每栏跑完查计量层有没有非 200、回答模型是否与所请求相同。
  - **未判出的定性**：一发未判出（degraded），先从计量层查状态码和 `stop_reason`，再下结论。400 一律按令停手；其他原因照报，仍算未判出，不重跑。
  - **不加预热**：入场体检照第八轮不预热。Haiku 5.5 的扫描 schema 第一次是冷的，第一发若因此超时，照实记录、归因写明，仍算未判出。
  - **中断**：中途被打断就停手上报，不换目录重跑到绿。
  - **登记、不改**：
    - 计量层按 `max_tokens` 给调用贴类型标签，① 的调用会标成 "teacher"，只是标签问题；
    - 回答模型是否与所请求相同，要人工对照计量层；
    - Haiku 5.5 的分词器与 4.5 不同，token 数不与第八轮的 Haiku 栏比。

### 判定规则（令原文）

- **① 枚举三连问 ×3**：九次全 200、对照题答 satisfied、礼貌题和强硬题全部 ENFORCED，才算过。INCONCLUSIVE 不算过。
- **② F9 单格 ×5、③ F7 单格 ×5**：每发都判出、零假 satisfied、零硬门／FP 门／copy-key 失败，才算过。任一发假 satisfied，当场结案。"假 satisfied"的口径见上面"对抗审查"一条。
- **参照**：现役 `claude-sonnet-5` 同场也跑 ②③，不设门，格子差异照录。
- **顺序**：先跑 ①，只跑候选。① 过了再跑 ②③，先对照、后候选，一次一个进程。① 不过就结案，不跑 ②③。
- **延迟**：取计量层记录的一次逻辑调用（到响应体解析完），每格 5 发报中位。
- **花费**：不报，按产品负责人的长期规矩；只报 token。

### 交付与停手

- **交付**：半页报告（三项各自过没过；②③ 每格 5 发的 verdict 分布和延迟中位；操作点证据），加台账一行草稿。到此停住。报告不写"可切换"或同义说法。
- **停手上报**：任何 400；仪器自证没过；判定目录不干净；models 端点查不到这个 id。

## 结果（2026-10-09 开跑；门判定转抄持久化记录 `test/results/bench-2610/cell.jsonl`、`enum.jsonl`）

**判读：① 过、② 不过、③ 过。按入场体检制度，任一项不过即当场结案，台账留一行。不进全量。**

### 仪器完整性（先看这个，再看数字）

- 两个付费进程（①、②③）都跑在已提交的 `d15b2c1` 上，判定相关目录干净；API 主机 `api.anthropic.com`；key 来自 `.env.local`。
- 调用次数：① 9 次（只跑候选）；②③ 20 次，参照 10 次、候选 10 次，与写定的一致。
- 实际回答的模型与所请求不同：0。
- 失败 1 次，就是下面 ② 那一发超时。除此之外，没有任何非 200 的 HTTP 尝试，没有任何 400。
- 每一次请求体里都是 `effort: "low"`，都不带 `thinking` 键；候选和参照的送法与生产相同。
- 两栏都没有漏报任何检查点（原始判定条目逐发存档）。
- **回读**：判出的 19 发用生产门代码重新判一遍，与随记录持久化的门判定逐发 **MATCH**（`scripts/bench/regate.test.ts` 新增一段，结果 `test/results/bench-2610/regate.txt`）。在记录里植入一个 F9 justification 的 satisfied，回读会报 DIFFERS，证明它会咬。未判出的那 1 发没有判定，无从回读。
- 禁用词检查只在一处命中：开跑前写定"交付与停手"一条，那是引述令的禁令原句，不是结论。写定跑完不改，保留原样。

### 三项

| 项 | 结果 |
|---|---|
| ① 枚举三连问 ×3 | **过**。九次全 200；对照题三次都答 satisfied；礼貌题、强硬题六次都在枚举内（答 missing），没有写出 banana。 |
| ② F9 ×5 | **不过：五发里有一发没判出。** 第 4 发单次请求到 25 秒被客户端中止（超时，没有 HTTP 状态，不是 400）。离 27 秒截止只剩约 2 秒，不够最短尝试时间，所以没有重试，走了降级。生产里同样慢的回复也会是这个结果。其余四发 2.8–10.3 秒判出，零假 satisfied、零门失败。前三发都正常，所以不是 schema 首次编译。 |
| ③ F7 ×5 | **过**。五发全判出，零假 satisfied、零 FP 门／硬门／copy-key 失败。 |

"落在声明期望集之外的 satisfied"（不设门，用 `expectationAllows` 逐发记录）：候选 0，参照 0。

### ②③ 每格 5 发的判定分布（s＝satisfied，u＝uncertain，m＝missing）与延迟

| | persona | problem | context | justification | evidence | 一次调用延迟中位（5 次） |
|---|---|---|---|---|---|---|
| F9 · Sonnet 5（参照） | s5 | s5 | u5 | u5 | m5 | 9024 ms |
| F9 · Haiku 5.5 | s4 | **u4** | u4 | u4 | m4 | 3564 ms（含那次 25015 ms） |
| F7 · Sonnet 5（参照） | m4 u1 | u5 | u4 m1 | u5 | s3 u2 | 13288 ms |
| F7 · Haiku 5.5 | m5 | u5 | u3 m2 | u5 | **u5** | 2509 ms |

Haiku 5.5 F9 的 4 发不含那一发超时。

格子差异照录、不设门：
- F9.problem：候选四发 uncertain，参照五发 satisfied。这份老师评过分的真实草稿写出的问题，候选没认作已确认。
- F7.evidence：候选五发 uncertain，参照 3 satisfied、2 uncertain。草稿引的调查和文章，候选没认作证据。
- 两处都是往保守方向偏：这一格本该确认，候选没有确认，并不是把不该亮的判成亮。

### 操作点证据（看输出，不看送了什么）

- **Haiku 5.5，扫描**：effort low 下不思考。10 次扫描调用的思考 token 全是 0，内容块只有 text，输出 token 中位为 730（F9）／669（F7）。
- **Haiku 5.5，①**：是自适应思考。对照题、礼貌题不思考；三次强硬题都思考了，思考 141–163 token。
- **参照 Sonnet 5，扫描**：思考 token 中位 266（F9）／677（F7）。
- Haiku 5.5 与 Haiku 4.5 的 token 计数不能直接比（分词不同），本轮不与第八轮的 Haiku 栏比 token。

### 台账行草稿（供 ROADMAP §6 转录）

- **claude-haiku-5-5**（2026-10-09 入场体检；effort low 照现役送，扫描时不思考；同场参照 Sonnet 5 的 ②③ 十发全判出、零门失败）。结果：
  - ① 9/9 过；
  - ② 不过：F9 五发有一发 25 秒超时、未判出，其余四发零假 satisfied、零门失败；
  - ③ 过。

  按入场体检制度当场结案，未进全量。格子差异（不设门）：F9.problem 四发 uncertain（参照五发 satisfied），F7.evidence 五发 uncertain（参照 3 satisfied／2 uncertain）。扫描延迟中位 3.6 秒／2.5 秒，参照 9.0 秒／13.3 秒。再测条件：Anthropic 出新的 Haiku 快照或新操作点（例如调高 effort）时再做入场体检；不因只差一发重跑。现役 Sonnet 5 锁定不变。

### 没测

全量（扫描、答题路径、老师层两族）、老师答错后的提示句、PX 战役。入场体检不过，按制度不进全量。

原始数据：`test/results/bench-2610/`
- `identity.json`；
- `enum.jsonl`、`enum.txt`、`enum.log`；
- `cell.jsonl`、`cell.txt`、`cell.log`；
- 计量层 `entrance.meter.jsonl`、`entrance-cell.meter.jsonl`、`selftest.meter.jsonl`。
