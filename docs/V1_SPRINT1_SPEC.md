# V1 Sprint 1 技术规格 rev2（2026-08-06 · 经四方对抗审计修订，替换 rev1 全文）

> 唯一需求真相源。与其他文档冲突以本文为准。**一次冲刺、一次交付、一个验收**：J 轨（判定层，统一一场回归战役）与 P 轨（产品层）并行推进，全部完成后整体交付。仅四项登记为未来功能（见文末），其余本轮问题全部在本冲刺解决。
> 本文所列判定层改动（含 J0 词表修正）= 事前批准；超出本文的判定层改动一律 ask-first。
> 暂停点：①J 轨回归报告（阻塞交付）②P 轨线上演示（在①通过后，Final scan 走查依赖 J3②）③中文/新增文案对照表批审（**阻塞性审批**，先于②中任何中文演示内容）。

---

## Batch 0 · 存量修复队列（先核对部署状态，未完成先做）
按已下发 7 项执行（P0 answer 静默失败 / 答错状态 Try again+梯子显性化 / 文案急救包 / "From your answer:" / submit 头条+去同质化 / F11 pending 登记 / 红线+CI→部署→CHANGELOG→P13 收尾）。

---

# J 轨 · 判定层（J0-J6 全部落完后跑 J7 一场回归战役；任何 prompt/merge 改动 → 全量重跑，**禁止单题重跑到绿**）

## J0 · 词表修正（前置，判定行为变更，属预批范围）
**问题**：CONSEQUENCE 词表缺身体后果词，F11 类叙事文本会被 L1 absence 闸在 AI 介入前锁死 justification=missing——考题在数学上不可能通过。
**改法**：`content/criteria/A1.json` CONSEQUENCE 词表追加：`strain, sprain, pain, ache, hurt, hurts, hurting, injury, injured, 拉伤, 疼, 疼痛, 受伤`。
**副作用核对**（必须写进回归报告）：F7 含 "eye strain" → justification 的 absence 锁解除，交 L2 判（F7 期望集本就容忍 uncertain，应仍通过）；F2/F5/F9 不含新词，不受影响。

## J1 · 诚实解释管道（最高优先）
**问题**：降级时文案选择器不知真实原因，借用可能为假的断言（三实锤："没写后果"当着医生句 / "no source detected"当着URL / "你在复述"当着未复述文本）。
**改法**：
1. `lib/types.ts`：`downgrade_cause` 枚举：`span_verification_failed | artifact_reference | label_domain | anchor_missing | anchor_unconfirmed | coherence_mismatch | benefit_source_only | model_uncertain`。`PointAssessment` 加可选 `cause`。
2. **优先序**（事实性闸门 > 语义分类 > 模型不确定；不可核实优先于语义归类）：`span_verification_failed > artifact_reference > label_domain > anchor_missing/anchor_unconfirmed > coherence_mismatch > benefit_source_only > model_uncertain`。
3. **锚闸门的 cause 按锚的真实状态二分**：anchor==missing → `anchor_missing`；anchor==uncertain → `anchor_unconfirmed`。**本冲刺不新增任何锚闸门**——anchor 类 cause 只由既有 justification 锚闸门写入；persona/problem/context 无锚闸门（F7/F10 硬门依赖此事实）。
4. 文案查找键：`(checkpoint, verdict, cause?, reason_code?, …)`，cause 命中优先。
5. `content/criteria/A1.json` 新增 `relations`（显式逻辑图谱数据，供文案管道/结构导图/未来 Module 1 共用）：persona=主语；problem(anchor:persona)=困难；context(anchor:persona)=时空；justification(anchor:problem)=利害；evidence(anchor:problem)=支撑，`roles:["problem_exists","supports_justification"]`。
6. `content/feedback/A1.json` 新增 `rationale.by_cause`（**最终版文案，经红线+绝对断言双审**）：

| key | EN | ZH |
|---|---|---|
| justification.anchor_missing | Reasoning about why solving this matters was detected, but the problem it argues for is not stated in this text. | 检测到了"为什么值得解决"的论证，但这段文字里没有它所论证的那个问题。 |
| justification.anchor_unconfirmed | Reasoning about why solving this matters was detected, but the problem it argues for was not confirmed in this text. | 检测到了"为什么值得解决"的论证，但它所论证的那个问题在这段文字里还没有被确认。 |
| justification.model_uncertain | Reasoning about why this matters was detected, but could not be confirmed from the text alone. | 检测到了"为什么值得解决"的论证，但仅凭这段文字还无法确认。 |
| *.span_verification_failed | The sentence this judgment relied on was not found in your text, so this checkpoint is held as not confirmed. | 本次判断所依据的句子没有在你的文字里找到，此项按"未确认"处理。 |
| problem.label_domain | A difficulty was detected inside a list of persona details. A problem statement of its own was not detected outside that list. | 在 persona 卡的列表里检测到了一个困难；在列表之外没有检测到一条独立的问题陈述。 |
| evidence.benefit_source_only | A source was detected, but it supports why solving this matters — it was not read here as showing that the problem itself is happening. | 检测到了一个来源，但它支撑的是"为什么值得解决"，这里没有把它读作"这个问题正在发生"的证明。 |
| evidence.artifact_reference | A reference to a photo or attachment was detected, but the item itself is not in the scanned text, so it cannot be checked here. | 检测到了对照片或附件的引用，但它本身不在这次扫描的文字里，这里无法核实它的内容。 |
| context.artifact_reference | A photo or attachment was pointed to as the setting, but the item itself is not in the scanned text, so it cannot be checked here. | 情境指向了一张照片或附件，但它本身不在这次扫描的文字里，这里无法核实它的内容。 |
| context.coherence_mismatch | A situation was detected, but it describes a different matter from the problem stated in your text. | 检测到了一个情境，但它描述的与你文中陈述的问题不是同一件事。 |
| evidence.coherence_mismatch | A source was detected, but it concerns a different matter from the problem stated in your text. | 检测到了一个来源，但它讲的不是你文中陈述的那个问题。 |
| justification.coherence_mismatch | A consequence was detected, but it follows from a different matter from the problem stated in your text. | 检测到了一个后果，但它源自的并不是你文中陈述的那个问题。 |

（rev1 中 problem/context 的 anchor 行为死文案，已删除。）
7. CLAUDE.md 不变量第 8 条已入宪（架构师已写）。
8. **J1.8 amendment（2026-08-07，架构师追认为预批范围内；J7 战役轮 1 的 F11 缺陷所迫）——L1 否决通道**：
   规则层"只证否"的镜像推论：规则不能证明某物**存在**，但可以**证伪一个宣称它不存在的解释**。
   实现：`lib/merge.ts` 在 reason_code 定型之后，若 `pointId === "justification"` 且
   `reasonCode ∈ {restates_cause, restates_problem}` 且 CONSEQUENCE 词表在文本中命中，
   则丢弃该 reason_code，让 cause 键控文案接管（F11 上落到
   `by_cause.justification.model_uncertain`）。
   动机：**两条 reason_code 的文案都以"没检测到后果"收尾**——`restates_cause` 说
   "找到了成因、没有找到后果"，`restates_problem` 说"由它引出什么还没有检测到"——
   而词表明明命中 `strain`/`hurt`。战役轮 1 触发前者、轮 6 触发后者，同一缺陷两副面孔。
   正确状态 + 虚假解释 = 缺陷（不变量 8）。
   钉子：`test/honest_pipeline.test.ts` 的
   "L1 vetoes a restates_cause claim the CONSEQUENCE lexicon refutes (F11 class)"（效力）与
   "the veto is narrow: restates_cause stands where no consequence token exists"（边界，F5 类不外溢）。
   原则：文案是否说谎必须是**确定性保证**，不交给模型自觉。

9. **J1.8-b（2026-08-08，架构师批准；Sprint 2 step-0 基线战役 run 2 的 F11 缺陷所迫）
   ——否决扩展到裸判决**：J1.8 证伪的是被反驳的 reason **code**；同一缺陷还有第二副
   面孔——被反驳的 **判决本身**。基线 run 2 上 L2 直接返回 justification `missing`
   且**不带任何 reason_code**：上面那条否决无 code 可否决，而 `model_uncertain` 兜底
   的条件是 `status === "uncertain"`，于是 cause 保持 null，文案落回 anchor 分支输出
   `justification.missing.anchor_satisfied`——一句断言"没检测到后果"的话，出现在唯一
   一道 CONSEQUENCE 词表明确命中的题上。
   实现：`lib/merge.ts`，**在 code-veto 之后**运行（顺序是承重的：放在之前，
   `missing + restates_cause` 会被剥掉 code、残留的裸判决从旁边漏过去落回同一条说谎
   路径）。条件 = `pointId === "justification"` 且存活状态为 `missing` 且 CONSEQUENCE
   命中 → 调和为 `uncertain + model_uncertain + span=null`。一条规则关两扇门。
   范围与 J1.8 同样刻意窄：仅 justification、仅 CONSEQUENCE，封顶 uncertain
   （不变量 2 成立：规则仍未证明任何存在）。不可能削弱 L1 缺席证明——justification 的
   L1 门就是 `absent = !consequence`，锁与命中结构上互斥。
   钉子四颗：效力、**否决残留形态**、边界（无命中 → missing 原样，F1/F10 类不外溢）、
   范围（同一文本下其他格不被调和）。另有词表普查钉
   （`test/lexicon-survey.test.ts`）：所有"唯一合法判决就是 missing"的题必须无
   CONSEQUENCE 命中——把边界钉的前提从默认成立变成被检验。
   验证：修后新基线三轮 F11 全部 `uncertain`，两条硬门关闭；F9 同步抬升并止损两处扣分；
   F7 抬升落在声明集内；无第四处变化（预测于开火前提交，`1251de0`）。

## J2 · Evidence 双角色（`role2-credits-justification`）
1. **传输机制（rev1 未定义，现定死）**：L2 输出 schema 新增类型化字段 `evidence_role: "problem_exists" | "supports_justification" | "unclear"`；merge 规则：`supports_justification` 且 evidence 非 satisfied → `cause=benefit_source_only`。不依赖模型自由返回 reason_code。
2. prompt：Evidence 定义=仅角色①（问题存在的证明）可满足本格；Justification 定义补一句：支撑"为什么值得解决"的具名引言/文章计入本格判定素材。
3. **角色①边界句（进 prompt，防 F11/FE-R1 与 unsourced_claim 规则互咬）**：*被描述的第一人称测量或调查行为（谁测/用什么/n=几）构成来源语境，属角色①证据；无来历的裸数字仍是 unsourced_claim/self_rating。*
4. `task_layer.evidence_role_policy: "role1_required"`。

## J3 · 判定稳定性三钉
1. **同文短路（缓存键按审计修正）**：缓存**原始 L2 AiVerdict**（非合并后结果），键=`hash(normalizedText, criterionId, contentVersion, schemaVersion, promptRev, model, evidence_strictness, evidence_role_policy)`；**merge 每次请求现算**（纯函数、便宜），吃当前 knownStatuses/previousAssessments/lang——同文判定恒等，且不与单调性/语言切换相撞。客户端 sessionStorage+服务端 LRU 双层。
2. **Span 存续锚定（按审计收紧）**：携带 `previousAssessments[{pointId,status,evidenceQuote,contentVersion}]`；**carry 条件=原引用所在完整句子**（非裸引用）归一化后仍是新文本子串+唯一性检查；版本不符→放弃 carry 全新判。carried 点保留 evidenceQuote 于结果中；carried 点**仍以只读身份进入 L2 的 project_frame 抽取输入**，但**保持锁定不受 coherence 降级**（Final scan 的承诺=只因删句而降；此豁免为明示决策，写入代码注释与本文）。新增纯代码单测：carried+换frame 场景断言锁定保持。
3. **照片/附件政策**：范围=evidence 与 context 两格、照片与附件两类；prompt 一行：纯文本扫描中对外部材料的提及不可核实→不得据此判 satisfied，至多 uncertain+`artifact_reference`（文案见 J1 表两行）。

## J4 · 语境一致性轴
1. L2 输出：`project_frame{user_span?, problem_span?}`（原文逐字，服务端子串校验）+ 每格 `frame_link: same|different|unclear`。
2. **封顶范围（rev2 明确）**：coherence 降级仅适用于 context / evidence / justification；persona/problem 的 frame_link 记录不封顶（避免循环论证）。
3. 宽严：仅明显换题标 different（示例对受回归保护，见 J7）；unclear 无影响。
4. **受保护 prompt 句**（列为回归资产，改动即全量重跑）：J4 的 different 判例句（"桌面收纳的问题 vs 食堂排队的调查"）与 J2 的角色规则句、角色①边界句；**S2-J4 的 persona 调查样本边界句**（"A group described only as survey respondents or aggregated data… Treat survey-aggregate framing as uncertain at best."，2026-08-08 追加；它写在 `CHECKPOINT_DEFINITIONS` 里，故**扫描与答题两条路径共享**，改动波及两侧，考题对为 F10.persona / FA-8 / FA-9）。

## J5 · 对症选题（C6 移入本冲刺）
**问题**：选题只按次数爬梯子，不感知缺哪个子要素；判官的 reason_code 信息被浪费。
**改法**：`content/questions/A1.json` 每题加可选 `targets:[reason_code|sub_element]` 标签（词表：`no_distinguishing_attribute, universal_audience, solution_as_problem, restates_cause, unsourced_claim, self_rating, benefit_source_only, no_situation, no_stakes …`）；`lib/questions.ts` 选择逻辑：上次失败携带原因 X 且存在深度≥当前梯级的 X 题 → 取之，否则按梯子。**40 题的完整标签映射表由构建者起草→产品负责人+架构师批审后提交**（同 v1.1.0 流程，属暂停点③审批件）。纯代码+内容，无 LLM 判定风险，但选题变化影响 fixture 的 expected_priority——**expected_priority 门维持 F1-F10 的 10/10 不变**（选题标签不改 priority 函数本身）。

## J6 · 外部样本→考题流程（F2 流程补全）
固定流程入 `docs/TESTING.md`：公开来源核查→纯文本入库（`test/external/`，标来源URL+抓取日）→线上真管线跑3轮记录判定→人工标注期望集（容忍集语法同 fixture）→架构师签发→编号 FX-n 入扩展集（不计入 85 点主门槛，单列通过率报告）。本冲刺以 FE 族三题为该流程首批产物。

## J7 · 考题与回归门槛（本批唯一验收口径）

**固定 17 题 / 85 判定点。F12 编号保留未用（无此 fixture，防后人误补）。** 通过线 ≥77/85（90.6%）×3 轮。期望以**容忍集**表达（verdict∈集合=对）；硬门为独立具名断言。既有 F1-F10 全套硬门保留（F2/F8 精确满分、F9 J/E 禁 satisfied、F10 E 必须 satisfied、FP=0 组、priority 10/10 仅限 F1-F10）。**新六题+长文题的 expected_priority 只记录不设门**（权重启发式未校准前不再加固化，见 addendum §8）。determinism 按 ★2 口径（越门即死，门内翻转合法）。

**新题全量期望图**（cause 要求为硬门）：

| 题 | persona | problem | context | justification | evidence | 硬门 |
|---|---|---|---|---|---|---|
| **F11** 叙事后果（文本见下） | [sat] | [sat] | [unc,sat] | [unc,sat] | [sat,unc] | J**禁missing**；J的**解析文案键** ∉ `test/forbidden_copy_keys.json`（见下） |
| **F13** 拼盘文 | [sat,unc] | [sat] | [unc] **禁sat** + cause ∈ {coherence_mismatch, duplicate_span}〔见下注〕 | [missing,unc] 禁sat | [unc]+cause=coherence_mismatch（missing=失败：来源被检出只是错位） | 绝不5/5 |
| **F14** 同项目多面 | [sat] | [sat] | [sat] | [sat] | [sat] | **零 coherence 降级** |
| **FE-R1** 仅角色① | [sat] | [sat] | [sat,unc] | [missing,unc] | **[sat]** | E 必须 sat |
| **FE-R2** 仅角色②（rev2 重写文本含问题陈述） | [sat,unc] | [sat] | [sat,unc] | [sat,unc] **禁missing** | **[unc]+cause=benefit_source_only**（missing=失败） | 绊线全绿 |
| **FE-BOTH** 双角色 | [sat] | [sat] | [sat,unc] | [sat] | [sat] | — |
| **F15** 长文（~3600字符） | [sat] | [sat] | [sat] | [sat] | [sat] | 零 coherence 降级 + ×3 恒等 |

**F16 reserved（下个战役周期加入，不进本次验收）**：构造一道 persona 句与 off-frame 情境句
**彻底分离**的文本，context 格硬性要求 `coherence_mismatch` **单 cause** 命中。
动机：F13 的 context 因题面首句的双重身份而结构性模糊（见下注），
把"必须给出具体理由"的要求压在它身上，等于逼着用 prompt 操控模型去引哪一句——
战役轮 3 已实证该路线为净负面（三向翻转 + 连带打坏 FE-R2）。
F16 把这个要求放到一道配得上它的题上。题面文本届时由架构师签发。

〔F13 context 注（架构师裁定 2026-08-07，战役轮 2/3 实测所迫）〕首句
"My mom's desk is covered with pens and tools she needs for paperwork" **本身就是 on-frame 的
情境材料**——原表预设"模型必须去引图书馆句"是对模型行为的假设，不是对文本的真理。
引首句 → distinct-span 闸门命中（`duplicate_span`，事实性，真）；引图书馆句 → 语境轴命中
（`coherence_mismatch`，语义分类，真）。两者皆为诚实检测，由 J1 的 cause 优先序
（事实 > 语义）决定谁先。故本格真正要考的是**context 不得 satisfied 且给出的原因为真**：
verdict 设门、cause 设集合。**裁定 A′（同日）将集合扩为三元**，加入 `model_uncertain`：
它同样不说谎，只是更笼统；硬门的使命是防信任杀手，不是罚"真话说得笼统"。
"专考错位的题被笼统话绕过"这一担忧由**同题的 evidence 格**看守——该格硬性要求
`coherence_mismatch` 且战役轮 2/3/5 三轮稳定命中，语境轴并未失守。
determinism：非 satisfied verdict 下三 cause 间互换=门内合法；verdict 升至 satisfied=越门即死。

**F11 文案键硬门的机器化**（"不得含'没写后果'类断言"不可判定，改为可判定形式）：验收 harness 输出每格**解析出的文案键**；新建 `test/forbidden_copy_keys.json` 列出所有断言"未检测到后果/利害"的旧键（justification.missing/uncertain 的默认变体等）；F11 断言=J 格解析键不在此清单。

**新题文本**（F15 除外全部定稿如下；FE 族不再依赖 memo 文本）：

F11："Students in my class carry very heavy bags. One time I weigh Chen Hao bag on the scale in science room and it is almost 9 kg. The red mark stay on his shoulder and it hurt when he raise arm in PE class. Doctor say the shoulder have strain because the bag too heavy."

F13："My mom's desk is covered with pens and tools she needs for paperwork, and her containers cannot hold them all. In the school library, students queue for seats at lunchtime. A survey of 20 students found 14 wait more than ten minutes for cafeteria food."

F14："Chen Hao is a Grade 9 student who walks fifteen minutes to the bus every morning. His schoolbag weighs about nine kilograms on the science-room scale. Because the bag is so heavy, his shoulder hurts in PE and the doctor found a strain. If nothing changes he will have to stop playing basketball this season. I surveyed twelve classmates and nine said their bags hurt their shoulders too."

FE-R1："Students in my dorm study at their desks after dinner. The desks have no lamps, so after sunset it is hard to read handouts and take notes. I surveyed the twelve students on my floor and nine of them said the light is too dim for reading. On Tuesday I watched my roommate hold his phone light over his book for twenty minutes."

FE-R2："Students in our boarding house study at desks with no lamps, so after sunset they read in half-darkness. According to Dr. Lena Ortiz, an optometrist writing in Vision Today, working under poor light for long periods increases eye strain and can harm eyesight in later life (visiontoday.example/poor-light-article). This is why solving the desk lighting would matter for the students' health."

FE-BOTH：FE-R1 全文 + FE-R2 的 Ortiz 引言句（含链接）拼接。

F15（构造规则，文本由构建者按规则组装、**架构师在暂停点①前签发文本后方可入题库**）：以 F14 同项目扩写至 3400-3800 字符、四段式（人物与日常细节段/问题与情境段/12人调查复述段/后果段）；允许元素仅限：第二位具名同学、频次细节、已述调查的展开、后果链展开；**禁止**引言、URL、无来历百分比、跨项目内容。

---

# P 轨 · 产品层（红线+CI；标注 ⚠ 者需并入 J7 回归考量）

## P1 · 输入上限 1500→4000 ⚠（重新定级：判定毗邻，非零风险）
上限改 4000；截断提示完整文案（EN）"Your paste went past 4,000 characters, so only the first 4,000 were scanned. Scan one section at a time to get a read on all of it."（ZH 经暂停点③批审）；**文案必须与代码真实行为一致**。占位框下加注（EN）"Any of these is fine — it all counts as Criterion A writing."；**占位符永远只列文体类型，不得出现题材内容**（防红线3连带）。⚠ 长输入扩大判定域 ~2.6×——F15 长文题即为此而设，随 J7 战役统一验收。

## P2 · Final scan 闭环
Summary 尾部主按钮 **"Final scan"** → 输入屏预填原稿，顶部引导（EN）"Copy your answers from the Summary into your draft above, then scan the new version."；checklist 页 "Re-scan edited draft" 移除；回答面板存**全文**（复制导出全文，高亮承载句）。依赖 J3②（走查排在暂停点①后）。

## P3 · Can I submit → "Summary"
四区：①头条一行——有缺口时 **"the gap to work on first"**（依 addendum §8 措辞纪律，撤换 rev1 的 "matters most"；此为对 §8 的遵循而非推翻）；全绿时收束文案（下）②结构导图（P4）③Your answers 全文+复制 ④老师视角感知仅对非绿格渲染。五段同构 boilerplate 删除。
全绿收束（rev2 终稿，经文案审计）：EN **"All five checkpoints are covered. Each of them now has something standing behind it. Read your draft once more, then hand it in."** ZH **"五个 checkpoint 都有着落了。每一项背后现在都有支撑。自己再通读一遍，然后交上去。"**（禁用任何分子/分母式表达，包括拼写形式。）

## P4 · 结构导图（零 AI 生成）
中心=persona span+problem span 关键词拼接（仅原文）；五分支色=状态（绿/橙跳过/灰待补）；节点挂原文引用 ~8词；点击跳转；移动端纵向树。

## P5 · 轮次疲劳
每格每世代 3 次尝试：2次失败→最锋利/对症题（联动 J5）；3次失败→本世代停派（parked）+文案（EN）"This one may need to be worked out in your draft rather than in a quick answer. It stays open on your checklist." ZH "这一格可能需要回到草稿里补，而不是在快问快答里解决。它会留在清单上。" + [Skip for now][Go to Summary]。会话累计5次尝试→Summary 入口上浮。

## P6 · 术语落地
Footer（EN）**"Based on the official MYP Design Criterion A, plus your school's project brief where provided."**（条件化措辞，避免对未配置校本包的部署说谎）；strand i/PCUP 细节收进 "About the standards" 折叠。rubric 关键词（Justification/Evidence/Criterion/persona）保留；界面弃用 "assessor" 指称（文案中已以 "this scan/here" 替代）。

## P7 · 中文版（含 D2 全量 A2 化——移入本冲刺）
1. 语言开关：EN 默认 + ZH 完整版；内容层 zh 字段现成；UI chrome zh 由构建者起草。
2. **全量 A2 化（D2）**：所有用户可见 EN 字符串按 A2 语域重写（rubric 术语保留；无俚语；无惯用比喻）。
3. 交付方式：**一张总对照表**（旧EN→新EN→ZH ×全部字符串）→ 暂停点③**阻塞性批审**（产品负责人+架构师）→ 批准后一次提交 → 红线测试覆盖 EN+ZH 全量。

## P8 · 杂项
GapPicker 解释行核验；成就机制=轻量终案（P3 收束+P4 点亮，无徽章/积分/连击）；CLAUDE.md 测试段数字随 J 轨提交更新为"17 fixtures / ≥77/85 / ★2 determinism 口径 / forbidden_copy_keys 断言"（此改动预批）。

---

# 未来登记（仅此四项，符合"以后迭代的设计"豁免）
Module 1 讲解页（三文体区别 / A1vsA4）· 跨会话回访钩 · 画布 UI · 外部样本批量扩编（流程已由 J6 定义）。

# 验收纪律（终版）
- J 轨=一场战役：J0-J6 全落 → J7 全量 ×3 → 任何门挂修至全过，**不得单题重跑到绿、不得为过题私调门槛**（门槛变更=架构师裁定）。
- 暂停点③（文案批审）为**提交前置条件**，先于任何含中文/新文案的演示。
- 暂停点②的 Final scan 走查在①通过之后。
- 回归报告必附：85 点×3轮明细、硬门逐条、J0 副作用核对（F7）、解析文案键抽样（F11/FE-R2/F13 各一）、F15 文本（供架构师签发记录）。
- CHANGELOG 逐批；隐私 gitignore 不变；红线覆盖全部新字符串（EN+ZH）。
