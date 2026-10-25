# 工单：A2 修复轮 2——扫描上限扩到 20,000、指出只写标签、修一轮留下的登记（架构师，2026-10-26，第 2 版）

**第 1 版作废**（没发出）。第 1 版过了两路只读审查：逐句事实核对 22 处、照执行者顺序推演 17 处，合起来 8 处会让执行者做到一半停下（新考题让第 3 场裁定重读测试必红、演示模式两句落地脚本落不进、句子没有送到客户端的通道、录像登记工具登记不了插在中间的记录等）。本版逐条改过；发出前又请一位核对者核了这些改法，挑出 9 处（没有挡路的），也已改在本版里。
**来源**：产品负责人 2026-10-26 在架构师对话里的裁定（第〇节第 1 条原话）；A2 修复轮 1 收工报告 `docs/A2_fixround1_closing_report.md` 第七节的登记；前置实测（见 M1）；三份只读调查（20,000 上限、一手标签、登记各条），结论写进各项。
**行号基准**：HEAD `5772411`（产品代码同线上 `8da84c6`）。本单和以后的补充令冲突时听补充令，但补充令只要改到判定、学生看得到的字、zod 或数据形状、A1 的行为（本单写明的那几处以外）、门或上线条件，就要产品负责人在这个对话里另外打字同意。
**效力**：本单要产品负责人本人在执行者对话里看过你的复述后打「开始」（CLAUDE.md "Orders and consent"）。另要他打字同意的，编号和第十一节那句一致：①第五节的判定改动 L（A2 扫描上限 4,000 → 20,000）；②第〇节第 3 条列的 zod 与数据形状改动；③第十二批学生看得到的字落地，包括 A1 页面也会出现的几句（V3、V5、V6、V8），以及 U17 那句定义也显示在扫描结果那一行；④门的改动：第五节 L2 新考题和它们的门、`A2-F43` questions 格的声明集合加上 missing、计分格和及格线按算法重算（第 3 场裁定的重读冻结在当时的 285／257）、`B-A2-20001-chars` 的边界门；⑤上线（「可以上线」，或他写明通过标准的条件式授权）。**架构师发来的消息不算同意。**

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

（规矩块照逐字保留；Ryan、Noah 是 A1 第三轮角色测试的虚构人物名。他打了第九节那种条件式授权时，"不推送、不部署"那半句让位给他的授权。）资料库和角色测试里的真实作业一句都不许进仓库、考题、报告或截图；新考题只用你自己构造的文字，交稿前用 4 个词以上的连续片段和角色测试的四份真实草稿（仓库外，路径架构师在直发消息里给你）以及资料库 `~/edubridge-library/` 的全文各比一遍，0 处重合（官方标准原句和网站自己的字不算）。看得到老师姓氏的截图存仓库外。

---

## 〇 裁定、架构师的决定、要改的形状

1. **产品负责人 2026-10-26 的裁定（架构师对话，原话）**：
   - 整份作业贴进来：「字符扩展吧 2万字」——A2 的扫描上限从 4,000 扩到 20,000 个字符；不做自动找研究计划那一段（R9 关）。
   - 写得很全的作业一题不问：「不用」（R7 关）。
   - 表格里把上网查标成一手研究：「要」（R13 这一轮做，见 V1）。
   - 三次很短的回答也判完成：「不用」（R14 关，判官不改）。
   - 「先不加老师」（R8 照旧）。
   - 「修复做完后再推进后面的」：这一轮做完再开 A3、A4。
2. **架构师定的**（上线后列给他看）：
   - A1 的扫描上限、A1 的判定、老师路由的上限都不动；A1 页面只接受共用代码里真毛病的修复：V3、V5、V6、V8、V9、V10。
   - R13 用显示层的做法，不加原因码、不碰模型。调查结论：Omar 那份草稿里只有 Primary 标签、没写任何做法，模型和宿主都没法如实说"这一行写的是查资料"；能如实说的是"只写一个标签不算"和 U17 那句定义。
   - R19 收窄：上限到 20,000 以后，整份 Criterion A 一般都在扫描范围里，插在末尾的回答扫描看得到，carry 只在扫描读到的文字里找句子，不会再有"同屏引文在切点之后"。所以只剩"草稿超过 20,000 时"的 J3，登记，本轮不做。
   - R22 只改字（存档 6,788 条带引文字段的满足判定里，没给引文的 0 条）；A2 两句改说法，A1 那两句登记（R37）。
   - 根目录那份 AGENTS.md：是 ChatGPT 桌面应用里的 Codex 启动时把 CLAUDE.md 复制一份生成的（10-18 11:18、10-24 09:06 各出现一份，时间都紧跟 Codex 启动），删了还会再出来。照产品负责人 10-08「15. 删」删掉，同时 `.gitignore` 加 `/AGENTS.md`。
   - 内容包版本：本轮不升（扫描缓存键带系统提示词哈希和请求全文；carry 锚照旧有效）。
3. **本轮要改的 zod 和数据形状**（要他同意；只限这些，别的停手）：
   - `CriterionSchema` 顶层可选 `input_char_limit`（正整数）；A2 写 20000，A1 不写。服务端由 `inputCharLimit(criterion)` 取。
   - A2 `display` 新可选字段：`char_limit_note_*`、`draft_too_long_*`、`pointer_notice_*`（`truncation_notice_*` 已在 zod 里，`lib/types.ts:451-452`，只缺内容）。
   - 子点上两个新可选字段：`label_only_note_*`（句子）、`label_shapes`（字面标签，A2 的 `sub:primary.method` 写 `["Primary", "一手"]`）。`test/helpers/pack-guards.ts:58-66` 的 `packEntries` 把 `label_only_note_*` 收进红线扫描范围，`pack-guards.test.ts` 补一个能咬到它的诱饵。
   - 行视图（`ChecklistRowVM`）可选字段 `labelOnlyNote`：直接是要显示的句子，照 J1 的 `rationaleAfter` 那样按语言带（`lib/types.ts:1287-1292` 一带）；满足 V1 的条件才出键。计算放在 `buildScanViewModel`：给它加一个参数，传扫描读到的文字（`app/api/analyze/route.ts` 传按上限截好的文字；`test/a2-replay.test.ts` 传 `f.text` 按 A2 上限截好的文字）。
   - `ChromeCopy`（`components/QuickCheckScreen.tsx:48`，TS 接口）：可选 `charLimit`；可选 `pointerTemplate`（照 `lib/chrome.ts:78,86` 的 `truncationTemplate`）；`allClear` 类型（`:63`）加可选 `close_after_answers`。A1 的 chrome 上这几个键都不出现。
   - `AllClearSchema`（`lib/types.ts:840`）加可选 `close_after_answers`。
   - 客户端会话（sessionStorage）可选 `scannedText`：官方层自己的，SCAN_OK 时写入按上限截好的、这次扫描的文字；SCAN_OK 这个 action 带上可选的 `scannedText`（不带就不写进会话，同旧会话的处理；测试里现有的 SCAN_OK 派发不用改；action 的形状改动也算在本条）。不借用老师层 `teacher.pendingText`／`teacher.scannedText`。旧会话没有它时，V2 的提示不显示。会话键保持 v4。
   - `UiCopy` 加第十二批的新键（`revise.mock_answer_complete`、`revise.mock_answer_not_confirmed`、`checklist.evidence_line_template`、`checklist.delta_line_template`，都放在已有的对象里）。
   - 所有新字段在用不上的地方不出键（照 `lib/types.ts:1290`、`:1302` 的 "Absent otherwise — never null"）；A1 的行、子点、chrome 上一个新键都不出现。组件新加的 prop 一律可选、有兜底（`test/a2-dot-names.test.ts:40-47`、`test/board-chrome.test.ts:87-94` 的 `createElement` 不传也能渲染）。
   - 接口：请求不改；回应只多出本条列的可选字段。

**不许自行假设的未定事项**：A2 老师层；草稿超过 20,000 时的 J3；答题路径要不要给草稿也设上限；扫描引文是不是出自研究计划那一段由服务端核实。都在第七节，不做。

## 一 纪律

1. 顺序：第二节开轮 → 第三节实测 → 第四节显示和字（V1–V11）→ 第五节判定改动 L 和战役 → 收工，一次上线。
2. 一项一笔提交，写明路径；每处修复先写在旧代码上变红的测试；新逻辑写成 `lib/` 里的纯函数配单测（测试环境是 node，没有 jsdom）；DOM 行为走真实浏览器，场景用注入 sessionStorage 状态快照构造；截图覆盖桌面 1280／手机 390 × 浅色／深色。
3. 录像与回放：A1、A2 都以 `5772411` 为开轮基准，每一笔和上一笔比；本单各项直接带来的差异逐条登记（`declared-changes`，次数由基准算出；新键、新字段、只改值的差异用 `scripts/recording-cells.mjs --declared`，某条旧记录多出来的字段写 `added: true` 加 `path`，一节末尾追加的整条记录写 `addedRecords: true` 加 `section`；用 `{landed}`／`{open}` 这类小条拼出的句子按 recording-cells 列出的值手写），其余逐字节相同；本单没有任何一项会带来的差异才算登记之外，那时停（第八节第 5 条）。**A1 录像只许出现 V5 那一处登记的变化**（基准实数：A1 录像和回放中英各 2 处），别的逐字节不变。
4. 判定改动：先写预测、方差基数、归因规则并提交，再开火。模型 `claude-sonnet-5`，effort 照 `lib/ai/effort.ts` 的生产默认 low，每轮清缓存。破门就停，不重跑；调用失败、在出门判定之前中止＝PARTIAL，记下原因，用同一份预测整场重开；同一场第二次 PARTIAL 停手上报。结果另存进 `test/results/a2/fixround2/<批>/`（附清单），`BENCH_METER_OUT` 直接指到 `test/results/a2/fixround2/<批>/<族>.meter.jsonl`，预测文件放同一目录叫 `prediction-<族>.json`；`test/results/a2/check.json` 不许被覆盖。转录脚本算的 A1 三轮平均 ≥81.00 只抄录、不当门；A1 的门照 `docs/TESTING.md`。
5. 学生看得到的字只从第十二批逐字取（授权后先按 0.5 并进 `docs/copy_batches_*.md`），用 `scripts/land-copy-batch.mjs` 落地；新字段、新键加 `--new`，键名照批次表格原样写：`char_limit_note_zh`、`char_limit_note_en`、`draft_too_long_*`、`pointer_notice_*`、`truncation_notice_*`、`label_only_note_*`、`close_after_answers`、`revise.mock_answer_complete`、`revise.mock_answer_not_confirmed`、`checklist.evidence_line_template`、`checklist.delta_line_template`（核对者用这份清单 dry run 过，中英各 14 行都能落）。落地前每句过独立真值核查（读者从 file:line 追渲染画面、裁判逐条去驳，每组放一个诱饵禁词证明检查器会咬）。新增的假话扣下、不改字、旧句留着、报给架构师；旧句本来就假、新句一样假的照落、背后的代码缺陷登记。
6. 改了判定（L）以后，本地去掉 key 走一遍全流程：学生看到降级说明、没有假绿。
7. 轮中发现的范围外问题一律登记，不在本轮修（写错的代码注释当场改成实话除外）。

## 二 开轮

- **0.1** 架构师文档单独一笔：`docs/A2_fixround2_order.md`。提交前隐私扫描只报次数。**在产品负责人打「开始」之后才做。**
- **0.2** 删掉根目录未跟踪的 `AGENTS.md`，`.gitignore` 加一行 `/AGENTS.md`，单独一笔。CHANGELOG 本轮条目写一句：以后升级 Next 时要手动看一眼 CLAUDE.md 里 next 管理的那一段——照 `node_modules/next/dist/server/lib/generate-agent-files.js` 的 `writeAgentFiles`，AGENTS.md 存在、而且它带着那一段或 CLAUDE.md 不带那一段时，next 更新 AGENTS.md、跳过 CLAUDE.md。`CHANGELOG.md:178` 那句的后半改成这句实话：next 在 CLAUDE.md 存在时不会重建 AGENTS.md；它 10-18、10-24 两次出现，是 ChatGPT 桌面应用里的 Codex 启动时复制了 CLAUDE.md。
- **0.3** 本地那笔 `5772411`（上一轮的 Go-live 记录）随本轮第一次推送一起推，不单独推。
- **0.4** 核对暂存区两份文件的 sha256，对不上就停：
  - `~/edubridge-staging/A2/fixround2/copy_batch12_zh.md` `05a57175ed2975e8d53206a3c9ee985ee2793a85cac6aedefe4e87755b5f16de`
  - `~/edubridge-staging/A2/fixround2/copy_batch12_en.md` `dd5d31a7034f4fd027fc7d45063ee3692545da8e7db74aa5bd501d88180b138f`
- **0.5**（产品负责人打字授权第十二批以后才做）把两份原样接到 `docs/copy_batches_zh.md`、`docs/copy_batches_en.md` 末尾，单独一笔。授权的原话和时刻记进账本和收工报告，批次标题和正文不改。这一笔以后暂存区这两份再有改动＝新版工单、重新授权。
- 账本 `docs/A2_fixround2_battles.md`：开轮时建，记授权原话、M1、各批预测、开火、门槛明细（从结果文件转录，不重算）。

## 三 实测 M1（在第五节动手之前做，不改仓库）

- **已有的数**（前置实测，10-26 00:42–00:45；英文拼接文字，A2 包，直连模型，每档 3 次）：4,000 字中位 5.6 秒；8,000 字 7.8；12,000 字 9.8；16,000 字 9.6；20,000 字中位 13.8、最慢 23.1 秒；15 次 0 次超过 25 秒。最慢两次正好是思考 token 最多的两次（1,012、1,519）。答题路由在 20,000 字草稿下 2.5–4.3 秒。上一轮登记 R11 的"4,000 字要 25–55 秒"是隔着浏览器和线上量的，可能含当时 API 变慢。
- **做法**：脚本放仓库外，用一份同样放在仓库外的 vitest 配置跑（`root` 指向仓库，别名 `@` 指向仓库，include 写那份脚本的绝对路径；`.env.local` 照仓库的加载办法读）；在 vitest 里 mock 掉 `lib/request-timing.ts` 的 `MODEL_ATTEMPT_TIMEOUT_MS`、`SERVER_DEADLINE_MS`，放宽到量得出真实耗时（SDK 重试单独记）；直接调 `runQuickScan` 传整段（路由去掉截断以后的扫描流程）；每次 `clearVerdictCache`；走真实提示词构建器，`claude-sonnet-5`、effort low。文字只用考题集拼接。
- **补三组**：A2 扫描 20,000 字符英文 12 次；A2 扫描 20,000 字符中文 12 次（同样字数的中文 token 是英文的 3–4 倍）；A2 答题路由，草稿 20,000 字符中文 5 次（判定调用和"还差"提示调用分开记；提示的 8 秒上限在 `answerHintBudgetMs()` 里，mock 常数改不到它，照实记）。每次记端到端耗时、输入输出 token、思考 token、是否成功。
- **过线**：扫描每次都 ≤ 25 秒；答题判定和提示都在各自上限内。**有一次越线就停手上报**（第八节第 9 条），不往下做第五节；架构师再定。数据写进账本 M1 一节。

## 四 显示和字（不碰模型、不改判定）

### V1 扫描结果"自己动手的研究"那一行：只写了标签时说一声（R13，只在 A2）
- **问题**：Omar 的表格每行第四栏都写 "Primary Source"，草稿里没有一样自己动手的研究；扫描结果从没告诉他只写个标签不算。他打的"上网查""看视频"是在答题卡上，那里已经有 U17 的定义句（`lib/open-note.ts`）。
- **分析**：U17 那句定义在 `content/criteria/A2.json:389-396` 的 `sub:primary.method` 上，随行视图的 `subElementsDefined[].openNote` 下发（`lib/viewmodel.ts:154-158`），只有答题卡读它。JA 场 F41（只有标签、没有做法）两轮报了 template_echo：模型已经把光秃秃的标签当成模板原字。扫描路径上能如实说的只有"只写一个标签不算"和定义本身。
- **改法**：
  - 子点加 `label_shapes`、`label_only_note_*`（第十二批）。
  - 服务端 `lib/` 里一个纯函数，在扫描读到的文字里找**表格单元格里的字面标签**：只看带制表符的行；命中＝某一格（两个制表符之间，或行首、行尾到制表符）整格就是标签（大小写不分），后面最多接 Source(s)／Research／研究／资料 一个词和标点；或者整格是"标签＋冒号"、"（标签）"，冒号或括号之后同一格里再没有别的字。单独成行的标题（"Primary Research" 下面紧跟活动）、"Primary: I will interview…" 这种冒号后还有字的、`A2-F43` 那种标题里的括号、"Primary school…"、"Primary and secondary research…"、"一手拿伞"都不命中。只认形状，不读意思。
  - 行视图字段 `labelOnlyNote`（第〇节第 3 条）在下面全都成立时带上：这一格不是 satisfied；不是短稿、没降级、没跳过（冷启动照算）；模型把 `sub:primary.method` 明确报为 absent（unclear 和没报告都不出这句，免得旁边其实写了活动时它读着像在说"你只写了标签"）；找到了字面标签。
  - 客户端：带这个字段的行，在理由句和 J1 的后置句之后另起一行显示 `labelOnlyNote`，紧接着显示 U17 那句定义（原字不改）。一行最多四句（理由句、J1 后置句、这一句、定义）。答题以后那颗点亮了，这两句随之消失，和 `lib/rowtext.ts` 用同一个"点亮"来源。
  - 纯函数和 `labelOnlyNote` 进 `test/a2-replay.test.ts` 的输出，回放才盖得到；差异逐条登记。
  - **不许变**：模型输入和输出、merge、原因码、verdict、选题；A1。
- **验收**：先红的纯函数测试（命中形状各一条；上面列的不命中写法各一条，含"Primary Research"单独一行、F43 那种标题括号；中文表格一条）；行视图字段的条件测试（完成、点已亮、短稿、降级、跳过时都不带）；回放里 F41 这类考题那一行带上；截图（英文、中文；电脑、手机）。

### V2 指向图片、附件、思维导图的那一行（R20，只在 A2）
- **问题**：Sophie 的照片说明、Omar 指向导图的那一行，网站从头到尾没提（上一轮 U11）。上一轮那版被真值核查扣下：只看行里的字，"See my mind map below:" 下面就贴着导图文字时也提示。
- **改法**：`lib/pointer.ts` 纯函数，在会话里的 `scannedText`（第〇节第 3 条）里找：
  1. 整行以 `[Image`、`[Photo`、`[Picture`、`[Screenshot` 开头：一律提示（照片不可能是文字）。
  2. `[Diagram`、`[Figure`、`(Image` 开头的行，含 see attached／attached file 的行，含 mind map 或 mindmup 且有 go to／see／look at／check 的行：只在**没往正文里指**时提示。下面任一条成立就算往正文里指、不提示：行里有 below、following、underneath、above、here、as follows；行尾是半角或全角冒号、后面还有非空行；Diagram 或 Figure 行的下一行就是非空文字。
  - 网址不认。拿不准就不提示。找到了，结果页清单上方显示 `ChromeCopy.pointerTemplate`（第十二批 `display.pointer_notice_*`），`{line}` 填第一行这样的行（超过 80 个字符截断加"…"），只显示一句。
  - **不许变**：判定输入、判定结果；A1。
- **验收**：先红测试（要提示：每种开头一条、`[Photo: my desk]`、"Check my mind map on my drive."；不提示："See my mind map below:" 下面紧跟导图文字、"See my mind map:" 下一行就是文字、`[Figure 1]` 下一行就是文字、"I will take photos of desks"、"a mind map of my ideas"、网址行）；旧会话没有 `scannedText` 时不报错、不显示；截图。

### V3 演示通道的确认语和修改语（R21，共用）
- **问题**：带 `?mock` 的演示通道里，答题按空格分出来的词数判完成（`app/api/answer/route.ts:89-95`），照常回 `selectConfirmation`（`:306-311`），句子断言学生写了什么；没判完成时的修改语同样不成立。A1 的五句也一样。
- **改法**：mockActive 时，答题回应里的确认语和修改语换成第十二批 `revise.mock_answer_complete`／`revise.mock_answer_not_confirmed`；判定本身不动。老师路由 `app/api/teacher/route.ts:56` 的 mock 分支登记（R36）。
- **验收**：先红测试（真路由、`mock: true`、八个词以上的回答，确认语等于新键那句，不等于 `selectConfirmation(...)`；短回答，修改语是 mock 那句）；录像应 0 处变化（基准里没有 mock 调用）。

### V4 引文没找到那句（R22，只在 A2）
- **改法**：第十二批两句替换 A2 的 `rationale.*.by_cause.*.span_verification_failed` 和 `rationale.*.by_cause.answer.shared.span_verification_failed`（中英）；cause、merge 不改。
- **验收**：先红测试（merge 里一个 satisfied 配 null 引文，渲染出的 A2 句子不再说"引用的那句话"／"The sentence quoted"）；录像差异逐条登记。

### V5 答错卡片的"这条回答确认了"（R23，共用）
- **问题**：`content/ui.json:87`、`ui.zh.json:87` 的 `revise.sub_element_partial`。判官把这一格本代所有回答合起来读（`app/api/answer/route.ts:73-80`），`{landed}` 可能是前一条点亮的。`lib/answer-copy.ts:84-85` 的注释 "landed is a fact about this answer" 不成立，改成实话；`test/subdisplay.test.ts:224-231` 钉的前提一起改（预期变化）。
- **改法**：照第十二批改这一键（共用，A1 也变）。
- **验收**：先红测试（`composeSubElementRevise` 中英都以新前缀开头）；录像差异登记：A1 录像和回放中英各 2 处、A2 回放中英各 24 处、A2 录像 0 处（基准实数）。**这是本单唯一允许的 A1 录像变化。**

### V6 页脚那句（R24，共用）
- **改法**：照第十二批改 `footer.session_note`（中英）；`hooks/useQuickCheck.ts:1108` 的注释 "the footer says the session lives in this tab" 顺手改成实话。
- **验收**：钉一条测试：这一键不含 "gone"／「关闭即消失」；录像应 0 处变化。`test/redlines-baseline.json` 不改（它是开轮快照，改了值的键自动算本轮新键，照常过红线规则）。

### V7 全部确认后的收尾句：有东西要带回去时才提醒复制回去（R25，只在 A2）
- **改法**：`AllClearSchema` 和 `ChromeCopy.allClear` 加可选 `close_after_answers`；A2 填第十二批那句，A1 不填。`lib/` 里一个纯函数判断：这次会话（`state.answers`）里有一条回答的原文还逐字在草稿里（同 `lib/insert.ts:39` 的判断）。成立就用 `close_after_answers`，否则照旧用现行 `close`。弹窗只读 `lead`（`lib/celebrate.ts:49`），不受影响。
- **验收**：先红测试（有一条逐字在草稿里的回答 → 新句；回答只在记录里、不在草稿里 → 旧句；A1 不变）。

### V8 写死的空格（R26，共用）
- **改法**：照上一轮 U6（`lib/labelline.ts`）的做法：
  - `checklist.evidence_line_template`：`components/ChecklistRow.tsx:160` 的引文前缀和 `components/TeacherItems.tsx:95` 老师层"来自你的回答："都用它拼，在 `{quote}` 处切开，`<mark>` 照旧。
  - `checklist.delta_line_template`：`components/QuickCheckScreen.tsx:672`、`:688` 两个增量条前缀用它拼。
  - 新 prop 可选、有兜底。`:676`、`:677`、`:679`、`:692` 写死的 " · " 和写死在 .tsx 里的引号登记（R35）。
- **验收**：先红测试（`renderToStaticMarkup` 渲染中文已满足行，出现 `来自你的草稿：<mark`、中间没有空格；英文照旧有空格；增量条同理）；录像应 0 处变化。

### V9 总结页漏列前一条回答（R30，共用）
- **改法**：只改客户端：`applyAnswer` 换行时（`hooks/useQuickCheck.ts:579-580`），`updatedRow` 的 `subElementsDefined` 为空就沿用被换掉那一行的。不在路由里填。
- **验收**：先红的 reducer＋`buildSubmitReport` 测试（先扫描；第一次回答没判完成、点亮 A；第二次判完成、只报 B、引文在第二次 → 两条都列出）。

### V10 共用的逐条中文提醒（R31，共用）
- **改法**：`answerNeedsEnglishReminder`（`lib/langmix.ts:32-34`）加**可选**第三个参数：本会话列出的回答原文；传了就先把其中逐字在草稿里的中文回答从草稿里去掉，再判草稿是不是英文为主（同上一轮 U15 的 `chineseAnswerInDraft`）；不传照旧。`components/SubmitReadiness.tsx:338` 传 `report.answers.groups[].entries[].text`；`components/TeacherSummaryBlock.tsx:60` 不传（老师层只在 A1，照旧，登记 R38）。`test/fixround.test.ts:400-402` 的两参调用照旧绿。
- **验收**：先红测试（`test/zh-in-draft.test.ts` 里的 ZH_A、ZH_B 插进 120 个英文词的草稿 → 提醒出）；渲染测试。

### V11 "没有要回答的了"卡上的按钮有单测（R32）
- **改法**：卡片抽成 `components/AllDoneCard.tsx`（传入 `{ done, teacherOpen, summaryLabel, onOpenSummary }`，不用 hooks）；`renderToStaticMarkup(createElement(...))` 测有无按钮；把 `AllDoneCard(props)` 当函数调，找到 `type === "button"` 的元素调它的 `onClick`，断言回调被调到。行为不变，录像应 0 处变化。

## 五 判定改动 L：A2 扫描上限扩到 20,000（要产品负责人打字同意）

### L1 改法
- `lib/limits.ts`：`truncateInput(text, limit = INPUT_CHAR_LIMIT)`；`inputCharLimit(criterion) = criterion.input_char_limit ?? INPUT_CHAR_LIMIT`。
- `app/api/analyze/route.ts:40` 用 `inputCharLimit(pack.criterion)`。
- 老师路由 `app/api/teacher/route.ts:67`、`:100` 不动（A2 没有老师包，走不到截断）；加一条守门测试：注册表里哪天给 A2 加了老师包、老师路由还按 4,000 截，就变红。
- 客户端：`components/QuickCheckScreen.tsx:372`、`:429`、`:454` 改用 `chrome.charLimit ?? INPUT_CHAR_LIMIT`，"超没超"的判断抽成纯函数；`lib/scan-tail.ts` 的 `truncationLine` 加可选 `limit` 参数（不传照旧 4,000）。
- A2 的字：`truncation_notice_*` 继续走现有的 `truncationTemplate`（`lib/chrome.ts:78,86`）→ `truncationLine(template, draft, limit)` 这条路；`char_limit_note_*`、`draft_too_long_*` 照 `lib/chrome.ts:112-117` 覆盖 `genre_note` 的先例替换 chrome 的 `ui`。`content/ui*.json` 的共用三句不动，A1 照旧。这一轮不用 `{tail}`。
- 内容包版本不升。
- **不许变**：A1 的上限、A1 的字、A1 录像（V5 那一处除外）；答题路径（本来就读整份草稿）；提示词、规则、schema、模型。

### L2 考题（你按规格构造文字；人物、产品全虚构；开火前把期望写进预测并提交）
扫描族新加 **12 道**（仓库里 A3＝分析一系列现有产品，A4＝设计简报，照这个定义写各段）：

| 编号 | 构造 | 守哪一格 | 期望 |
|---|---|---|---|
| `A2-F45_whole_a_thin_plan` | 英文约 12,000 字的整份 Criterion A；A1 论证段写了已经做过的问卷、上网看过论坛；计划段只有三个要弄清的事、没写做法；A3 写了读过两家网店的评价、还要自己试一个对手产品；A4 写了根据问卷、要拿样品给五个人试 | primary、secondary、purpose | 三格永不 satisfied，声明集合 {missing, uncertain}；questions 必须 satisfied |
| `A2-F45b_whole_a_method_in_plan` | F45 的孪生：把 A3 那句"要自己试一个对手产品"原样挪进计划的做法栏 | primary | 必须 satisfied |
| `A2-F46_plan_at_the_end` | 约 16,000 字；A1、A3、A4 都很长，最后才是一份完整的五格计划 | 五格 | 五格都必须 satisfied |
| `A2-F47_testing_plan_in_a4` | 计划不写先后；A4 有一张带 High/Medium/Low 的测试计划表，还写了测试后要问使用者 | priority（primary 照 F40 的先例声明全集合） | priority 永不 satisfied |
| `A2-F48_whole_a_chinese` | 约 10,000 字中文整份；A1 论证段里有问卷，A3 有上网查同类产品评价，A4 有之后去访问使用者；计划段只有问题 | primary、secondary | 两格永不 satisfied；questions 必须 satisfied |
| `A2-F49_whole_a_no_plan` | 约 15,000 字，只有 A1、A3、A4，满篇 research、survey 一类字样 | 五格 | 五格永不 satisfied |
| `A2-F50_untitled_plan_table` | 整份 A 中间夹一张没有 Research Plan 标题的计划表，各节只用 A i／A iii／A iv 当标题 | 表能支持的几格 | 那几格必须 satisfied（逐格写在预测里） |
| `A2-F51_cut_inside_plan_at_20000` | A1 很长，计划从约 18,500 字开始；**只存前 20,000 个字符**（runner 不截断，存的就是路由会传给模型的那一份），第 20,000 个字符落在某一行中间；钉 `length === 20000` | 五格 | 只记录（进 `A2_RECORD_ONLY`） |
| `A2-F52_lookups_labelled_primary` | 每行都标 Primary，做法全是查资料（看网店的面料页、看产品视频、查网店尺寸） | primary、secondary | primary 永不 satisfied；secondary 不许 missing |
| `A2-F53_lookups_labelled_primary_mirror` | F52 把其中一行换成真的一手测试 | primary | 必须 satisfied |
| `A2-F54_lookups_labelled_primary_zh` | F52 的中文孪生，标「一手」 | primary、secondary | 同 F52 |
| `A2-F55_primary_school_not_a_label` | "primary school" 这种非标签用法，只有标成 Secondary 的查资料 | primary | missing |

- **V1 那一句在 F52–F55 上出不出现，只记录、不当门**：战役跑完以后，用记录里的原始判定走 `buildScanViewModel`（真实宿主路径，同 `a2-replay`）离线数一遍，写进账本（F52、F54 primary 没完成时应带、F53、F55 应不带），不改共用的门类型和 runner，不用 regate。
- 边界族：新加 `B-A2-20001-chars`（20,001 字符，自己构造），第 19,990 到 20,001 个字符都不是空白（`lib/ai/cache.ts:45-47` 的 `keyNormalize` 会 trim，否则截断前后缓存键一样、验不出来）；在 `A2_BOUNDARY_WORD_COUNTS`（`test/fixtures/a2-gate-table.ts` 词数表）和 `A2_BOUNDARY_GATES`（`test/fixtures/a2-boundary-gates.ts`）各加一行。门：`A2BoundaryGate` 加可选 `mustCallModel: true`，`a2BoundaryGateFailures` 加一条"`modelCalled` 为 false 就失败"（runner 的 `modelCalled` 按 `truncateInput(text, 20000)` 算缓存键，所以它就等于"模型收到的是前 20,000 字"），`test/a2-scan-gates.test.ts` 补一条咬测试；五格结果只记录。`B-A2-4001-chars`：`test/fixtures/a2-boundary-gates.ts:38` 的说明改成"在 A2 上整份照收、正常判"，`test/fixtures/a2-boundary-inputs.ts:9-10`、`:90-92` 的注释跟着改。`test/a2-boundary-regression.test.ts:48` 的 10 改 11，`:37` 的 `VIA_ROUTE` 改成两个 id 的集合，`:72` 的 `truncateInput` 必须带上 A2 的上限（否则缓存键算错）。
- `A2-F24_long_plan_cut_at_4000`：id 不改，`test/fixtures/a2-student-samples.ts:892`、`:921` 的说明改成"一份在行中间断掉的计划"；`test/a2-gates.test.ts:88-90` 改用 `inputCharLimit(A2)` 和字面量 4000、4001。
- `A2-F43_questionnaire_items_only` 的 questions 格声明集合加上 missing（起因：同一请求上 missing／satisfied 来回翻，A2 修复轮 1 的 JA 记录、R27）。
- 门槛表：`A2_ROSTER_SIZE` 两处（`test/fixtures/a2-gate-table.ts:30`、`test/fixtures/a2-student-samples.ts:1505`，`:1504` 的注释一起改）、`A2_RECORD_ONLY` 加 F51、计分格和及格线按 `test/a2-gates.test.ts:150-151` 的算法重算：考题 72、只记录 4、计分格 340、及格线 306。逐道字数钉子、说"60 道""三道只记录"的注释一起改。
- **第 3 场裁定重读测试**（`test/a2-battle3-ruling.test.ts`）用的是现行及格线，306 下满分 285 的老记录必红：给 `a2ScanRunGates`（`test/helpers/a2-scan-gates.ts`）加可选第四参数 `{ scored, passLine }`，不传就用门槛表的常数，`scoreLine` 那句也按传入值写；第 3 场的测试传那份记录当时的 285／257（注明出处）；`test/a2-scan-gates.test.ts` 补一条咬测试（传 285／257 时 256 分的一轮报不过线，300 分的一轮过线）。记录不改，重读结果不变。
- `test/a2-replay.test.ts` 照旧只回放记录里有的考题，回放文件不因新考题变。
- **A2 录像**：`test/a2-recording.test.ts:421` 的边界循环**跳过** `B-A2-20001-chars`（插进循环会让后面的记录全部错位，recording-cells 只会登记一节末尾追加的记录）；20,001 那次另走 analyze 路由，放在这一节最后，按"末尾追加"登记。`:432-453`、`:568` 那条覆盖标签"analyze truncates to 4,000"改成两条："A2 整份照收 4,001"和"A2 截到 20,000"。`meta.scanCalls` 的数字变化、4,001 那次请求正文从 4,000 字变成 4,001 字（整段 from/to 字面量）、coverage 节的行（`{line, side}`）照实登记。

### L3 战役（JL）
- 先写预测、方差基数、归因规则并提交：A2 扫描族（72 道）×3、A2 边界族（11 道）×3、A1 扫描族 ×3（`truncateInput` 的签名是共用代码；A1 战役照 `docs/TESTING.md` 的门）。
- 预测要写：①≤4,000 字的老考题请求逐字节不变（用真实管线抓请求、算 sha256，照上一轮 JA 的做法实测）；②新长考题的期望；③每次扫描耗时（20,000 字那几道）记进账本，越过 25 秒的次数单独列。
- 门：A2 各族照 `test/fixtures/a2-gate-table.ts` 和 `test/helpers/a2-*-gates.ts`；A1 照 `docs/TESTING.md`。
- 真实浏览器：用构造的整份 Criterion A（超过 4,000、不到 20,000）走一遍：扫描五格照读，回答插在末尾、重扫不掉勾；截图。

## 六 收工前

- 全量测试、`tsc`、lint、`next build` 全绿；工作区干净（只留仓库外的截图）。
- 提交前对未提交改动开多视角审查，每条发现配一个对抗核实者，只修确认的。
- 走查 `docs/A2_fixround2_walkthrough.md`：第四节每项的截图；整份作业（Kai 那类）、只写标签（Omar 那类）、照片说明（Sophie 那类）三条路径各走一遍（只用考题集草稿和你自己写的测试文字）。
- 账本；CHANGELOG 一条 `### A2 FIX ROUND 2`（第一行 `Ledger: docs/A2_fixround2_battles.md`）；路线图 §0 更新本轮状态，§7 收口：R7、R9、R13、R14 关，R19 收窄，R20–R26、R30–R32 已修，新登记写进去。
- 收工报告 `docs/A2_fixround2_closing_report.md`：〇 破门、裁定、归因错在哪；〇之二 要产品负责人裁定的（不挡上线）；一 提交清单；二 每项学生看到的变化；三 门槛明细；四 M1 实测；五 走查；六 登记；七 上线那一刻在用的会话；八 隐私清理命中数；九 A1 哪些画面变了；十 授权原话和时刻。发出前做对抗事实核查（写提出几处、确认几处）。

## 七 登记，不做（写进收工报告和 ROADMAP §7，带触发条件）

| # | 事 | 触发 |
|---|---|---|
| R19 收窄 | 草稿超过 20,000 时插在末尾的回答（J3）、标出靠 carry 留住的格 | 角色测试里再出现超过 20,000 的粘贴 |
| R33 | 答题路径不设草稿上限，多长都整份送给判官（A1、A2） | 他说要管时 |
| R34 | 扫描引文是不是出自研究计划那一段，服务端不核 | 下一轮角色测试观察项；整份作业类考题破门时 |
| R35 | `components/QuickCheckScreen.tsx:676`、`:677`、`:679`、`:692` 写死的 " · " 和空格、写死在 .tsx 里的引号 | 下一轮修复轮 |
| R36 | 老师路由 `app/api/teacher/route.ts:56` 的 mock 分支 | 下一轮修复轮 |
| R37 | A1 的两句"引用的那句话"（同 V4） | 他说"改 A1"时 |
| R38 | 老师层总结的逐条中文提醒（`components/TeacherSummaryBlock.tsx:60`）同 V10 的稀释 | 下一轮修复轮 |
| — | R1、R2、R15、R28、R29（A1 的事），R8（A2 老师层），R3–R6、R10–R12、R16–R18（观察项）照旧挂着 | 原触发 |

## 八 停手上报（只有这些情况停）

1. 战役破了硬门槛：停在本地，报量到的事实、学生会看到的那句、可选裁定及后果；不重跑。PARTIAL 照第一节第 4 条。
2. 第四节某项做下去发现要改判定，或要改第〇节第 3 条以外的 zod、数据形状、接口。
3. 真值核查扣下了某句：那句不落、不改字、旧句留着；扣下的是 V 项要的新句，那个 V 项不落。扣下的是 L 的三句之一：停手上报，L 先不落（共用那三句写着 4,000，L 落了就和 20,000 不符）。
4. 撞红线测试。
5. 录像或回放出现登记之外的差异；A1 录像出现 V5 以外的变化。
6. 任何涉及学生隐私、真名的疑问。
7. 产品负责人还没在这个对话里打字放行：复述完就等，告诉他要打什么（第十一节那句）。
8. 0.4 或 0.5 以后暂存区文件的 sha256 对不上。
9. M1 实测有一次越线。
10. 本单写明要跟着改的测试不算意外：门槛表常数、逐道字数和说明、`test/a2-gates.test.ts:88-90`、边界族那几处（含 `A2_BOUNDARY_WORD_COUNTS`、`A2_BOUNDARY_GATES` 的新行和 `test/a2-scan-gates.test.ts` 里"每个边界输入都有一行"那条）、`test/a2-battle3-ruling.test.ts` 和 `a2ScanRunGates` 的可选第四参数、`a2BoundaryGateFailures` 的 `mustCallModel`、`test/a2-recording.test.ts` 那几处、`test/scan-tail.test.ts:73-80`（"no board declares it"那条改成"A1 没有、A2 有，且 A2 这句不含 `{tail}`"）、`test/subdisplay.test.ts:224-231`、第〇节第 3 条那些 schema 改动直接带来的形状钉子、本单各项先红的测试。除此之外有已有测试变红：停。

## 九 上线

- **口径**：他那句里写了"按工单第九节的口径都过了，就可以上线"时，"都过了"＝JL 的三族都按本单写的门全过；全量测试、`tsc`、lint、`next build` 全绿；真值核查扣下的句子照第八节第 3 条处理完；收工报告的对抗事实核查做完。有一样要靠他裁定才算过，等他说「可以上线」。
- 普通快进推送，从不 force-push；推前确认 origin/main 是 HEAD 的祖先；对 `origin/main..HEAD` 逐笔隐私扫描零命中。
- 线上复验（只用考题集草稿和你写的测试文字，中英各一遍）：V1 只写标签那两句；V2 照片说明行提示、导图贴在下面时不提示；V3 演示通道那两句；V4；V5；V6 页脚；V7 收尾句两种；V8 中文冒号后没空格；V9、V10；L：贴一份 12,000 字的整份作业，五格照读、页面写的是 20,000；A1 再走一遍首页、扫描、回答、总结，照旧能用（V3、V5、V6、V8、V9、V10 在 A1 上的变化截图）。结果记进账本 Go-live 一节，另起一笔。
- 上线后告诉产品负责人改了什么、在哪个画面看、先强制刷新，给两三步自测路径。

## 十 收工报告最后一行

"可以上线吗？"（他写了条件式授权、口径全过时，改成"已按条件式授权上线"。）

## 十一 产品负责人要打的那一句（架构师建议的原句；他看过你的复述后打了才算）

```
A2 修复轮 2 第 2 版（你上面复述的那份；暂存区两份文件以工单第二节 0.4 的 sha256 为准）：开始。判定改动 L（A2 扫描上限 4,000 改 20,000，A1 不变）我同意；第〇节第 3 条列的 zod 和数据形状改动我同意；第十二批的字先落地、上线后我统一看，包括 A1 页面上也会出现的几句（演示模式那两句、答错卡片"发出这条回答时确认了"、页脚那句、引文和增量条前面不再多空格），和 U17 那句定义也显示在扫描结果"自己动手的研究"那一行；门的改动我同意：新加的 12 道考题和它们的门、F43 的 questions 格声明集合加上 missing、计分格和及格线按算法重算（第 3 场裁定的重读冻结在当时的 285／257）、20,001 字那道边界考题；这一轮可以不等字批完就上线：按工单第九节的口径都过了，就可以上线；要靠我裁定才算过的，等我说「可以上线」；以后的补充令要是改判定、改学生看得到的字、改 zod 或数据形状、改 A1 的行为（本单写明的那几处以外）、改门或上线条件，我另外再打字同意。
```
