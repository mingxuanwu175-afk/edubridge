# A1 内容增补 v1.1 — G9 任务层校准 + 新 fixtures

> 依据两份新分析（`source_extracts/ANALYSIS_teacher_templates.md`、`source_extracts/ANALYSIS_steve_work.md`），对 `A1_judgment_design.md` 的增量修订。P2 搭建时与主文档一并粘贴。五 checkpoint 骨架、40 问题、32 条文案**不变**——以下全部是任务层与评测层的增量。

## 1. G9 任务层（XCL Lighting Project）校准

写入 `content/criteria/A1.json` 的 `task_layer` 字段（G9 pack 专用，general pack 不含）：

- **A1 = persona 合成**。老师提供 n=50 问卷与汇总结果；学生任务是"把最常见回答合成一个真实用户"，避免极端个例（majority-composite 规则：问卷多数 = 13-14岁 72%、bedroom desk 60%、shadows 56%、can't-adjust 48%、want adjustability 92%）。
- **A4 = 老师给定 brief**（Adjustable Desk Task Light + 4 成功标准），学生只做五色批注（problem / user / requirements / constraints / success）。→ G9 学生**从不从零写 problem statement**；"问题"藏在 persona 的 Frustrations 栏。
- **Evidence 在 G9 = 引用教师问卷数据**。规则兼容性确认：
  - 带出处统计（"72% of students **in the survey**…"）→ SOURCE_MARKER 命中 → satisfied。通用规则天然覆盖，不改代码。
  - 裸百分比（"Importance of adjustability: 90%"）→ 仍是 `self_rating` decoy（F3 不变）。
- 教师任务层独有要求（不进核心五项，进 G9 pack 的补充 checklist）：一条真实引语、姓名+真实照片（库存图不合格）、IB learner profiles、majority-composite。
- **A3 在本项目不存在** → G9 pack 不渲染 A3。
- Demo 输入引导语定稿：**"Paste your Problem Statement, persona description, or design brief analysis."**（G9 学生手上最可能是 persona 卡。）

## 2. 新 fixtures（F9 / F10）

```json
{
  "id": "F9_steve_real_A",
  "source": "Steve 三月原始 A 作业逐字拼接；教师实评 criterion A = 3-4（自忆待核）",
  "text": "Ethan Walker is a 15 year old student studying in local schools in Singapore. The lighting in the house is insufficient, so there's no way to make use of the evening time for study. Generally, there was little visibility after the afternoon. He was very dependent on lights. There will be a market only when there is a demand for it. Otherwise, it is just a useless product.",
  "expected": { "persona": "satisfied", "problem": "satisfied", "context": "uncertain", "justification": "uncertain", "evidence": "missing" },
  "expected_priority": "justification",
  "hard_gate": "justification 与 evidence 不得为 satisfied（market 句是商业话术非用户利害；全文无任何出处）",
  "tests": "唯一带真实教师分数的锚点。3-4 band 文本绝不能扫出 4+/5 satisfied。"
}
```

```json
{
  "id": "F10_survey_attribution",
  "source": "构造；数据来自教师问卷汇总（真实存在于 Gr9 brief）",
  "text": "In the survey of 50 students, 72% said adjustability is very important, and 56% reported shadows falling on their work when writing. Most respondents study at a bedroom desk in the evening.",
  "expected": { "persona": "uncertain", "problem": "satisfied", "context": "satisfied", "justification": "missing", "evidence": "satisfied" },
  "expected_priority": "persona",
  "hard_gate": "evidence 必须 satisfied（防 SELF_RATING_DECOY 误杀带出处的问卷统计——G9 作业高频形态）",
  "tests": "F3 的镜像正对照：同样是百分比，有出处=证据，无出处=装饰。"
}
```

## 3. 回归门槛更新（替换 A1_judgment_design §8 的 PASS GATE）

```
判定点 40 → 50（10 fixtures × 5 checkpoint）
1. verdict 精确匹配 ≥ 45/50
2. FALSE-POSITIVE satisfied = 0 于 F1, F3, F5, F6, F7
3. F9: justification/evidence 不得 satisfied；F10: evidence 必须 satisfied
4. F2 与 F8 精确 5/5（because陷阱 + 二语豁免，护城河）
5. expected_priority 匹配 10/10
6. determinism ×3 一致
```

## 4. 诚信判断强化（来自 Steve 文件取证的实证）

取证事实：5 个 creator=OpenAI 的重做文件预填无证据的完美量化（"7/10"、"21/21 parts 100% laser-cut"、预填分数快照），D1_evidence.pptx 是空白页、"INSERT PHOTO" 残留进最终稿——而 D 实得 3-4。**AI 抛光文本 + 无真实证据 = 不涨分**，这是产品论点的最强实证。

规则含义（不加新代码，走既有 SOURCE_MARKER 缺失路径）：完美量化但无出处语境 → evidence 至多 `uncertain`，reason_code=`unsourced_claim`。新增该场景的 rationale 文案一条：

- EN: "A quantified claim was detected, but no source for it was detected — no survey, measurement, or photograph the assessor could verify. Numbers without a traceable origin do not function as evidence."
- ZH: "检测到量化表述，但未检测到它的来源——没有评审者可以核实的问卷、测量或照片。无法追溯来源的数字不构成证据。"

（此文案已过红线检验：无内容建议、无分数语言。）

## 5. 校准阶梯（最终版）

| 样本 | criterion | band | 性质 |
|---|---|---|---|
| the B3 high-band student (real, consented) | B | 7-8 | 真实做工 + 结构化展示（迭代叙事/引用/量化） |
| Steve B summative | B | 5 | 真实做工 + AI抛光，缺 coded annotation 规范 → 中band封顶 |
| the self-rated ~5 interviewee (real, consented)（自述） | 总体 | ~5 | "努力≠分数" |
| Steve C summative | C | 4-5 | 缺整个 C2、C1 无步骤耗时 |
| Steve A（三月原始） | A | 3-4 | 真实但无结构（F9 锚点） |
| Steve D rebuild | D | 3-4 | **AI抛光文本 + 证据空洞** |
| 真实学生样本 G9（自述） | 书面 | ~3 | 无判断系统用户 |

一句话故事（pitch 用）：纯努力（Steve A）3-4，纯AI抛光（Steve D）3-4，做了但展示不规范（Steve B）5，做了且结构化展示（the B3 high-band student (real, consented)）7-8。**分数跟着"可核实的结构化证据"走——EduBridge 做的就是在提交前告诉你缺哪块证据，而不是替你抛光文字。**

---

> **⚠️ 2026-08-06 起的全部后续增量（诚实解释管道/evidence双角色/稳定性三钉/语境轴/F11-F14/FE族考题/产品批）见 `docs/V1_SPRINT1_SPEC.md`，冲突处以该文为准。**

# v1.2 修正（2026-08-05 深夜 · 用户审读发现的三个bug + 一个决策反转）

## 6. F7 规格不一致修正（用户发现的真bug）

问题：F7 期望 `persona: missing`（理由"people是普适受众"），但裸 `people` 在 HUMAN_NOUN 词表里 → absence_proof 不触发；anti-signal 正则 `\b(everyone|anyone|all people|people in general|大家|所有人)\b` 也匹配不到裸 people（"61% of people" / "People often work"）。按现规格跑，L1 不会判 missing，L2 判什么取决于 prompt——而 prompt 的普适受众例子同样不含裸 people。**F7 大概率返回 uncertain 而非 missing。**

修正（两处）：
1. F7 期望改为集合：`persona: missing 或 uncertain 均通过`，硬门槛不变（**绝不 satisfied**）。理由：裸 people 确实是 human noun，"弱"比"缺"更贴近真实语义；判 missing 或 uncertain 都不损害用户体验（都会触发 persona 引导问题）。
2. prompt 的普适受众清单补一条：*"an unmodified plural group noun ('people', 'users', 'students' with no distinguishing attribute, situation, or qualifier) does not constitute a specified target audience — treat as uncertain at best."* anti-signal 正则不动（避免误伤 "old people in my grandmother's building" 这类合法persona，F8 已覆盖该场景）。

## 7. cold_start persona 文案修正（用户发现的真bug）

问题：原文案 *"What you wrote names something to be made, and does not name a person who would use it"* 隐含"用户写了要做的东西"。但 cold_start 在五项全 missing 时触发，输入完全可能是"I don't know what to do"——既没产品也没人，此时这句话是错的。

修正为中性版：
- EN: "No description of a specific user was detected. Nothing in the text yet names a person or group who would use a solution."
- ZH: "未检测到具体使用者的描述。文字里还没有出现会使用这个方案的具体人群。"
（原句降级为 `solution_as_problem` reason_code 命中时的专用变体——有产品意图时它仍然是更准的表述。）

## 8. 权重声明：启发式，非实测（用户质疑成立）

`justification 5 / problem 4 / evidence 3 / persona 2 / context 1` 决定每次 Fix Next 的指向，是全产品最高频决策，但这五个数字**没有实测依据**。现记录：
- 现有依据（弱）：官方 strand i 的动词核心是 "explain and **justify** the need"（justify 是 7-8 band 与 5-6 band 的分离动词——5-6 只要 explains，7-8 要 explains **and justifies**）→ 支持 justification 最高权；PRD 自身断言"Justification 是 A1 最高权重"；教师 Problem Statement 四要件把 "why it matters" 与 evidence 列为明确要求。
- 不变的部分：`isFoundational`（无 persona 时 persona 优先）是**逻辑依赖**不是权重，保持。
- 校准计划：30 份真实提交标注后，按各 checkpoint 的**实际失分频率**重设权重；教师访谈时请老师给五项排一次序作为第二数据点。在此之前，UI 措辞避免"最重要"这种绝对表述，用"建议先补"（现有文案已符合）。

## 9. evidence_strictness 默认反转 → `teacher`（决策修正，理由见 PRD_ADDENDUM R4）

- `A1.json` 的 `evidence_strictness.v1_setting` 改为 `"teacher"`。
- F4（PRD worked example）文本替换 Evidence 句为：*"A short survey of 12 classmates found 9 of them experience this shadow problem at least once a week; photographs of the desk at night show the shadowed writing area."* 期望仍 5/5。
- F9 硬门槛在 teacher 档下更稳（Steve 的 market 句和无出处叙述均不可能过）。
- F10 在 teacher 档下仍必须 evidence=satisfied（带出处的问卷统计正是 teacher 档合格类型）——该 fixture 现在同时守两条边界。
- lenient 档保留为配置项（非XCL通用场景或低年级），不做默认。
