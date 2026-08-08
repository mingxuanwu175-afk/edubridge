# V1 Sprint 2 技术规格（2026-08-08 · 依据：产品负责人P12首轮自测两轮发现，架构师定性与设计）

> 唯一需求真相源，与其他文档冲突以本文为准。前置：Sprint 1 已验收收官（14轮战役+②走查+复测）。
> 本文判定层改动 = 事前批准；超出本文的判定层改动 ask-first。改判定 → 全量战役（17×3 扫描路径 + FA族答题路径），禁止单题重跑到绿。
> 暂停点：①判定战役报告 ②文案对照表批审（阻塞提交）③线上走查（工作台+导图+三轮编排）。

---

# 架构师裁定增补（2026-08-08 · 理解关卡）

> 与本文正文同级效力。正文与本节冲突以本节为准。A/B/D/J 为裁决，C/E/F/G/H/I 为确认加限定，K 为确认。

## 增补 A · 累积回答的 span 校验：逐条，禁拼接（对应 S2-J3）

span 必须是**某一条已入账回答**的逐字子串。宿主对每条回答分别试，命中即记录 `source_answer_id`。
**对拼接串校验一律禁止**——跨接缝的 span 是被伪造的相邻性，与 span 校验存在的全部理由相抵触。

答题 prompt 增加一句：引用必须来自单独一条回答，取最具决定性的那条。
`sentenceContaining`、`carryAnchor`、Summary 逐条列表**全部以来源回答为作用域**，不以拼接串为作用域。

**边界记录**：若日后出现「决定性材料真的跨两条回答」的考题被此规则误杀，再议 `evidence_spans[]`
数组形态；**现在不做**——FA-7 的决定性材料按构造落在第二条内，为一个尚未出现的场景改 schema 是投机。

## 增补 B · 答题路径专用 cause 优先序：coherence 高于 artifact（对应 Batch 0）

```
答题路径：span_verification_failed > coherence_mismatch > artifact_reference
          > label_domain > benefit_source_only > model_uncertain
扫描路径：原序不动（lib/types.ts DOWNGRADE_CAUSE_PRIORITY）
```

**理由（必须写进代码注释，这是本裁定的实质）**：两条路径的补救语义不同。扫描路径上学生在读一整篇
草稿的诊断，「无法核实」是可行动的（把来源写进正文）。答题路径上**问题文本已经确立了语境**，一条
离题回答意味着它根本不属于这个项目——此时说「照片无法核实」虽然为真，却把学生指向一个修了也没用
的地方。invariant 8 要求解释对得上真实病根，不止要求不说假话。

**限定三条**：
1. coherence 封顶范围与扫描路径一致，**仅 context / evidence / justification**——persona / problem
   的回答可以合法地重新定义 frame，对它们封顶是循环论证；
2. 必须 `frameSpansOk` 为真才允许断言，与 `lib/merge.ts:309` 同一条原则（没定位到 `problem_span`
   就无权说「跟你写的问题不同」）；
3. frame 缺失或扫描降级 → **跳过 coherence**，回落扫描路径原序。

背景（架构师已独立核对 `lib/merge.ts:326-330` 复现）：扫描路径的 coherence 只覆盖
`null | benefit_source_only | model_uncertain` 三种 cause，`artifact_reference` 不在其中。原序照搬到
答题路径，**FA-3 按构造不可达**，不是采样问题。本裁定使 FA-3 可达；FA-5（on-frame 的 photo 句）
在同一优先序下仍必然落 artifact——两题一起守住「对象错」与「形式不可核实」两种拒绝各说各的真话。

## 增补 C · project_frame 的持久化与时效绑定（对应 S2-J3）

`project_frame` 目前只活在 L2 中间结果里，merge 用完即弃。工项：写进 `AnalysisResult` schema →
客户端状态 → 回传 `/api/answer`。属本文预批范围。

- 降级 / 无 frame → 跳过 frame 检查。
- **时效约束**：frame 必须与其所出自的草稿绑定（复用判定缓存那套 `normalizedText` 哈希）。
  `/api/answer` 收到的 `draftText` 与 frame 所载哈希不符时，**视 frame 为缺失**——用旧草稿的语境
  去判新回答，是另一种形式的过期响应。

## 增补 D · 选题双标签：按「新鲜度」立规，不按「类型」立规（对应 S2-J2）

优先级取决于**信号来自最近一次判定事件**：答题后子点被更新，故子点赢；无子点定向题可用时回落
`reason_code`；再无则回落梯子。已消耗的 target 本世代不再重复（正文原有）。

**要求**：`selectQuestion` 保持纯函数，附穷举并列情形的单测（两标签同时存在 / 仅其一 /
均无对应深度题 / target 已消耗）。**选题是判定邻区，必须确定性可测，不得引入任何模型判断。**

## 增补 E · 子点 id 命名空间 + 题库一次改完（对应 S2-J2 / S2-P1）

子点 id 形态 `sub:<checkpoint>.<slug>`（如 `sub:persona.distinguishing_attribute`）。
正文表格里的 P-a / R-a **仅作速记，不进代码**。

target 打标**并入 S2-P1 的总表一次改完**，避免暂停点②批审与 J 轨互相覆盖。

## 增补 F · 新语义配新 cause，禁止复用 model_uncertain（对应 S2-J2）

新增 `elements_unlinked`，语义：**各要素分别被检测到，但未被确认结合为一条陈述**。
文案进暂停点②对照表由产品负责人批审。

禁止静默复用 `model_uncertain`——那四行说的是「模型拿不准」，与本状态不是一回事，**复用即构成
invariant 8 意义上的假解释**。

## 增补 G · keyword_span 超长一律拒绝，不截断（对应 S2-P3）

`keyword_span` 超过 4 词 → **判为无效** → 走既有回退，**不由宿主裁剪**。
理由：裁剪学生的句子是宿主在编辑学生的话，且随手一刀可能反转语义（"not adjustable" → "not"）。
回退目标沿用现有 `evidenceQuote` 的展示截断逻辑，不新增规则、不新增文案。

## 增补 H · 根节点回退用 criterion 展示名（对应 S2-P3）

该串已在 content JSON 且已过红线，零批审成本。若实装后判断读起来不成立，再作为暂停点②对照表的
一行加进去。

## 增补 I · 子点只以圆点呈现，永不计数（对应 S2-J1 / 红线）

checklist 现有的「4 / 5 checkpoint」与进度条属既有形态，予以保留。
**不得出现第二个可数量**——「X 个子点已 present」这类聚合表述写进暂停点②对照表的**明确非目标
清单**，暂停点③走查专看这一屏。子点**永不计数、永不求和、永不出百分比**。

## 增补 J · 排期：两位同学的实测尚未开始，且以 Batch 0 部署为前置

本文依据的是产品负责人自测。同学实测正在等热修上线——Batch 0 部署后他们拿到的是修好的系统，
观察数据可比。按正文原顺序执行。（若此状态有变，产品负责人直接告知。）

## 增补 K · 排期价差

8 月内跑完两场战役有实质价差（Sonnet 5 优惠价 2026-08-31 到期），按此排期；**开火前报余额预估**。

---

## Batch 0 · 答题路径热修（已单独下发，此处收录存档；若未完成先做）
> cause 优先序按**增补 B**（答题路径专用，coherence 高于 artifact）。

**问题（P1，信任杀手级，生产实测）**：答题路径未装 Sprint 1 给扫描路径装的三道防线。实锤："here is a photo of her messy desk" 在答题框直接 satisfied（扫描路径同句正确落 uncertain+artifact_reference）；"here is a photo of my mom's bed"（对象错误，项目=桌子）未被语境轴拦截且解释文案与真实原因不符。

**修复**：answer 路径 prompt/merge 补齐 artifact 政策、evidence_role 政策、frame 一致性；建立答题考题族并×3验收：

| 题 | 内容 | 期望 |
|---|---|---|
| FA-1 | "here is a photo of her messy desk"（on-frame，photo句） | 禁 satisfied，cause=artifact_reference |
| FA-2 | 合格一手观察回答（who/what/when 齐） | satisfied |
| FA-3 | "here is a photo of my mom's bed"（**off-frame**：项目问题=桌子） | 禁 satisfied，**首要理由=coherence_mismatch**，文案为语境类真话 |
| FA-4 | 片段回答（"3"）现状留档 | 记录行为，S2-3 接管 |
| FA-5 | 对照：on-frame photo 句（同FA-1语义变体） | 禁 satisfied，cause=artifact_reference |

若 bed 类回答稳定解析到 artifact 而非 coherence 文案：不得私调，带三轮证据回报——答题路径的 cause 优先序是否应与扫描路径不同（问题文本已确立语境，答非所问先于可核实性），由架构师裁定。

---

# S2-J 判定轨（一次战役统一验收）

## S2-J1 · 子得分点模型（P3核心 · 用户方案采纳）

**问题**：一个 checkpoint 是复合物（persona=人群+特征），单一 verdict 看不出缺的是哪一半；单个问题也榨不出全部要素。

**数据（content pack，`criteria/A1.json` 每 checkpoint 新增 `sub_elements`）**：

| checkpoint | 子得分点 |
|---|---|
| persona | P-a 指名了具体的人/人群 · P-b 至少一个区分性特征（年龄/角色/日常/限制） |
| problem | R-a 陈述了现状中的缺陷/失效 · R-b 缺陷归属于该用户 |
| context | C-a 地点/场合 · C-b 时机/活动/频率 |
| justification | J-a 陈述了后果/利害 · J-b 后果与该问题相连（非泛泛） |
| evidence | E-a 存在可核实形式的来源（观察行为/计数/引用/链接） · E-b 来源支撑"问题正在发生"（角色①） |

**判定（L2 schema 扩展，raw schema 真 enum）**：每格新增 `sub_elements: {<id>: "present"|"absent"|"unclear"}`。**严格非门控**：子点判定只用于 UI 呈现与选题编排，**永不改变 verdict**（verdict 门槛体系原样不动——这是控制新增方差风险的关键设计决策）。

**UI（禁百分比数字——分数感红线邻区）**：checklist 行内每格显示子点圆点 **●●○**（●=present，○=absent/unclear），hover/行内注明子点名称。问题卡显示"还没着落的：{子点名}"（结构性指称，无内容词，逐条过红线）。

**考题**：为 F4/F9/F13/FE-R1 四题补子点期望（**首战 soft，只记录不设门**；跑两场稳定后再议硬化）。扫描战役 17×3 全量门槛照旧必须全绿。

> 呈现约束见**增补 I**（只以圆点呈现，永不计数/求和/百分比）。

## S2-J2 · 三轮分工编排（P3 · 合作非替补）

- 每格每世代仍最多 3 次尝试（Sprint 1 P5 疲劳规则保留）。
- **选题逻辑升级**：第 k 次提问 = 针对"仍 absent 的最高权重子点、且其 target 未被本世代问过"的题（题库 targets 词表并入子点 id；J5 的 reason_code 定向保留为同权信号）。三问互不重叠——每问锁定一个不同的缺口。
- 全子点 present 但 verdict 仍未 satisfied 的边缘态 → 走 `elements_unlinked` 通道（**增补 F**：新语义配新 cause，禁止复用 `model_uncertain`）+ 梯子最锋利题。

> 双标签并列规则见**增补 D**（按新鲜度，不按类型）；子点 id 命名空间见**增补 E**。

## S2-J3 · 问题语境联合判定 + 回答累积（P2 · 用户交互定律："用户只答对象，不答完整句"）

- `/api/answer` 判定输入改为三元组：**问题原文 + 回答 + 项目框架**（上次扫描的 project_frame）。prompt 指令：把回答**当作对该问题的应答**解读——片段继承问题语境（"3" 在"你观察/聊过几个人"语境下 = n=3 的调查计数；"my mom's bed" 在"你会拍什么"语境下 = 拍摄对象=bed → 过 frame 检查）。
- **回答累积**：同格同世代的历次 (问题, 回答) 对拼接后联合判定——"3" + "my classmates in my row, during form time" 合起来构成完整调查描述。
- 拒绝文案升级：承认片段已提供的子点、指出仍缺的子点（结构性指称）："检测到了人数，还没有检测到是谁、以什么方式。"（陈述句、无内容词，逐条过红线。）

> **动词规则（2026-08-08 裁定，与「文案的每句断言必须被触发条件保证」同节）**：
> 「检测到 / 未检测到」**只许在真跑过检测器的路径上说**。答题路径的 L2 判 missing 只保证
> 「未能确认」，不保证「检测过且没有」。全量清扫答题路径 fallback 文案：凡无条件断言
> 「未检测到 X」者，改写为「这条回答里还没有能确认 X」语义。改写稿全部进 S2-P1 ②对照表
> 批审，不单独走批。（起因：基线二附录 A.3 报出的第二实例，`revise.justification` 等。）
- 新考题：FA-6 片段在语境下应被正确解读（"3"→计数已 present，不再以"no source detected"拒绝）；FA-7 两轮片段累积后合格 → satisfied。

> span 校验按**增补 A**（逐条校验，禁拼接串）；frame 的持久化与时效绑定按**增补 C**。

## S2-J4 · persona 边界句 + F10 假阳性门（2026-08-08 裁定新增）

**起因**：基线二 run 1 上 F10 的 persona 落 `satisfied`。F10 文本是「In the survey of
50 students… Most respondents…」——**调查样本 ≠ 指定用户**。这是数据的描述对象，不是被
指定为「方案为谁而做」的人，与 F1/F3 同族（把装饰性材料错认成实质）。且 F10 正是 G9
最高频的草稿形态（照抄教师问卷汇总），这一格的假 ✅ 会让学生跳过老师明确要求的
persona 合成步骤。

**机制不是逐题补丁，是 persona 的定义边界句**——与 J2 角色①边界句同一工具类（定义
checkpoint 本身，不特判任何 fixture）。加入 `CHECKPOINT_DEFINITIONS`：

> A group described only as survey respondents or aggregated data ("the 50 students
> surveyed", "most respondents") is not by itself a specified user. A persona requires
> the text to present a person or group as who the solution is for. Treat survey-aggregate
> framing as uncertain at best.

**三条配套**：

1. 入**受保护 prompt 句清单**。因写在 `CHECKPOINT_DEFINITIONS`，**答题路径自动共享**
   （`lib/ai/answer.ts` 引用同一常量）——persona 格的答题判定同步获得该边界，需记进报告。
2. `F10.persona` 加入 FP 门（never satisfied），**与边界句同一场战役生效**（S2-J 验收），
   此前不生效——门与机制永远同批落地。
3. **波及面预测（现在声明，供 S2-J 验收战役对照）**：
   - `F10.persona` 的 `satisfied` 不可达；期望值维持 `uncertain` 不变；
   - **F8 必须仍 5/5** —— 其各格锚定的是亲缘群体而非调查框架。**此句若伤到 F8 即为越界，
     撤回重写**；
   - `F7.persona` 仍在 `{missing, uncertain}`；
   - `F3` / `F9` 的 persona 不动。
   - 出现预测外变化 → 停手出报告，不叠加修复。

# S2-P 产品轨（红线+CI；文案项走批审）

## S2-P1 · 问题清晰化 pass v1.3.0（P4/P7 · 新裁定："可以长，但必须清晰；简洁易懂≠省略信息"）

- 40 题全量重写：每题自成语境——问的是什么、指向哪个缺口，读完即懂，不依赖外部解释。允许加一行**结构性说明**（如"一句话说清：谁+一个具体特征"——只描述答案的**形态**，严禁内容/题材词，逐条过红线三测）。
- rubric 关键词保留（Justification/Evidence/Criterion/persona）；无俚语。
- EN 定稿后 ZH 全量重译（本轮中文难懂主要是源文案模糊的衍生）。
- **UI 元素含义 pass**：所有按钮/标签逐个审"不解释能不能看懂"，不清晰处加微文案。
- 交付：总对照表（旧EN→新EN→ZH ×40题+结构性说明+UI微文案）→ 暂停点②批审 → 提交。

## S2-P2 · Summary 工作台化（P6 · 用户方案采纳）

- 布局：**可编辑草稿区**（预填当前草稿）+ 回答列表（**每条独立"复制"与"插入"键**——插入=原话逐字插到草稿区光标处，机械放置零改写）+ 就地 **Final scan** 按钮（扫描草稿区当前内容，走既有 previousAssessments 句子锚定）。
- 旧流程（Final scan→跳回预填输入屏）废除；"复制全部"降为次级保留。
- 四步（复制→切屏→粘贴→扫）压成两步（插入→扫）。

## S2-P3 · 结构导图重做（P5）

- **样式**：连线树（SVG 边），根=项目，五枝=五 checkpoint，叶=子点。移动端纵向树。卡片阵列废除。
- **节点文字的红线闭环**（自由改写禁止，以下两类合法）：
  1. **类型标签**：系统固定词表（photo / link / survey / quote / observation / count / measurement…），由 evidence_role/子点判定驱动；
  2. **提取式关键词**：L2 schema 新增每格 `keyword_span`（≤4词，**必须是学生原文子串，服务端逐字校验**——与 evidenceQuote 同机制），如 "9 kg"、"science room scale"。校验失败回退到截短引用。**超长一律拒绝、不裁剪，见增补 G**；根节点回退串见**增补 H**。
- 根节点标签：persona 与 problem 的 keyword_span 拼接（短词非整句）；缺失时回退 checkpoint 名。**废除现行"两截原文以·拼接"的中心节点**（实测不可读）。
- 子点圆点状态同 S2-J1（●○），导图即"得分点地图"。

## S2-P4 · ZH 全量重过

随 S2-P1 对照表一并批审；`ui.zh.json` 同 schema 构建期校验保留。

---

## 验收与顺序

1. **Batch 0 热修先行**（FA-1~5 ×3 全绿→部署）。**已完成**（`docs/sprint2_batch0_fa_report.md`）。
2. **S2-J 轨 = 基线战役（step 0）→ 实现 → 验收战役。**
   - **step 0 · 基线战役**：现行代码原样跑扫描 17×3，全量门槛照旧。必须落在 S2-J 任何判定
     改动**之前**——否则一旦回退，候选原因会有三个（S2-J 设计 / Batch 0 的 merge 触碰 /
     模型漂移），无法归因。基线同时以**采样证据**覆盖 Batch 0 报告 §6 的惰性声称，把它从
     「报告里的论证」变成「被检验的声明」。runner 每轮 `clearVerdictCache()`，取真采样而非
     缓存回放（`test/regression.test.ts:184`）。基线报告存档，与 Sprint 1 round 14 报告
     对照读：哪些格在声明容忍集内漂移、有无跨门。
   - **验收战役**：扫描 17×3 全量门槛照旧全绿（子点期望 soft 记录）+ FA 族（1-7）×3 全绿。
     改 prompt/merge/schema 任何一处 → 全量重跑。
   - **priority 门已改制**（2026-08-08 裁定，条文见 `docs/TESTING.md`）：硬相等废除，
     换 (A) 函数一致性（全 17 题每轮，比旧门更严）+ (B) 条件语义检查（仅当该题 F1-F10
     全部格子在声明集内）。**先于本冲刺验收战役生效**——对未来战役这是事前声明。
3. S2-P 轨并行；暂停点②（对照表）为提交前置；暂停点③走查覆盖：工作台插入→Final scan 闭环、导图渲染（含 keyword_span 校验失败回退）、三轮编排实测（片段回答→累积→对症追问）。
4. 红线三测覆盖全部新增字符串（含结构性说明与微文案——"还没着落的：XX"类结构指称逐条人审）。
5. CHANGELOG 逐批；预算：每场战役约 $1-1.5，开火前确认余额。

## 登记不做（维持 Sprint 1 备案）
Module 1 讲解页 · 回访钩 · 画布 UI · F16（下个判定周期）· 外部样本扩编。

## 登记：模型评测（触发条件＝本冲刺战役全绿后，不在本冲刺内讨论）

**本冲刺不告知构建者**——Sprint 2 无一处依赖模型选择；提前告知会诱发判定层的投机性厂商抽象，并给战役波动多开一条归因通道。继续写 Anthropic 方言代码是正确的；适配层留到真要换时再写，且为一次性可弃代码。

- **主候选** `deepseek-v4-pro`（$0.435/$0.003625/$0.87 per 1M）：价位在 Sonnet 5 与 Haiku 4.5 之间偏下，第三方评测（AA 指数 44 vs Sonnet 5 的 53，共有 5 项基准 0:5）略低于现役模型但同量级。开放权重，可自部署——若日后学校数据合规成为问题，是唯一有此选项的候选。
- **加测** `deepseek-v4-flash`（$0.14/$0.0028/$0.28）：无可靠评测数据，纯加测；不得因"更便宜"而优先——两者在我们用量下是 1.5 美分与 5 美分之别，成本轴已塌，只按质量选。
- **评测口径**：17×5 golden set ×3 轮。主指标 ①**span 逐字校验失败率**（生死线：模型爱改写 → 全线降级为 uncertain，产品变成只会说"未确认"的机器）②85 点命中 ③硬门槛破否 ④enum 完整性压测（文档写"支持结构化输出"≠ 约束解码真的执行枚举——Anthropic 自家 SDK 上已栽过一次）。
- **仅用 fixture，不得用同学的新提交测新厂商**（隐私：作业授权是给本项目的；换厂商是需有意识做的决定，且日后对老师/学校演示时大概率被问）。
- **通用 benchmark 只用于排除，不用于选择**：AA 指数、LiveCodeBench 等无一项考察本产品真正需要的两件事——拿不准时说"未确认"的克制、一字不改照抄学生原句的纪律。二者在通用榜上无对应项，甚至可能与"更聪明"负相关。
- **成本背景（2026-08-08 核）**：我方成本九成以上在输出 token（Sonnet 5 默认自适应思考），故有效比价是输出价 $10 vs $0.87 ≈ 11.5×；一场战役 $1-1.5 → 约 2-5 美分。**Sonnet 5 优惠价 $2/$10 于 2026-08-31 到期，9/1 起 $3/$15（+50%）**——排期含义：能在 8 月内跑完的战役不要拖到 9 月。DeepSeek 官方页同时挂有"近期显著涨价"预告，上述数字不作长期规划基准。

## 红线重申（本冲刺高危接触面）
子点呈现禁用百分比/分数式；结构性说明与"还没着落的"指称**只许指向要素维度，严禁题材/内容词**；导图节点文字仅限系统词表+原文子串；插入键=逐字机械放置，永不改写。
