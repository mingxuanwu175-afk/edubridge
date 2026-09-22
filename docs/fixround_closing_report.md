# 修复轮收工报告

五个 AI 人格试用暴露的问题，按工单分五步做完；第五步的 B 场战役破门，按 §九 停手，**等裁定**。所有提交都在本地，**没有推送，没有部署**。

基线 `05245b1`，本轮 11 笔提交。

## 〇、先说破门

B 场扫描战役第 2 轮（共 3 轮），一格硬门失败：

> `F13_three_topic_platter.context cause must be one of coherence_mismatch|duplicate_span|model_uncertain, got elements_unlinked`

同一场里其余全部守住：83／83／82（门槛 ≥77）、假绿 0、F2 与 F8 三轮都是 5/5、优先级 (A) 17/17、(B) 8/8、跨门跳变 0。PX 族**零失败、零越界**，两格预测中的格子正如预测那样移动了。

三条可测的事实（都不是论证，是量出来的）：

1. **第一层在 17 题上一个字节都没动。** 拿改前（`cabe37c`）和改后的 criterion JSON 各跑一遍 `runRules`，17 条文本的报告逐字相同——这个词表根本够不到 F13。录像对请求侧说的是同一句话：提示词一个字节没变。
2. **`elements_unlinked` 只有一处赋值**（`lib/merge.ts:251`），触发条件全部来自模型自己报的 sub_elements：uncertain、无 cause、无 reason code、每个子元素都报 present。第一层不是它的输入。
3. **F13 的 context cause 在这次改动之前就已经在晃。** A 场：`model_uncertain / model_uncertain / duplicate_span`；B 场：`duplicate_span / elements_unlinked / model_uncertain`。B 场三个值里有两个是 A 场出过的，第三个是新的。

证据指向的是一个本来就在晃的格子的抽样方差，不是词表。**但这是归因，不是裁定，也不该由我来裁。** 宣布在先的规则是"任何硬门失败即停手上报，不重打、不改考题、不改说明书"，而"方差"这个假设最容易诱人去做的就是重打一次。所以这一场原样留着。

裁定时可能用得上的一条：第 2 轮那句话会对学生说"*地点和时机各自都被识别到了，但这次扫描无法确认它们说的是同一个使用时刻*"。它只断言了触发条件保证的东西，按不变式 8 不算假解释；但它没有点出 F13 真正的毛病——它的 context 和它的 problem 属于两个不同的项目。而那道门允许的三个 cause，要么点得出，要么什么具体的都不声称。

## 一、每步一段

### 第 0 步 · 架构师的文档，单独一笔

`3efc755`，只有 `docs/DESIGN_LAWS.md` 和 `docs/ROADMAP_V2.md`，不夹带任何代码，工单 §一 要求如此。

### 第 1 步 · 界面（F1–F13）

提交 `e068c08`，54 个文件。插入位置、总结页"交上去"、全清面板、老师蓝条、选择器可见性、滚动到视野内、导图／确认句／引号／RESET 语言／lint、诚信提示折叠、重新开始保留学校和老师、一键复制带上老师回答。

**测试**：新逻辑全部落在 `lib/` 的纯函数里，各配单测——`lib/insert.ts`、`lib/clipboard.ts`、`lib/langmix.ts`、`lib/alldone.ts`、`lib/screens.ts`、`lib/quotes.ts`。新增 `test/fixround.test.ts`（29 条）与 `test/insert.test.ts`（7 条，其中一条先对旧规则跑出失败，证明守卫会咬）。DOM 行为一律不写断言，只走真实浏览器（见第三节）。

**比对**：录像与回放与基线**逐字节相同**，登记条目 **0**。

一处需要说明：这一步动过 `lib/rules/engine.ts`，改的是两个从不重新赋值的 `let` 改成 `const`，没有行为。录像的逐字节相同就是这句话的证据，不是我的保证。

### 第 2 步 · 文案替换（每条登记）

提交 `cc27172`。`test/recording/declared-changes-fixround.json` 登记 **23 条**，`--declared` 按条按次替换基线：录像 **216 处**、回放 **503 处**，重算全部分段 sha256 之后要求逐字节相同——**相同**。

其中 4 条是渲染句：它们的新形态是用旧句子加上已登记的模板、标签和连接词**推导**出来的，不是从重新生成的文件里抄的。否则这条登记只会证明"我抄对了"。

新增 `test/fixround-copy.test.ts`（4 条，含一条扫全部语料的人称守卫）。红线测试里给 `confirmation.zh.*` 开了一个按键豁免（那处中文字间距是签过字的），同时加了断言：同样的字间距出现在别处仍然定罪。

### 第 3 步 · "量化说法"不再等于"有数字"

提交 `a640518`。`hasQuantifiedClaim` 只认统计形状：百分比、N of M、分数。`textHasNumerals` 全线改名 `textHasQuantifiedClaim`。

**测试**：`test/quantified.test.ts`（3 条），写的时候就对旧规则失败——一个人格试用者通篇只有 "Age: 14" 和 "grade 9"，却被告知发现了没有出处的量化说法。

**比对**：录像与回放**逐字节相同**，登记条目 **0**。

### 第 4 步 · A 场（基线）

预测 `cabe37c`，结果 `70df3b6`，另有 `9f6f76b` 修掉被 shell 吞掉的三个代码段（纯文字，数字未动）。**全绿**，详见下一节。

### 第 5 步 · 后果词表加 "tired"／"fatigue"

提交 `c05fdde`。`CONSEQUENCE` 加两个词（`DEFICIENCY` 早就有这两个词，缺的只是 `CONSEQUENCE`），同一笔把 `content_version` 从 `2026-08-07` 改成 `2026-09-23`。

**先写守卫，每条都先对旧词表跑出失败**：`test/rules.test.ts` 里 PX-1／PX-2 在第一层解锁、PX-3 仍锁、"retired" 不是这个词；`test/honest_pipeline.test.ts` 里 PX-1 的 satisfied 判定能活过合并层。

其中合并层那条第一次写错了：它测到的是锚点门（我让 problem 停在 uncertain，justification 就被压成 uncertain），不是词表。改正取样方式之后**又拿旧词表跑了一遍**，确认它仍然会咬，才算数。

**比对**：按工单 §六，`content_version` 变更是 §九停手条件 1 的唯一例外，`--declared` 登记不了。两份文件都重新生成、全量测试绿（1384 通过／5 跳过）。另记一条超出要求的观察：除了 `content_version`、缓存键和分段 sha256 之外，录像与回放里**没有一行动过**——每一次模型请求、每一个合并结果、每一份视图模型、每一条路由回复都和改动前一模一样。

`content/feedback/A1.json` 里 2026-08-07 那条注记预言过："将来词表或否决范围一旦变化，这条路线可能复活"，并说 `test/honest_pipeline.test.ts` 会因此变红。这一轮正是那种变化，而那道穷尽性钉子**没有响**。

### 第 6 步 · B 场

预测 `6368d55`（连同相位 B 的考题表一起先提交；`test/px-gates.test.ts` 先证明新加的两道门会对 A 场记录到的那一种结果定罪），结果 `17c131c`。**破门，停手**，见第〇节。

**因此没有做**：工单 §六 说的"B 场验收后的单独一笔重切提交"没有做。录像的基准仍然记作 `05245b1`，`05245b1` 尚未作废。重切要等裁定。

## 二、两场战役的门槛明细（转录自 `test/results/`，未重算）

### A 场 · `cabe37c`，基线

扫描 17×3：82／83／83，假绿 0，硬门失败 0，跨门跳变 0，557 秒。FA 9×3 全绿，67 秒。PX 7×3：失败 0，越界 0，236 秒。

| # | A 场 justification | A 场 evidence |
|---|---|---|
| PX-1 | missing，`restates_cause` ×3 | satisfied |
| PX-2 | missing，`restates_cause` ×3 | missing |
| PX-3 | missing，`restates_cause` ×3 | missing |
| PX-4 | missing ×3 | missing |
| PX-5 | satisfied | **satisfied ×3**，两半都在 |
| PX-6 | satisfied | **uncertain ×3，从不 satisfied** |
| PX-7 | satisfied | satisfied（五格全绿 ×3） |

PX-6 三轮都不是 satisfied，所以 J2 按预先宣布的规则**结案为"引用哪一句"的问题，不是假绿**。

### B 场 · `c05fdde`，词表改动之后

扫描 17×3：83／83／82，假绿 0，F2／F8 三轮 5/5，优先级 (A) 17/17、(B) 8/8，跨门跳变 0，**硬门失败 1（第 2 轮，见第〇节）**，466 秒。答题路径不读词表，FA 按预测不跑。PX 7×3：**失败 0，越界 0**，264 秒。

| # | A 场 → B 场 justification | 说明 |
|---|---|---|
| PX-1 | missing＋`restates_cause` ×3 → **satisfied ×3** | 锁解开了 |
| PX-2 | missing＋`restates_cause` ×3 → **satisfied ×3** | 锁解开了 |
| PX-3 | missing＋`restates_cause` ×3 → 不变 | 负对照守住 |
| PX-4 | missing ×3 → uncertain ×3，`by_cause.justification.model_uncertain` | 管辖权变了，判定没变：因果形状的"累"仍然不通过 |
| PX-5／6／7 | 与 A 场同一集合 | 词表没有越界去动 evidence |

三个人格试用者撞上的那把锁——"你只说了原因"——在 PX-1、PX-2 上没有了，而它该锁住的 PX-3 仍然锁着。这是这一步要的东西。

## 三、走查记录与截图

`docs/fixround_walkthrough.md`，真实浏览器逐条走查；截图 20 张在 `docs/screenshots/fixround/` 下的四个目录（桌面／手机 × 浅色／深色），每个目录 5 张。

走查抓到两个单测抓不到的问题，都当场修了：插入后选区被 React 重渲染清掉、焦点丢失；插入点滚动不到视野内。两者都改在第 1 步里。

## 四、§八 登记项（本轮不做）

1. 老师条目里"问卷"的来源不清，等下一个老师包一起改；
2. 页脚"关掉就没了"的位置；总结／重新开始两行说明对不上按钮；
3. 过难词汇（traceable origin、primary observation、judgment of problem importance 等），并入路线图 §7"理由文案家族"；
4. "用户／使用者"术语统一：`content/questions/A1.json:271,281`、`content/criteria/A1.json` 的 `name_zh`、`content/feedback/A1.json:277`；
5. 强稿一贴全绿、一题不问（产品方向）；导图在"草稿的结构图"下显示回答原文；`estimated_minutes` 字段去留；
6. restates_cause、unsourced_claim 这类"理由文案会说过头"的家族（路线图 §7 队首）。

旧登记仍挂着：产品负责人本人的英文名还在仓库里，属于"改仓库可见性之前必须清理"；Vercel 项目名不改。

## 五、content_version 变更对 carry 锚点的影响

`lib/carry.ts:54` 一行：`if (prev.contentVersion !== criterion.content_version) continue;`。

上线那一刻仍在进行的会话，之前挣到的 ✅ 不再被带过来——它们不会凭空变红，而是下一次重扫时由模型重新判一遍，**重扫即恢复**。这是缓存键该有的行为：旧版本判出来的结论不应该借新词表的名义继续用。

## 六、纪律

提交一律写明文件路径，没有用过 `git add -A`；`AGENTS.md` 始终未跟踪、未改、未删；没有改写 git 历史；密钥只从 `.env.local` 读，任何报告、提交、日志里都没有出现过密钥内容；老师层内容没有进入过任何官方调用（路由级泄漏测试仍绿）；考题只用考题集，网上抄来的两份从未进入。

## 七、请裁定

第〇节那一格：是**判定的问题**，还是**期望表的问题**，还是**抽样方差**？

三条路各自的后果，供裁定参考：

- **算方差**：那么这场按 ★2 规则不算破门，重切基线、收工。但"重打一次就绿"这件事我不会自己去做，因为它正是纪律要防的动作。
- **改期望表**（把 `elements_unlinked` 并入 F13 context 的允许集）：那是在看到结果之后改考题，按上一轮的先例，改了之后这一场不计通过，要重打一场。
- **算判定缺陷**（F13 这种三主题拼盘不该走到 `elements_unlinked`）：那是新的一轮工作，不属于这次修复轮。

在裁定之前我不推送、不部署、不重打、不动任何考题或门槛。
