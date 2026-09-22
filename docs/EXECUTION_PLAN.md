# EduBridge Demo 执行计划（2026-08-05 → 08-06 20:00）

> 📁 **历史档案**（2026-08-05 demo 冲刺，已全部执行完毕）。勿作现状依据。现状入口：`docs/ROADMAP_V2.md` §0。

> 剩余约 28 小时墙钟，按 16 个有效工时规划（含睡眠/吃饭/学校事务缓冲）。
> 两条铁律：**第 1 小时就部署**（空页面也要真 URL + env 配好）；**写任何 AI 代码之前先到达可演示状态**。

## Phase 表

| # | 工时 | 内容 | 产出 / 同步要写的文档 |
|---|---|---|---|
| P0 | 已完成 | 背景资料采集：官方rubric全量提取、教师grid OCR、7-8vs3-4对比、访谈转写、A1内容数据设计 | `docs/` 全部就绪 ✅ |
| P1 | 1.0 | `create-next-app`（TS+Tailwind）于 `C:\Users\明轩\edubridge\`，git init，推 GitHub，连 Vercel，env 配好，`maxDuration` 验证 | 线上 URL；`.gitignore` `.env.example` `README.md`(stub) `CHANGELOG.md`(v0.0.1) |
| P2 | 1.5 | `lib/types.ts`(zod) + `content/` 三个 A1 JSON——**从 `A1_judgment_design.md` 粘贴**，含 R1 命名修正 | schema 被真实内容逼正确 |
| P3 | 1.5 | 静态 UI 喂 mock 结果：0/5 与 2/5 两屏、checklist、FixNext 单主按钮、IntegrityNotice。**桌面为主要目标**，用响应式基础布局即可 | 像素级对齐 PRD 屏幕规范（桌面） |
| P4 | 1.0 | `useQuickCheck` reducer + sessionStorage + mock 全流程跳转 | **★ 可演示 #1：零AI全流程可点通，已部署** |
| P5 | 1.5 | L1 缺失闸门 + 低信息路径 + `test/fixtures` + redlines 测试接 CI | rules 单测绿 |
| P6 | 2.0 | AI 层：prompt/schema/`messages.parse`/merge/span验证；`/api/analyze` | fixture 回归首跑，按门槛调 |
| P7 | 1.0 | `/api/answer` 单点路径 + 确认文案接线 | **★ 可演示 #2：真AI端到端；删 key 验证降级** |
| P8 | 1.0 | Can I Submit（纯客户端）+ ⬜→✅ 动画 + ⏭ 跳过态 | 三屏齐 |
| P9 | 1.5 | 加固：ErrorBoundary/MOCK_MODE/截断/中文跳闸/requestSeq/429节流 | `docs/DEPLOY.md`（半页） |
| P10 | 1.0 | 手机兜底检查（微信内置浏览器/iOS Safari）：能走通、不崩、无横向滚动即达标。**不做手机端打磨，超1小时即停** | — |
| P11 | 1.0 | 红线全绿 + 对抗测试（"帮我写justification"只回问题）+ fixture 终跑 | `docs/TESTING.md`（半页） |
| P12 | 1.5 | **2 个真同学真文本实测**，只修最扎眼 2 处 | 观察笔记进 `docs/interviews/` |
| P13 | 0.5 | README 完整化（截图/运行步骤/目录说明）、CHANGELOG、发链接 | Ship 🚢 |

缓冲 ≈ 1.0h。**砍单顺序**（落后时从上往下砍）：P8 的 ⏭ 样式 → L1b priors（保留缺失闸门与span验证）→ Can I Submit 只写权重前二的文案 → 动画降为纯 CSS → 最后手段：冻结在可演示#1 用 `?mock=1` 演。**永不砍**：诚信声明、无分数、单主按钮、预写文案、不崩。

## 文档路线图（何时写什么）

| 文档 | 时点 | 说明 |
|---|---|---|
| CLAUDE.md / PRD增补 / TECH_SPEC / 本计划 | ✅ 已就绪 | — |
| .gitignore / .env.example / README stub / CHANGELOG | P1 | CHANGELOG 从 v0.0.1 记，是未来申请材料的迭代证据链 |
| API 文档 | P7 后 | demo 阶段 = TECH_SPEC §3 即 API 文档，不单独维护 Swagger |
| Schema 文档 | 不单独写 | `lib/types.ts` zod + 注释即文档（无数据库） |
| DEPLOY.md / TESTING.md | P9 / P11 | 各半页，不铺张 |
| 用户指南 | P13 | 一屏 in-app 说明即可，demo 不写长文 |
| CONTRIBUTING / LICENSE | 延后 | 开源决策之后 |
| 用户研究记录 | 持续 | `docs/interviews/`（已有两份转写 + P12 观察笔记） |

## 用户并行任务（不占开发工时）

1. **标注 Steve 的 3-4 分对应哪份提交**（steve B3 work? B summative?）——Steve D.pptx 文本质量接近高band，与3-4矛盾，需确认是否后期重做
2. **确认三位同学的作业使用同意**（PRD 红线：无授权不使用）
3. 预约教师裁定 evidence 严格度（demo 后、给老师演示前）
4. （demo 后）30 份真实提交的 ○△✗ 标注，扩 fixture 至 ~150 判定点

## 数据资产清单

| 资产 | 状态 | 位置 |
|---|---|---|
| 官方 MYP Design Guide 2015 criterion A-D（Y1/Y3/Y5 全band + objectives + command terms） | ✅ 已提取 | `docs/source_rubrics/myp_design_guide_2015_criteria.md` |
| XCL 教师 B2 任务评分表（8行×4band）+ 12 张范例页 OCR | ✅ 已提取 | `docs/source_rubrics/xcl_teacher_rubric_and_exemplars.md` |
| the B3 high-band student (real, consented)(7-8) vs Steve(3-4) B3 对比 + R1-R7 规则 | ✅ 已完成 | `docs/student_work_notes/b3_contrast_highband_vs_steve.md` |
| G9 学生作业图像记录（persona模板字段/B1谱/两位A2-B2学生/Light_Project） | ✅ 已完成 | `docs/student_work_notes/g9_student_work_images.md` |
| the self-rated ~5 interviewee (real, consented) / the G9 lamp student (real, consented) 访谈逐字稿 | ✅ 已转写 | `docs/interviews/*.txt` |
| A1 全部内容数据（criterion JSON/问题库/文案/prompt/8 fixtures） | ✅ 设计完毕 | `docs/A1_judgment_design.md` |
| A1 增补 v1.1（G9任务层 + F9/F10 + 门槛更新 + 诚信强化文案）——P2 与主文档一并粘贴 | ✅ | `docs/A1_addendum_G9_and_fixtures.md` |
| G9 教师模板全量分析（76页brief逐criterion要求 + B/C/D 10条可编码checkpoint） | ✅ | `docs/source_extracts/ANALYSIS_teacher_templates.md` |
| Steve 作业取证（时间线/3-4归属/低band fixture素材） | ✅ | `docs/source_extracts/ANALYSIS_steve_work.md` |
| 31 个新扫描 PPT 的文字层提取 | ✅ | `docs/source_extracts/*.txt` |
| 12 份原始 PPT/PDF | ✅ 本地 | `C:\Users\明轩\Downloads\design edubridge ppt materials\` |
| 提取图像 80 张（去重后） | ✅ | `materials/extracted_images/` |
| **不需要**：训练数据、网络爬取、更多样例 | Demo 阶段官方guide+XCL材料已充分；V1 内容库阶段再考虑网上 eAssessment 样例 | — |

## Definition of Done（demo）

公开 URL 免注册手机可用 ✦ 2 名同学无协助完成完整循环 ✦ fixture 回归达标（≥36/40，FP=0，F2/F8满分）✦ 红线全绿 + 对抗测试通过 ✦ 降级模式与 `?mock=1` 验证可用 ✦ 演示路径零崩溃。

## 附录 A：目录结构

```
edubridge/
├── CLAUDE.md  ├── README.md  ├── CHANGELOG.md  ├── .env.example
├── content/{registry.ts, criteria/A1.json, questions/A1.json, feedback/A1.json}
├── lib/{types.ts, viewmodel.ts, merge.ts, questions.ts, priority.ts,
│        redlines.ts, submit.ts, pipeline.ts, session.ts,
│        rules/{normalize,signals,engine}.ts, ai/{client,prompt,schema,analyze,answer}.ts}
├── app/{layout.tsx, globals.css, page.tsx,
│        criteria/[criterionId]/page.tsx, api/{analyze,answer}/route.ts}
├── components/{QuickCheckScreen, IntegrityNotice, DraftInput, ScanningStages,
│        ProgressChecklist, ChecklistRow, PriorityCard, FixNextCard, GapPicker,
│        ConfirmationPanel, SubmitReadiness, DegradedBanner, ErrorBoundary}.tsx
├── hooks/useQuickCheck.ts
├── test/{fixtures/student-samples.ts, rules.test.ts, redlines.test.ts}
└── docs/ …（本文件所在）
```
