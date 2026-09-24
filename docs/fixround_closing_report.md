# 修复轮收工报告

工单五步做完；B 场破门后按 2026-09-24 裁定修了合并层缺陷（第六步），C 场全绿；录像与回放的基准已重切到 `83543d9`，`05245b1` 作废。
收工前对本报告做了一次逐条事实核查，查出一件必须先说的事（〇之二）：**第六步改了记录下来的原因和学生被问到的问题，但没有改那一行显示的句子。**
所有提交都在本地，**没有推送，没有部署**。

## 〇、B 场破门：裁定，以及我那次归因错在哪里

**裁定**（架构师，2026-09-24）：判定缺陷，不是抽样方差，也不是期望表的问题；第五步因 F13 的模型输入两场逐字相同而排除。F13 的门槛一字不改——这次它抓到了一个真 bug。

**根因**：`lib/merge.ts` 的一致性段决定"能覆盖哪些已有原因"用的是一张手写名单（null／`benefit_source_only`／`model_uncertain`），而 `lib/types.ts` 里 `DOWNGRADE_CAUSE_PRIORITY` 的注释声称"merge 的执行顺序保证优先级"。`elements_unlinked` 在 2026-08-08（`3816df7`）进了优先级表，却没进这张名单。B 场第 2 轮 F13 的 context：模型给 uncertain、两个子点都 present、`frame_link: "different"`——模型看见了 F13 存在的意义本身，合并层没有让它进入记录下来的原因。

**我上一版的归因错了。** 那三条事实都是真的；错在推论：第 2 条把 `elements_unlinked` 追到赋值的那一行就停了，没有问"后面有没有谁本该覆盖它"。我把这一格的不稳定当成了解释，而不稳定其实是症状。这段反省的英文版（内容更详）写在 `docs/fixround_battles.md` 的 B 场条目下面。

**复现在先，改代码在后**：把 `test/results/regression-2026-09-22T19-56-17-735Z.json` 里第 2 轮 F13 的原始判定分别喂给 `mergeVerdicts`、以及经由判定缓存喂给 `runQuickScan`，得到的状态、原因、文案键与 B 场记录逐一相同。

**架构师事实 3 的核对**（量过，截至 B 场）：以 `3816df7` 的提交时刻（2026-08-08 07:52 UTC）为起点，F13 共 **33 轮** ✓；B 场第 2 轮是 `elements_unlinked` 第一次出现 ✓。**但"另外 11 轮都被更靠前的 duplicate_span 接住"描述的机制不成立**：`elements_unlinked` 只在模型自己给 uncertain 时触发，`duplicate_span` 只作用于仍为 satisfied 的行，两者从不竞争。那 11 轮里有 6 轮留有原始判定，6 轮模型都给了 satisfied、`frame_link: same`（C 场另两轮也一样）；其余 5 轮没有原始判定，但落到 `duplicate_span` 本身就证明模型给的是 satisfied。另有第 12 轮两半都在（2026-08-08 11:09 UTC 第 2 轮），模型给的是 missing。所以 B 场第 2 轮之所以是第一次，是因为它是**第一轮模型自己给出"uncertain 且两半都在"**——在那之前，这个缺陷根本没有机会显形。裁定的结论不受影响。F13 的 notes 与钉子文件的头注释已按此改正（`5bad7bf`）。

## 〇之二、第六步在屏幕上改了什么（收工前事实核查发现，需要裁定）

第六步的提交说明和随它写的注释，都暗示修复会改掉那句"分别检测到了地点和时机……"。**没有。** 把 B 场第 2 轮 F13 的原始判定分别过修复前、修复后的 merge，再过真实的 `buildScanViewModel`，再把真实的 `ChecklistRow` 渲染成标记，量到的是：

| F13 context | 修复前 | 修复后 |
|---|---|---|
| 记录下来的原因 | `elements_unlinked` | `coherence_mismatch` |
| 学生被问到的问题 | `A1.context.q01` | **`A1.context.q02`**（专门针对 `coherence_mismatch` 的那一题） |
| 这一行显示的句子 | "A place and an occasion were each detected, but this scan could not confirm they describe the same moment of use." | **同一句** |

原因：视图模型给每行准备两句话——`rationale`（修复后已是一致性那句）和 `rationaleAllLit`。`ChecklistRow` 只要这一行不是 satisfied 且所有子点都亮，就显示后者，**不看原因**；而 `elements_unlinked` 只可能出现在所有子点都亮的时候。所以在扫描面板上，这次修复碰到的每一格，显示的句子都和修复前一样。修复到达学生的途径是**问题**，不是句子。答题路径同样如此：`selectAnswerRevise` 把"面板上所有子点都亮"排在原因自己的句子之前，所以一个跑题但子点全亮的回答，听到的是"每一部分都找到了"，而不是"它说的是另一件事"。

这正是 CLAUDE.md 仪器规则里点过名的那种错——报告看的是记录下来的键，屏幕先渲染的是另一句。钉子 (a) 也掉进去了：它断言的是 `rationaleKey`，不是渲染结果。

两处显示顺序都是产品决定（"子点全亮就说这一句"是 `5711f83` 有意加上的），所以**只报告，没有改**。**请裁定**：当原因是 `coherence_mismatch` 时，面板那一行和答题反馈是否应该说一致性那一句，而不是"每一部分都找到了"。——**已裁定（2026-09-24）：改，放下一轮；见第九节。**
补一句上线的风险：保持现状上线**不会比线上现在更差**——这一行显示的句子与线上一字不差；变的只有门的判定和问题的选择。

## 一、提交清单（18 笔，`05245b1..`）

| 步 | 提交 | 内容 |
|---|---|---|
| 0 | `3efc755` | 架构师 09-23 的两份文档，单独一笔 |
| 1 | `e068c08` | 界面 F1–F13 |
| 2 | `cc27172` | 文案替换，逐条登记 |
| 3 | `a640518` | "量化说法"只认统计形状 |
| A 场 | `cabe37c` → `70df3b6`，`9f6f76b` | 预测 → 结果；另一笔修复被 shell 吞掉的代码段（三种、共五处，纯文字）和一行过时的占位 |
| 5 | `c05fdde` | 后果词表加 tired／fatigue，content_version → 2026-09-23 |
| B 场 | `6368d55` → `17c131c` | 预测 → 结果（破门） |
| — | `692da06` | 上一版收工报告（破门上报） |
| 6 | `83543d9` | 一致性段的可覆盖集合改为由优先级表推出 |
| C 场 | `bfd115a` → `a2e2967` | 预测（含录像逐格预测、历史回放） → 结果 |
| 重切 | `52e9078` | 录像与回放基准重切到 `83543d9`，`05245b1` 作废 |
| — | `3f13a67` | 删掉第 1 步测试里一个没用到的老师包（本轮唯一新增的 lint 项） |
| — | `5bad7bf` | 改正第六步注释：屏幕上改了什么、以及那 11 轮的机制（只动注释与 fixture notes） |
| — | 本报告所在的一笔 | 本报告、战役账本的更正条目、CHANGELOG |

## 二、每步一段

**第 1 步** `e068c08`。新逻辑落在 `lib/` 的纯函数里（新增 `insert.ts`、`clipboard.ts`、`langmix.ts`、`alldone.ts`、`screens.ts`、`quotes.ts`，改动 `submit.ts`、`teacher-view.ts`），以及 `hooks/useQuickCheck.ts` 的纯 reducer（F9 对已满足检查点拒绝 `CHOOSE_GAP`、F10 在 `CHOOSE_GAP`／老师作答时收起确认面板、RESET 保留语言、F12 `clearSession({keepSelection})`），全部有单测：新增 `test/fixround.test.ts`（29 条，含 reducer）、`test/insert.test.ts`（7 条，其中一条先对旧规则跑出失败）。DOM 行为只走真实浏览器。**比对：逐字节相同，登记 0 条。** 这一步动过 `lib/rules/engine.ts`，只是两个从不重新赋值的 `let` 改 `const`；录像逐字节相同就是证据。

**第 2 步** `cc27172`。登记 **23 条**，录像替换 **216 处**、回放 **503 处**，重算分段 sha256 后要求逐字节相同——**相同**。其中 4 条渲染句的新形态由旧句＋已登记的模板、标签、连接词**推导**，不从重生成的文件里抄。新增 `test/fixround-copy.test.ts`（4 条，含扫全部语料的人称守卫）。

**第 3 步** `a640518`。`hasQuantifiedClaim` 只认百分比、N of M、分数。`test/quantified.test.ts`（3 条）写的时候就对旧规则失败。**比对：逐字节相同，登记 0 条。**

**第 5 步** `c05fdde`。`CONSEQUENCE` 加 `tired`、`fatigue`（`DEFICIENCY` 早就有这两个词），同一笔 content_version → `2026-09-23`。守卫全部先对旧词表跑出失败才算数；合并层那条第一次写错（测到的是锚点门），改正取样后又拿旧词表验了一遍会咬。重生成的录像除 content_version、缓存键、分段 sha256 外一行没动；17 题的第一层输出改前改后逐字相同。

**第 6 步** `83543d9`。一致性段可覆盖 = null ＋ 优先级表中排在 `coherence_mismatch` 之后的原因，从表推出，手写名单删除。实际新增的成员只有 `elements_unlinked`；排在前面的六个原因照旧不许覆盖。
- 钉子 `test/coherence-priority.test.ts`（26 条），**每条先对旧代码跑**：
  - (a) B 场第 2 轮 F13 的真实原始判定 → context 为 `coherence_mismatch`，且这份判定的其余四格一格不动；走 `mergeVerdicts` 和走 `runQuickScan` 两条路都钉。它钉的是**记录下来的原因和键**，不是屏幕上的句子（见〇之二）；
  - (b) 枚举里每个原因 × `frame_link: different` → 结果等于按优先级表推出的那个。每个场景先在 `frame_link: same` 下**实测**确实落到了它声称的原因，再断言一致性段的处理；优先级表与枚举必须一一对应，枚举新增原因而没有场景直接失败。`label_domain` 在 A1 只挂在 problem 上（不在一致性范围内），所以用同一套真实 merge、把该规则声明到 context 上的内容包变体来驱动——判定规则自第四轮起就是内容包声明的数据；
  - 对旧代码**恰好 5 条失败**：(a) 两条路径，(b) 的 `elements_unlinked` 在 context、justification、evidence 三格；其余 21 条（含全部前置条件）都过——守卫咬在缺陷上，且只咬缺陷。
- F13 的 notes 末尾补了历史：2026-09-24 该门槛抓到合并层优先级缺陷，集合未放宽。

## 三、三场战役门槛明细（转录自 `test/results/`，未重算）

| | A 场 | B 场 | C 场 |
|---|---|---|---|
| 预测提交 → 被测代码 | `cabe37c` → `a640518` | `6368d55` → `c05fdde` | `bfd115a` → `83543d9` |
| 扫描 17×3 | 82 / 83 / 83 | 83 / 83 / 82 | 82 / 83 / 83 |
| 假绿 | 0 | 0 | 0 |
| F2／F8 | 5/5 ×3 | 5/5 ×3 | 5/5 ×3 |
| 优先级 (A)／(B) | 17/17、8/8 ×3 | 17/17、8/8 ×3 | 17/17、8/8 ×3 |
| 硬门失败 | 0 | **1**（第 2 轮 F13 context） | **0** |
| 跨门跳变 | 0 | 0 | 0 |
| FA 9×3 | 全绿 | 不跑（答题路径的判定不读 `CONSEQUENCE` 词表） | 不跑（答题路径不经过 `lib/merge.ts`） |
| PX 7×3 | 失败 0、越界 0 | 失败 0、越界 0 | 失败 0、越界 0 |
| 结果文件 | `regression-2026-09-22T19-33-56-063Z.json`、`fa-battle-2026-09-22T19-33-57-497Z.json`、`px-A.json` | `regression-2026-09-22T19-56-17-735Z.json`、`px-B.json` | `regression-2026-09-24T00-49-13-864Z.json`、`px-C.json` |

**PX 逐题**（justification 状态／evidence 状态；×3 表示三轮状态相同）：

| # | A 场 | B 场 | C 场 |
|---|---|---|---|
| PX-1 | missing＋`restates_cause` ×3 ／ satisfied | **satisfied ×3** ／ satisfied | satisfied ×3 ／ satisfied |
| PX-2 | missing＋`restates_cause` ×3 ／ missing | **satisfied ×3** ／ missing | satisfied ×3 ／ missing |
| PX-3 | missing＋`restates_cause` ×3 ／ missing | 同 A（负对照守住） | 同 A |
| PX-4 | missing ×3 ／ missing | uncertain ×3（`model_uncertain`）／ missing | 同 B |
| PX-5 | satisfied ／ **satisfied ×3** | satisfied ／ satisfied ×3 | 第 3 轮 justification uncertain ／ **uncertain ×3**（`unsourced_claim.quantified`） |
| PX-6 | satisfied ／ uncertain ×3（从不 satisfied；第 3 轮原因为 `coherence_mismatch`） | 同 A | 第 3 轮 context `duplicate_span`、justification `model_uncertain` ／ uncertain ×3（从不 satisfied；第 3 轮原因为 `benefit_source_only`） |
| PX-7 | 五格全 satisfied ×3 | 同 A | 同 A |

- **A 场**：PX-6 三轮都不是 satisfied，J2 按预先宣布的规则结案为"引用哪一句"的问题，不是假绿。
- **B 场**：两份"累"的草稿解锁，负对照 PX-3 仍锁。PX-4 的状态从 missing（`restates_cause`）×3 变成 uncertain（`model_uncertain`）×3——变的是管辖权和状态，不变的是"不通过"：因果形状的"累"仍然过不了。
- **C 场**：PX-5、PX-6 在声明集合内移动，不是修复造成的——移动的格子没有一格带 `coherence_mismatch`，一致性段一格都没碰；原因是模型自己的 reason code 和其他门。PX-5 就是 A 场说"值得盯"的那一格：A、B 六轮读成证据，C 三轮读成无出处的统计。两种读法都在 A 场之前就宣布的集合里。
- **C 场没能证明的事，照实说**：三轮里模型都把 F13 的 context 报成 `frame_link: same`，所以修好的那条路径在这场里没有真正走到。证明修复有效的是钉子 (a)；C 场证明的是修复没有弄坏任何东西。

**C 场开火前的两份预测，都兑现了**：
1. **录像与回放一格都不会变。** 做法：把 `mergeVerdicts` 包一层，让两件仪器的每一次调用都在同一输入上同时跑修复前（`692da06` 的逐字副本）和修复后的 merge：140 次调用（回放 96、录像 44），零格差异。旧 merge 下带 `elements_unlinked` 的 12 格，`frame_link` 全是 same 或 unclear。这个包装先证明过会咬：喂 B 场那份 F13 判定，它恰好报出一格变化。——重生成后 `recording-compare.mjs c05fdde` 两份都 **IDENTICAL**。
2. **全部存档战役里，这次修复只改一格、只改一个门的结果。** 留有原始判定的 6 场、288 个 fixture-轮，用生产门（`toRun`、`hardGateFailures`、`globalCopyKeyFailures`、`fpSatisfiedFailures`）对旧、新 merge 各判一遍：变的格子 1 个（就是 B 场第 2 轮 F13 context），状态变化 0，门结果变化 1 个（由失败变通过；旧的一侧逐字复现了 B 场记录的失败信息）。修复摘掉了一层遮挡，F14／F15 的零一致性门本可能因此新增失败——288 轮里一次都没有。

**披露**：两件仪器每跑一次就会重写自己的文件。修复之后、预测提交之前，它们跑过两次（一次在全量测试里，一次在预测用的包装里），两次的输出都用 `git checkout` 还原，没有读。

**仪器缺陷一处**：PX 跑手按考题表的相位给输出文件命名，C 场用的是 B 相位表，于是覆盖了 B 场已提交的 `px-B.json`。在读和提交之前，C 场的输出改名为 `px-C.json`，B 场的文件从 git 还原，逐字节就是 B 场的记录。已登记，没有在轮中修。

## 四、合并层审计（裁定 3c）：merge.ts 里每一处"先看已有 cause 再决定覆不覆盖"

**做法**：7 个代理，全部钉在修复前的 `692da06` 读代码（不读工作区）——3 个查找者各用一种视角（按赋值、按读取、按执行顺序），2 个核查者各用一种视角（对照优先级表、对照执行顺序看可达性），1 个完整性批评者对全文每一处 "cause" 逐个核对，1 个分析答题路径。然后我自己用真实 merge 复现了每一条"可达"的结论，并在 288 个存档 fixture-轮里查了它们的触发条件。批评者结论：清单完整，没有漏项。

行号是 `692da06` 的行号：

| 行 | 写入 | 守卫 | 与优先级表 | A1 下可达？ |
|---|---|---|---|---|
| 124 | null（L1 锁定行） | 新建条目 | 一致 | — |
| 132 | null（每格初始化） | 新建 | 一致 | — |
| 144 | `span_verification_failed` | 仅 satisfied | 一致（最高一档） | — |
| 222 | `model_uncertain`（J1.8-b） | 仅 missing | 本身一致；位置问题见 233／251 | — |
| 233 | `artifact_reference` | `cause === null` | **不一致**：挡住了排在它下面的 `model_uncertain` | 否（A1 的 justification 带不了 `artifact_reference`） |
| 251 | `elements_unlinked` | `cause === null` | **不一致**：挡住了 J1.8-b 写下的、排在它下面的 `model_uncertain` | **是**，已复现；存档 0 次 |
| 258 | `model_uncertain` | `cause === null` | 一致（最低一档） | — |
| 261 | 把局部 cause 写入 | 新建 | 一致 | — |
| 278 | `benefit_source_only`（satisfied 分支） | 仅 satisfied | 一致 | — |
| 289 | `benefit_source_only`（missing 分支） | **没有 cause 检查** | **不一致**：覆盖了排在它上面的 `artifact_reference` | **是**，已复现；存档 0 次 |
| 293 | `benefit_source_only`（uncertain 分支） | `null \|\| model_uncertain` | **不一致**：手写名单漏了 `elements_unlinked`——与本次缺陷同族，同一笔 `3816df7` 没更新 | **是**，已复现；存档 0 次 |
| 316 | `duplicate_span` | 仅 satisfied | 一致（A1） | — |
| 343 | `label_domain` | 仅 satisfied | 一致（A1） | — |
| 367 | `anchor_missing`／`anchor_unconfirmed` | 仅 satisfied | 一致 | — |
| 406 | `coherence_mismatch` | 手写名单 | **不一致**：本次缺陷 | **已修**（`83543d9`）——修的是记录下来的原因和问题定向；该行显示的句子不变，见〇之二 |
| 441、469 | 组装输出（carry／skip 行置 null，否则照抄） | — | 不是覆盖判断 | — |

**三处可达不一致**，在当前代码上用真实 merge 复现的结果：
- **L293**：evidence 为 uncertain、两半都在、无 reason code、`evidence_role` 为 role-2 → 保留 `elements_unlinked`；表上应为 `benefit_source_only`。
- **L289**：evidence 为 missing、带 `artifact_reference`、role-2 → 变成 `benefit_source_only`；表上 `artifact_reference` 应该留下。它的 uncertain 兄弟分支却保留 `artifact_reference`——**同一对原因，只因模型说的是 missing 还是 uncertain，就得出相反结果**。
- **L251**：justification 模型给 missing、两半都在、后果词表命中 → 留下 `model_uncertain`；表上应为 `elements_unlinked`。

**潜在、A1 下不可达**：L233；以及几处执行顺序倒置（排第 8 的 `benefit_source_only` 在排第 3–6 的 `duplicate_span`、`label_domain`、锚点门之前运行；排第 4 的 `duplicate_span` 在排第 3 的 `label_domain` 之前）——只有当某个内容包把这些规则声明到同一个检查点上才会暴露。

**另一处**：`DOWNGRADE_CAUSE_PRIORITY` 上方那句"每道门只作用于仍为 satisfied 的判定，所以先到的原因胜出"与事实不符——一致性段（406）、dual-role 的两个分支（289、293）和 J1.8-b（222）都作用在非 satisfied 的行上。本次缺陷正是这句话造成的误判。

按裁定：**以上只报告，一处都没有改。**（L293 与本次缺陷同族且修法相同，是否并入下一轮由裁定决定。）

## 五、答题路径与 FA（裁定 4）

答题路径的**判定**不经过这段一致性逻辑，所以 FA 不跑。理由逐条：
- 生产代码里只有 `lib/pipeline.ts` 引入 `lib/merge.ts`，只有 `/api/analyze` 引入 pipeline；
- `/api/answer` 走 `lib/answer-merge.ts` 的 `applyAnswerGates`：每道门只往 `applied` 里放原因，最后用它自己的表 `ANSWER_CAUSE_PRIORITY.find` 挑一个——没有"覆盖名单"这种结构，也就不会漏；
- 没有任何答题门产生 `elements_unlinked`。

重生成的录像与回放（含全部答题段）逐字节相同——这与结论一致，但**不能当佐证**：`c05fdde` 到 `83543d9` 之间生产代码只改了 `lib/merge.ts`，答题路由根本不引入它，答题段逐字相同是代码相同的必然结果；录像里也没有 `elements_unlinked` × `frame_link: different` 的场景，本来就动不了。

答题路径的**显示**有同样的问题，见〇之二：`selectAnswerRevise` 把"子点全亮"的句子排在原因自己的句子之前。审计里的答题路径分析者与我独立得出了"判定不经过"的结论，并补了两个潜在点（已登记）：`find` 会把不在表里的原因静默变成 null；`answer-merge.ts` 注释里引用的 merge.ts 行号已过期。

## 六、`scripts/bench/regate.test.ts`（裁定 7）

跑了，输出与上一次**逐字节相同**；**没有任何一列的结论因此改变**。但必须说清楚为什么这个"没变"不能当证据：regate 读的是各列当时存下来的 cause，不重跑合并，所以它**看不见**合并层修复。

能说清的是上界。修复只作用于"旧原因是 `elements_unlinked` 且位于一致性范围"的格子；各列 store 里这样的格子共 34 个，但 store 没有存 `frame_link`，也没有存项目框架，所以修复会不会改它们，**无法从 store 判定**。其中落在读 cause 的门下面的只有 3 个：
- `gpt-5.6-terra` 第 1 轮、`gpt-5.6-luna` 第 2、3 轮的 **F13.evidence**（`mustCause: coherence_mismatch`，存的是 `elements_unlinked`）。这正是 `docs/model_bench_report.md` 2026-09-04 "更正 2"新增的那三处失守，形状与本次缺陷一致。
- 只有当模型当时把 F13 的证据报成 `frame_link: different`、**并且**项目框架通过核验（problem_span 非空且逐字出现在文中，user_span 为空或逐字出现）时，修复后这三处才会消失：terra 2/1/1 → 1/1/1，luna 1/2/2 → 1/1/1。即便如此，**两列每一轮仍有 F9 的失守**，所以任何一列的结论都翻不过来；"没有候选三轮全过硬门族"不变。"零假 satisfied 只有两列"也不变——修复只改已经不是 satisfied 的格子的原因，从不改状态，任何假 satisfied 计数都不可能动。
- 零一致性门（F14／F15）和 F13 context 的 `causeIn` 下面，store 里没有这种格子，不存在新增失败的可能。

没有改任何门槛，也没有改 bench 报告；"更正 2 可能是本缺陷的产物"已登记。

## 七、重切基线（裁定 8）

`52e9078`，单独一笔，在 C 场验收之后。新基准 **`83543d9`**：第一个同时带着第五步 content_version 和第六步修复的提交，也是 C 场验收的那一个。记录在 `test/recording/baseline.json`（基准、为什么是它、怎么核的、作废的那个与它差在哪）。
- 在 `a2e2967` 上重生成：对 `83543d9`、对 `c05fdde` 两份都 **IDENTICAL**；对 `05245b1`、不带登记，**MISMATCH**——比对工具仍然会咬。`5bad7bf` 只改注释之后又重生成一遍，对 `83543d9` 仍然两份 **IDENTICAL**。
- **`05245b1` 自此作废。** 与它相比，整轮下来动过的只有文案（第 2 步，已登记）和 content_version 连同缓存键（第 5 步）；**提示词、扫描与答题的请求体、第一层输出、覆盖段，整轮一个字节没动。**
- 两份 declared-changes 文件保留，作为它们所服务的那次比对的记录。

## 八、走查与截图

`docs/fixround_walkthrough.md`，真实浏览器逐条走查；截图 20 张在 `docs/screenshots/fixround/` 的四个目录（桌面／手机 × 浅色／深色）。走查记录了一个单测抓不到的缺陷：插入后选区与焦点被重渲染清掉，已在第 1 步里修；插入段落在框内滚动可见也在走查里核过。第 5、6 步不改界面，未重走——而〇之二说明，第 6 步对屏幕的影响（换了一道问题）本该在浏览器里看一眼；它是用真实组件渲染成标记量出来的，没有在浏览器里走。

## 九、登记项（本轮不做）

**〇之二的裁定**（2026-09-24）：**要改，放下一轮，这一轮不动。** 原因是 `coherence_mismatch` 时，扫描面板那一行与答题反馈都改说一致性那一句，优先于"子点全亮"那一句。理由同第六步：更准的真话优先；一致性那句不断言缺失，与亮着的圆点不冲突，并与已换上的 `A1.context.q02` 说同一件事。

**下一轮登记（按此顺序）**：
1. 上面这条显示优先级（已裁定：改）。
2. 审计出的同族问题一起修：L251、L289、L293 三处可达不一致，L233 潜在不一致，优先级表上方那句不成立的注释，答题路径 `ANSWER_CAUSE_PRIORITY.find` 把表外原因静默变成 null。做法：抽一个从 `DOWNGRADE_CAUSE_PRIORITY` 推出的"能否覆盖"函数，所有覆盖判断统一走它；逐处先核对改后那句话不违反不变式 8；穷举钉子覆盖每一处；用 288 轮存档回放先出预测清单；一场战役验收。
3. 录像覆盖补上 `elements_unlinked` × `frame_link: different` 这对交互。
4. 客户端扫描缓存的键加上服务端的 content_version，版本一变就失效。
5. PX 跑手的输出文件按场次命名，不再互相覆盖。
6. `docs/model_bench_report.md` 的"更正 2"补一句：Terra／Luna 的 F13 cause 失守可能是本缺陷的产物，从 store 无法判定。
7. 全仓 eslint 早已存在的 4 个 error 清掉。

**其余登记，未排入下一轮**：

工单 §八 的六项：
1. 老师条目里"问卷"的来源不清，等下一个老师包一起改；
2. 页脚"关掉就没了"的位置；总结／重新开始两行说明对不上按钮；
3. 过难词汇（traceable origin、primary observation、judgment of problem importance 等），并入路线图 §7"理由文案家族"；
4. "用户／使用者"术语统一：`content/questions/A1.json:271,281`、`content/criteria/A1.json` 的 `name_zh`、`content/feedback/A1.json:277`；
5. 强稿一贴全绿、一题不问（产品方向）；导图在"草稿的结构图"下显示回答原文；`estimated_minutes` 字段去留；
6. restates_cause、unsourced_claim 这类"理由文案会说过头"的家族（路线图 §7 队首）。

本轮新增、未排入下一轮的：

7. 审计里几处执行顺序倒置（排第 8 的 `benefit_source_only` 先于排第 3–6 的门运行，排第 4 的 `duplicate_span` 先于排第 3 的 `label_domain`）——A1 下不可达，只有内容包把规则声明到同一检查点上才会暴露；
8. `answer-merge.ts` 注释引用的 merge.ts 行号已过期；
9. 全仓 eslint 的 10 个 warning，逐文件对照过 `05245b1`，全部早于本轮。

旧登记仍挂着：产品负责人本人的英文名还在仓库里，属于"改仓库可见性之前必须清理"；Vercel 项目名不改。

## 十、上线那一刻仍在进行的会话

- **carry 锚点**：`lib/carry.ts:54` 一行 `if (prev.contentVersion !== criterion.content_version) continue;`。第五步改了 content_version，所以之前挣到的 ✅ 不再被带过来——下一次重扫时由模型对这些检查点重新判一遍。模型再给 satisfied，✅ 就回来；给 uncertain 或 missing，✅ 会降下来，经由变化提示条**可见地**降，而这正是 carry 本来要避免的情况。代码保证的是一次诚实、可见的重判，**不是恢复**。
- **服务端缓存**：`lib/pipeline.ts` 缓存的是模型的原始判定，合并在缓存之后每次重新跑，所以第六步不需要再改 content_version。
- **客户端缓存**：浏览器的 `sessionStorage` 里还有一份 `edubridge.scancache.v1`，按完整请求体做键，存的是已经合并好的整份结果（最多 6 份）。上线时已经开着的标签页里，对**一字不改**的草稿重扫，会直接重放旧版本的结果——第五步的词表、第六步的修复都不生效，直到草稿改动或标签页关闭。content_version 的变更也不会让它失效。影响面小（同一标签页、同一文本），但它是真的。

## 十一、纪律

提交一律写明文件路径，没有用过 `git add -A`；`AGENTS.md` 始终未跟踪、未改、未删；没有改写 git 历史；密钥只从 `.env.local` 读，任何报告、提交、日志里都没有密钥内容；老师层内容没有进入任何官方调用（路由级泄漏测试仍绿）；考题只用考题集，网上抄来的两份从未进入；没有为了过门改考题、说明书或门槛。临时测试文件（修复前 merge 的副本、预测包装、历史回放、审计复现、屏幕渲染核查）都放在未跟踪的临时目录里，用完即删，从未提交。本轮写入仓库的所有文件都扫过：没有绝对路径、用户名、邮箱或密钥。

本报告收工前经过一次对抗式事实核查（4 个核查者分段逐条反驳、1 个裁判复核），提出 20 处，裁判确认 15 处，全部已改入本报告；其中一处就是〇之二。

**当前状态**：`5bad7bf` 之上全量测试 39 个测试文件（38 个通过、1 个整文件跳过），1410 条通过、5 条跳过；tsc 通过；录像与回放对新基准 `83543d9` 逐字节相同。

〇之二那一项请裁定；它不阻塞上线——保持现状，面板那一行的句子与线上一字不差。

可以上线吗？

**答复（产品负责人，2026-09-24）**：可以上线；〇之二裁定为改、放下一轮（见第九节）。普通快进推送，不 force-push，部署后按真实路径线上复验。
