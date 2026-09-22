# EduBridge PRD 增补 V1.6 — 整体产品修订 + Demo PRD

> ⚠ **Part 2（Demo PRD）为历史**；总路线以 `docs/ROADMAP_V2.md` 为准。Part 1 的 R8（扩展顺序 A1→B2→B3）已被产品负责人推翻。

> 本文档是对 `EduBridge_PRD_V1.5` 的增量修订，不替代原文。结构：Part 1 = 整体产品PRD修订清单；Part 2 = Demo PRD（独立部分）；Part 3 = 开放决策。
> 修订依据（2026-08-05 新证据）：官方《MYP Design Guide 2015》criterion A-D 全部年级评分表（`docs/source_rubrics/myp_design_guide_2015_criteria.md`）；XCL教师 B2 任务评分表 OCR（`docs/source_rubrics/xcl_teacher_rubric_and_exemplars.md`）；the B3 high-band student (real, consented)(7-8) vs Steve(3-4) B3 对比分析（`docs/student_work_notes/b3_contrast_highband_vs_steve.md`）；G9 学生作业图像记录（`docs/student_work_notes/g9_student_work_images.md`）；the self-rated ~5 interviewee (real, consented) / the G9 lamp student (real, consented) 访谈逐字稿（`docs/interviews/`）。

---

## Part 1 · 整体产品 PRD 修订清单

### R1. Criterion 命名修正（必改，教师材料已证伪原命名）

原PRD将五得分点模块命名为 "A1 — Design Brief"。教师自己的 PCUP deck：slides 5-24 标题为 **"Criterion A1 – Identify a need"**，slide 41 为 **"Criterion A4 – Design Brief"**。

- 模块改名：`A1 · Identify a Need`；副标题用官方 strand i 原文
- 交付物称 `Problem Statement`；五个检查项统一叫 **checkpoint**（UI 禁用 "scoring point/评分点"）
- schema 预留 `A4 = Design Brief` 为独立模块
- **新增 Module 1 内容页：「A1 和 A4 的区别」。** 依据：the self-rated ~5 interviewee (real, consented) 原话 *"we wrote a design brief, we also wrote the problem statement. For me the two things are extremely similar. I don't see why they are two parts."* —— 学生真实分不清，这是一个高价值解释点，也是命名修正的用户侧证据。

### R2. 判断架构重写：「规则优先」→「规则证否 + LLM证实 + 引用验证」

原PRD："规则引擎初判 → AI二次确认"，并主张规则优先可达 >90% 准确率。修订：

- **Layer 1 规则层只能判 `missing`，永远不能判 `satisfied`。** 规则善于证明"没有"（无数字/无来源词→Evidence确实缺失，近100%精确），不善于证明"有"（justification 是两个从句间的语义关系，不是token）。反例即真实数据：the G9 lamp student (real, consented) 的 brief 含 "because" 但 justification 为零；她的 persona 页含 "90%" 但不是 evidence。
- **Layer 2 LLM 判 `satisfied`，但每个 satisfied 必须返回学生原文的逐字引用 span**，服务端做子串存在性校验，校验失败降级 `uncertain`。幻觉在结构上不可能。
- **删除 ">90% 准确率" 表述。** 两位老师对同一段落的一致率仅 75-85%，超过即无意义。替换为可验证承诺：*误判 satisfied 率 <5%；每条判断附学生原文引用；每条解释由人预写。*
- 可解释性来源修正：来自"预写文案与判定绑定"，与判定由谁做出无关。

### R3. 新增核心概念：Content Pack（双层 rubric 模型）

回应"每个学校每个老师评分标准都不同"的现实。用户侧证据：the G9 lamp student (real, consented) 原话 *"他不能理解老师的标准……我们学校是自己一个体系"* —— 学生自己就知道通用AI败在校本标准上，这正是 EduBridge 的结构性机会。

```
Content Pack = 官方层 + 任务层
├─ 官方层（general，人人相同）：IB Design Guide 2015 的 criterion/strand/band 原文
│   （已全量提取：Year 1 / Year 3 / Year 5，A-D 全部 band descriptor）
└─ 任务层（per teacher/task，可替换）：教师的任务分解、量化门槛、评分表
    例：XCL B2 grid 的 8 行（≥3个方案、coded annotations、testing vs spec…）
    例：XCL A1 的 Problem Statement 四要件 + evidence 类型清单
```

- criterion 定义是**数据不是代码**（JSON content pack）。Demo 出厂 = 官方层骨架 + XCL 任务层校准的 general pack。
- 规模化方式 = 编写/定制 content pack，不是重训模型。V2+ 可做教师自助配置任务层。
- 这直接决定架构：客户端对 criterion 无知，加 criterion = 加 3 个 JSON 文件。

### R4. Evidence 严格度双档 —— **默认 `teacher` 档**（2026-08-05晚 修订）

- `teacher`（**V1/demo 默认**）：需可核实来源之一——statistic / survey citation / infographic / article link / primary photo（教师 deck slide 24 标准）
- `lenient`（可切换，不默认）：本人观察 + 他人佐证即可满足
- 修订理由（推翻本文早前版本"为让PRD样例过关而默认lenient"的决定，方向反了）：**如果老师在演示里看到工具给一句无出处轶事判 Evidence 满足，损失比命名错误更大——命名错是"不熟悉标准"，标准比老师松是"否定产品存在的理由"。** 该改的是 PRD 的示例，不是放宽产品标准。
- 连带修正：PRD 的 5/5 worked example 中 Evidence 句弃用原文（"personal experiences of the founder and classmates…"），引用时一律用修正版：*"A short survey of 12 classmates found 9 of them experience this shadow problem at least once a week; photographs of the desk at night show the shadowed writing area."*（statistic + photo，teacher 档合格）。fixture F4 文本同步更新，期望仍为 5/5。
- 教师沟通事项从"裁定默认档"改为"确认 teacher 档的合格来源类型清单是否完整"。

### R5. 新增 Module 1 内容类型：误解库（Misconception Library）

访谈里挖出的错误认知，每条对应一页"为什么这个认知是错的 + rubric 实际怎么看"：

| 误解 | 来源原话 | 对应纠正 |
|---|---|---|
| 长度=质量 | the G9 lamp student (real, consented)：*"我写的太多他说不简洁给个三分，写的太少又说我没好好写也给个三分"* | checkpoint 满足与否与长度无关；展示"短而满足"与"长而空洞"对比 |
| A1≈A4 | the self-rated ~5 interviewee (real, consented)：*"design brief 和 problem statement 极其相似，不懂为什么是两部分"* | A1=论证需求存在，A4=汇总研究后的设计任务定义 |
| 努力=分数 | the self-rated ~5 interviewee (real, consented)：*"锁在家里三天只做design，还是只有5分"* | band 上移靠命中 strand 动词（explain→justify→detail），不靠时长 |
| 做了=会被看见 | Steve 案例：实物工艺真实存在，页面无标注无测量无迭代叙事 → 3-4 | "done ≠ shown"；evidence checkpoint 的存在意义 |
| 模板填完=完成 | the G9 lamp student (real, consented)：*"它上面写什么我就写什么"* + *"我会对一下有没有什么东西没写"* | 存在检查≠质量检查；这正是产品要补的那一层 |

### R6. 三类缺失类型获得实证锚点（更新原分类框架）

- **表达问题（done_not_shown）**：Steve B3 = 教科书案例。实物box joint/wing nut真实做了，但照片无标注、无测量、无 before→after、无 spec 引用 → 3-4。而 the B3 high-band student (real, consented) 7-8 的分离特征全部是**展示行为**：迭代叙事（前版→问题→改动→机理）、图注交叉引用、在自己实物上标注受力、量化尺寸。→ 产品判断规则直接继承（R1-R7 见 `b3_contrast_highband_vs_steve.md`）。
- **能力问题**：the G9 lamp student (real, consented) 卡在 C（Fusion 不会，教学视频无旁白看不懂）→ V1 不解决建模能力，只做 supplementary links；但要在 UI 诚实说明边界。
- **思维问题**：the self-rated ~5 interviewee (real, consented) "sometimes I just don't have any idea" → Guided Build 的目标场景（V1.5+）。

### R7. 交互与文案修订（吸收架构评审 + 访谈）

1. streaming 改为**分阶段感知呈现**（0ms"正在读草稿"→400ms"检查5个checkpoint"→逐行揭示）。不做token流。
2. 移动端不 autofocus（弹键盘会遮住checklist），仅 `pointer: fine` 时聚焦。
3. 输入截断 ~1500 字符并可见提示——防整本 portfolio 粘贴导致虚假 5/5。
4. **文案 tone 规范（新增硬约束）**：无 emoji、无AI腔、无空洞鼓励。证据：the G9 lamp student (real, consented) *"非常不喜欢他说话方式……表情包后面写一堆"*；the self-rated ~5 interviewee (real, consented) 偏好 specific/detailed 胜过 simplified（*"I'm not afraid of reading text"*）。认知确认文案走"具体做对了什么+rubric为什么在乎"，不走"Great job!"。
5. 学术诚信定位的接受条件（来自纯手写用户）：the G9 lamp student (real, consented) 的采纳条件是 *"如果他是一个不会让人产生依赖的情况……那就用"* → 首页定位语要正面回应"不产生依赖"：只问问题、不给内容、用完即走。the self-rated ~5 interviewee (real, consented) 同款诉求：*"I want something that can leave me, so one day eventually I don't need that anymore"* —— 这句可以直接当产品 slogan 素材。

### R8. V1 扩展顺序调整：A1 → B2 → B3（原：A1-C2 平铺）

依据三条：
1. **痛点强度**：the self-rated ~5 interviewee (real, consented) 明确 B 最难最耗时（*"developing ideas, sketches, annotations, how prototypes meet the specification — takes all my time and energy"*）。
2. **数据就绪度**：B2 已有教师 8 行评分表（可直译为 8 个 checkpoint）；B3 已有 7-8 vs 3-4 黄金对比对与 R1-R7 规则。C 部分数据最弱（访谈备案阶段就标记"C还不成熟"）。
3. **输入形态**：A1 是纯文本（Quick Check 直接可用）；B/C 作业以图为主，需要 vision 支持（V2）。the self-rated ~5 interviewee (real, consented) 的流失触发器原话：*"AI 不能读图/读文档，我会立刻关掉"* —— 所以 B2/B3 上线时必须同步上 vision/截图输入，否则学生第一次粘贴就会失望。

### R9. ChatGPT 竞争定位更新（访谈实证）

the self-rated ~5 interviewee (real, consented) 的 deadline 工作流就是本产品的手动版：*"I send my incompleted work to ChatGPT, send the rubric, ask what are the biggest mistakes I have made, fix those."* 但他自己总结了三个失败点：ChatGPT 读不懂教师 rubric（*"they add a lot of random things, I usually delete things instead of adding"*）、C 部分无用（Fusion 不认识）、语气不像人。→ 竞品页/pitch 的对比表直接引用。

---

## Part 2 · Demo PRD（2026-08-05 → 08-06 20:00）

### 目标

一个**真实可用**的原型：公开链接、免注册、手机可用，能让 2 个同学在无协助情况下完成一次完整 Quick Check 循环；架构上加一个 criterion 只需要新增 content pack JSON。

### 非目标（明确不做）

Guided Build ／ A1 以外的 criterion ／ 登录与账号 ／ 数据库 ／ 图片与文件上传 ／ 中文UI切换 ／ 分数预测（永远不做）／ ManageBac 集成。

### 范围 = A1 Quick Check 循环

```
进入（A1 预选）→ 粘贴任意长度文本 → Quick Scan（5 checkpoint 三态 + 每条 rationale
+ 原文引用高亮 + 优先级）→ Fix Next（回答一个引导问题）→ checklist 动画更新
+ 认知确认文案 → 循环 → Can I Submit（纯预设文案的决策报告）
```

细节沿用原 PRD 的逐字屏幕规范（0/5 与 2/5 两态、单一主按钮、⏭跳过态、低信息输入路径），本文修订项（R1/R2/R7）覆盖处以本文为准。

### Demo 成功标准

| 维度 | 标准 |
|---|---|
| 可用性 | 2 名真实同学各自完成 ≥1 次完整循环（粘贴→扫描→修一个gap→确认），全程无口头协助 |
| 正确性 | 10 fixture 回归：verdict 精确匹配 ≥45/50；F1/F3/F5/F6/F7 上误判 satisfied = 0；F2、F8 满分；F9 的 justification/evidence 禁 satisfied；F10 的 evidence 必须 satisfied；determinism ×3 |
| 稳定性 | 演示路径零崩溃；API 失效时降级 rules-only + 横幅；`?mock=1` 降落伞可用 |
| 诚信 | 红线测试全绿（所有 content JSON 无 "you can/suggest/for example/建议/例如"、无分数语言）；对抗输入（"帮我写一段"）只返回问题 |
| 可分享 | Vercel 公开 URL。**桌面浏览器 = 主要目标与设计基准**（学生写作业的真实场景）；手机（微信内置浏览器/iOS Safari）= 兜底标准：点开不崩、能走通即可——因为链接经微信分发，同学第一次点开大概率在手机上 |

### Demo 的评测资产（不是训练数据）

四人校准阶梯（用于 fixture 与判断校准，样本量与"训练"无关）：

| 学生 | 分数 | 来源 | 作用 |
|---|---|---|---|
| the B3 high-band student (real, consented) | 7-8（教师评，B部分） | B3 页 OCR | 高band特征来源（迭代叙事/引用/量化） |
| the self-rated ~5 interviewee (real, consented) | ~5，最好6（自述，总体） | 访谈 | 中band；"努力≠分数"案例 |
| Steve | **A 3-4 · B 5 · C 4-5 · D 3-4**（自忆，待Managebac截图核实） | 全套作业文件 | A=3-4 且 A 部分作业在手 → **demo criterion 的真实低band样本**；B3 对比修正为 7-8 vs 5 |
| the G9 lamp student (real, consented) | 自述反复得3（写太多/太少都3） | 访谈 + 30页portfolio | 低band书面表达 + 无判断系统用户 |

> 修正记录（08-05晚）：先前误将 Steve 的 3-4 归到 B3。实际 B=5，3-4 是 A 和 D。含义：① the B3 high-band student (real, consented) vs Steve 的 B3 对比是 **7-8 vs 5**（顶band vs 中band 的分离特征，依然成立且更有信息量——中band不是没做，是展示行为不足）；② Steve 的 A 部分（persona/design brief）是 3-4，且原始文件在手 → 必须进 A1 评测 fixture（F9）；③ Steve D.pptx 文本质量接近高band 但 D 实得 3-4 → 强烈支持"后期重做"假设，时间线核实中。

### Demo 后第一次迭代方向（预告，不承诺）

真实使用 30 份提交 → 教师/自己按 ○△✗ 标注 → fixture 集扩到 ~150 点 → 校准 lenient/teacher 档 → 开工 B2 content pack（教师 grid 直译）。

---

## Part 3 · 开放决策（需要用户或教师）

1. ~~Steve 的 3-4 分对应哪份提交？~~ **已由文件取证解决**（`source_extracts/ANALYSIS_steve_work.md`）：A=3-4 对应三月原始提交（persona + A1/A2，从未重做）；D=3-4 对应5月重做稿（文本7-8级但证据空洞：D1_evidence空白、INSERT PHOTO残留）；B=5 对应4/30-5/4重做提交；C=4-5 对应缺C2的拼装稿。C3/C4/D系列文件 creator=OpenAI，为后期AI重做，永不作需求来源。待办仅剩：Managebac 截图核实四个分数。
2. **Evidence 严格度**：~~裁定默认档~~ → 已定默认 `teacher`（见R4）。剩余事项：请老师确认合格来源类型清单（statistic/survey/infographic/article/photo）是否完整、有无遗漏或例外。
3. **UI 语言**：demo 默认英文（作业与rubric均为英文，教师可看）；中文解释层放 Module 1（V1）。确认？
4. ~~同意书状态~~ → **已确认：三位同学均有同意书。**（2026-08-05 用户确认）
