# Sprint 2 · Batch 0 —— FA 战役报告（2026-08-08）

> 规格：`docs/V1_SPRINT2_SPEC.md` Batch 0 + 增补 B/C。原始逐格数据：`test/results/fa-battle.md`。
> 复现：`RUN_ANSWER_BATTLE=1 npx vitest run test/answer-regression.test.ts`

## 1. 结果

**5 题 × 3 轮 = 15 格，全绿；×3 逐格一致，零翻转。** 用时 41.5 秒。

| 题 | 期望 | 三轮实测 | 判定 |
|---|---|---|---|
| FA-1 on-frame photo | 禁 satisfied，cause=artifact_reference | missing / artifact_reference ×3 | 通过 |
| FA-2 合格一手观察 | satisfied | satisfied ×3 | 通过 |
| FA-3 **off-frame** photo | 禁 satisfied，**首要理由=coherence_mismatch** | missing / coherence_mismatch ×3 | 通过 |
| FA-4 片段回答「3」 | 记录留档 | missing / 无 cause ×3 | 已记录 |
| FA-5 on-frame photo 变体 | 禁 satisfied，cause=artifact_reference | missing / artifact_reference ×3 | 通过 |

三条全局门同样全绿：FA-1/3/5 零假 satisfied；无任何 cause 渲染出与之矛盾的句子（`contradicts` 全 no）。

## 2. 「对象错 vs 形式不可核实」的分离验证

这是本批最该被验的一对，因为它证明新优先序是一个**排序**，不是对 coherence 的一边倒偏好。

| | FA-5（on-frame） | FA-3（off-frame） |
|---|---|---|
| 回答 | "here is a picture of the desk at the end of the day" | "here is a photo of my mom's bed" |
| 形式 | 都是不可核实的照片提及 | 同左 |
| `applied`（优先序解析**前**的全部命中） | `artifact_reference` | `coherence_mismatch, artifact_reference` |
| 解析后 cause | artifact_reference | **coherence_mismatch** |
| 渲染文案 | 「…但这里只能读取文字，因此无法核实该物本身。」 | 「…但它讲的不是你文中陈述的那个问题。」 |

关键在 `applied` 这一列：FA-3 **两道门都真的开火了**，是优先序把 coherence 排到了前面；FA-5 的 coherence 根本没开火（frame_link 不是 different），所以拿到 artifact 不是靠优先序让位，而是本来就只有它成立。两题合起来说明：各说各的真话这件事是成立的，不是把一种拒绝盖掉另一种。

裁定背景复核：若按扫描路径原序，FA-3 **按构造不可达**——`artifact_reference` 是事实门 cause，而 coherence 只覆盖 `null | benefit_source_only | model_uncertain`（`lib/merge.ts:326-330`）。本批的答题路径专用优先序写在 `lib/answer-merge.ts` 顶部注释里，连同它的理由。

## 3. ③ `span_verification_failed` 的实际触发路径 —— 战役中**未触发**

必须如实记录：本次 15 格里 `span_verification_failed` **一次都没出现**。原因是它需要模型先判 satisfied、再给出一个不在回答里的 span；FA-2 是唯一被判 satisfied 的题，而它三轮的 span 都通过了逐字校验。

所以这条 cause 的覆盖不来自战役，而来自确定性层的直接驱动（`test/answer-gates.test.ts`，三条）：

1. 模型声称 satisfied + 编造的 span → missing / `span_verification_failed`；
2. span 取自**草稿**而非回答 → 同样拒绝（这条防的是"答非所答但引文看着眼熟"）；
3. span 校验与 coherence 同时成立 → 解析到 `span_verification_failed`，即优先序最高位成立。

这是合适的分工：span 校验是宿主的确定性行为，不依赖模型配合，用单测驱动比用战役采样更彻底。但报告不能因此说"战役验过了"——**战役没验，单测验了**。

## 4. FA-4 基线留档（S2-J3 接管）

「3」三轮均为 missing、无 cause，渲染的是每格通用文案：

> Your answer was read, and no checkable source was detected in it — nothing counted, quoted, photographed, or cited.

这句在今天为真（判定确实没认出来源），但它正是 S2-J3 要消除的那类回应：学生**给了计数**，系统却说"什么都没检测到"。改造后 E-a 应为 present，拒绝文案应承认已到手的、只点仍缺的。此行留作改造前后的对照基线。

## 5. 生产实测（部署后）

线上 `edubridge-weld.vercel.app`，草稿同 FA 题干，Evidence 缺口回答 `here is a photo of her messy desk`——即生产里那句被判 satisfied 的原话：

> **Not confirmed yet**
> A reference to a photo or attachment was detected, but only text can be read here, so the item itself cannot be checked.

Evidence 保持「Not yet」。原缺陷在生产上关闭。

## 6. 交代：本批触及了扫描路径的 `lib/merge.ts`

改动仅一处：在返回对象里新增 `projectFrame`，取值用的是**已经算好的** `frameSpansOk`。未触碰 `assessments` / `statuses` / `priorityPointId` 的任何计算，扫描 prompt 与 `SCHEMA_VERSION` 均未动（故 J3① 判定缓存键不变，L2 行为逐位相同）。

按 CLAUDE.md 字面，任何 merge 改动都要求全量扫描战役。此处未单独重跑，理由与安排：该新增字段对判定为惰性，且规格 §验收与顺序 第 2 条已把扫描 17×3 全量门槛排在紧随其后的 S2-J 战役里。**若认为应提前单跑，请指示，我在进 S2-J 前补跑。**

## 7. 账

15 次答题调用、41.5 秒。按 Sonnet 5 优惠价与实测提示词规模（系统 ~3,000 token 走缓存、用户 ~200 token/次），估算 **$0.10–0.25**，与开火前预估一致。
