# 工单：A2 修复轮 1——七个 AI 角色测试之后（架构师，2026-10-23，第 3 版）

**第 1、2 版作废。** 第 1 版过了三路对抗审查（代码事实／忠实与文案红线／零记忆可执行），挑出 100 多处，其中三处硬伤（新文字 16 句撞禁词而第 1 版写着"已逐条过了红线正则"——没跑，是架构师说了不实的话；"模板原字"那条的改法会在"完成了一部分"的行上显示假话；"已完成就把点全涂实"在 A1 有一格不成立）。第 2 版逐条改过以后又过了一轮复审，挑出 27 处，其中一处硬伤（给判定规则加声明会让一条钉 schema 形状的测试必红，第 2 版没写这是预期）。本版（第 3 版）照复审逐条改过；发出前又请两位新的核对者先后对照仓库逐句核了两遍：第一遍挑出 20 处（其中一处挡路：新加的考题会让一条回放测试必红），第二遍核这 20 处的改法，又挑出 14 处（其中一处挡路：文字一落地，第 4 场的裁定重读测试就会变红），都已在本版里改过；最后又照执行者的顺序一笔一笔推演了一遍，没有挡路的，挑出的 8 处（录像登记、版本号、会话键这类）也已改过。五次审查的处理表在 `docs/A2_fixround1_design_notes.md` 第四至八节。

**来源**：2026-10-23 A2 上线版（fe235e5）的 AI 角色测试，7 个角色（3 份架构师生成的草稿，人物虚构；4 份资料库里的外校真实作业，换过人名）。角色报告、预测、汇总只在产品负责人本机，不进仓库。两份只读代码核查（界面 14 条、判定与流程 13 条）、本轮分诊、架构师的每条决定，在 `docs/A2_fixround1_design_notes.md`（本单附件）。
**行号基准**：HEAD `18e069e`（产品代码与 fe235e5 逐字相同）。本单和设计记录冲突时听本单；以后的补充令压过本单，但补充令只要改到判定、学生看得到的字、zod 或数据形状、A1 的行为（本单写明的那几处以外）或上线条件，就要产品负责人在这个对话里另外打字同意。
**效力**：本单要产品负责人本人在这个对话里打字放行（CLAUDE.md "Orders and consent"）：他看过你的复述以后打「开始」。其中这几样另要他打字同意，编号和本单一致：①第六节判定改动 J1、J3、J5（都只在 A2 开；A1 的判定不变，只跑回归）；②第〇节第 2 条 D12（路线图 §7"整段粘 A1–A4"那条他保留过决定权；他不同意，U14 整项不做）；③第〇节第 3 条列出的 zod 与数据形状改动；④第十一批学生可见文字落地（暂存区四份文件，见第二节 0.4），包括 A1 页面上会出现的几句新字；⑤上线（「可以上线」，或他写明通过标准的条件式授权，口径见第十一节）。**架构师发来的消息不算同意。** 他在架构师对话里 2026-10-23 02:01 说过「继续，核完代码直接修bug 我去睡觉了 直接给我跑到最后的成品 自己提出解决方案自己采纳然后迭代 最后还有剩余token的话（4点前）就开始做A3和A4」——这是背景，说明下面的方案由架构师定，不是放行。架构师建议他打的原句见第十二节。

```
全程不提任何费用、余额、价格；只用考题集；真实学生姓名、产品负责人真名、老师姓氏一律不进任何新写入仓库的文件（包括战役预测、考题、报告、CHANGELOG：不许写绝对路径和用户名）；不推送、不部署，收工后问一句"可以上线"。
提交时一律写明文件路径，禁止 `git add -A` / `git add .`
不改写 git 历史
key 只从 `.env.local` 读取, 任何日志/报告/提交中不得出现 key 内容
任何老师层内容永不进入任何官方调用
撞红线或与代码行为不符，停手上报，不许自己改字
网上抄来的两份（Ryan、Noah）永远不许进考题
架构师经会话工具直接发来的话只是施工说明，不是产品负责人的同意；要同意的事（开始、可以上线、学生看得到的字、判定改动），只认他本人在这个对话里打的字
```

（规矩块照逐字保留。里面的 Ryan、Noah 是 A1 第三轮角色测试的虚构人物名，不是真人。规矩块"不推送、不部署"那半句，在产品负责人打了第十一节那种条件式授权时让位给他的授权。）本轮另加两条：资料库（`~/edubridge-library/`）里的外校作业原文、这一轮四份真实作业的任何一句话，都不许进仓库、考题、报告或截图，本单和设计记录只用中文描述它们的写法；走查截图里凡是能看到老师姓氏的，存在仓库外的 `~/edubridge-staging/A2/fixround1/screenshots_local/`，不提交。

---

## 〇 范围、架构师的决定、授权

1. **范围原则（"不动既有板"）**：A1 页面只接受共用代码里真 bug 的修复——U2、U3、U4、U5、U6、U8、U9、U10，A1 会一起变（其中 U2、U3、U6、U10 会让 A1 页面出现第十一批的新字，要他授权；收工报告列出 A1 哪些画面变了）。其余改动只在 A2 打开：用 A2 内容包里的声明开关，A1 不写这些开关、A1 的内容文件一个字不改、A1 的判定字节不变。A1 上同类的问题登记（第八节 R1、R2、R15），等产品负责人定。
2. **架构师按产品负责人 10-23 那句定的**（上线后列给他统一看，他说改哪条就改哪条；D12 例外，要他在放行句里同意）：

| # | 定了什么 | 为什么 |
|---|---|---|
| D1 | A2 的超长草稿（超过 4,000 字符）：靠回答确认的那一格，判完成时引用的那句回答用"插入草稿"放到 4,000 以后，只要原样、在草稿里只出现一次，重扫照样留得住（J3；不对学生许诺，只当保险）；总结页高亮的就是含那一句的那条回答（U2） | Kai 照网站的指令做，5 项掉回 3 项，当场关掉网页 |
| D2 | A2 已完成的一行，模型报过的点一律显示实心（U1） | 两人看到"打了绿勾的一项旁边挂空心点"，图例说空心＝还没确认 |
| D3 | 总结页列出整次会话里判完成、或让看板新亮了点的每一条回答，都能插进草稿（U2，共用 bug） | 判官把几次回答合起来判，总结页却只列判完成的那条；插进去重扫，点就熄了 |
| D4 | A2 的"模板原字"那句不再单独出现：missing 行先说没检测到什么，"完成了一部分"的行先说已确认、还没确认什么，再补一句模板原字不算（J1） | Amara、Omar 读成"网站说我抄了模板"，真缺口没说 |
| D5 | 引文里模型插"\|"的猜想（J2）已由审稿人在存档里查过：6 处引文找不到，没有一处带竖线——推断不成立，不改；Kai 那两格的原因登记待查（R16） | 证据为 0，不改共用的规范化 |
| D6 | A2 答题卡上，"自己去做的研究"那颗点还没着落时，另起一行显示一手、二手研究的定义（不带例子）（U17） | Omar 两次答"上网查""看视频"，屏幕只说 "Still open: what you will do yourself." 和 "Still open after this answer: what you will do yourself."（只有那颗点的名字） |
| D7 | A2 "回答里说清"里五个学生读不懂的几处改说法（J5 英文、W1 中文），题库母本分两步跟着改 | 英文界面的 Leo、Omar、Kai、Jun，中文界面的小雨 |
| D8 | Jun 那种"把一次采访写在二手研究那一栏、用了'可能会'"的写法，先加一道只记录的考题量三轮（J6），判官不改 | 扫描判没写、同一个意思打成回答判过；代码读不出原因 |
| D9 | A2 每颗圆点旁边写出它的名字（U16），只在 A2 | 7 人里 6 人看不懂圆点；名字只挂在悬停提示上，手机上看不到 |
| D10 | 全绿弹窗照产品负责人 2026-10-10「1①」只留第一句，不加字；新提醒放总结页 | 那条是他打字定的，不动 |
| D11 | 选老师时，这一部分没有要求的老师名下标"这一部分只按官方标准"（U12） | 选了本校老师的三个人都问"那选老师有什么用"；A2 不做老师层是他 10-08 定的，不动 |
| D12 | 路线图 §7"整段粘 A1–A4"那条（2026-10-08「9. 1」，原写"加不加提示、加在哪，由产品负责人定"）：触发了（Kai）。架构师提议在 A2 加三处"读到哪里"的提示（U14）；**要他在放行句里同意才做**。"自动找到研究计划那一段再查"是新机制，不做，交他定（R9） | 这条他保留过决定权 |

3. **本轮要改的 zod 和数据形状**（都要他同意；只限这些，别的停手）：
   - `content/criteria/A2.json` › `display` 新可选字段：`truncation_notice_*`、`scanned_up_to_*`、`draft_too_long_*`、`pointer_notice_*`、`parts_note_*`、`zh_in_draft_*`；两个显示开关（圆点写名字、满足行点全实心）。名字和位置执行者定，全部写进 zod、全部可选、A1 不写。
   - 子点上一个新可选字段 `student_open_note_en`／`_zh`（U17；zod 的子点 schema 加上，A1 不写），并把它带进行视图里的子点数据，客户端按包显示，不写死格名。
   - `judgment_rules` 两个可选声明：`template_echo` 后置（J1）、carry 用整份草稿（J3）。`judgment_rules` 是 strict 的，`test/content.test.ts:56` 钉着键数 16：随 J3、J1 各加一个，钉子改成 17、18（第九节第 9 条，预期变化）。
   - 行视图（`ChecklistRowVM`）加一个可选字段：后置句的键和按语言渲染好的句子（J1）。
   - 客户端会话状态（整份存进 sessionStorage）：每条回答加 `lit`（U2）；扫描结果里存"扫描的那份草稿"（按 4,000 截好的文字）和它截断前的长度（U11、U14）；选择器存一个"学校不在列表里"的标记（U10，只在本标签页）；"已插入"记录的键从下标换成稳定键（U2）。旧会话缺这些字段时：`lit` 按"不知道"（只列有 span 的回答）；扫描文字和长度缺失时 U11、U14 的提示不显示；没有"不在列表里"标记就照旧显示邀请语；旧的"已插入"记录作废（按钮回到"插入草稿"，草稿里已有原文时再点只选中、不重复插，`lib/insert.ts:39-41`）。
   - `UiCopy` 加第十一批 `content/ui*.json` 那几行新键。
   - 把显示字段和开关送到页面：客户端不读内容包，页面上的板块文字和开关经 `ChromeCopy`（`components/QuickCheckScreen.tsx:43-67`，由 `lib/chrome.ts` 拼）送到；为此给 `ChromeCopy` 加的可选字段也算在本条内。
   - 所有新字段（行视图、子点、`ChromeCopy` 上的）在用不上的地方都不出键：照 `lib/types.ts:1230-1235` 的先例（"Absent otherwise — never null"）写成 `.optional()`，不用 `.default(null)`；A1 的行和子点上一个新键都不出现，A1 录像才逐字节不变。
   - 接口：`/api/analyze`、`/api/answer` 的**请求不改**；回应只多出本条列的可选字段（`ChecklistRowVM` 挂在两个接口的回应下，`lib/types.ts:1188-1253`、`:1268`、`:1379`、`:1535`），别的不改。

**不许自行假设的未定事项**：A2 要不要开老师层；强稿一次全过时要不要给"加深一点"的问题；整份 Criterion A 粘进来时要不要自动找研究计划那一段；A1 的判定和 A1 的字；三次很短的回答也判过要不要收紧（Leo 只写了用 Google 查；Kai 一句话同时说了两样视频、另一句只说"让视频好懂"）——现在照旧宽读、判官不改；上线后清单第一节"亮着的点旁边写'这种不算'"。都在第八节，不做。

## 一 纪律

1. 顺序：第二节开轮 → 第三节工具 → 第四节界面 → 第五节文字 → 第六节判定和战役（JB → JA → JC），一次上线。
2. 一项一笔提交，写明路径。每处修复先写一条在旧代码上变红的测试；新逻辑写成 `lib/` 里的纯函数配单测（测试环境是 node，没有 jsdom：组件行为拆成纯函数或 reducer 来测）。DOM 行为走真实浏览器，场景用往 sessionStorage 注入状态快照的办法构造（照 `scripts/screenshots.mjs` 的做法），不靠现场模型抽样；截图覆盖桌面 1280／手机 390 × 浅色／深色。
3. 录像与回放：A1、A2 都以 `18e069e` 为开轮基准；每一笔和上一笔比；本单各项直接带来的差异（文字落地、J1、J5、U17，和 JB 那一笔升的内容包版本号）逐条登记（`declared-changes`，次数由基准算出；新键、新字段、只改值的差异用 `scripts/recording-cells.mjs --declared` 登记，新增的写 `added: true` 加 `path`；`scripts/recording-compare.mjs` 只能登记文案字符串），其余逐字节相同；本单没有任何一项会带来的差异才算登记之外，那时就停（第九节第 5 条）。收工时对 `18e069e` 累计核一次；每一批战役通过后再设新基准。
4. 判定改动：先写预测、方差基数、归因规则并提交，再开火。模型 `claude-sonnet-5`，effort 照 `lib/ai/effort.ts` 的生产默认（low），每轮清缓存。病根不同的各打一场；破门就停，不重跑。调用失败、在出门判定之前中止＝"没跑完"（PARTIAL），记下原因，用同一份预测整场重开，不算破门（A2 建造的做法）。战役跑手的输出目录是写死的（`test/a2-regression.test.ts:38`、`test/a2-answer-regression.test.ts:62`、A1 跑手写 `test/results/`）：每场跑完，把这一场新出的结果文件移进 `test/results/a2/fixround1/<批>/`（附一份清单写明哪些文件、从哪来），再用转录脚本的目录参数读它（第三节 T2）；`test/results/a2/check.json` 不许被覆盖。计量是追加写入（`scripts/bench/anthropic-meter.ts:107`）：每场开火命令里的 `BENCH_METER_OUT` 直接指到 `test/results/a2/fixround1/<批>/<族>.meter.jsonl`（转录脚本只认这个名字，`scripts/bench/a2-check.mjs:45`；预测文件放同一目录、叫 `prediction-<族>.json`，`:84`），不许写进 `test/results/a2/` 下已有的计量文件。
5. 学生看得到的字只从第十一批逐字取（产品负责人授权后先按第二节 0.5 并进 `docs/copy_batches_*.md`），用 `scripts/land-copy-batch.mjs` 落地，不手抄；落地前每句过独立真值核查（第五节）。
6. A2 内容包版本在 JB 那一笔升一次（J3 是第一笔判定改动；执行者定号），之后不再升。版本号进了扫描缓存键、扫描结果和 carry 锚（`lib/ai/cache.ts:60`、`lib/merge.ts:487`、`lib/pipeline.ts:207`、`:260`、`app/api/answer/route.ts:345`），它在录像、回放里带来的变化在那一笔用 recording-cells 的 from/to 登记，不另设基准。会话键保持 v4（`hooks/useQuickCheck.ts:1041-1047`）：新存的字段都可选，旧会话照第〇节第 3 条的办法读，上线那一刻正在用的学生不丢草稿；升键还会让 `test/sessions.test.ts:73`、`:82` 和 `test/fixround.test.ts:336-358` 变红。版本一升，上线那一刻正在进行的会话的 carry 会失效，学生重扫时那几格按草稿重新判——写进收工报告第八节，第十二节那句里也点明了。
7. 改了 AI 层（J1、J3、J5）以后，本地去掉 key 走一遍全流程：学生看到降级说明、没有假绿（CLAUDE.md）。
8. 轮中发现的范围外问题一律登记，不在本轮修（写错的代码注释当场改成实话除外）。

## 二 开轮

- **0.1** 架构师文档单独一笔提交：`docs/A2_fixround1_order.md`、`docs/A2_fixround1_design_notes.md`、`docs/ROADMAP_V2.md`（§0 整节重写）、`docs/DESIGN_LAWS.md`（§九补录的几条产品负责人原话）。提交前隐私扫描（gitignored 名单、本机用户名路径、老师姓氏），只报次数。**这一笔在产品负责人打「开始」之后才做。**
- **0.2** 删掉仓库根目录没进 git 的 `AGENTS.md`（产品负责人 2026-10-08「15. 删」）。删掉后跑一次 `next dev` 和全量测试；它又冒出来就停手上报（第九节第 8 条）。
- **0.3** 本地那笔上线记录 `18e069e` 随本轮第一次推送一起推，不单独推。
- **0.4** 核对暂存区四份文件的 sha256，对不上就停：
  - `~/edubridge-staging/A2/fixround1/copy_batch11_zh.md` `5675bb3d926212cb4320790d236987f9202d4e1cb7d0a18c6d2153f9112006c1`
  - `~/edubridge-staging/A2/fixround1/copy_batch11_en.md` `d4ad4e74d2f8bad65e3e956c391d649f2532de1a80d3f922645d1b8c9f9d5e9c`
  - `~/edubridge-staging/A2/fixround1/A2_question_master.v2a.md`（只改中文）`89b5d9eb2fa5d9a1fdbb0e9e7abd3b37052dd4512ab7d5deeb3744c626ef6ef8`
  - `~/edubridge-staging/A2/fixround1/A2_question_master.v2b.md`（再改英文）`23563a04dfe91cc0203ebe145a225a9fa1cd1dfb06580d9d447a9412f981baf0`
- **0.5**（产品负责人打字授权第十一批以后才做）把两份批次原样接到 `docs/copy_batches_zh.md`、`docs/copy_batches_en.md` 末尾，单独一笔提交。题库母本不在这一笔换：v2a 随 W1 那一笔、v2b 随 JC 那一笔，和题库内容同一笔换，母本测试（`test/question-master.test.ts:86-98` 逐字比对）每一笔都绿；换之前各核一次 sha256。授权的原话和时刻记进账本和收工报告，批次文件的标题和正文不改。这一笔以后，暂存区这几份文件再有任何改动＝新版工单、重新授权（第九节第 10 条）。

## 三 工具（不改产品行为）

### T1 落地脚本能落 A2
- **问题**：`scripts/land-copy-batch.mjs` 第一次要落 A2 的文件，现在缺这几样：`rationale.*` 的前缀写死成 A1 的文件（`:67`）；`by_cause` 里带点的键只认 A1（`:88`）；题号正则只认 `A1\.`（`:90-91`）；不认数组下标 `[n]`；`sub_elements[...]`、`checkpoints[...]` 这类选择器里 id 含 `:` 和 `.` 时会被拆开（`:103`、`:108`）；表格里转义的 `\|` 不还原成 `|`；`--declared` 只数 A1 的两份录像（`:168`）。这个脚本在仓库里没有测试。
- **改法**：照上面逐条扩；先写一个干跑测试，逐行断言第十一批每一行解析到的文件和路径（含一行故意写错的，证明它会报错），再动脚本。另加一条：同一对 from→to 只出一条登记，次数照基准里的总数算一次（第十一批有好几行旧字新字完全一样，例如查资料 q01–q03 的中文说清；两个比对脚本见到重复条目会报次数不符），干跑测试也覆盖这种情况。
- **验收**：干跑测试在旧脚本上红、新脚本上绿；第十一批中英每一行都解析到预期的文件和路径。

### T2 战役结果另存
- **问题**：`scripts/bench/a2-check.mjs` 每次运行整份重写 `test/results/a2/check.json`，计量文件也从固定目录读（`:26`、`:45`）。
- **改法**：转录脚本加一个目录参数（结果和计量都从那个目录读、`check.json` 也写到那个目录）；跑手照旧写原处，跑完照第一节第 4 条把这一场的文件移进批次目录。转录脚本算的 A1 三轮平均 ≥81.00（`scripts/bench/a2-check.mjs:103-105`、`:119`）是 A2 建造单的门，这一轮只抄录、不当门；A1 的门照 `docs/TESTING.md:21-22`。
- **验收**：用存档跑一次，`test/results/a2/check.json` 不变，批次目录有输出。

## 四 界面

### U1 A2 已完成的一行，模型报过的点一律实心（只在 A2）
- **问题**：Amara 把回答插进草稿重扫后，"Why You Need the Answer" 写着 Complete，唯一那颗点却是空心；Leo 的 "Secondary Research" 一实一空，同时弹窗说五项都确认了。图例是 "Solid = confirmed from what you have written. Outline = not yet confirmed."。
- **分析**：勾来自这次的判定或 carry（`lib/merge.ts:427`），点只来自这次模型对子点的描述（`lib/merge.ts:478`），客户端整盘换点（`hooks/useQuickCheck.ts:402`）；答题判完成的行由 `app/api/answer/route.ts:194-234` 的 rowFor 另拼，点只取这次回答的报告，客户端整行替换（`hooks/useQuickCheck.ts:557`）。A2 五格的 `definition` 都要求每颗点都写到（primary"做法 AND 会得到什么或问谁"、secondary"资料类型 AND 要查什么"、其余三格各一颗），所以 A2 的"已完成"本身就说明每颗点都确认了。A1 的 context 地点或时刻有一样就算完成，所以这条只在 A2 开。
- **改法**：`lib/` 里一个纯函数：包里开了这个开关、行是 satisfied 时，把这一行**已经有报告的**每颗子点改成 present；没有报告的（降级时 carry 回来的行，`lib/pipeline.ts:200`）照旧不画点（DESIGN_LAWS §七"无数据→不渲染圆点"）。扫描视图（`lib/viewmodel.ts`）和答题路由的 rowFor 都调它。**不许变**：未完成的行照旧来自模型描述；"全亮未成"那一族句子；选题（已完成的行不参与选题）；A1。
- **验收**：先红的纯函数测试（satisfied＋报 absent → 旧代码空心）；答题路径一条（草稿有一半、回答补另一半、判完成 → 两颗都实心）；A1 录像逐字节不变；在 `18e069e` 的 A2 录像和回放里，满足行没有一颗报了空心的点，U1 在录像里应是 0 处（不是 0 处就照第一节第 3 条登记）；浏览器截图用注入"满足行报空心点"的状态快照。若有战役门读 `ChecklistRowVM.subElements` 而受影响，停手上报（第九节第 2 条）；录像、回放里的变化不算停手理由。

### U2 总结页列出整次会话里判完成、或让看板新亮了点的每一条回答（A1、A2，共用 bug）
- **问题**：Leo 的 secondary 答了两次，第一次只写了用 Google 查，点亮了"去哪类资料里查"，第二次补上"要查的内容"、这一格完成；总结页只列第二次，第一次没有 "Insert into draft"，"Copy all as text" 里也没有。Kai 在 A1 上四次回答都点亮过点，总结页一条都没列。
- **分析**：总结页只收 span 非空的回答（`lib/submit.ts:195`），span 只在判完成时才有（`hooks/useQuickCheck.ts:534`）；可判官判第二次时读的是两次回答合在一起（答题 rule_6、rule_10，`content/criteria/A2.json:143`、`:148`）。也因为合起来判，后一条回答的回应会照样报出前一条点亮的点，所以"这条回答点亮了哪些点"不能直接取回应里报 present 的点。
- **改法**：每条回答存的时候加 `lit`＝这条回答的回应里报 present、**而且合并之前看板上还没亮**的本格子点（和 `fuse_newly_lit_only` 的"看板原来没有"同一个口径，在 ANSWER_OK 里用合并前的看板求差）。判完成时，span 记在含引文的那条回答上：服务器的 carry 锚那一句取自引文所在的那条回答（`app/api/answer/route.ts:334-345`；几条回答合起来判时，引文可以出自同一格更早的一条，`lib/answer-merge.ts:298-304`），客户端现在却把 span 一律记在刚发出的这条（`hooks/useQuickCheck.ts:534`），学生照高亮插进去，重扫照样掉勾。改成：在本格这次会话的回答里从新到旧找，按 `normalizeForSpan`（`lib/rules/normalize.ts:42`）原样含引文的第一条，span 记在它上面（和服务器挑来源的顺序一样）；找不到才记在刚发出的这条。总结页按整次会话（`state.answers`）收"有 span、或 `lit` 非空"的回答；同一段文字出现多次时保留有 span 的那条；插入按钮的键换成稳定键（不用下标，`components/SubmitReadiness.tsx:315`）。`lib/submit.ts:34` 的 entries 加的新字段用不上就不出键（有 span 的那条不写 `lit`），插入键在组件里算，`test/submit.test.ts:144` 才照旧绿。只点亮了点的那条不高亮，下面一行第十一批 `ui.submit.answer_lit_parts`（"When you sent it, this answer confirmed: {landed}."，`{landed}` 用 `lit` 的子点标签，`submit.names_join` 连）——只说当时。列出的回答里一条高亮都没有时，`answers_note` 换成第十一批 `ui.submit.answers_note_plain`。**不许变**：carry 本身（`lib/carry.ts`、`app/api/answer/route.ts:334-345`）；什么都没新点亮、也没有 span 的回答照旧不收。
- **验收**：先红的纯函数测试（一格两次回答、第一次只新点亮一颗、第二次完成 → 旧代码只收一条）；第二条回答没新点亮任何点、引文也不在它里面时不收它；引文出自第一次时，span 记在第一次上（reducer 测试），插入它再重扫，勾留住；旧会话（没有 `lit`）恢复时不报错、照旧只列有 span 的；渲染测试（有／没有高亮两种说明）。

### U3 总结页的两句说明按有没有回答、有没有没完成的格来说（A1、A2，共用 bug）
- **问题**：Sophie 一题都没答，总结页草稿框下仍写 "“Insert into draft” adds your answer word for word …"，进总结页的按钮下面写 "Your answers, your draft as a map, and what is still open."，页面上却既没有回答、也没有没完成的格。
- **分析**：两句都没有显示条件（`components/QuickCheckScreen.tsx:702`、`components/SubmitReadiness.tsx:230`），违反 `docs/DESIGN_LAWS.md:213`（文案的每一句断言必须被它的触发条件所保证）。
- **改法**："有可插的回答"＝官方回答（U2 以后的列表）或老师层回答（`components/SubmitReadiness.tsx:280-294`）里至少有一条能插；"有没完成的格"＝总结页"还没完成"那块会出现。两样都用总结页渲染时用的同一套函数算（老师层那一半现在在 `components/QuickCheckScreen.tsx:377` 另算，抽成一个函数两处共用）。`submit.entry_note` 按这两样取四个键之一（现行键管两者都有；第十一批新加 `entry_note_answers_only`、`entry_note_open_only`、`entry_note_map_only`）；`submit.draft_hint` 只在有可插的回答时显示，没有时显示第十一批 `draft_hint_no_answers`。
- **验收**：四种情况各一条纯函数测试（含"只有老师回答可插"）；强稿路径截图。

### U4 "没有要回答的了"卡片带一个去总结的按钮（A1、A2，共用 bug）
- **问题**：卡片叫学生 "Open the Summary"，卡片上却没有按钮；Kai 在手机上要划过整张清单才找到 "Summary"。Jun 说这是他最想放弃的一步。
- **分析**：卡片里只有字（`components/QuickCheckScreen.tsx:540-568`）；停问卡有 "Go to Summary" 按钮（`:451-454`，键 `parked.summary_button`）。`lib/alldone.ts:18-26` 在普通、先放一边、老师三种卡上都可能追加那句"打开总结"。
- **改法**：三种卡只要显示了 `fixnext.all_done_answers_note`，下面就加一个按钮，字用现有的 `parked.summary_button`，点了和页尾 "Summary" 一样进总结页。卡上的字不改（"点名是哪几格"登记 R17）。
- **验收**：纯函数测试（三种卡 × 有／没有那句）；手机 390 截图。

### U5 结构图里中文长句也截成"…"（A1、A2，共用 bug）
- **问题**：小雨的结构图里一句中文太长，把框撑出去，要左右拖；英文会缩成"…"。
- **分析**：按空白切 8 个词（`lib/submit.ts:153-154`），中文没有空格；`sm:truncate` 因外层 flex 子项没有 `min-w-0` 不起作用（`components/StructureMap.tsx:80`、`:138`）。
- **改法**：截断函数对中文按字截：一段文字里汉字占一半以上时，按 24 个字截、加"…"；否则照旧按 8 个词。`ul` 加 `min-w-0`。
- **验收**：单测（纯中文、纯英文、混排、正好 24 个字）；中文桌面截图没有横向滚动。

### U6 冒号和"回答里说清："后面的空格（A1、A2，共用 bug）
- **问题**：中文界面里"这个检查点为什么重要: ……"是半角冒号；"回答里说清： 一类……"冒号后面多一个空格。
- **分析**：冒号和空格写死在组件里（`components/FixNextCard.tsx:71` 的 `{whyLabel}: `；"回答里说清"的标签和条目之间、`components/TeacherQuestionCard.tsx:37` 同样拼了写死的空格），违反 CLAUDE.md "User-facing strings live in `content/*.json` — never hardcoded in `.tsx`"。
- **改法**：用第十一批两个新模板键 `fixnext.why_line_template`（"{label}: {why}"／「{label}：{why}」）和 `fixnext.in_answer_line_template`（"{label} {items}"／「{label}{items}」）拼；标签部分照旧加粗（按 `{why}`、`{items}` 的位置切开渲染）。已有的 `why_label`、`in_answer_label` 一个字不改。
- **验收**：纯函数测试（中、英各一，老师卡一条）；录像里这几个键出现 0 次，确认即可。

### U7 A2 切中文时浏览器标签名也跟着换（只有带中文标题的板才换，现在只有 A2）
- **问题**：小雨切到中文后，标签名还是 "EduBridge — A2 Quick Check"。
- **分析**：标题只在服务器渲染时按 URL 的 `lang` 定一次（`app/page.tsx:26`）；页内切换只改 reducer 和 URL（`components/QuickCheckScreen.tsx:274-277`）。
- **改法**：切换语言时，本板有 `display.tab_title_<lang>` 就换 `document.title`。A1 没有中文标题，照旧（已登记在 `docs/a2_after_launch_list.md` 第四节）。
- **验收**：纯函数测试（取哪个标题）；中文截图。

### U8 整页加载时不再先闪一下空的粘贴页（A1、A2，共用 bug）
- **问题**：Sophie 从 A1 换回 A2，头一两秒是空的粘贴页；Jun 也看到页面先淡了一下、上半截空白。
- **分析**：reducer 从空的初始状态起步（`hooks/useQuickCheck.ts:223`、`:1244-1247`），挂载后的 `useEffect` 才从 sessionStorage 恢复（`:1254-1255`）；服务器 HTML 和第一帧都是空粘贴页。换板块是整页导航（`components/BoardPicker.tsx:56`）。
- **改法**：恢复检查做完以前，主面板只显示一个空占位（保留粘贴页的最小高度）；"恢复检查做完了"这个标记放在 reducer 之外（hook 里一个普通的 state，不进 sessionStorage；现在的恢复标记是 ref，`hooks/useQuickCheck.ts:1249`，不会触发重新渲染）；恢复检查在挂载后立即做完：有存档就显示存档的画面，没有就显示粘贴页。取舍（写进走查）：第一次访问的人也会先看到一帧空占位；恢复后高度不同、诚信框会折叠，这一下的跳动不消除。
- **验收**：纯函数测试（"该不该显示主面板"）；注入存档快照、整页换板块，截图不再出现空粘贴页那一帧；没有存档时粘贴框照常可用。

### U9 打开页面不再自己滚到中间（A1、A2，共用 bug）
- **问题**：Amara 打开首页先看到中间的大输入框，要往上滑才看到标题。
- **分析**：桌面端挂载时 `focus()` 没传 `preventScroll`（`components/DraftInput.tsx:44`；答题卡 `components/FixNextCard.tsx:54-60` 在恢复和换题时也会聚焦）。
- **改法**：页面加载和会话恢复时的那一次聚焦用 `focus({ preventScroll: true })`；答完一题、换到新题时照旧滚到新题。
- **验收**：走查：打开首页，标题在第一屏；答完一题，新题在视口内。

### U10 点了"我的学校不在列表里"以后看得出选上了（A1、A2，共用 bug）
- **问题**：Amara、Omar、Jun 点了 "My school isn't listed"，面板直接收起，按钮还是 "Choose my school or teacher"，重新打开两个圆圈都是空的。
- **分析**：这个选项只清空已存的选择再收起（`components/TeacherSelector.tsx:128-133`），自己的圆圈写死成空心；收起后按钮只看有没有老师（`lib/teacher-view.ts:383`）。不记录是有意的（"Nothing is collected."），但点了没有任何可见的变化。
- **改法**：在这个标签页的 sessionStorage 里、和现有选择存在一起，记一个"学校不在列表里"的标记（不发给服务器，不进任何请求，关掉标签页就没了）；有这个标记时，收起后那一行显示第十一批 `ui.selector.chip_not_listed`，按钮显示 `selector.change`（和选了老师时一样）；重新打开时这个选项的圆圈是实心。
- **验收**：纯函数测试；截图（这两张看不到老师名，可以提交）。

### U11 A2：草稿里有指向图片、附件、思维导图的那一行时说一声（只在 A2）
- **问题**：Sophie 草稿末行是一行照片说明，Omar 草稿第二行叫人去看他的思维导图；网站从头到尾没提这两行，Sophie 不知道它算不算，Omar 没意识到导图里的计划没被读。
- **改法**：`lib/` 里一个纯函数，在扫描结果里存的"扫描的那份草稿"（第〇节第 3 条）里找这几种行，大小写不分：整行以 `[Image`、`[Photo`、`[Picture`、`[Screenshot`、`[Diagram`、`[Figure`、`(Image` 开头；含 `see attached`、`see the attached`、`attached file`；含 mind map 或 mindmup，且同一行里有 go to、see、look at、check 之一。**不认网址**（A2 判官把附了内容的链接当正常来源，`content/criteria/A2.json:133`）。找到了，结果页清单上方显示第十一批 `display.pointer_notice_*`，`{line}` 填第一行这样的行（超过 80 个字符截断加"…"），只显示一句。**不许变**：判定输入、判定结果。
- **验收**：单测（每种模式一条命中；"I will take photos of desks""a mind map of my ideas"不命中；网址行不命中）；构造的测试文字（不用四份真实作业的原句）各走一遍截图。

### U12 A2：选老师时，这一部分没有要求的老师名下先标出来（A2 才会出现）
- **问题**：Leo、小雨、Sophie 都选了本校老师，选完才看到 "For this part, the check uses the official criteria only for now; this tool doesn't have teachers' requirements for this part yet."，三人都问选老师有什么用。
- **分析**：这句只在选完以后显示（`components/TeacherSelector.tsx:91`、`lib/chrome.ts:91`）。
- **改法**：老师列表里，在这一部分没有要求包的老师名字下面，小字显示第十一批 `ui.selector.no_pack_tag`（A1 的老师有包，不会出现）。选完以后的那句照旧。
- **验收**：纯函数测试；截图存仓库外（看得到老师姓氏）。

### U13 A2：选部分的框里说清现在查哪几部分（只在 A2）
- **问题**：Kai、Sophie 打开 "Choose the part to check"，只有 A1、A2，不知道 A3、A4 是不查还是在别处。
- **改法**：从 A2 页面打开选部分的框时，在现有 `board.note` 下面显示第十一批 `display.parts_note_*`，`{parts}` 从注册表里的板块编号填（`submit.names_join` 连）；注册的板少于四块（Criterion A 一共四部分）时才显示，用数字比，不在代码里写板号（`test/boards.test.ts:78-91` 只许 `DEFAULT_BOARD = "A1"` 一处带引号的板号）。
- **验收**：纯函数测试（两板时显示、四板时不显示）；截图。

### U14 A2：超长草稿说清扫描判断到哪一句为止（只在 A2；要产品负责人同意 D12）
- **问题**：Kai 把整份 Criterion A（一万多字符）贴进来，黄框写 "Your paste went past 4,000 characters, so only the first 4,000 were scanned."——还没扫描就说"已经扫了"；三处提示都只按字数说，Kai 不知道停在他作业的哪里（其实停在研究计划表格中间）。
- **改法**：一个纯函数算"到哪里为止"：取前 4,000 个 UTF-16 码元（切开代理对时去掉落单的那半）；空白（制表符、换行）压成一个空格；取最后 6 个以空格分开的词，要是最后 30 个字符里没有空格（中文为主），改取最后 12 个非空白字符；前面加"…"。A2 上用三处，都换成第十一批的板块字段：粘贴页黄框 `display.truncation_notice_*`（当前草稿超过 4,000 时）；结果页清单上方 `display.scanned_up_to_*`（扫描结果里存的截断前长度超过 4,000 时）；总结页 `display.draft_too_long_*`（当前草稿超过 4,000 时）。句子只说"这次扫描判断了前 4,000 个"，不说"后面没读"（J3 以后 carry 会在整份草稿里找已确认的整句）。A1 照旧用原来的字。产品负责人没同意 D12 时，这一项整项不做。
- **验收**：单测（英文、中文、正好 4,000、刚过 4,000、切在代理对中间）；构造一份三段编出来的 Criterion A（超过 4,000）走一遍，截图三处。

### U15 A2：草稿里还夹着中文回答时，总结页提醒（只在 A2）
- **问题**：小雨用中文回答、插进英文草稿再扫，弹窗说"全部确认了！"，没再提醒那句还是中文；橙色提醒在页面很下面。
- **分析**：提醒只挂在总结页每条回答下面（`components/SubmitReadiness.tsx:321`、`lib/langmix.ts:32`）。全绿弹窗照「1①」只留第一句（`lib/celebrate.ts:45-51`），不加。
- **改法**：整次会话（`state.answers`）里有一条回答"大部分是中文"（`lib/langmix.ts` 现有判定）、它的原文还原样在草稿里（子串判断，同 `lib/insert.ts:39`）、草稿大部分是英文时，总结页全部确认的那一块里加第十一批 `display.zh_in_draft_*`。不进弹窗。
- **验收**：纯函数测试；注入小雨那条路径的状态快照，截图。

### U16 A2：圆点旁边写出它的名字（只在 A2）
- **问题**：7 人里 6 人看不懂圆点（Amara、小雨、Sophie、Omar、Kai、Leo）："为什么有的一个、有的两个""Outline 是提纲吗"。名字只挂在 `title` 上（`components/ChecklistRow.tsx:61-65`），手机上没有悬停。清单里实心点是绿的，结构图里是深灰（`components/StructureMap.tsx:112-116`）。
- **分析**：规格写的是"hover／行内注明子点名称"（`docs/V1_SPRINT2_SPEC.md:153`），只做了 hover。
- **改法**：A2 开了这个开关时，清单每一行的圆点后面用小字写出每颗点的名字（现有的 `label_en`／`label_zh`，已授权落地、上线后统一审的字，不加新字），实心、空心照旧；`title`、`aria-label` 保留。A2 结构图的实心点改用和清单一样的绿色。
- **验收**：纯函数或渲染层测试；桌面、手机、浅色、深色截图。

### U17 A2：答题卡上一颗点还没着落、包里给了定义句时，补这一句（只在 A2）
- **问题**：Omar 答"从预制件公司的网站上查"、"用电脑搜、看视频"，第一次屏幕上是 "Confirmed by this answer: what it will find out or who it will ask. Still open: what you will do yourself."，第二次是 "Still open after this answer: what you will do yourself."，网站没说上网查为什么不算；他第三次照题目里的提示猜到"发邮件问公司"才过。
- **分析**："Still open: …"那句（`revise.sub_element_*`）只许用子点标签拼（`lib/answer-copy.ts:62-66`，红线三）；没有任何路径告诉学生上网查是二手研究（核查记录第 8 条）。题卡上的 "Primary research simply means: …" 是题干的一部分，答完以后的回馈卡上没有。
- **改法**：子点上的新可选字段 `student_open_note_*`（第〇节第 3 条），A2 只给 `sub:primary.method` 写（第十一批：一手、二手研究的定义，不带例子）。客户端通用地判断：答题卡这一格里，学生至少答过一次、看板上某颗点还没亮、这颗点有 `student_open_note`——满足就在回馈下面另起一行显示它（"还差"提示——「19细」那次挑条调用列出的几小条——出现时也显示）。不写死格名；请求不改、回应只多出第〇节第 3 条列的字段，不进任何提示词；不改 verdict、不改选题。**不写进 DESIGN_LAWS**（那是产品负责人的法）：在收工报告〇之二和 `docs/a2_after_launch_list.md` 文末各记一行"这是学生看得到的定义句，不是 DESIGN_LAWS §七说的内部注解，等你看"。另外查清 Omar 那两次为什么没出"还差"提示（`lib/answer-continuation.ts:189-224`），写进收工报告，不改。
- **验收**：纯函数测试（有定义句的点未亮＋答过 → 显示；点已亮、没有定义句、还没答 → 不显示；出了"还差"提示时也显示）；截图。

## 五 文字落地

### W1 不跟 U、J 走的那几句（只在 A2）
- **内容**：第十一批里的 `confirmation.*.secondary`、`display.limits_note_*`、`display.provenance_*`、`task_layer.input_guidance_*`、`rationale.*.by_cause.*.span_verification_failed`、`all_clear.*.close`、`checkpoints[purpose].student_description_en`，以及 `content/questions/A2.json` 里只显示、不进任何模型调用的中文行（secondary q01–q03 的 `in_answer_zh` 和 `in_answer_parts_zh[0]`、secondary q04 的 `in_answer_zh`、purpose q01、q03 的 `in_answer_zh` 和 `in_answer_parts_zh[0]`）。
- **做法**：单独一笔，在第六节开火之前落；录像变化逐条登记（`provenance` 在 a2-recording、a2-replay 里有出现，T1 以后能数；用小条拼出来的"还差：「…」"提示行，落地脚本数不到，按 `scripts/recording-cells.mjs` 列出的值手写登记，次数从基准数）。同一笔把母本 v2a 原样替换 `docs/A2_question_master.md`（换前核 sha256），`test/question-master.test.ts:86-98` 照旧逐字相等。同一笔把 `test/a2-battle4-ruling.test.ts:74-77` 改成从一份冻结的小条取 parts：它现在拿现行题库的小条去重读第 4 场的记录（`test/helpers/a2-answer-gates.ts:190` 逐条比提示原字），题库的中文一改就红；把 `18e069e` 时 `content/questions/A2.json` 每道题的 `in_answer_parts_en`／`_zh` 原样存进新文件 `test/fixtures/a2-bank-parts-battle4.json`，重读用它（第 4 场是用那时的小条判的）；记录不改，重读结果照旧（失败 0、假绿 0、绊线 0）。JC 那一笔不用再动它。
- **验收**：红线测试全绿；母本测试全绿；录像只有登记的差异。

### 每一句落地前的真值核查（所有第十一批的句子）
- 读者从 file:line 追出每句会在哪些画面渲染，裁判逐条去驳；每组放一个诱饵禁词证明红线检查器会咬。新增的假话扣下、不改字、旧句留着、报给架构师（第九节第 3 条）；旧句本来就假、新句一样假的照落、背后的代码缺陷登记。规模先报（中英各约 35 句）。
- 红线测试的收集范围：`display` 整块已经被 `test/helpers/pack-guards.ts:41` 收进去，新字段只要写进 zod 就在范围里——放一个诱饵证明会咬；子点上的 `student_open_note_*` 不在收集范围（`:57-60` 只收标签），同一笔把它加进去，也放一个诱饵。
- 进不进模型：`content/questions/A2.json` 的英文题干 `en` 和英文 `in_answer_*` 进"还差"提示那次调用（`lib/ai/answer-hint.ts:202-209`，只读英文），英文题干还进判官；这一批里改到的只有 J5 那几行（含 `A2.purpose.q02.en` 题干），所以跟 J5；其余执行者 grep 提示词构建器确认不进任何提示词，以 grep 为准。
- 以上文案已由架构师用 `lib/redlines.ts` 的同一套词表逐句跑过，0 处命中。**任何一条撞了测试，或者你发现某句与代码的实际行为不符，停手上报，不许自己改字。**

## 六 判定改动和战役（要产品负责人打字同意；最后做，一次上线）

顺序：**JB → JA → JC**（CLAUDE.md：惰性论证要在没改的代码上当基线打，所以 J3 先打）。每一批：先写预测（按项写预测方法）、方差基数、归因规则并提交；再开火。

### JB · J3 超长草稿里插进去的回答，重扫照样留得住（只在 A2）
- **问题**：Kai 的草稿 10,833 个字符，网站只读前 4,000。他靠回答把 5 项都打上勾，照卡片说的"打开总结、插入草稿、再扫一次"做；回答被放到草稿最末尾，重扫后靠回答打勾的两格掉回 "Partly complete"，橙框写 "Confirmed last time, not confirmed by this scan: …"。他当场关了网页。
- **分析**：carry 要在"扫描的那份文本"里找到那条回答的整句（`lib/carry.ts`），而那份文本是截过的前 4,000（`app/api/analyze/route.ts:40`）。carry 有三处调用：`lib/merge.ts:81`、`lib/pipeline.ts:137-143`（降级和短稿两条路径）、`lib/mock.ts:82`。
- **改法**：A2 包开了这个声明时，三处 carry 都改用学生发来的整份草稿找那句话（路由在截断之前就有整份）；其余一切照旧用截过的 4,000：发给模型的文字、规则层、引文校验、判定缓存键（`verdictCacheKey`，`lib/ai/cache.ts:49-71`）、项目框绑定（`draftHash`，`lib/frame.ts:23`）都不变。A1 不开，A1 字节不变。学生看到的字不许诺这件事。
- **预测要写进去的**：①唯一性按整份草稿数：前 4,000 里出现一次、后面又出现一次的句子，以前能 carry、现在不能。②判完成时引用的那句回答（carry 锚那一句取自引文所在的那条回答，`app/api/answer/route.ts:334-345`，可能是同一格更早的一条）插在研究计划以外的地方（比如整份 Criterion A 末尾、设计简报后面）也能 carry——这和 A2 裁定"只认研究计划那一段"（`content/criteria/A2.json:132`）不冲突：那条管的是草稿里的字，回答本来就算研究计划的一部分（A2 五格的定义和 satisfied_test_en 都写着 "On the answer path, the student's answers count as part of the research plan"，`content/criteria/A2.json:280-281`、`:344-345`、`:409-410`、`:468-469`、`:526-527`）；第十二节那句里也点明了。只点亮了点、没判完成的回答不记 carry 锚（`hooks/useQuickCheck.ts:625-633`），版本升了或整句出现两次也不 carry（`lib/carry.ts:46-58`），这几样照旧。③所有战役跑手都不带 `previousAssessments`，所以 J3 碰不到任何考题（`B-A2-4001-chars` 有 4,001 个字符、`A2-F24` 正好 4,000，但都不带 carry 锚点）。
- **验收**：先红的单测：一条已确认的整句只出现在第 4,000 个字符以后，旧代码不 carry、新代码 carry；出现两次照旧不 carry；降级路径一条；A1 不开时行为不变一条。**战役**：A2 扫描族 ×3、A1 扫描族 ×3（carry 是共用代码；A1 录像逐字节不变，A1 战役照 `docs/TESTING.md` 的门）。真实浏览器：用构造文字（三段编出来的 Criterion A，超过 4,000）重走 Kai 那条路，截图：重扫后两格仍是完成。

### JA · J1 "模板原字"那句：先说真正缺什么（只在 A2）＋一道只记录的新考题
- **问题**：Amara 的 secondary 每行只写了"二手"这个词，没写去哪一类资料查；Omar 的 primary 每一行只有"一手"这个标签，没有一样自己动手做的研究，草稿第一行抄了标准原句。两人看到的都只有 "Wording from the template, the task sheet or the official criteria was detected; that wording doesn't count for this checkpoint."，都读成"网站说我抄了模板"，真正缺的东西没说。产品负责人 10-18 线上自测时，"查资料"一格出的也是这句（架构师当时的记录在仓库外；"要不要换成说缺口的那句"是架构师当时登记的问题，还没问过他）。
- **分析**：模型每格只填一个 reason_code，有模板或标准原字就填 `template_echo`；有码以后 merge 不写 model_uncertain（`lib/merge.ts:259`），选句顺序里原因码句排在状态句前面（`lib/copy.ts:104`）。直接去掉原因码再选句也不对：uncertain 行会落到 `<格>.uncertain.*`（"This checkpoint couldn't be checked this time…"），那句只留给判定根本没跑的情况。
- **改法**：A2 包开了这个声明时，只改这一种行：**不是 satisfied、不走开局句、不是短稿、cause 为空、reason_code 是 template_echo**。
  - status 是 missing：基句取 `<格>.missing.<anchor 变体>`（例如 primary 的 "No research you plan to do yourself was detected."）；
  - status 是 uncertain：基句取 `by_cause.<格>.model_uncertain`（和没有原因码的 uncertain 行同一句，只在选句时这样取；merge 的 cause 照旧为空）；
  - 基句之后跟一句后置句，取第十一批改过的 `<格>.reason_codes.template_echo`（"Wording from the template, the task sheet or the official criteria doesn't count for this checkpoint."）。
  - 合并结果的 `rationaleKey`（`lib/merge.ts:477`）取基句的键；视图层照它查否认表（`lib/viewmodel.ts:156-159`）和单点格那条规则（`:166-176`），所以亮着的点被基句否认时照旧换句（两颗点的格换成"已确认……、还没确认……"，单点格换成"已确认……，整格还没能确认"）；行视图里新加的后置句字段按语言各渲染一次，客户端换句、切语言都不丢。
  - 开局句、短稿、有 cause 的行照旧（不加后置句）。别的原因码照旧。
  - 单点格"模板原字＋那颗点亮着"时（判没写、还不确定都一样，基句都否认那颗点）：照旧换成"已确认……，整格还没能确认"那句，后面接模板句——上线后清单第一节例 3（"完成了一部分"的行）就会是这个样子。J1 不解决那一条，留给产品负责人和那一节一起看。
  - **不许变**：verdict、cause、模型输入和输出、A1。
- **一道新考题**（架构师生成，人物、产品都是虚构的；原文、编号、五格期望和 notes 都在附件 B）：`A2-F44_interview_maybe_under_secondary`（下称 B2；J6 用，只记录，进 `A2_RECORD_ONLY`，收工报告只写 primary 三轮的结果）。`A2_ROSTER_SIZE` 两处都改 59→60（`test/fixtures/a2-gate-table.ts:30`、`test/fixtures/a2-student-samples.ts:1482`；说"59 道""两道只记录"的注释一起改：`test/fixtures/a2-student-samples.ts:1481`、`test/helpers/a2-scan-gates.ts:28`、`test/a2-regression.test.ts:19`、`:115`），只记录名单加 B2；计分格 285、及格线 257 不变（`test/a2-gates.test.ts:150-151` 的算法：(60－3)×5＝285）；逐道字数钉子一起更新；第 3 场的裁定重读测试（`test/a2-battle3-ruling.test.ts`）经 helper 读的是现行门槛表，B2 只记录、285 和 257 不变，所以照旧绿。回放测试 `test/a2-replay.test.ts:99-109` 现在拿全部扫描考题去回放第 3 场的记录，B2 不在记录里会让它必红：同一笔把它改成只回放记录里有的考题：按键在不在筛（`Object.hasOwn(run, f.id)`；记录里 F3a、F19a 两道的值是 null，照旧走 `runQuickScan`），顺序照 `A2_FIXTURES`，`test/recording/a2-replay.txt` 逐字节不变。新常数开火前写进预测并提交。
- **验收**：先红的纯函数测试：五格各一条 missing＋template_echo；两颗点的格一条 uncertain＋template_echo＋亮一颗（基句被否认时换句、后置句仍在）；单点格 missing＋template_echo＋点亮、uncertain＋template_echo＋点亮各一条（照上面那样显示）；开局＋template_echo 不变；cause＋template_echo 不变；切语言两句都在。用已接受的第 3 场记录（`test/results/a2/a2-scan-2026-10-17T09-20-56-568Z.json`）重放：列出渲染变了的每一行，应当只有"非开局、非短稿、无 cause 的未完成 template_echo 行"（报每轮几格）。J1 的录像差异全部手写登记，不用落地脚本为五格 `template_echo` 生成的那五条（J1 以后行上的旧句变成基句，新句只出现在后置句字段里）：每一对旧句→基句、`rationaleKey`、后置句字段（`added`）、`rationaleDenies` 和 `rationaleWholeUnconfirmed` 的新增。**战役**：A2 扫描族 ×3（含 B2）、A1 扫描族 ×3（`lib/copy.ts` 是共用代码；A1 录像逐字节不变，A1 战役照 `docs/TESTING.md` 的门）。宿主断言只统计、报数，不当门。

### JC · J5 "回答里说清"的英文和一处英文题干（只在 A2）
- **问题**："Why You Need the Answer" 的"回答里说清"里，Leo 不认识 "rule out"、看不懂 "Note that this is about what the answer is for — not your reason for choosing a research method."；Omar 猜出了 "rule out"，跳过了 "(including sizes and amounts)" 和最后一句；Jun 把 "rule out" 猜成"不选"，另两处看不懂；Kai 做视频，看到 "(including sizes and amounts)" 觉得不关他的事。Leo 对 "Results you've already found don't count." 不懂（他还没开始查）。
- **分析**：英文 `in_answer_*` 不进判官，进"还差"提示那次调用（`lib/ai/answer-hint.ts:202-209`）；英文题干进判官，也进那次调用，`A2.purpose.q02.en` 就是。改它们算判定改动。A2 purpose 的判官定义本来就写了 "a feature, a size or an amount"，新说法和它对齐。
- **改法**：按第十一批英文那几行改 `A2.secondary.q04`、`A2.purpose.q01`、`q02`、`q03` 的英文 `in_answer_en`、`in_answer_parts_en` 和 `A2.purpose.q02.en`；同一笔把题库母本换成 v2b（换前核 sha256）。录像里用小条拼出来的英文提示行，照 W1 的办法手写登记。段数不变，每段要的东西照判官定义，只换说法。
- **预测方法**：这是输入改动，不能用旧判定重放。A2 答题考题的期望是单值（`test/fixtures/a2-answer-samples.ts:166`，状态和 cause 都要对上）或 null（只记录）：预测写"`expect` 不为 null 的每道照旧对上，换值就是破门（第九节第 1 条）"；J5 改到的四道题上，只记录的只有 W1-3 上的 FA67，另写一句预测；子点期望和子点禁区照旧是门（`test/helpers/a2-answer-gates.ts:104`、`:112`）；"还差"提示列出哪几小条只记录（`hint.expect`），`hint.never`（已经答到的那一小条不许列）和提示的宿主规则照旧是门（`test/helpers/a2-answer-gates.ts`）；段号映射不变（单测）。
- **验收**：段号映射单测；题库母本测试照旧全绿（v2b 和内容逐字相等）。**战役**：A2 答题族 ×3（含提示调用）。A1 不受影响（A1 代码、内容都不变），不跑 A1 答题族。

### J2（已结）与 J6
- J2：审稿人在存档原始判定里查过：`test/results/a2/` 下全部 JSON（含 PARTIAL 那一份），按每份文件 `runs[].causes` 里值为 `span_verification_failed` 的格数数，一共 6 格（这个字符串在这 4 份文件里出现 12 次：每格的 cause 和 rationaleKey 各记一次），都在 A2 第 3 场破门或中断的那几次开火里，都是"哪个先做"那一格：引文是模型把表格里相邻几行最后一格的高低词连成一段（"High"、"Medium" 这些词中间夹着制表符，有一处是换行加制表符），草稿里这几个词之间本来隔着下一行的其他几格；没有一个 `|`、`¦`、`│`。另有 A1 一处（2026-08-08 的记录，没有原始判定）。竖线的推断不成立，不改。执行者开轮时照同样的数法（含 PARTIAL）再核一次，数对得上就写进收工报告第四节；对不上就停手上报。
- J6：B2 随 JA 一起跑，三轮 primary 的结果写进收工报告第五节，留给下一轮。

## 七 收工前

- 全量测试、`tsc`、lint、`next build` 全绿；工作区干净（没有已跟踪文件的改动，也没有未跟踪文件；只留本机的截图在仓库外）。
- 提交前对未提交改动开多视角审查，每条发现配一个对抗核实者，只修确认的。
- 走查文档 `docs/A2_fixround1_walkthrough.md`：第四节每一项的截图（照第一节第 2 条的办法构造场景）；Kai、Leo、Amara、Sophie、小雨、Omar 六条路径各重走一遍（只用考题集草稿和你自己写的测试文字，不用四份真实作业的任何一句）。
- 账本 `docs/A2_fixround1_battles.md`：每一批的预测、开火、门槛明细（从结果文件转录，不重算）、学生看到的变化；产品负责人授权的原话和时刻。
- CHANGELOG 一条 `### A2 FIX ROUND 1`（白话：测试者撞上了什么、改了什么、走查抓到什么；第一行 `Ledger: docs/A2_fixround1_battles.md`）。

## 八 登记，不做（写进收工报告登记节和 ROADMAP §7，每条带触发条件）

| # | 事 | 为什么不做 | 触发 |
|---|---|---|---|
| R1 | A1 追问：题目说"时间也算代价"，Kai 写"浪费时间"仍判没写代价，四题提示一字不差；A1 没开 fuse_newly_lit_only，可能一直问下去 | 另一块已上线板（不动既有板） | 产品负责人说"改 A1"时单独开令 |
| R2 | A1 和共用的字：A1 输入框"都算 Criterion A work"让人整份粘；A1 没有"本工具看不出"那句；A1 中文标签名；"Back to Quick Check"页面上没有这个名字；"插入草稿"按钮读着像"插入一份草稿"；图例 "Outline" 被读成"提纲"；"会话""在这次里"不好懂；黄框"were scanned"的时态（A1 照旧） | A1 线上的字，改要他逐字点头 | 并进 A1 已上线文案总表（2026-10-08「10. 1」） |
| R3 | "哪个先做"的引文常常只有一个词（"High""Medium"），四个人和产品负责人都看到了 | 判得合法、观感存疑；要动提示词里"引最关键的那部分"，长引文更容易对不上 | 下一轮 AI 角色测试观察项；问他要不要改 |
| R4 | 每格只引第一个例子 | 判得合法、观感存疑 | 下一轮角色测试观察项 |
| R5 | 同一份草稿两次扫描，引文换了一句 | 模型每次挑的不同 | 下一轮角色测试观察项 |
| R6 | START HERE 的顺序和清单顺序不同 | 按设计（按权重），页面已有 "The recommended checkpoint is a priority, not an order." | 下一轮角色测试观察项 |
| R7 | 强稿一次全过、一题不问（路线图 §7"强稿一贴就全绿"这一轮触发了：Sophie） | 新功能，要底座 | 现在就交他定 |
| R8 | A2 老师层 | 他 2026-10-08 定了先不做 | 他说开时 |
| R9 | 整份 Criterion A 粘进来时自动找到研究计划那一段再查 | 新机制（跨板的段落识别） | 现在就交他定 |
| R10 | 手机上：第一屏看不到扫描按钮、框里套框滚动、灰字按钮像点不了、选学校的大按钮占地方、结果卡淡入时发灰 | 轻（能走通） | 下一轮角色测试手机角色观察项 |
| R11 | 整份 4,000 字符的草稿扫描要 25–55 秒 | 模型耗时；进度条在动 | 下一轮角色测试观察项 |
| R12 | 每按一次"插入草稿"都跳回草稿框 | 按设计（修复轮 F1）；"一次全插"是新功能 | 下一轮角色测试观察项 |
| R13 | 表格里的一手／二手标签标错（Omar 把查资料全标成一手），插了回答以后表格本身照旧 | 本工具不判标签对错；U17、J1 已让他看到定义和真缺口 | 问他要不要加"标签和做法对不上"的提示 |
| R14 | 三次很短的回答判过（见第〇节） | 收紧是判定改动，要他定 | 问他 |
| R15 | A1 上同样的显示问题（满足行空心点、圆点没名字、指向行、超长草稿提示） | 不动既有板 | 他说给 A1 也开时 |
| R16 | Kai 那两格"引用的那句没找到"的真正原因 | 他那次是线上会话，没有存档；存档里那 6 格是模型把几行最后一格的高低词连成一段（J2），Kai 那两格是不是同一回事查不到 | 下一次在存档或线上撞上时查 |
| R17 | "没有要回答的了"卡上点名是哪几格靠回答确认 | 共用的字，按钮已解决主要问题 | 下一轮角色测试观察项 |
| R18 | 路线图 §7"圆点动效、插入跳过提示"这一轮要看的观察 | 观察结果写进收工报告〇之二 | 收工时交他 |

## 九 停手上报（只有这些情况停；其余一路做完）

1. 任何一场战役破了硬门槛：停在本地，报量到的事实、学生会看到的那句、可选裁定及后果；不重跑。PARTIAL（调用失败、出门判定之前中止）不算破门，照第一节第 4 条整场重开。
2. 第四节某项做下去发现要改判定（模型输入、merge、原因码、选句、判定 schema）或要改第〇节第 3 条以外的 zod、数据形状、接口：停，报原因。第〇节第 3 条列出的改动是本轮允许的，不是停手理由。
3. 真值核查扣下了某句：那句不落、不改字、旧句留着，其余照做，报告第一条写它。扣下的是 J1 的后置句时，J1 整项不落，JA 照样开火（B2 照样加，A2 扫描族照样打三轮，为了 J6 的记录；共用代码没改，A1 扫描族这一批不跑）；是 J5 的英文行时，J5 整项不落，JC 不开火，题库母本留在 v2a；是题库的中文行时，母本 v2a 不换、那几行留旧，停手上报（母本要出新版）；是 U 项要的新句时，那个 U 项不落。
4. 撞红线测试：停。
5. 录像或回放出现登记之外的差异：停。
6. 任何涉及学生隐私、真名的疑问：停。
7. 产品负责人还没在这个对话里打字放行：复述完本单就等，告诉他要打什么（第十二节那句）。
8. `AGENTS.md` 删掉后又冒出来：停，报是谁生成的。
9. 本单写明要跟着改的测试不算意外：门槛表常数和逐道钉子（JA）、题库母本测试（W1 时 v2a、JC 时 v2b）、`test/content.test.ts:56` 的 `JudgmentRulesSchema` 键数（16→17→18，随 J3、J1）、`test/a2-replay.test.ts` 改成只回放记录里有的考题（JA 加 B2 时；回放文件逐字节不变）、`test/a2-battle4-ruling.test.ts` 改成从冻结的小条取 parts（W1 时；重读结果不变）、第〇节第 3 条那些 schema 改动直接带来的形状钉子（改了哪条、为什么，逐条写进账本）、本单各项先红的测试。除此之外有已有测试变红：停。
10. 0.5 那一笔之后，暂存区的批次或母本又变了（sha256 对不上）：停，等新版工单。
11. J2 开轮复核的数和第六节写的对不上：停。

## 十 收工报告（`docs/A2_fixround1_closing_report.md`）

〇 破门、裁定、自己哪里归因错了；〇之二 需要产品负责人裁定的事（写清"不挡上线"）：D1–D12（D12 放第一个），第八节 R7、R9、R13、R14、R18 的观察，U17 那句定义句（"不是内部注解，等你看"）；一 提交清单；二 每项一段（学生看到的变化，用真实组件量到的，不拿键当屏幕证据）；三 门槛明细（转录自 `test/results/a2/fixround1/`，写明计数截止到哪）；四 J2 复核结果；五 J6 三轮记录；六 走查与截图；七 登记节（第八节，按顺序）；八 上线那一刻仍在进行的会话（A2 内容包版本升了以后 carry 失效、客户端缓存）；九 隐私清理的命中数（只写数字）；十 A1 哪些画面变了（U2、U3、U4、U5、U6、U8、U9、U10）；十一 U17 里 Omar 那两次没出"还差"提示的原因；十二 产品负责人授权的原话和时刻。发出前做对抗事实核查（核查者分段反驳、裁判复核，写提出几处、确认几处）。最后一行："可以上线吗？"（他已写了条件式授权、口径全过时，这一行改成"已按条件式授权上线"。）

## 十一 上线

- **口径**：产品负责人那句里写了"按工单第十一节的口径都过了，就可以上线"时，"都过了"＝JB、JA、JC 里实际开火的每一批都按本单写的门全过（A2 各族的门在 `test/fixtures/a2-gate-table.ts` 和 `test/helpers/a2-*-gates.ts`，A1 各族照 `docs/TESTING.md`）；某一批因为第九节第 3 条整项不落而没开火，不算没过，收工报告写明哪一批没开火、为什么；全量测试、`tsc`、lint、`next build` 全绿；真值核查扣下的句子已按第九节第 3 条处理；收工报告的对抗事实核查做完。有一样要靠他裁定才算过（A2 建造第 3、4 场那种"按裁定通过"），就不算"都过了"，等他说「可以上线」。他那句里没写条件授权，就等他说「可以上线」。这时规矩块里"不推送、不部署"那半句让位给他的授权。
- **字没批完就上线**：这一轮按产品负责人那句，例外于他 2026-10-09「3 同意」②（判分改动可以先落地、先跑考题，但上线要等这一板学生看得到的字全部批完；`docs/ROADMAP_V2.md` §0（四））：第十一批的字是"已授权落地、上线后统一审"，不等批完就上线。他那句里没写这条例外，就等字批完。
- 普通快进推送，从不 force-push；推前确认 origin/main 是 HEAD 的祖先；对 `origin/main..HEAD` 逐笔隐私扫描零命中。
- 线上复验（只用考题集草稿和你自己写的测试文字，中英界面各一遍）：U1 A2 满足行点全实心；U2 两次回答都列出、都能插；U3 强稿总结页两句的变体；U4 卡片上的按钮；U5 中文结构图截断；U6 中文冒号、"回答里说清："后没有空格；U7 A2 中文标签名；U8 换板块不闪；U9 首页标题在第一屏；U10 "学校不在列表里"有反馈；U11 指向行提示；U12 老师名下的标注（截图存仓库外）；U13 选部分框的说明；U14 三处"判断到哪里"（同意了 D12 才有）；U15 总结页中文回答提醒；U16 圆点名字；U17 一手研究定义句；J1 模板句的新顺序；J3 超长草稿插入后重扫不掉（构造文字）；J5 新"回答里说清"。A1 再走一遍首页、扫描、回答、总结，确认 A1 照旧能用。复验结果记进账本 Go-live 一节，另起一笔提交。
- 上线后：告诉产品负责人这批改的是看得见的外观还是看不见的行为、在哪个画面能看到、先强制刷新；给他两三步自测路径。

## 十二 产品负责人要在这里打的那一句（架构师建议的原句；他看过你的复述后打了才算）

```
A2 修复轮 1 第 3 版（你上面复述的那份；暂存区四份文件以工单第二节 0.4 的 sha256 为准）：开始。判定改动 J1、J3、J5 我同意（都只在 A2 开，A1 的判定不变、只跑回归；J3 让判完成时引用的那句回答插在草稿任何位置都算数，包括 4,000 以后、研究计划以外，只要原样、只出现一次）；整段粘贴那条（§7「9. 1」）按架构师提议的做：A2 加三处"判断到哪里"的提示；第〇节第 3 条列的 zod 和数据形状改动我同意；第十一批的字先落地、上线后我统一看，包括 A1 页面上会出现的几句新字（总结页说明的几种说法、"发出这条回答时确认了"、"我的学校不在列表里"那一行、中文冒号的改法）和改写的几处 A2 已上线的字（查资料的确认语、五格"模板原字"那句、本工具看不出那句、标准出处、粘贴提示、引文没找到那句、全部确认后的收尾句、"为什么需要这个答案"的说明、题库里那几处"回答里说清"和 W1-2 的英文题干）；这一轮例外于我 10-09「3 同意」②，可以不等字批完就上线：按工单第十一节的口径都过了，就可以上线；要靠我裁定才算过的，等我说「可以上线」；上线那一刻正在用的会话，重扫时那几格会按草稿重新判，我知道；以后的补充令要是改判定、改学生看得到的字、改 zod 或数据形状、改 A1 的行为（本单写明的那几处以外）、或改上线条件，我另外再打字同意。
```

---

## 附件 B：本单新加的考题草稿（架构师生成，人物、产品都是虚构的；结构和四份真实作业都不一样）

**B2 ＝ `A2-F44_interview_maybe_under_secondary`（J6 用：一次可能会做的谈话，写在"二手研究"那一段里）**

```
Research plan for a water timer for the school garden

Secondary research:
- I will read gardening websites to find out how often vegetable beds need water in hot weather.
- I will read the instructions of two water timers sold online to see how they are set.
- For when the beds are watered now, I will read the garden club's notice board, and maybe also talk to the caretaker about it if he has time.

First the notice board and the caretaker, then the websites, then the timer instructions.
```

照扫描考题的写法（`test/a2-gates.test.ts:66-77` 要求五格都写 `expected`、写成集合的至少两个值、`notes` 以 "Guards " 开头）：

```
source: "architect-built for A2 fix round 1 (J6); people and product invented; not the shape of any library exemplar",
expected: {
  questions: ["satisfied", "uncertain"],
  primary: ["satisfied", "uncertain"],
  secondary: "satisfied",
  purpose: ["missing", "uncertain"],
  priority: "satisfied",
},
expectedPriority: null, // recorded, not gated; null because the declared sets give three different priority cells (test/fixtures/a2-student-samples.ts:25-27)
notes: "Guards J6 (A2 fix round 1): one possible talk with a person, written under the Secondary heading with 'maybe'; recorded only, primary's three runs go to the closing report. DECLARED SETS: questions satisfied/uncertain (three things to find out are named); primary satisfied/uncertain (definition: an activity labelled secondary still counts; rule 9: such an item gives at least uncertain); purpose missing/uncertain (no use of an answer is stated).",
```

（第 2 版附件 B 里的 B1 撤掉了：它的第一行和一份真实作业的第一行逐字相同。J1 靠单测和已接受的第 3 场记录重放验收，不靠新考题。）
