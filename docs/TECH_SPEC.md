# EduBridge Tech Spec / Architecture Doc — Demo (A1 Quick Check)

> ⚠ **半过时**：demo 时期的架构说明。架构不变量以 `CLAUDE.md` 为准；Sprint 1/2 之后的现状见两份 sprint spec 与 CHANGELOG。全面重写排在 A2 试点之后。

> 配套文档：`PRD_ADDENDUM_V1.6.md`（需求）、`A1_judgment_design.md`（A1 全部内容数据：A1.json / 问题库 / 文案 / prompt / fixtures，可直接粘贴）、`source_rubrics/`（官方与教师 rubric 原文）、`EXECUTION_PLAN.md`（时序）。
> 技术栈定案：Next.js (App Router, TypeScript, Tailwind) 全栈单仓库 + Vercel。无数据库（sessionStorage）。

---

## 0. 产品核心本质：为什么这不是机器学习训练

这是本项目最容易走错的一步，写在最前面。

**用户直觉**："给不同PPT的每个板块打分 → 喂给模型训练 → 模型自己对比学习差异。" 这是监督学习，需要每个 criterion 数百-数千条标注样本。我们有 **4 份**带分数的作业。差三个数量级，且即使数据够，端到端学出的模型无法解释"为什么扣分"——而可解释性是本产品的核心卖点与信任来源。

**实际架构**：三种资产，没有一种是训练出来的。

| 资产 | 是什么 | 从哪来 |
|---|---|---|
| ① 内容资产（护城河） | checkpoint 分解、判断标准、40 个引导问题、32 条 rationale/确认文案、误解库 | 人工从教师材料+官方guide+访谈中提炼（content pack） |
| ② 判断管线 | 规则证否 → LLM 语义证实（强制原文引用）→ 确定性验证 | 工程，非训练 |
| ③ 信任设计 | 预写解释、原文引用高亮、无分数预测、单主按钮 | 产品设计 |

**打分数据（the B3 high-band student (real, consented) 7-8 / Steve 3-4 / the self-rated ~5 interviewee (real, consented) ~5 / the G9 lamp student (real, consented) ~3）的真实用途**：
1. **评测集（golden set）**——8 个 fixture 的来源和判断校准，每次改 prompt/规则跑回归；
2. **对比素材**——Module 1 高分/低分对比页、LLM prompt 里的 few-shot 对比例子；
3. **band 分离特征规则**——从 the B3 high-band student (real, consented) vs Steve 对比提炼的 R1-R7（迭代叙事、锚定标注、量化、spec引用……）未来直译成 B3 checkpoint。

"对比高分低分找不同"这个直觉**完全正确**，错的只是"训练"这个机制——对比由人（和我）做一次，产物是规则和范例，不是权重。

**ML 真正的位置（V2+，Resource Guide Stage 8 原计划）**：当真实使用积累数百条标注后，可训练轻量分类器做①成本/延迟优化（替代部分 LLM 调用）②一致性哨兵（规则/分类器/LLM 三方投票找分歧样本）。到那时对比的是"规则 vs sklearn vs LLM 准确率"，仍然不是端到端打分模型。

---

## 1. 系统概览

```
Browser (React, criterion-无知)
  │  POST /api/analyze {criterionId, text, knownStatuses}
  │  POST /api/answer  {criterionId, pointId, questionId, answer, draftText}
  ▼
Next.js API routes (Vercel functions, maxDuration=30)
  ▼
lib/pipeline.ts  ── 永不 throw，失败即降级
  ├─ L1a 缺失闸门（确定性）: absence_proof 命中 → missing 锁定；<25词 → 低信息路径（0 token）
  ├─ L1b 先验提取（确定性）: likely_absent/unknown/possibly_present → 进 prompt，不绑定
  ├─ L2  LLM 裁决: messages.parse + zodOutputFormat；satisfied 必须带 evidence span
  ├─ L2b 验证闸门（确定性）: span 非原文子串→降级；justification span==problem span→降级
  └─ L3  文案层（确定性）: (pointId, verdict, anchor状态, reason_code) → 预设字符串
content/ (THE extension surface)
  ├─ criteria/A1.json  ├─ questions/A1.json  ├─ feedback/A1.json  └─ registry.ts
```

### 架构不变量（违反任何一条即 bug）

1. 客户端不 import criterion JSON——服务端组装 view model，加 criterion 零组件改动
2. Layer 1 只能判 `missing`，不能判 `satisfied`
3. `satisfied` 必须有通过子串校验的原文引用
4. `statuses` 在一个 scan 世代内单调：✅ 永不静默回退
5. `requestSeq` 过期响应丢弃（杀死 ✅→⬜ 闪回）
6. `pipeline` 永不 throw；AI 失败 → rules-only + `degraded: true` + 横幅
7. UI 任何地方不渲染 confidence、分数、band 预测

---

## 2. 数据模型（zod 单一真相源 `lib/types.ts`）

核心类型（完整定义见 `A1_judgment_design.md` §1 与架构评审）：

```ts
ScoringPoint { id: "A1.persona"(命名空间化、永不重编号), order, weight,
  anchor: pointId|null,            // rationale 文案的唯一上游依赖（反组合爆炸）
  labels/descriptions (EN+ZH), whyItMatters, estimatedMinutes,
  rules: { absence_proof, presence_prior(families+map), anti_signals(带reason_code) } }

Criterion { id, schemaVersion, display(含 provenance 脚注), lowInformation{minWords:25,...},
  points: ScoringPoint[], evidence_strictness: "lenient"|"teacher" }

PointStatus = "satisfied" | "uncertain" | "missing" | "skipped"
  // uncertain 渲染为 ⬜（UI三态），内部四态为 Guided Build 预留

AnalysisResult { resultVersion, criterionId, mode: "full"|"low_information",
  degraded, assessments: PointAssessment[], satisfiedCount, totalCount,
  priorityPointId, nextQuestionId, analyzedAt }

PointAssessment { pointId, status, confidence(内部,禁渲染), source,
  rationale(预设文案), evidenceQuote: string|null }

QuickCheckSession { sessionVersion, criterionId, draftText,
  answers: Record<pointId, {questionId,text,at}[]>,
  statuses: Record<pointId, PointStatus>,   // checklist 的权威来源
  lastResult, requestSeq }                   // sessionStorage, 版本不符即丢弃
```

### Content Pack 双层来源标注

`A1.json` 每个 checkpoint 带 `sources` 字段：`official`（Design Guide 2015 strand 引文）+ `task`（XCL 教师材料出处）。UI 渲染 provenance 脚注。B2 时任务层直接换教师 grid。

---

## 3. API Contract

### POST /api/analyze
```
req:  { criterionId: "A1", text: string, knownStatuses?: Record<pointId, PointStatus> }
res:  { result: AnalysisResult, view: ScanViewModel }   // view = 渲染就绪字符串
err:  永不 500 于业务失败——降级结果照常 200；仅坏请求 400
```
`knownStatuses`：客户端告知已被 answer 确认的点，重扫不得推翻（单调性跨请求延续）。

### POST /api/answer （单点便宜路径，非重扫）
```
req:  { criterionId, pointId, questionId, answer, draftText }
res:  { pointId, status: "satisfied"|"missing", confirmation: Copy|null, revisePrompt: string|null }
```
不重扫的三个理由：重扫会随机翻转已满足点（信任毁灭）；PRD 语义本就是对单个回答的二元判定；成本约 1/4 prompt。回答文本并入 session.answers，后续全量重扫时折入 effectiveText。

### 无路由的东西
- **Can I Submit = 纯客户端函数**（`lib/submit.ts`）：全部输出是按 (pointId,status) 索引的预设文案。零AI，结构上不可能输出分数预测。
- criterion 元数据：server component 直接读 registry，首屏无 fetch。

---

## 4. LLM 调用规范

```ts
// lib/ai/analyze.ts —— 两个SDK坑：
// ① 不要发 temperature/top_p/top_k（当前模型 400）
// ② TS SDK timeout 单位是毫秒
const res = await anthropic.messages.parse({
  model: process.env.ANALYSIS_MODEL ?? "claude-sonnet-5",   // env 可切，fixture 上 benchmark 后定
  max_tokens: 2000,
  system: [{ type: "text", text: buildSystemPrompt(criterion),   // 由 criterion JSON 生成
             cache_control: { type: "ephemeral" } }],             // 字节级稳定→可缓存
  output_config: { effort: "low", format: zodOutputFormat(AiVerdictSchema) },
  messages: [{ role: "user", content: buildUserPrompt(text, priors) }],
});
```

- `AiVerdictSchema`：`{ points: [{pointId, status, evidenceQuote}], priorityPointId, questionTag }` —— 模型唯一自由文本字段是 evidenceQuote，且必须是学生原文子串（服务端校验）。**红线由 schema 结构性执行**，正则黑名单只是二道闸。
- 重试阶梯：SDK 1 次（瞬时HTTP）→ 应用层 1 次修复重试（schema失败）→ 降级 rules-only。客户端 AbortController 20s。
- priority 与 question 选择**在代码里算**（`lib/priority.ts` / `lib/questions.ts`），模型返回值仅作参考，越界即丢弃重算。
- system prompt 全文见 `A1_judgment_design.md` §7（含 0/5、3/5、5/5 三个 few-shot，全部来自真实样本）。

## 5. 红线执行机制（三道闸）

1. **schema 结构闸**：模型输出类型里没有可以写建议的字段。
2. **build-time linter**（`test/redlines.test.ts`）：扫描所有 content JSON 的每个字符串——`you can/suggest/for example/e.g./such as/建议/例如/比如/你可以/不妨` + 分数语言 `score/marks/grade/level 1-8/分数/得分/评分`。**主要防的是自己写文案时手滑**。
3. 运行时：evidenceQuote 的子串校验（比黑名单更强）；黑名单只应用于系统文案，**不应用于学生原文引用**（学生自己写 "for example" 是合法的——方向搞反会让高亮神秘消失）。

## 6. 前端状态机（`hooks/useQuickCheck.ts`）

```
input → scanning(seq) → reviewing → answering(pointId) → verifying(seq)
      → confirmed(pointId) → reviewing …… → submitReport ；任何失败 → degraded
```
Reducer 内置两条铁律：过期 seq 丢弃；`applyStatus` 单调（✅ 不回退）。
确认流：ANSWER_OK(satisfied) → ⬜→✅ 动画(300ms) → ConfirmationPanel(预设文案) → ACK → 重算 priority → reviewing。ANSWER_OK(missing) → 同点 revise 文案，**不追问第二轮**（Quick Check 语义）。

感知呈现（替代streaming）：`ScanningStages` 0ms/400ms/结果落地逐行揭示（120ms stagger）。

## 7. 评测框架

- **fixtures**（`A1_judgment_design.md` §8，8条）：F1 空洞意图 / F2 the G9 lamp student (real, consented) because陷阱 / F3 90%自评陷阱 / F4 PRD满分例 / F5 因果非利害 / F6 有利害无问题 / F7 有来源无人物 / F8 二语语法意思完整。
- **回归门槛**：verdict ≥36/40；F1/F3/F5/F6/F7 误判 satisfied=0；priority 8/8；F2、F8 满分；同 prompt 跑3次输出一致。
- 触发时机：改 prompt / lexicon / 模型 / merge 逻辑 前后必跑。
- 校准阶梯：the B3 high-band student (real, consented) 7-8、the self-rated ~5 interviewee (real, consented) ~5、Steve 3-4、the G9 lamp student (real, consented) ~3（作用见 §0）。
- Demo 后：30 份真实提交 → ○△✗ 标注（映射 satisfied/uncertain/missing）→ 扩至 ~150 判定点。

## 8. 失败模式与保险（约90分钟，全上）

| 保险 | 成本 |
|---|---|
| `?mock=1` / `MOCK_MODE`：按输入长度返回罐头 AnalysisResult（演示降落伞） | 20min |
| pipeline 永不 throw → 降级横幅 | 15min |
| ErrorBoundary + "重新开始"（清 sessionStorage） | 20min |
| requestSeq | 15min |
| sessionStorage 版本化安全解析 | 20min |
| 其他：输入截断1500字符+可见提示；<25词低信息短路；中文输入跳过缺失闸门（只多一次LLM调用）；pending 禁用按钮；`maxDuration=30` 第一小时验证 | 各5-15min |

移动端：`100dvh`；无 fixed footer；触屏不 autofocus（只 scrollIntoView）；iOS Safari 真机过全流程。

## 9. 目录结构

见 `EXECUTION_PLAN.md` 附录 A（与架构评审版一致：content/ lib/ app/ components/ hooks/ test/）。仓库根 = `C:\Users\明轩\edubridge\`。

## 10. 扩展路线（demo 之后）

| 步 | 内容 | 数据就绪度 |
|---|---|---|
| B2 pack | 教师 8 行 grid 直译为 checkpoints（≥3方案/sketches+photos/材料工艺/testing vs spec/coded annotations/tables/conclusion/modifications） | ★★★ grid 已 OCR |
| B3 pack | R1-R7 规则（迭代叙事/锚定标注/量化/spec引用/受力分析/测试解读/组织性） | ★★★ 对比分析已完成 |
| Vision 输入 | B/C 作业以图为主；the self-rated ~5 interviewee (real, consented) 流失触发器="不能读图立刻关" | V2，B2 上线前必须 |
| Guided Build | 内部四态 uncertain 已预留 | V1.5 |
| per-school pack | 任务层教师自助配置 | V2+ |
| 轻量分类器 | 数百标注后做成本/一致性优化 | V2+，见 §0 |
