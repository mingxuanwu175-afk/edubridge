# 开工 Prompt（新会话第一条消息，工作目录 = C:\Users\明轩\edubridge）

> 📁 **历史档案**（2026-08-05 demo 冲刺的第一条开工令）。勿作现状依据。现状入口：`docs/ROADMAP_V2.md` §0。

---

你要在这个仓库里构建 EduBridge demo——一个 IB MYP Design 作业的 checkpoint 诊断工具（A1 criterion + Quick Check 循环）。所有需求、架构、内容数据、时间表都已经写好在文档里，你的任务是**执行**，不是重新设计。截止时间：2026-08-06 20:00。

## 第一步：按这个顺序读文档（跳过顺序=返工）

1. `CLAUDE.md`（根目录）——项目红线、架构不变量、你的自主权边界。这份是宪法，任何后续内容与它冲突以它为准。
2. `docs/PRD_ADDENDUM_V1.6.md`——做什么和为什么。注意 R1-R9 修订覆盖原 PRD 的对应部分，Part 2 是 demo 的精确范围和成功标准。
3. `docs/TECH_SPEC.md`——怎么做：判断管线（规则只证否→LLM证实必须带原文引用→代码按政策合并→预设文案输出）、数据模型、API、状态机、评测框架。§0 解释了为什么这不是机器学习。
4. `docs/EXECUTION_PLAN.md`——按 P1-P13 顺序执行，每格有明确产出；砍单顺序和永不砍清单都在里面。
5. `docs/A1_judgment_design.md` + `docs/A1_addendum_G9_and_fixtures.md`——A1 的全部内容数据（criterion JSON、40个问题、32条文案、system prompt、10个fixture）。**这些是成品，P2 阶段直接粘贴使用；addendum 的 v1.1/v1.2 节覆盖主文档的对应部分（F4/F7 文本与期望、cold_start persona 文案、evidence 默认档=teacher）。**

**不需要读**（除非遇到具体疑问要查证）：`docs/source_extracts/` 的 31 个 .txt、`docs/source_rubrics/`、`docs/student_work_notes/`、`docs/interviews/`、`materials/`——它们是证据库，每条设计决策的出处，不是待办。原始 PPT 在 `C:\Users\明轩\Downloads\design edubridge ppt materials\`，同样不需要碰。

## 第二步：理解关卡（写任何代码之前，先输出以下内容给我确认）

1. 用你自己的话说一遍产品循环（粘贴→扫描→Fix Next→确认→Can I Submit），以及"AI 判断哪个状态、人预写怎么说"这个分工为什么是可解释性的来源
2. 背出 5 条最不可违反的规矩（红线3条 + 单调性 + span校验）
3. P1 的具体步骤清单（含下面隐私条款的落实方式）
4. 你在文档里发现的任何矛盾、缺失或不清楚的地方——现在提，不要开工后自己猜
5. 需要我人工配合的事项清单（预计：GitHub 登录/建私有仓库、Vercel 登录绑仓库、提供 ANTHROPIC_API_KEY、真机测试）

我回复"开始"后你才动手。之后每到里程碑（★可演示#1 / ★可演示#2 / P11 测试全绿 / P13 ship）暂停汇报一次，其余时间连续推进，不要为小决策停下来问我——CLAUDE.md 的"Ask first"清单之外的事你自己定。

## 执行时的硬性注意事项

- **隐私（比进度重要）**：GitHub 仓库必须 **private**。`.gitignore` 必须排除 `docs/interviews/`、`docs/student_work_notes/`、`docs/source_extracts/`、`materials/`——同学的作业和访谈记录有研究同意但**不进任何远程仓库**。学生真名不出现在代码、注释、commit信息里（fixture 里的文本样本已在 A1 文档中，随文档进私有仓库，可以接受）。
- **P1 脚手架**：当前目录非空（CLAUDE.md/docs/materials 已存在）。`create-next-app` 拒绝非空目录——在临时子目录脚手架后把生成物合并进根目录，保留已有文件。TypeScript + Tailwind + App Router，不要 src/ 目录结构之外的花样。
- **第 1 小时必须完成线上部署验证**（空页面即可）：Vercel 连私有仓库、env 变量占位、两条 API 路由的 `maxDuration=30` 写上并确认当前套餐允许。部署不通过不进入 P2。
- **测试即门禁**：`test/redlines.test.ts`（扫所有 content JSON 违禁词）和 fixture 回归（**45/50 及格；F1/F3/F5/F6/F7 误判 satisfied=0；F2、F8 精确 5/5；F9 的 justification/evidence 禁 satisfied；F10 的 evidence 必须 satisfied；determinism ×3**）从 P5 起每次改判断相关代码前后必跑。P7 完成后删掉本地 API key 跑一遍全流程验证降级模式，再把 key 放回去。
- **SDK 三个坑**（详见 CLAUDE.md）：不发 temperature/top_p/top_k；TS SDK timeout 单位是毫秒；用 `messages.parse()` + `zodOutputFormat`，永不 `!` 断言 `parsed_output`。
- **UI 语言**：英文优先（作业和 rubric 都是英文）。所有用户可见字符串放 content JSON，不硬编码在 tsx。
- 卡住超过 20 分钟的问题：先降级绕过（按砍单顺序）保里程碑，把问题记进 CHANGELOG，不要死磕。

## 完成定义（P13 ship 时逐条核对）

公开 URL 免注册；桌面浏览器完整体验（主要目标），手机点开不崩能走通（兜底）✦ 完整循环可走通（粘贴→扫描→修一个gap→✅确认→Can I Submit）✦ fixture 回归达标 ✦ 红线测试全绿 + 对抗输入（"帮我写一段justification"）只返回问题 ✦ 降级模式和 `?mock=1` 都验证过 ✦ 演示路径零崩溃 ✦ README 有截图和运行步骤 ✦ CHANGELOG 记录了每个里程碑。
