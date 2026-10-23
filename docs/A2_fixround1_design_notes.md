# A2 修复轮 1 · 设计记录（架构师，2026-10-23，配工单第 3 版）

这是 `docs/A2_fixround1_order.md` 的附件：本轮分诊、架构师每条决定的依据、五次审查的处理表（第四节：第 1 版的三路审查；第五节：第 2 版的复审；第六节：第 3 版发出前的逐句核对；第七节：核那一遍改法的又一遍；第八节：照执行者的顺序推演的那一遍）、两份只读代码核查的原文。和工单冲突时听工单。这里不引四份外校真实作业的任何一句，只用中文描述它们的写法。

## 一 这一轮测了什么（白话）

- 2026-10-23，A2 上线版（fe235e5），7 个 AI 角色各自在浏览器里用线上网站，交使用报告。草稿：3 份架构师生成（弱、中、强，人物虚构），4 份资料库里的外校真实作业（换过人名，原文不进仓库）。1 人用手机、1 人用中文界面、1 人把整份 Criterion A 一起粘进来。报告、预测、汇总只在产品负责人本机。这是 AI 模拟，不顶替真同学。
- 开跑前写下的预测（三份生成草稿 × 五格七点）全中；四份真实作业和粗估一致。
- 学生回答网站追问一共 17 次：14 次判得对；3 次很短的回答也判过了，算不算够是读法问题（工单 R14，等产品负责人定，照旧宽读）。
- 同一个意思，扫描判没写、打成回答判过：1 处（工单 J6 先记录）。

## 二 分诊（六类）

| 发现（谁撞上） | 定性 | 去向 |
|---|---|---|
| 超长草稿插入回答后重扫掉勾（Kai） | 真问题，信任杀手（照网站指令做却掉分） | J3（A2）＋U14（A2） |
| 已完成的行挂空心点（Amara、Leo） | 真问题（显示自相矛盾） | U1（A2） |
| 总结页漏掉只点亮了点的回答（Leo；Kai 在 A1） | 真问题（会熄点） | U2（共用） |
| 模板原字那句盖住真缺口（Amara、Omar） | 判定层真病（选句） | J1（A2） |
| 引文找不到（Kai） | 疑似真缺陷，机制未确认 | J2：存档查证 0 处，推断不成立；R16 待查 |
| 一手研究的追问只重复子点名（Omar） | 按设计但没告诉用户 | U17（A2） |
| "回答里说清"几处难懂（Leo、Omar、Kai、Jun、小雨） | 真问题（文字）；英文进提示调用 | J5（英文）＋W1（中文） |
| 采访写在二手一栏、扫描判没写（Jun） | 疑似判错，读法待测 | J6：只记录 |
| 强稿说明里提到不存在的回答和按钮（Sophie） | 真问题（文字断言没条件） | U3（共用） |
| 完成卡没有按钮（Jun、Amara、Leo、Kai） | 真问题 | U4（共用） |
| 结构图中文不截断（小雨） | 真问题 | U5（共用） |
| 中文半角冒号、冒号后多空格（小雨） | 真问题（写死在组件里） | U6（共用） |
| 切中文后标签名还是英文（小雨） | 真问题 | U7（A2） |
| 换板块先闪空粘贴页（Sophie、Jun） | 真问题 | U8（共用） |
| 打开首页自己滚到中间（Amara） | 真问题（聚焦副作用） | U9（共用） |
| "我的学校不在列表里"点了没反应（Amara、Omar、Jun、Sophie） | 真问题（点了没有可见变化） | U10（共用） |
| 照片说明、思维导图那行没人提（Sophie、Omar） | 按设计但没告诉用户 | U11（A2） |
| 选了老师才知道这一部分没有老师要求（Leo、小雨、Sophie） | 按设计但没告诉用户 | U12（A2 才出现）；老师层本身 R8 |
| 选部分框里只有 A1、A2（Kai、Sophie） | 按设计但没告诉用户 | U13（A2） |
| 黄框还没扫描就说"已扫描"、不知道停在哪（Kai） | 真问题（文字说假话） | U14（A2；A1 的旧句登记 R2） |
| 中文回答进了英文草稿、弹窗没提醒（小雨） | 轻 | U15（A2，放总结页，弹窗照「1①」不动） |
| 圆点看不懂（6/7 人） | 按设计（只做了悬停），手机上看不到 | U16（A2；A1 登记 R15） |
| "标准也要二手研究"的"也"（Amara、小雨） | 真问题（文字） | W1 |
| "本工具看不出……"读着和打勾矛盾（Amara、Sophie、Leo、小雨） | 真问题（文字） | W1 |
| 全绿弹窗被当成"合格了"（小雨、Sophie、Leo、Omar） | 判定合法但观感存疑 | 弹窗照「1①」不动；总结页已有"绿勾只说明写到了"那句；观察项 |
| 插进去的回答是零散的几句、没提醒复制回去（Leo、Amara、Omar） | 按设计但没告诉用户 | W1（`all_clear.close`） |
| "引用的那句没找到……按没确认算"像报错（Kai） | 真问题（文字） | W1 |
| A1 的追问、A1 的字（Kai、Leo） | 另一块已上线板 | R1、R2 |
| 引文只有一个词、只引第一个例子、两次扫描引文不同、START HERE 顺序（多人） | 判定合法但观感存疑／按设计 | R3–R6 观察项 |
| 强稿什么也拿不到（Sophie） | 新功能 | R7 |
| 手机上难点（Kai） | 轻 | R10 |
| 等待 25–55 秒（Kai） | 轻 | R11 |
| 每插一次跳回草稿框（Leo、Kai） | 按设计（修复轮 F1） | R12 |
| 标签标错没被指出（Omar） | 判定合法但观感存疑 | R13 |
| 测试环境：截图空白、面板被藏、剪贴板提示 | 不是网站 | —— |

## 三 架构师的决定为什么这样定（工单第〇节的展开）

- **范围原则**：A1 只接受共用代码里真 bug 的修复（U2、U3、U4、U5、U6、U8、U9、U10）；设计性的改动都用 A2 包里的声明只在 A2 开。第 1 版把 U10、U11、U13、U15、U16 和 J2、J3 也放到 A1 上，审稿人指出这越过了"不动既有板"、也越过了产品负责人那句"修bug"的范围。
- **J3 为什么改 carry 而不改插入位置**：把回答插进前 4,000 个字符里，会把窗口末尾的字挤出去，那里可能正好是别的格的引文；carry 改用整份草稿找那句话，什么都不挤，发给模型的文字一个字不变。学生看到的字不许诺这件事（第 1 版那句"插进去照样算"有六种情况不成立，审稿人逐条列了），只当保险。插在研究计划以外的回答句也能 carry：这和 A2"只认研究计划那一段"不冲突，那条管草稿里的字，回答本来就算研究计划的一部分（A2 定义写的是 "On the answer path, the student's answers count as part of the research plan"）；写进了 JB 的预测，放行句里也点明了。
- **U1 为什么只在 A2**：A2 五格的定义都要求每颗点都写到，已完成本身就说明每颗点都确认了；A1 的 context 地点或时刻有一样就算完成，前提不成立。规则写成一个纯函数，扫描视图和答题路由都调它；没有报告的点照旧不画（无数据→不渲染圆点）。
- **J1 为什么这样选基句**：直接去掉原因码再选句，uncertain 行会落到"这次没能检查这一格"那句——那句只留给判定根本没跑的情况，是假话。所以 missing 行取 missing 句，uncertain 行取 `by_cause.<格>.model_uncertain`（和没有原因码的 uncertain 行同一句），否认表照基句的键查，后置句另立字段，切语言、客户端换句都不丢。开局句、短稿、有 cause 的行不动。
- **J2 为什么结了**：审稿人在存档里查过，6 处引文找不到，没有一处带竖线；推断不成立。
- **U17 为什么不算暗示内容**：那句是定义（一手＝自己去做、亲自拿到新信息；查资料＝二手），不带例子，不告诉学生该研究什么；第 1 版带了"测试、询问、计数"的例子清单，撞红线一，已删。它挂在子点上的一个新可选字段里（A2 只给"自己去做的研究"那颗点写），客户端按包里的字段和看板状态显示，不写死格名（第 2 版写成显示字段，客户端就只能写死格名，违背架构不变量 1）；接口不改、不进任何提示词，所以不跑战役。它不写进 DESIGN_LAWS（那份文件只收产品负责人立的法）：收工报告〇之二和上线后清单各记一行，说明这是学生看得到的定义句、不是 DESIGN_LAWS §七说的内部注解，等他看。
- **弹窗不动**：产品负责人 2026-10-10「1①」定了弹窗正文只留第一句，第 1 版往弹窗里加字，审稿人指出是推翻他的裁定，第 2 版撤回，新提醒放总结页。
- **整段粘 A1–A4（ROADMAP §7，2026-10-08「9. 1」）**：原登记写"加不加提示、加在哪，由产品负责人定"。触发了（Kai）。架构师提议在 A2 加三处"判断到哪里"的提示（U14），列在第〇节 D12；这条他保留过决定权，10-23 那句只是背景，所以要他在放行句里同意才做，不同意 U14 整项不做（第 2 版只做了披露，复审指出）。"自动找到研究计划那一段"是新机制，登记 R9 现在交他定。
- **J5 为什么英文题干也改**：W1-2 的题干和"回答里说清"都用 "rule out"，只改说清会两处不一致；题干进判官，所以和说清一起跑 A2 答题族。中文"排除"读者没读不懂，不改。新说法 "(a size, an amount or a feature it needs)" 和判官定义里的 "a feature, a size or an amount" 对齐。
- **子点标签**：U16 写出的点名用的是现有的 `label_en`／`label_zh`，是 2026-10-16 起"已授权落地、上线后统一审"的字（A2 内容包写明没有一句是"已批"），不是新字。
- **U2 的 `lit` 为什么用"看板新亮"**：A2 答题判官把同一格的几次回答合起来判（rule_6、rule_10），后一条回答的回应会照样报出前一条点亮的点；直接取回应里报 present 的点，总结页就会在后一条下面说"这条回答确认了……"，对它是假话。所以 `lit` 只记合并之前看板上还没亮、这次回应报 present 的点，和 `fuse_newly_lit_only` 同一个口径。
- **题库母本为什么分两步换、和内容同一笔**：母本测试逐字比对中英四个字段（`test/question-master.test.ts:86-98`），母本和题库内容只要不在同一笔换，中间每一笔测试都红。中文"回答里说清"只显示，随 W1 落，母本 v2a（只改中文）随 W1 那一笔换上；英文那几行和英文题干进"还差"提示调用、W1-2 的英文题干还进判官，随 JC 落，母本 v2b（再改英文）随 JC 那一笔换上。真值核查扣下 J5 时，母本留在 v2a，测试照样全绿。（第 2 版写成一次换完，复审指出 W1 到 JC 之间一直红；第 3 版初稿写成 0.5 换 v2a，发出前的核对又指出 0.5 到 W1 之间一直红；现在这样才没有红的那一段。）W1 那一笔还要把第 4 场的裁定重读测试改成用冻结在 `18e069e` 的小条：它拿现行题库的小条去重读第 4 场的记录，题库一改就红（第七节第 1 条）。

## 四 三路对抗审查的处理表（第 1 版 → 第 2 版）

三位审稿人：甲＝代码事实（29 条），乙＝忠实与文案红线（39 条），丙＝零记忆可执行（35 条）。重复的合在一行。复审核过这张表，指出其中 15 行没修好或改出了新问题，第五节接着处理（这里保留第 2 版当时的写法，不改）。

| 发现 | 处理 |
|---|---|
| 甲1、乙1–3、丙1：第十一批 16 句撞禁词，"已逐条过了红线正则"不实 | 认错（架构师没跑就写了）。第 2 版全部重写，用 `lib/redlines.ts` 同一套词表逐句跑，0 处；工单、批次里那句改成实话 |
| 甲2–3、乙5、乙18、丙3：J1 在 uncertain 行出假话、开局句排在前、单点格没有 partial、拼句的键和否认表没定 | J1 重写：只改"非满足、非开局、非短稿、无 cause、码是 template_echo"的行；missing 取 missing 句、uncertain 取 `by_cause.<格>.model_uncertain`；基句键查否认表；后置句另立字段 |
| 甲4、乙12、丙4：U1 只改了扫描视图；A1 context 前提不成立；没报告的点画不画 | U1 改成纯函数、两条路径都调；只在 A2；没报告的点不画 |
| 甲5：A1 结果能现在定，且"不套"和"停"矛盾 | 删掉"停手上报"，U1 只在 A2 |
| 甲6、乙13–14、丙9–10：U2、U15 用"这一代"会退步或永不触发 | 都改成整次会话（`state.answers`）；U2 加 `lit` 字段、稳定插入键、说明变体；"确认了"那行只说当时 |
| 甲7、乙4、丙11：J3 那句许诺做不到 | 删掉许诺；A2 的总结页那句只说扫描读到哪里 |
| 甲8、乙33、丙12：carry 有三处调用；唯一性变化 | 三处都写；唯一性变化写进预测 |
| 甲9、丙12：考题有 4,001 字符的 | 惰性论证改成"跑手都不带 previousAssessments" |
| 甲10、丙18：落地脚本缺口描述不准、没有测试 | T1 照实际缺口重写，先写干跑测试 |
| 甲11、丙6：A2 题库母本测试必红 | 母本第 2 版放暂存区，0.5 那笔随授权一起替换 |
| 甲12、丙6：secondary q02、q03 和 purpose q02、student_description 没一起改 | 一起改（W1、J5） |
| 甲13、乙22：新字段不在红线测试范围 | W1 写明同一笔加进 `pack-guards.ts` 收集项，放诱饵 |
| 甲14、乙6、丙10：弹窗加字推翻「1①」 | 撤回；`all_clear.lead` 不动，提醒放总结页 |
| 甲15：规矩块里两个名字 | Ryan、Noah 是 A1 第三轮的虚构角色名，不是真人；规矩块照逐字，旁边加一句说明 |
| 甲16、乙39、丙22：可能引了真实作业的原话 | 删掉；J6、附件二第 9 条改成中文描述；B2 换了结构重写；U11 的模式改成通用的 |
| 甲17：U4"不许变"做不到 | U4 改成三种卡都加按钮，卡上的字不改 |
| 甲18：U1 停手条件按字面已触发 | 限定为"读 `ChecklistRowVM.subElements` 的门或录像比对" |
| 甲19、丙17：why_label 不在录像里 | 删掉那句登记要求 |
| 甲20、乙35、丙27：U10、U12 的分隔符 | 加新键 `selector.chip_not_listed`；U12 的标注放在老师名下面一行，不用分隔符 |
| 甲21：U9 换题时新题可能在屏幕外 | 只在加载和恢复时不滚，换题照旧滚 |
| 甲22、丙29：U13 写死了 A1、A2 | 从注册表填，四板齐了就不显示 |
| 甲23：缓存键名字不对 | 改成 `verdictCacheKey` 和 `draftHash` 各写清 |
| 甲24、乙31：中文"回答里说清"不进模型 | 中文行改到 W1，只有英文行算 J5 |
| 甲25、丙15：J6 用错了字段和名单；新考题要改门槛表 | 改成扫描考题写法、`A2_RECORD_ONLY`；门槛表常数按现有算法重算（61／290／261） |
| 甲26、乙7、丙20–21：第十一、十二节不一致；放行句没绑版本、越过"复述后打开始" | 第十二节那句重写：绑第 2 版和 sha256、保留"复述后打开始"、点名判定项和 zod、写明不等字批完、裁定才过的等他说、补充令另外同意 |
| 甲27、丙32：effort 出处 | 改引 `lib/ai/effort.ts`，写明 low |
| 甲28、丙7：六组句子没有落地项 | 新加 W1 |
| 甲29、乙19：把架构师的登记说成产品负责人的要求 | 改正：10-18 他看到的是这句，"要不要换"是架构师当时登记的问题 |
| 乙8、丙19：改了已批的共用字又登记成不碰 | A1 的字一个不改：truncation_notice、draft_too_long 在 A2 用板块字段；why_label 不改值、用新模板键；all_done_answers_note 不改 |
| 乙9：D9 把未定写成已定 | 移到第八节 R14，问他 |
| 乙10：U14 改写了「9. 1」的结论 | 第〇节 D12 单列、写明是架构师按 10-23 那句替他定的；R9 现在交他 |
| 乙11：越过"不动既有板" | 见第三节范围原则 |
| 乙15、丙23：指向行提示在网址上误报、说法不准 | 去掉网址模式；改成"扫描的那份草稿"、"这里只读得到文字" |
| 乙16：粘贴提示的下一步在 A2 不成立 | A2 板块字段：研究计划在后面就只贴研究计划 |
| 乙17、丙2：完成卡中文说了工具不知道的事、批次中途改过 | 那句不改了（R17）；批次第 2 版放暂存区、钉 sha256 |
| 乙20：设计记录写"已批的子点标签" | 改成"已授权落地、上线后统一审" |
| 乙21：`all_clear.lead` 第二句用了板块的叫法 | 撤回那句 |
| 乙23：U17 漏了"还差"提示的主路径 | 出了"还差"提示也显示；查 Omar 两次没出提示的原因 |
| 乙24：引文没找到那句三处不准 | 改成"在扫描的那份草稿里没找到，这一格整体还没能确认" |
| 乙25：读到哪里那句和 J3 打架 | 改成"这次扫描只读了前 4,000 个字符" |
| 乙26：limits_note 太长、把合格条件写给学生 | 压成两句，删掉括号 |
| 乙27：中文学生原话用「」 | 改成"" |
| 乙28：中文让"回答"做"确认"的主语 | 改成"发出这条回答时确认了：……" |
| 乙29：收尾句读着像三步指令 | 改成"读完把草稿复制回你自己的文档：这个标签页一关，草稿就没了" |
| 乙30：J5 的"that way"没有所指、"每段意思不变"不准、中文"排除"不该改 | 改成"not why you picked a way to do the research"；工单改说法；中文"排除"不改 |
| 乙32、丙13：J4、J5 合打一场 | J4 改成界面项 U17（不进模型、不跑战役），JC 只剩 J5 |
| 乙34：草稿在他点头前写进了仓库 | 第十一批和母本第 2 版移到暂存区；授权以后 0.5 那笔才并进仓库 |
| 乙36：手打按钮名 | 新句里不再写按钮名 |
| 乙37：两条 §7 登记这一轮触发了、没收口 | R7、R18：收工报告〇之二写观察，交他 |
| 乙38：标注里"暂时"替他答了 | 改成"这一部分只按官方标准" |
| 丙5：J4 的补句和设计法则、红线三冲突，显示通道没定 | 见 U17：不带例子、放显示字段、客户端按看板显示、DESIGN_LAWS 记一条 |
| 丙8：包级声明没有形状 | 第〇节第 3 条写明放在哪个块、zod 里可选 |
| 丙14：战役顺序、目录、转录、PARTIAL | 第一节第 4 条、第六节写死：JB → JA → JC；结果另存；PARTIAL 整场重开 |
| 丙16：逐字节基准没定 | 第一节第 3 条：A1、A2 都以 18e069e 开轮，逐笔比，收工累计核 |
| 丙24：停手条件会反复触发或缺 | 第九节重写：限定 schema、列出允许的改动，补 PARTIAL、扣句、母本、批次改动几条 |
| 丙25：U3 漏了老师层回答 | 写进"有可插的回答"的定义 |
| 丙26：U6 漏了老师卡、组件不知道语言 | 老师卡一起改；用模板键，不靠组件判断语言 |
| 丙28：U8 的取舍 | 写进改法和走查 |
| 丙30：J2 取证范围 | 写明已查的数，开轮再核，对不上就停 |
| 丙31：J5 不能用旧判定重放 | 写成按项的预测方法 |
| 丙33：没要求降级复核 | 第一节第 7 条 |
| 丙34：content_version | 第一节第 6 条 |
| 丙35：浏览器验收靠现场模型 | 第一节第 2 条：注入状态快照 |


## 五 复审的处理表（第 2 版 → 第 3 版）

一位新的审稿人对照仓库、暂存区和第四节的处理表复审第 2 版，列了 27 条（1 条挡路、9 条重要、17 条次要）。下面按它的编号。

| # | 发现 | 处理 |
|---|---|---|
| 1 | 给判定规则加两个声明，会撞上 `test/content.test.ts:56` 钉的键数（16），第九节没把它算作预期变化，执行者只能停 | 第九节第 9 条点名：16→17→18，随 J3、J1 各改一次；第〇节第 3 条也写了 |
| 2 | 母本在 0.5 一次换完，从 W1 到 JC 母本测试一直红；真值核查扣下 J5 时卡死 | 母本分两步：v2a（只改中文）、v2b（再改英文）；扣下 J5 时母本留在 v2a（第九节第 3 条）。换的时机第六节第 2 条又改了一次：和题库内容同一笔 |
| 3 | "只读了前 4,000"在 J3 生效后不成立：carry 回来的格，引文可能在 4,000 以后，和这句同屏 | 三句都改成说"这次扫描只判断了前 4,000 个字符"；落地前照样逐句过真值核查 |
| 4 | `lit` 取回应里报 present 的点，会把前一条回答点亮的点算到后一条头上 | `lit`＝这条回答让看板新亮的点（见第三节）；验收加"第二条没新点亮就不收" |
| 5 | B1 第一行和一份真实作业的第一行逐字相同 | B1 整道撤掉；J1 改靠单测和已接受的第 3 场记录重放验收；门槛表：考题数 60、只记录名单加 B2、计分格 285、及格线 257 不变 |
| 6 | 工单头写"已过三轮对抗审查"不实 | 照实写：第 1 版过了三路审查，第 2 版过了复审 |
| 7 | 第〇节第 3 条的数据形状清单漏了扫描的草稿、"不在列表里"标记、稳定插入键 | 全部列进去，并写明旧会话缺这些字段时怎么办 |
| 8 | U17 让执行者往 DESIGN_LAWS 写架构师定的例外 | 不写进 DESIGN_LAWS；记进收工报告〇之二和上线后清单 |
| 9 | D12 是产品负责人保留的决定，第 2 版只做了披露 | 放行句加 D12；他不同意，U14 整项不做 |
| 10 | 放行句少了 A1 页面上会出现的新字、五格模板句、`student_description_en`、D12、数据形状；补充令那半句太窄；没提版本升级对进行中会话的影响；没点明例外于 10-09「3 同意」② | 第十二节那句逐项补上 |
| 11 | U10 写"旁边照旧 Change"，和现状矛盾 | 写死：点了以后按钮显示 `selector.change` |
| 12 | 批次标题要求授权后在批次里补记，和"原样并进"、sha256 冲突 | 授权的原话和时刻记进账本和收工报告，批次标题和正文都不改 |
| 13 | "J1 只处理了 template_echo 那一族"的说法不准；单点格"判没写＋模板原字＋点亮着"那种情况没验收 | 删掉那句；JA 验收加这一种，写明它就是上线后清单第一节例 3，留给产品负责人看 |
| 14 | U17 只能在客户端写死格名，违背架构不变量 1 | 改成子点上的通用可选字段 `student_open_note_*`，客户端按包显示 |
| 15 | `display` 本来就整块进红线收集，"加进收集项"的前提不成立 | 改成"写进 zod，再放一个诱饵"；子点上的新字段不在收集范围，同一笔加进去，也放诱饵 |
| 16 | J2 复核没写范围，6 处里有一处在 PARTIAL 那一份里 | 写明范围：`test/results/a2/` 下全部 JSON，含 PARTIAL |
| 17 | 只给转录脚本加目录参数，跑手的目录是写死的，做不到结果另存 | 每场跑完把新结果文件移进批次目录（附清单），再用转录脚本的目录参数读 |
| 18 | "不改判定的步骤逐字节相同"和 U1、W1 要登记的录像变化冲突 | 改成"只许出现本单点名、逐条登记的差异" |
| 19 | "A1 扫描族逐字节不变"对抽样的战役不成立 | 拆开写：A1 录像逐字节不变；A1 战役照 `docs/TESTING.md` 的门 |
| 20 | 从截过的文字判断不出原来超没超 4,000 | 扫描结果里另存截断前的长度 |
| 21 | U3 的条件拿不到老师层的可插回答 | 用总结页渲染用的同一套函数算，老师层那一半抽成一个函数两处共用 |
| 22 | 粘贴提示的括号只写了 Word、Google 文档，用 PPT 做计划的学生不成立 | 改成"（PPT 或文档）"／"(your slides or document)" |
| 23 | 规矩块那句和条件式上线打架；只留本机的截图没给路径 | 写明条件式授权时那半句让位；截图存 `~/edubridge-staging/A2/fixround1/screenshots_local/` |
| 24 | D1–D12 在收工报告里没有位置 | 〇之二列 D1–D12，D12 放第一个 |
| 25 | J3 让插在研究计划以外的回答句也能 carry，预测和放行句没写 | 见第三节 J3；写进 JB 预测第②条，放行句点明 |
| 26 | 母本第 2 版开头的改动说明不准 | v2a、v2b 的说明照实写 |
| 27 | 工单引的一句 Kai 回答，和一份真实作业有 4 个词重合 | 改成中文描述 |

第 3 版交稿前的自查：架构师本机的两个工单自查脚本（不在仓库里）0 处错误、0 处失败；第十一批中英 69 行按 `lib/redlines.ts` 的词表跑，0 处命中；工单、本记录、英文批次、母本 v2b 对四份真实作业逐 4 个词比对，除了官方标准原句和网站界面上本来就有的字，0 处重合；隐私扫描（真名名单、本机用户名路径、老师姓氏）0 处。


## 六 第 3 版发出前的逐句核对（20 处，都已在第 3 版里改过）

又一位新的核对者，只读、对照仓库 HEAD `18e069e` 和暂存区，逐句核了第 3 版和这份记录、路线图 §0、DESIGN_LAWS 新录几条，列了 20 处（1 处挡路、4 处重要、15 处次要）。第 3 版还没发出，所以版本号不变，改在本版里。

| # | 发现 | 处理 |
|---|---|---|
| 1 | 加 B2 会让 `test/a2-replay.test.ts` 必红：它拿全部扫描考题回放第 3 场的记录，B2 不在记录里 | JA 写明同一笔改成只回放记录里有的考题，回放文件逐字节不变；第九节第 9 条列为预期变化 |
| 2 | 0.5 换母本 v2a，到 W1 落地前母本测试一直红 | 母本和题库内容同一笔换：v2a 随 W1、v2b 随 JC，0.5 只并批次（第三节那一条也改了） |
| 3 | "接口不改"和行视图新字段打架；把显示字段送到页面的 `ChromeCopy` 没列 | 第〇节第 3 条改成"请求不改，回应只多出本条列的可选字段"，并把 `ChromeCopy` 新加的可选字段列进去 |
| 4 | J2 "6 处"没说怎么数，照字符串数会得 12、触发停手 | 写明按 `runs[].causes` 的格数数是 6、字符串出现 12 次；并写进核对者查到的样子：6 格都是"哪个先做"，引文是模型把几行最后一格的高低词连成一段，草稿里没有这样连着的一段（R16 也补了这一句；措辞第七节第 3 条又改了一次） |
| 5 | 放行句"插进草稿的回答不管放在哪里都算数"说过头：只有判完成的回答记 carry 锚，版本升了、整句出现两次都不 carry | D1、JB 预测、放行句都改成"原样、只出现一次"才算（"哪一句"第七节第 2 条又改了一次：是判完成时引用的那一句，可能出自更早的一条回答） |
| 6 | U1 的停手句会被正当的录像变化触发 | 只留"战役门受影响就停"，录像、回放的变化照登记 |
| 7 | 把上线后清单例 3 说成"判没写"，那些例子其实是"完成了一部分"的行 | JA 改成"判没写、还不确定都一样"，验收两种各一条 |
| 8 | JC 预测写"在期望集合里换值"，可 A2 答题考题是单值期望 | 改成"每道照旧对上，换值就是破门"；提示列哪几条只记录，`hint.never` 和宿主规则照旧是门 |
| 9 | 漏写了英文题干也进"还差"提示调用 | 第五节、JC 分析补上 |
| 10 | JB 引的 A2 定义原句没给出处 | 补上 `content/criteria/A2.json` 五格的行号 |
| 11 | B2 缺编号、五格期望、notes，`A2_ROSTER_SIZE` 有两处 | 附件 B 写全编号 `A2-F44_interview_maybe_under_secondary`、五格期望和 notes；两处常数都点名 |
| 12 | 计量是追加写入，照上一轮的命令会写进已跟踪的计量文件 | 第一节第 4 条：`BENCH_METER_OUT` 指到批次目录下的新文件 |
| 13 | 第十一节"按 `docs/TESTING.md` 的门"对 A2 没内容；有一批没开火时"都过了"怎么算没写 | 写明 A2 的门在哪两处；没开火的那一批不算没过，收工报告写明 |
| 14 | 路线图 §0 引 §6 的行号是旧的 | 改成按段落名引 |
| 15 | 母本换上以后，按行号引母本的地方会错位 | 路线图 §0、DESIGN_LAWS 新录那一条都改成按内容引 |
| 16 | 母本 v2a 开头的"起因"不准、漏写了设计记录和示例的改动；中文批次两行把英文那句的问题记在中文行上 | v2a、v2b 开头照实写；中文批次那两行的"为什么"改成"英文那句……读不懂，中文同一句一起改"；四份文件的 sha256 重算，写进 0.4 |
| 17 | D6 的"还差"和 U17 的"还差"提示不是一回事 | D6 改成学生实际看到的 "Still open: …"；U17 分析里那句也改了，"还差"只指「19细」那次挑条调用 |
| 18 | 补充令范围两处写法不一 | 都写成"A1 的行为（本单写明的那几处以外）" |
| 19 | "行视图的 rationaleKey"不准：它在合并结果上 | JA 改成合并结果的 `rationaleKey`，视图层照它查否认表和单点格那条规则 |
| 20 | 这份记录第五节末尾引了仓库里没有的脚本名 | 改成"架构师本机的两个工单自查脚本" |


## 七 核这次改法的那一遍（14 处，都已在第 3 版里改过）

又一位新的核对者，只读，专核第六节那 20 处改得对不对、有没有带出新问题，列了 14 处（1 处挡路、1 处重要、12 处次要）。

| # | 发现 | 处理 |
|---|---|---|
| 1 | W1 一改题库的中文小条，`test/a2-battle4-ruling.test.ts` 就红：它拿现行题库的小条去重读第 4 场的记录，逐条比提示原字 | W1 那一笔把它改成用冻结在 `18e069e` 的小条（新文件 `test/fixtures/a2-bank-parts-battle4.json`），记录不改、重读结果不变；第九节第 9 条列为预期变化 |
| 2 | carry 认的那一句取自引文所在的那条回答，可能是同一格更早的一条；客户端却把 span 记在刚发出的那条，总结页高亮错了那条，学生照高亮插进去照样掉勾 | 并进 U2（共用代码的真 bug）：span 记在含引文的那条回答上；D1、JB、放行句改成"判完成时引用的那句回答" |
| 3 | J2 的引文形状有一格是换行加制表符 | 改成"相邻几行最后一格的高低词连成一段，中间夹着制表符，有一处是换行加制表符" |
| 4 | JC 预测漏了只记录的答题考题和子点门 | 写明 `expect` 为 null 的只记录（J5 那几道题上只有 FA67），子点期望和子点禁区照旧是门 |
| 5 | 回放"只回放记录里有的考题"没写怎么筛，按真假值筛会少两道低信息考题 | 写明按键在不在筛，null 照旧走 `runQuickScan` |
| 6 | W1 的中文行列表不准；题库中文行被扣下时怎么办没写 | 列表照批次改准；扣下时母本不换、停手上报 |
| 7 | J1 被扣下时 JA 怎么办没写 | 写死：JA 照样开火（B2 照加，A2 扫描族三轮），A1 扫描族这一批不跑 |
| 8 | 新的可选字段照 `.default(null)` 写会给 A1 的行写出 null，A1 录像就变了 | 写明照 `lib/types.ts` 的先例写成 `.optional()`，用不上的地方不出键 |
| 9 | "只许出现本单点名的录像差异"会让 J1、JC、U17 停手 | 改成"本单各项直接带来的差异逐条登记" |
| 10 | U8 的"恢复检查做完"标记放哪没写，放进 reducer 就成了清单以外的会话字段 | 写明放在 reducer 之外、不进 sessionStorage |
| 11 | 路线图 §0、DESIGN_LAWS 新录按行号引 CHANGELOG，修复轮往 CHANGELOG 顶上加条目以后会错位；U17 往上线后清单加的那一行加在哪没写 | §0 开头写明行号以 `18e069e` 为准，DESIGN_LAWS 那两处也注明；U17 写明加在文末 |
| 12 | B2 的 `expectedPriority` 应写 null（声明的集合会改变优先格）；裁定重读测试那句说得不准；还有几处写着"59""两道只记录"的注释 | 附件 B 改 null；JA 那句照实写；注释逐处点名 |
| 13 | 谁读不懂哪一句还有几处不准：Jun 也卡在 W1-1 那三处；Omar 猜出了 "rule out"；没人见过 W1-3、S1-2、S1-3；v2a 改的设计记录在"查资料"和"为什么需要这个答案"两段；中文批次第 31、56、67 行把英文界面的读法记在中文字上 | D7、JC、v2a／v2b 开头、中文批次那几行逐处改准（英文批次那行 `input_guidance_en` 反过来把中文界面的读法记在英文字上，也改了）；本机汇总里漏记了 Jun 的这一处，已补上；四份文件的 sha256 重算 |
| 14 | Omar 看到的那两句没照屏幕原字引 | D6、U17 照屏幕原字引两次 |


## 八 照执行者的顺序推演的那一遍（8 处，都已在第 3 版里改过）

又一位新的核对者，只读，照工单的顺序（0.1 → 0.2 → 0.5 → T1、T2 → U1–U17 → W1 → JB → JA → JC）一笔一笔推演，找会让现有测试变红、或者会触发停手条件的地方。没有挡路的，列了 8 处（2 处重要、6 处次要）。

| # | 发现 | 处理 |
|---|---|---|
| 1 | 落地脚本每一行出一条登记，第十一批有好几行旧字新字完全一样，比对脚本会报次数不符；用小条拼出来的提示行它数不到；J1 以后旧的模板句变成基句，脚本为五格 `template_echo` 生成的那五条一条也命中不了 | T1 加"同一对 from→to 只出一条"；W1、JC 的提示行手写登记；JA 写明 J1 的录像差异全部手写、写清要登记哪几样 |
| 2 | 内容包版本一升，录像、回放里的缓存键和版本号都会变，工单没列，也没说在哪一笔升 | 第一节第 6 条：JB 那一笔升一次，用 recording-cells 的 from/to 登记，不另设基准；第一节第 3 条列进去 |
| 3 | 没点名用哪个比对工具；U1 在 `18e069e` 的录像里其实是 0 处 | 第一节第 3 条点名 recording-cells；U1 验收改成单测加截图 |
| 4 | 会话键升不升没写；照"形状变了就升"升到 v5，两份会话测试会红，旧会话也读不回来 | 第一节第 6 条：会话键保持 v4，理由是上线那一刻正在用的学生不丢草稿 |
| 5 | U2 给 `lib/submit.ts` 的 entries 加字段，可能撞上 `test/submit.test.ts:144` | 写明新字段用不上就不出键，插入键在组件里算 |
| 6 | U13"四板齐了就不显示"要是在代码里写板号，会撞上 `test/boards.test.ts:78-91` | 改成"注册的板少于四块时显示"，用数字比 |
| 7 | 转录脚本还会算 A1 三轮平均 ≥81（A2 建造单的门）；计量文件和预测文件的名字只认固定的写法 | T2：平均分只抄录、不当门；第一节第 4 条写明两种文件的名字 |
| 8 | 放行句里"例外于 10-09「3 同意」②"，正文没解释 | 第十一节加一条，写明例外的内容，和他不写这条例外时怎么办 |


## 附件一 只读核查 · 界面 14 条（原文）


**A2 可用性测试 14 条现象核查（只读，提交 fe235e5）**

结论先说：确认是 bug 的有 8 条，即 3、4、5、7、8、13，以及 14 的两半。按设计的有 1、2、6、10、11（2 是设计带出来的副作用），第 9 条是测试工具造成的，第 12 条只查出处。

### 1. 点 "My school isn't listed" 没有反馈
- 结论：按设计。它本来就不记录任何东西，没选到老师之前按钮一直写邀请语，依据是 `CHANGELOG.md:250` 和 `components/TeacherSelector.tsx:123-124` 的注释 "Nothing is collected."。点完没反馈、圆圈永远是空的，设计文档没写到，不是代码写错。
- 机制：这个按钮只做两件事：清空已存的选择，然后收起面板。收起后按钮文字只看有没有选到老师，所以还是 "Choose my school or teacher"。它自己的圆圈写死成空心；学校那颗只有选了该校才实心。
- 出处：`components/TeacherSelector.tsx:128-133` `onChoose(null);` `close();` … `className={option(false)}` … `{radio(false)}`；`lib/teacher-view.ts:383` `button: hasTeacher ? copy.change : copy.expand,`；`hooks/useTeacherSelection.ts:51` `else sessionStorage.removeItem(SELECTION_KEY);`

### 2. 首页从中间开始
- 结论：按设计带出的副作用。R7.2 规定桌面端要自动聚焦输入框（`docs/PRD_ADDENDUM_V1.6.md:76`），但没说滚动的事。
- 机制：粘贴页的草稿框一挂载，用鼠标的设备上就 `focus()`，没有传 `preventScroll`；框没完全露出来时，浏览器会把它滚进视口。恢复后答题卡的输入框挂载时也会 `focus()`。读代码推断，未跑。
- 出处：`components/DraftInput.tsx:44` `if (window.matchMedia("(pointer: fine)").matches) ref.current?.focus();`；`components/FixNextCard.tsx:55-56`

### 3. 结构图里中文长句不缩成"…"
- 结论：确认是 bug。设计意图是每个节点截到约 8 个词（`lib/submit.ts:151`）。
- 机制：截断在 JS 里做，按空白切词，超过 8 个词才截并加"…"；中文没有空格，整句只算一个"词"。CSS 在 ≥640px 下另加 `sm:truncate`，但外层 `ul` 是 `flex-1` 的 flex 子项，没设 `min-w-0`，省略号不出现。手机宽度下没有 truncate，长句会换行。CSS 这部分读代码推断，未跑。
- 出处：`lib/submit.ts:153-154` `const words = text.trim().split(/\s+/);` / ``return words.length <= 8 ? text.trim() : `${words.slice(0, 8).join(" ")}…`;``；`components/StructureMap.tsx:138` `className="mt-1 block text-xs leading-relaxed text-neutral-500 sm:truncate"`；`components/StructureMap.tsx:80` `<ul className="flex-1 space-y-2 sm:space-y-0">`

### 4. 中文界面的半角冒号
- 结论：确认是 bug。`CLAUDE.md:68` 规定学生看到的字都放在 content JSON 里，不许写死在 .tsx 里。
- 机制：冒号不在文案里，是组件里写死的半角 `": "`，中英文界面共用；中文键 `fixnext.why_label` 本身没有冒号。
- 出处：`components/FixNextCard.tsx:71` `<span className="font-medium text-neutral-500 dark:text-neutral-500">{whyLabel}: </span>`；`content/ui.zh.json:50` `"why_label": "这个检查点为什么重要",`
- 其他：`ui.zh.json` 里没有别的半角冒号；`content/feedback/A1.json:131` 是在「」里照抄英文模板栏名「Frustrations:」「Problems:」（A1，照旧）。

### 5. 中文界面下标签名还是英文
- 结论：确认是 bug（A2）。A2 有中文标题，但页内切换语言时不用它。
- 机制：标签标题只在服务器渲染时按 URL 里的 `lang` 定一次；页内的"中文"按钮只改 reducer 里的语言、用 `history.replaceState` 改 URL，不重新加载，代码里也没有任何地方写 `document.title`。A1 根本没有中文标题（`app/layout.tsx:16`），已登记在 `docs/a2_after_launch_list.md:43`。读代码推断，未跑。
- 出处：`app/page.tsx:26`；`content/criteria/A2.json:33-34` `"tab_title_en": "EduBridge — A2 Quick Check",` `"tab_title_zh": "EduBridge — A2 快速检查",`；`components/QuickCheckScreen.tsx:274-277`

### 6. "Inserted." 变回、重复插入、跳回草稿框
- 结论：按设计。"已插入"按扫描代记（`hooks/useQuickCheck.ts:191-199`）；插入后把草稿框拉回屏幕是修复轮 F1 特意做的（`docs/fixround_walkthrough.md:18-19`）；草稿里还有这段原文时再点不会再插（`docs/fixround_walkthrough.md:38-43`），只有那段被改过才会再插一遍原文（读代码推断，未跑）。
- 出处：`hooks/useQuickCheck.ts:433` `insertedAnswers: [],`（SCAN_OK）；`lib/insert.ts:39-41`；`components/SubmitReadiness.tsx:125-129`

### 7. 切换板块或进总结页时先闪空粘贴页
- 结论：确认是 bug（整页加载时第一屏画错）。从清单点 Summary 只是本地改 phase（`hooks/useQuickCheck.ts:757-758`），不会闪。
- 机制：reducer 从初始状态（phase "input"、草稿为空）起步，本板会话要等挂载后的 `useEffect` 才从 sessionStorage 读出来再 RESTORE；服务器 HTML 和第一帧都是空粘贴页。换板块是 `<a href>` 整页导航。读代码推断，未跑。
- 出处：`hooks/useQuickCheck.ts:1244-1247`（`:223` `phase: "input",`）；`hooks/useQuickCheck.ts:1254-1255` `const saved = loadSession(criterionId, initial.lang ?? "en");` `if (saved && saved.draft) dispatch({ type: "RESTORE", state: saved });`；`components/BoardPicker.tsx:56`

### 8. 没答过题的学生，总结页说明里也提 Insert 和 Your answers
- 结论：确认是 bug：两句都没有显示条件（违反 `docs/DESIGN_LAWS.md:213`"文案的每一句断言必须被它的触发条件所保证"）。entry_note 出自 `docs/sprint2_p1_copy_table.md:601`。
- 出处：`components/QuickCheckScreen.tsx:702` `{ui.submit.entry_note}`（外层只有 `:676` `{!inSummary && (`）；`components/SubmitReadiness.tsx:230` `{draftHint}`（传入处 `components/QuickCheckScreen.tsx:391` 没有条件）；`components/SubmitReadiness.tsx:297` `{report.answers && (`；`:367` `{report.open.length > 0 && (`

### 9. 小圆点没有说明
- 结论：测试工具造成（名字挂在 `title` 上，截图拍不到原生提示）；按设计只放在悬停提示和读屏标签里（`docs/V1_SPRINT2_SPEC.md:153`：「hover/行内注明子点名称」）。清单里实心点 `bg-green-600`，结构图里 `bg-neutral-700`，规格只定了 ●○ 两种状态（`docs/V1_SPRINT2_SPEC.md:320`），没定颜色。
- 出处：`components/ChecklistRow.tsx:61-65` `title={se.label}` `aria-label={se.label}`；`components/StructureMap.tsx:112-116`

### 10. "Back to Quick Check"
- 结论：按设计（2026-08-07 批过，`docs/sprint1_pause3_copy_tables.md:89`）。页面正文里没有任何地方叫 "Quick Check"，只在浏览器标签标题里。`ui.input.heading` = "Quick Check" 没有组件渲染。
- 出处：`content/ui.json:110` `"back_button": "Back to Quick Check",`；`content/ui.zh.json:110`；`components/QuickCheckScreen.tsx:384`；`content/ui.json:9`

### 11. 中文回答提醒
- 结论：按设计（`CHANGELOG.md:252`）。条件看回答和整份草稿（回答 ≥60% 中文且草稿 ≥60% 英文），不看回答还在不在草稿里；全绿弹窗不查语言。读代码推断，未跑。
- 出处：`components/SubmitReadiness.tsx:321`；`lib/langmix.ts:32` `return mostly(answer) === "zh" && mostly(draft) === "en";`；`components/QuickCheckScreen.tsx:731`

### 12. 文案出处

| 句子 | 英文 | 中文 |
|---|---|---|
| "The criterion also wants secondary research: …" | `content/feedback/A2.json:240`，`confirmation.en.secondary` | `content/feedback/A2.json:247` |
| "Results you've already found don't count." | `content/questions/A2.json:322`，`A2.secondary.q04.in_answer_en` | `:323` |
| "(including sizes and amounts)" | `content/questions/A2.json:394`、`:401`（q01 `in_answer_parts_en[0]`，"还差"提示引的就是它）、`:452`、`:459` | `:395`、`:406`、`:453`、`:462` |
| "Note that this is about what the answer is for — …" | `content/questions/A2.json:394` | `:395` |
| "Wording from the template, …" | `content/feedback/A2.json` `rationale.en.<格>.reason_codes.template_echo`：`:38`、`:54`、`:69`、`:83`、`:98` | `:136`、`:152`、`:167`、`:181`、`:196` |
| "This tool can't tell whether …" | `content/criteria/A2.json:31` `display.limits_note_en` | `:32` |
| "Solid = … Outline = …" | `content/ui.json:43` `checklist.sub_element_legend` | `content/ui.zh.json:43` |
| "Every checkpoint is confirmed." | `content/ui.json:59` `fixnext.all_done_body` | `content/ui.zh.json:59` |
| "Some were confirmed from your answers …" | `content/ui.json:63` `fixnext.all_done_answers_note` | `content/ui.zh.json:63` |
| "For this part, the check uses the official criteria only for now; …" | `content/criteria/A2.json:27` `display.no_pack_en` | `:28` |

### 13. 插入的回答落在 4,000 字符以外，重扫后掉勾
- 结论：插入位置按设计（修复轮 F1，`CHANGELOG.md:246`；超长草稿只加一行提醒，`CHANGELOG.md:252`）。但插入时完全不看 4,000 字符的扫描范围，"Nothing left to answer" 卡也不随草稿长度换说法，照卡片做在超长草稿上一定掉勾——确认是 bug（依据 `docs/DESIGN_LAWS.md:213`）。
- 机制：学生没在总结页草稿框里按过鼠标／按键／打字，就插在草稿最末。服务器只扫前 4,000 个字符；靠回答确认的格，要在这 4,000 字里找到那条回答的整句才保留 ✅，找不到就按前 4,000 字重新判。橙字 `submit.draft_too_long` 只要草稿超过 4,000 字就显示。完成卡的选句函数只看三样（先放一边、老师还有题、只靠回答确认），不看草稿长度。读代码推断，未跑。
- 出处：`components/SubmitReadiness.tsx:157` `const caret = placedByStudent.current && el ? el.selectionEnd : null;`；`lib/insert.ts:45` `let at = draft.length;`；`lib/merge.ts:81` `const carried = carriedPointIds(criterion, input.previousAssessments, studentText);`（`studentText` 是 `app/api/analyze/route.ts:40` 截过的前 4,000 字）；`components/QuickCheckScreen.tsx:372`；`content/ui.json:137`；`lib/alldone.ts:16`

### 14. 完成卡没有去总结的按钮；截断黄框扫描前就出现
- 结论：完成卡上没有按钮，确认是 bug（停问卡有 "Go to Summary"）。黄框显示条件按设计（`docs/PRD_ADDENDUM_V1.6.md:77`），但文案用过去时（"…so only the first 4,000 were scanned…"），没扫描时不成立，确认是文案 bug。
- 出处：`components/QuickCheckScreen.tsx:540-568`（完成卡）；Summary 按钮 `:679-689`；停问卡按钮 `:451-454`；`components/QuickCheckScreen.tsx:316` `truncated: text.length > INPUT_CHAR_LIMIT,`；`components/DraftInput.tsx:68`；`content/ui.json:14`；`content/ui.zh.json:14`


## 附件二 只读核查 · 判定与流程 13 条（原文；第 9 条里那份外校作业的写法改成了中文描述）


### 1. 打了勾的检查点旁边挂空心圆点
① 勾和圆点各从哪来：两者来源互相独立。勾有两个来源：这次扫描模型给的 verdict（satisfied 还要过逐字引文校验）；J3② carry（上次确认时那句话原样、唯一地留在新草稿里，就直接把状态改回 satisfied）。圆点只来自这次扫描模型对 sub_elements 的报告，carry 回来的行也照用这次的报告；客户端收到扫描结果后整盘替换看板上的点，不和之前答题点亮的合并。Amara 最可能的路径：重扫时模型自己判 purpose 没满足、点报 absent，carry 把状态拉回 Complete，点不动（读代码推断，未跑）。
出处：`lib/merge.ts:427` `statuses[cp.id] = "satisfied";`；`lib/merge.ts:478` `subElements: w.subElements,`；`hooks/useQuickCheck.ts:402` `board[a.pointId] = { ...(a.subElements ?? {}) };`
② 有没有主机端规则把"已满足"和"子点没亮"对齐：没有。答题路径的 gate 7（answer_miss_clears）只在判 missing 时把单点格的点清成 absent；扫描路径上单点格唯一的规则（rationaleWholeUnconfirmed）只管"点亮了、行没确认"时换句子；satisfied 行在 rowtext 里直接返回。类型注释写着"单点格点亮＝满足该格"，只落实了 missing 这一个方向。另：答题判 satisfied 时整行换成 updatedRow，行上原先点亮的点不保留，只剩这条回答报的点（`hooks/useQuickCheck.ts:557`，读代码推断，未跑）。
出处：`lib/answer-merge.ts:275` `if (status !== "missing" || !clears?.length) return { subElements, cleared: [] };`；`lib/types.ts:300`；`lib/rowtext.ts:43` `if (row.status === "satisfied") return row.rationale;`
③ "子点不门控"写在哪：DESIGN_LAWS 里没有这一条；在 `docs/V1_SPRINT2_SPEC.md:151`（"严格非门控：子点判定只用于 UI 呈现与选题编排，永不改变 verdict"）、判官提示词 `content/criteria/A2.json:136`、`lib/merge.ts:101`。DESIGN_LAWS §七只有"句子与圆点必须说同一件事"（`docs/DESIGN_LAWS.md:201`）。
④ "All confirmed" 弹窗看不看子点：不看。条件：Summary 的 allClear 非空（五格全 satisfied，且没有一行 evidenceSource 是 "answer"）、老师层不挡，在"非全绿→全绿"那一步弹出，正文 all_clear.lead。扫描出来的每一行 evidenceSource 都固定写 "draft"；viewmodel 注释说客户端会在 carry 时改成 "answer"，全仓找不到这段代码。
出处：`lib/submit.ts:233`；`lib/viewmodel.ts:187` `evidenceSource: "draft" as const,`；`lib/celebrate.ts:29`
总结论：确认是 bug（显示层）：绿勾和弹窗那句 "each one has words in your draft behind it"，与空心点在同屏互相矛盾；判定本身按"子点不门控"设计，不受影响。

### 2. 总结页只列最后一次回答
确认是 bug。Summary 只收 span 非空的回答；span 只在那次回答判 satisfied 时才有。Leo 第一次没判满足，不列、没有 Insert into draft，"Copy all as text" 里也没有它。但判第二次 satisfied 时，判官读的是两次回答合在一起（答题 rule_6），第一次的 "google" 正是成立条件之一，却进不了草稿。插入第二条再重扫时看板整盘换成新扫描的报告，"where you will look it up" 那颗点就熄了，勾靠第二条那句话 carry 留住——这正是 Leo 的一实一空（读代码推断，未跑）。
出处：`lib/submit.ts:195` `if (!a.span || a.span.trim().length === 0) continue;`；`hooks/useQuickCheck.ts:534` `span: r.updatedRow?.en.evidenceQuote ?? null,`；`app/api/answer/route.ts:313`

### 3. 模板原字的理由句盖住真正的缺口
按设计（现行规则下必然这样出）；效果上是设计缺口："没写哪类资料""没有自己动手的研究"在 A2 里没有码可报。原因码 `template_echo` 是模型给的 reason_code，不是 DowngradeCause；merge 只核它在本格白名单里就保留（`lib/merge.ts:170-174`）。每格模型只能填一个 reason_code，提示词不给码排序，只说"只差没写时留 null"。Omar 第一行抄的正是判官系统提示词开头引用的标准原句（`lib/ai/prompt.ts:55` 引 `content/criteria/A2.json:15`）。有码以后 merge 不再写 model_uncertain，真缺口那句（`content/feedback/A2.json:10`/`:9`）就不会出。copy 层顺序：短稿 > 开局 > cause > 原因码 > 状态句。cause 优先序表 `lib/types.ts:71` 不含 reason_code；这个码的 rationale_denies 是空表（`content/feedback/A2.json:371`/`:384`）。
出处：`content/criteria/A2.json:133`；`lib/merge.ts:259`；`lib/copy.ts:104` `if (ctx.reasonCode && point.reason_codes) {`

### 4. "What Comes First" 的引文只有 "High"
按设计：satisfied 只要求逐字子串（`lib/merge.ts:31-33`、`:141`），没有最短长度、唯一性；priority 定义让模型"引最关键的那部分"（`content/criteria/A2.json:527`）。代码里没有把短引文扩成整行的逻辑；`lib/rowtext.ts` 只挑理由句，不碰引文。
出处：`lib/merge.ts:141`；`components/ChecklistRow.tsx:129`

### 5. START HERE 的顺序和清单顺序不同
按设计（`lib/priority.ts:20-24`；界面句 "The recommended checkpoint is a priority, not an order."，`content/ui.json:56`）。根格 questions 没满足前一律先推它；之后按权重降序 → missing 先于 uncertain → order。权重：questions/primary/purpose 3，secondary/priority 4。
出处：`lib/priority.ts:53`、`:94`；`content/criteria/A2.json:400`

### 6. "Every checkpoint is confirmed." 下面又让插入再扫
按设计（修复轮 F3，`lib/alldone.ts:4-12`；文案记录 `docs/copy_batches_en.md:215`）。卡片在没有可推的 Start here 时出现；只要有一行靠回答变绿、evidenceSource 还是 "answer"，就追加 `fixnext.all_done_answers_note`。
出处：`components/QuickCheckScreen.tsx:496`、`:132`；`lib/alldone.ts:25`

### 7. 答题判定的输入
按设计（`CLAUDE.md:148-150`；A2 由 `test/prompt-dump.test.ts:268-273` 钉住）。系统提示词：板块 header、标准原句、五格全部 definition、通用规则 1–4、A2 包的 rule_5–rule_10、输出 schema。用户消息：target_checkpoint；本代本格每一次回答各附它所答题目的英文题干 `.en`；本格子点 id（只给 id）；frame 块（A2 为 "none available"）；草稿全文。"Your answer should include:"（in_answer_en）不进判官，只进判完之后另起的"还差"提示调用（`app/api/answer/route.ts:171-189`）。
出处：`app/api/answer/route.ts:64`；`lib/ai/answer.ts:56`；`lib/ai/answer-hint.ts:209`

### 8. 追问"还差"提示只重复子点名
按设计（`lib/answer-copy.ts:62-66`：只许用维度标签拼句，红线 3）。没有任何路径告诉学生"上网查是二手研究、不算自己动手"。primary 能报的码里没有"把查资料当成一手研究"这一类。文案键 `revise.sub_element_partial` / `revise.sub_element_open_only`（`content/ui.json:85`/`:86`）。
出处：`lib/answer-copy.ts:97`、`:120`；`content/criteria/A2.json:145`

### 9. 同一句话扫描和答题判得不一样（Jun）
读代码看不出（推断：模型这次没照定义读）。primary 的定义明写"标成 secondary 也算"（`content/criteria/A2.json:345`），rule_9 写"有这类东西就至少 uncertain"（`:134`）；按字面 Jun 的扫描至少该是 uncertain。可能被那一栏的"二手"标签、"采访或上网"二选一的写法、"可能会"的语气带偏（这里只描述写法，不引那份作业的原句）。答题那边题干本身在问"你自己要做的研究"，回答里也没有"二手"标签和"或上网"。
出处：`content/criteria/A2.json:345`、`:134`、`:142`

### 10. 只有标签、没有做法（Omar）
按设计：A2 没有专门针对"只有一手/二手标签、没有做法"的原因码；"Primary 标题下没有做法不算"只写在定义里（`content/criteria/A2.json:345`）。没码时落到 missing 句 "No research you plan to do yourself was detected."（`content/feedback/A2.json:46`）或 uncertain 句；这次模型填了 template_echo。
出处：`content/criteria/A2.json:133`

### 11. 引文找不到就降级（Kai）
截断和校验都按设计（`lib/limits.ts:1-12`、`lib/merge.ts:31-33`）；Kai 这两格具体哪里没对上，读代码看不出。扫描路由先截成前 4,000 个 UTF-16 码元；规则层、发给模型的 student_text、引文校验、carry 用的都是这同一份截断文本。答题路径不截（`app/api/answer/route.ts:48`），草稿全文发给判官。规范化（`lib/rules/normalize.ts:19-24`）做：弯引号变直、不换行空格变空格、所有空白压成一个空格、整体小写；不做：别的引号/破折号/省略号变体、全角字、零宽字符、模型改掉的错字、模型自己插的分隔符。A2 提示词的示例表格用 " | " 写（`content/criteria/A2.json:139`）；学生表格是制表符分隔时，模型引用插了 " | " 就对不上。跨 4,000 边界的引文：模型看不到后半句，只有它自己补完时才会找不到（读代码推断，未跑）。cause `span_verification_failed`，状态降为 uncertain，文案键 `by_cause.*.span_verification_failed`（`content/feedback/A2.json:15`，中文 `:113`）。
出处：`app/api/analyze/route.ts:40`；`lib/rules/normalize.ts:22` `.replace(/\s+/g, " ")`；`lib/merge.ts:146`

### 12. A1 追问提示四次一字不差
代码不会把标签对调（`app/api/answer/route.ts:249-253`、`lib/ai/answer-schema.ts:98-107`、`lib/answer-copy.ts:93-95`）；那句话就等于"模型报了 linked_to_problem present、consequence 没 present"。判官只拿到 id，没有标签和 note；A1 定义写明"事发时耗的时间、放弃尝试仍算问题本身"（`content/criteria/A1.json:835`），前三条回答可能都被读成事件本身。句子只由标签、这条回答的状态和看板决定，题目不是输入（`lib/answer-copy.ts:83-85`）。扫描后第一题的 targetSubId 记成 null（`hooks/useQuickCheck.ts:429`），不计入预算；linked 每次都报 present 又把连败清零，所以答到第 4 次才停问。（A1 的事，读代码推断，未跑。）
出处：`content/criteria/A1.json:889`、`:896`；`content/questions/A1.json:296`

### 13. 总结页不列只点亮了子点的回答（A1）
确认是 bug，和第 2 条同一个选择逻辑，外加 draft_hint 常驻。
出处：`lib/submit.ts:195`；`components/SubmitReadiness.tsx:230`、`:297`

### 三条旧审查意见
- `lib/orchestration.ts:116`（子点全亮但判定未满足时没有下一步）：不成立。selectQuestion 总会返回一题（`lib/questions.ts:125`），客户端用它替换（`hooks/useQuickCheck.ts:577`）。反过来的风险：A1 没开 fuse_newly_lit_only，回答再报一次已亮的点就清零连败，可能一直问下去（读代码推断，未跑）。
- `lib/rowtext.ts:64`（实心点旁边显示"这种不算"）：成立，但已裁定（架构师 10-18"不算同屏冲突"，`docs/a2_walkthrough.md:27`）、已登记（`docs/a2_after_launch_list.md:7`）；`test/one-dot.test.ts:57` 钉成预期。
- `hooks/useQuickCheck.ts:1261`（保存 effect 挂载时覆盖已存会话）：不成立（只有瞬时写，下一次渲染写回恢复后的 state，`:1262`）。
