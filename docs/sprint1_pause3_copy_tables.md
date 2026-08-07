# 暂停点③ · 文案批审总对照表（V1 Sprint 1）

> ## ✅ 状态：已批准（架构师 + 产品负责人，2026-08-07），附 4 项修订，修订已全部落地
>
> | # | 修订 | 落地位置 |
> |---|---|---|
> | 1 | justification.q01 去口语化 EN/ZH（急救包漏网；E3 微决策就此了结） | `content/questions/A1.json` 1.1.0 → 1.2.0 |
> | 2 | 补 `justification.duplicate_span` 一行（裁定 D 的第二行） | `content/feedback/A1.json` 1.3.0 → 1.3.1 |
> | 3 | `input.final_scan_hint` ZH「誊进」→「抄进」 | `content/ui.zh.json` |
> | 4 | `coherence_mismatch` 从 context.q08 移至 context.q02，q08 标签清空 | §D + `content/questions/A1.json` |
>
> 附带行为后果（披露）：修订 2 使 justification 同-span 降级的解析文案键从
> `justification.reason_codes.restates_problem` 变为 `by_cause.justification.duplicate_span`
> ——cause 优先于 reason_code，而闸门实际检测到的是**同 span**、不是语义复述，故新行更诚实；
> 单测已改断言，并新增一条守住「模型自报 restates_problem 且无 span 重合」时旧文案仍可达。
>
> 表格由脚本从两个分支的内容 JSON 逐键生成（下方为**修订后终态**），无手工遗漏面。

> **性质：阻塞性审批件。** 本表覆盖 sprint-1 分支上全部用户可见文案的变化与新增
> （旧 EN = main 分支 → 新 EN = sprint-1 → ZH 草案），外加 J5 的 40 题 targets 标签映射草案。
> 按验收纪律：本表批准是**合入 main / 部署 / 任何含中文或新文案演示的前置条件**。
> 表格由脚本从两个分支的内容 JSON 逐键生成，无手工遗漏面。
>
> 批注方式：直接指出「key + 改法」即可，我会修改后回填；全部通过则一次合入。
>
> **已预批、无需再审的部分**（列出仅为完整）：J1 `by_cause` 表 12 行中的 11 行为规格终稿
> （SPEC J1.6，经红线+绝对断言双审）；P3 全绿收束 EN/ZH、P5 parked 文案 EN/ZH、P1 截断提示 EN
> 为规格原文。**需要重点审的**：全部 ZH 草案（UI chrome 全量 + Batch 0 急救包 ZH + 感知线 ZH）、
> `context.duplicate_span` 一行（构建者起草）、P6 的 assessor 替换措辞、§D 的标签映射。
>
> A2 语域说明（P7/D2）：EN 存量在 P8 语气清扫后已基本处于 A2 平实语域；本表「未改（已够平实）」
> 即 A2 巡检结论为免改。仅有的仍偏书面/比喻痕迹已在改写列处理或标注。
> 措辞纪律（addendum §8）遵循说明：§8 自荐的替代短语「建议先补」含红线禁词「建议」，
> ZH 一律以「先要补的那个缺口」/「先补」句式实现同一意图，未使用「建议」。

---
## A. UI chrome（content/ui.json → ui.zh.json）

| key | 旧 EN（main） | 新 EN（sprint-1） | ZH 草案 | 状态 |
|---|---|---|---|---|
| integrity.title | Academic integrity | Academic integrity | 学术诚信 | 未改（已够平实） |
| integrity.body | This tool does not generate original ideas or content. It helps you identify gaps in your work and develop your own thinking through structured questions. All content in your assignment must come from your own responses. | This tool does not generate original ideas or content. It helps you identify gaps in your work and develop your own thinking through structured questions. All content in your assignment must come from your own responses. | 这个工具不生成任何原创想法或内容。它帮你找出作业里的缺口，并通过结构化的问题推进你自己的思考。作业中的全部内容都必须来自你自己的回答。 | 未改（已够平实） |
| integrity.positioning | It only asks questions. It never writes for you. Use it, close it, submit your own work. | It only asks questions. It never writes for you. Use it, close it, submit your own work. | 它只提问，不代写。用完就关，交你自己的作业。 | 未改（已够平实） |
| input.heading | Quick Check | Quick Check | 快速检查 | 未改（已够平实） |
| input.label | Your draft | Your draft | 你的草稿 | 未改（已够平实） |
| input.fallback_placeholder | Paste your draft. | Paste your draft. | 把你的草稿粘贴进来。 | 未改（已够平实） |
| input.scan_button | Scan my draft | Scan my draft | 扫描我的草稿 | 未改（已够平实） |
| input.char_limit_note | Reads the first 1,500 characters. | Reads the first 4,000 characters. | 读取前 4,000 个字符。 | 改写 |
| input.truncation_notice | Your paste went past 1,500 characters, so the scan read only the beginning. Scan one section at a time to get a read on all of it. | Your paste went past 4,000 characters, so only the first 4,000 were scanned. Scan one section at a time to get a read on all of it. | 粘贴内容超过了 4,000 字符，本次只扫描了前 4,000 个。分段扫描，才能把整篇都看一遍。 | 改写 |
| scanning.stage_reading | Reading your draft… | Reading your draft… | 正在读你的草稿…… | 未改（已够平实） |
| scanning.stage_checking | Checking 5 checkpoints… | Checking 5 checkpoints… | 正在检查 5 个 checkpoint…… | 未改（已够平实） |
| scanning.stage_preparing | Preparing your checklist… | Preparing your checklist… | 正在准备清单…… | 未改（已够平实） |
| checklist.heading | Checkpoints | Checkpoints | Checkpoint 清单 | 未改（已够平实） |
| checklist.satisfied_heading | Satisfied | Satisfied | 已达成 | 未改（已够平实） |
| checklist.missing_heading | Missing | Missing | 未达成 | 未改（已够平实） |
| checklist.progress_template | {satisfied} of {total} checkpoints complete | {satisfied} of {total} checkpoints complete | {satisfied} 个完成，共 {total} 个 checkpoint | 未改（已够平实） |
| checklist.delta_newly_complete_prefix | Newly complete: | Newly complete: | 本次新完成： | 未改（已够平实） |
| checklist.delta_remaining_template | {count} remaining | {count} remaining | 还剩 {count} 个 | 未改（已够平实） |
| checklist.delta_downgraded_prefix | No longer confirmed after this re-scan: | No longer confirmed after this re-scan: | 这次重扫后不再确认： | 未改（已够平实） |
| checklist.evidence_prefix | From your text: | From your text: | 来自你的草稿： | 未改（已够平实） |
| checklist.evidence_prefix_answer | From your answer: | From your answer: | 来自你的回答： | 未改（已够平实） |
| checklist.skipped_label | Skipped | Skipped | 已跳过 | 未改（已够平实） |
| checklist.skipped_action | Answer it now | Answer it now | 现在回答它 | 未改（已够平实） |
| checklist.rescan_button | Re-scan edited draft | — | — | 移除 |
| checklist.start_over | Start over | Start over | 重新开始 | 未改（已够平实） |
| fixnext.recommend_label | Start here | Start here | 从这里开始 | 未改（已够平实） |
| fixnext.why_label | Why this checkpoint matters | Why this checkpoint matters | 这个 checkpoint 为什么重要 | 未改（已够平实） |
| fixnext.question_label | One question | One question | 一个问题 | 未改（已够平实） |
| fixnext.answer_placeholder | Answer in your own words. | Answer in your own words. | 用你自己的话回答。 | 未改（已够平实） |
| fixnext.fix_button_template | Answer, then re-check {name} (approx. {minutes} min) | Answer, then re-check {name} (approx. {minutes} min) | 回答后重新检查 {name}（约 {minutes} 分钟） | 未改（已够平实） |
| fixnext.choose_different | Choose a different gap | Choose a different gap | 换一个缺口 | 未改（已够平实） |
| fixnext.gap_picker_heading | Open gaps | Open gaps | 未完成的缺口 | 未改（已够平实） |
| fixnext.gap_picker_hint | The recommended gap is a priority, not an order. Working on a different part? Pick another gap. | The recommended gap is a priority, not an order. Working on a different part? Pick another gap. | 推荐只是优先级，不是命令。在改别的部分？挑另一个缺口。 | 未改（已够平实） |
| fixnext.skip_link | Skip this question for now | Skip this question for now | 先跳过这个问题 | 未改（已够平实） |
| fixnext.all_done_title | Nothing left to answer | Nothing left to answer | 没有要回答的了 | 未改（已够平实） |
| fixnext.all_done_body | Every checkpoint is shown in your draft. Open the submit read for the closing view, or re-scan after your next edit. | Every checkpoint is shown in your draft. Open the Summary for the closing view, or run a Final scan after your next edit. | 每个 checkpoint 都已经在你的草稿里成立。打开 Summary 看收尾视图，或者改完草稿后再扫一次。 | 改写 |
| confirmation.continue_button | Back to the checklist | Back to the checklist | 回到清单 | 未改（已够平实） |
| revise.heading | Not confirmed yet | Not confirmed yet | 还没有确认 | 未改（已够平实） |
| revise.generic_body | Your answer was read, and it did not yet show what this checkpoint needs. The row stays open. | Your answer was read, and it did not yet show what this checkpoint needs. The row stays open. | 已读取你的回答，其中还没有显示出这个 checkpoint 需要的内容。这一格保持打开。 | 未改（已够平实） |
| revise.degraded_body | AI checking is unavailable right now, so this answer could not be confirmed either way. The checkpoint stays open — run the scan again later. | AI checking is unavailable right now, so this answer could not be confirmed either way. The checkpoint stays open — run the scan again later. | AI 检查暂时不可用，这个回答无法被确认，也不会被否定。这一格保持打开——稍后再扫描一次。 | 未改（已够平实） |
| revise.action | Revise your draft and re-scan | Revise your draft and re-scan | 改草稿，然后重新扫描 | 未改（已够平实） |
| revise.try_next | Answer the next question | Answer the next question | 回答下一个问题 | 未改（已够平实） |
| revise.ladder_note | The questions for this checkpoint get more focused as you go. | The questions for this checkpoint get more focused as you go. | 这一格的问题会越问越具体。 | 未改（已够平实） |
| low_information.title | Not much to read yet | Not much to read yet | 内容还不够读 | 未改（已够平实） |
| low_information.body | The scan needs a little more text than this to say anything useful. It found the first gap below — answer the question, then paste a fuller draft when you have one. | The scan needs a little more text than this to say anything useful. It found the first gap below — answer the question, then paste a fuller draft when you have one. | 扫描需要比这多一点的文字才能给出有用的判断。下面是它找到的第一个缺口——先回答问题，等草稿更完整了再粘贴进来。 | 未改（已够平实） |
| degraded.banner_title | AI checking is unavailable right now | AI checking is unavailable right now | AI 检查暂时不可用 | 未改（已够平实） |
| degraded.banner_body | This scan used rule-based detection only. Rules can spot what is clearly absent, and cannot confirm what is present — so no checkpoint is marked satisfied in this mode, rather than guessing. | This scan used rule-based detection only. Rules can spot what is clearly absent, and cannot confirm what is present — so no checkpoint is marked satisfied in this mode, rather than guessing. | 本次扫描只用了规则检测。规则能发现明显缺失的部分，但无法确认已写出的部分——所以这个模式下不会有 checkpoint 被标为已达成，而不是去猜。 | 未改（已够平实） |
| submit.entry_button | Can I submit? | Summary | Summary | 改写 |
| submit.back_button | Back to Quick Check | Back to Quick Check | 返回快速检查 | 未改（已够平实） |
| submit.title | Before you submit | Summary | Summary | 改写 |
| submit.framing | A structural read of your draft: what is shown, and how the assessor is likely to experience what is not. It never predicts outcomes — that judgment belongs to your assessor. | — | — | 移除 |
| submit.shown_heading | Shown in your draft | — | — | 移除 |
| submit.open_heading | What the assessor meets first | What is still open | 还没有着落的部分 | 改写 |
| submit.skipped_note | You chose to set this one aside. | You chose to set this one aside. | 你选择先把这一格放在一边。 | 未改（已够平实） |
| submit.stronger_template | If you want it stronger before submitting: {name} is the gap to work on first. | If you want it stronger before submitting: {name} is the gap to work on first. | 想在提交前更扎实：{name} 是先要补的那个缺口。 | 未改（已够平实） |
| submit.all_clear | Every checkpoint is shown in your draft. Nothing this tool checks stands between you and submitting — read it once more with your own eyes, then hand it in. | All five checkpoints are covered. Each of them now has something standing behind it. Read your draft once more, then hand it in. | 五个 checkpoint 都有着落了。每一项背后现在都有支撑。自己再通读一遍，然后交上去。 | 改写 |
| submit.answers_heading | Your answers from this session | Your answers from this session | 本次会话中你的回答 | 未改（已够平实） |
| submit.answers_note | Your own words from this session — just the part that carried each checkpoint, exactly as you typed it. Weave them into your draft yourself. | Your own words from this session, exactly as you typed them. The highlighted part is what carried the checkpoint. Weave them into your draft yourself. | 这些是你自己的原话，一字未改。高亮部分是承载 checkpoint 的句子。请你自己把它们织进草稿。 | 改写 |
| submit.copy_button | Copy all as text | Copy all as text | 复制全部文本 | 未改（已够平实） |
| submit.copied_note | Copied. | Copied. | 已复制。 | 未改（已够平实） |
| skip_dialog.title_template | Skip {name}? | Skip {name}? | 跳过 {name}？ | 未改（已够平实） |
| skip_dialog.consequence_intro | Setting it aside means: | Setting it aside means: | 把它放在一边意味着： | 未改（已够平实） |
| skip_dialog.consequences[0] | It stays on your checklist as skipped, in orange. | It stays on your checklist as skipped, in orange. | 它会以橙色的已跳过状态留在清单上。 | 未改（已够平实） |
| skip_dialog.consequences[1] | Re-scans keep treating it as not shown until your draft covers it. | Re-scans keep treating it as not shown until your draft covers it. | 在草稿覆盖它之前，重新扫描会继续把它当作未展示。 | 未改（已够平实） |
| skip_dialog.consequences[2] | The submit read will show it as a gap the assessor meets. | The Summary will show it as a gap still open. | Summary 会把它显示为一个还打开着的缺口。 | 改写 |
| skip_dialog.keep_button | Keep answering | Keep answering | 继续回答 | 未改（已够平实） |
| skip_dialog.confirm_button | Skip it | Skip it | 跳过它 | 未改（已够平实） |
| errors.title | Something broke on our side | Something broke on our side | 我们这边出了问题 | 未改（已够平实） |
| errors.body | Your draft stays in this browser. Start over and run the scan again. | Your draft stays in this browser. Start over and run the scan again. | 你的草稿还在这个浏览器里。重新开始并再次运行扫描。 | 未改（已够平实） |
| errors.restart_button | Start over | Start over | 重新开始 | 未改（已够平实） |
| errors.scan_failed | The scan did not come back. Your draft is untouched — run it again. | The scan did not come back. Your draft is untouched — run it again. | 扫描没有返回。你的草稿原样保留——再运行一次。 | 未改（已够平实） |
| errors.answer_failed | Your answer did not go through. It is still in the box — send it again. | Your answer did not go through. It is still in the box — send it again. | 你的回答没有发出去。它还在输入框里——再发送一次。 | 未改（已够平实） |
| footer.session_note | Nothing you paste here is stored on a server. Your session lives in this browser tab and is gone when you close it. | Nothing you paste here is stored on a server. Your session lives in this browser tab and is gone when you close it. | 你粘贴的内容不会存储到任何服务器。会话只存在于这个浏览器标签页里，关闭即消失。 | 未改（已够平实） |
| input.genre_note | — | Any of these is fine — it all counts as Criterion A writing. | 以上哪种都行——都算 Criterion A 的写作。 | 新增 |
| input.final_scan_hint | — | Copy your answers from the Summary into your draft above, then scan the new version. | 把 Summary 里你的回答抄进上面的草稿，然后扫描新版本。 | 新增 |
| parked.body | — | This one may need to be worked out in your draft rather than in a quick answer. It stays open on your checklist. | 这一格可能需要回到草稿里补，而不是在快问快答里解决。它会留在清单上。 | 新增 |
| parked.skip_button | — | Skip for now | 先跳过这格 | 新增 |
| parked.summary_button | — | Go to Summary | 去 Summary | 新增 |
| submit.map_heading | — | Your draft as a map | 草稿的结构图 | 新增 |
| submit.final_scan_button | — | Final scan | 最终扫描 | 新增 |
| footer.based_on | — | Based on the official MYP Design Criterion A, plus your school's project brief where provided. | 基于官方 MYP Design Criterion A，以及你学校提供的项目任务书（如有配置）。 | 新增 |
| footer.about_standards_label | — | About the standards | 关于标准 | 新增 |

## B. 判定/反馈文案（content/feedback/A1.json — 仅列有变化或新增的键）

| key | 旧（main） | 新（sprint-1） | 状态 |
|---|---|---|---|
| rationale.en.evidence.reason_codes.unsourced_claim.quantified | A quantified claim was detected, but no source for it was detected — no survey, measurement, or photograph the assessor could verify. Numbers without a traceable origin do not function as evidence. | A quantified claim was detected, but no source for it was detected — no survey, measurement, or photograph that anyone could check. Numbers without a traceable origin do not function as evidence. | 改写 |
| confirmation.en.persona | ✅  User Persona satisfied<br>You have moved from naming a group to describing a particular person, with attributes that constrain what gets made.<br>This corresponds to the "specified client or target audience" in the A1 strand — the assessor needs a user defined tightly enough that every later design decision can be traced back to them. | ✅  User Persona satisfied<br>You have moved from naming a group to describing a particular person, with attributes that constrain what gets made.<br>This corresponds to the "specified client or target audience" in the A1 strand — the criterion asks for a user defined tightly enough that every later design decision can be traced back to them. | 改写 |
| confirmation.en.problem | ✅  Problem Statement satisfied<br>You are now stating what fails in the situation as it exists, rather than stating what you intend to build.<br>This corresponds to the "need for a solution" in A1 — the assessor needs to see that the need exists before the solution does, and that the need belongs to the user rather than to the designer. | ✅  Problem Statement satisfied<br>You are now stating what fails in the situation as it exists, rather than stating what you intend to build.<br>This corresponds to the "need for a solution" in A1 — the criterion asks to see that the need exists before the solution does, and that the need belongs to the user rather than to the designer. | 改写 |
| confirmation.en.context | ✅  Context satisfied<br>You have placed the user inside a specific moment — where they are, what they are doing, and when the difficulty appears.<br>This corresponds to the situational half of explaining the need in A1 — the assessor needs the problem to occur under real conditions, because those conditions are what the design specification will later be tested against. | ✅  Context satisfied<br>You have placed the user inside a specific moment — where they are, what they are doing, and when the difficulty appears.<br>This corresponds to the situational half of explaining the need in A1 — the criterion asks for a problem that occurs under real conditions, because those conditions are what the design specification will later be tested against. | 改写 |
| confirmation.en.justification | ✅  Justification satisfied<br>You are now not only describing the problem, but explaining why it is worth solving.<br>This corresponds to the "judgment of problem importance," which assessors care most about in A1 — the assessor needs to see that you understand not only "there is this problem," but "why this problem matters." | ✅  Justification satisfied<br>You are now not only describing the problem, but explaining why it is worth solving.<br>This corresponds to the "judgment of problem importance," the part A1 cares most about — showing that you understand not only "there is this problem," but "why this problem matters." | 改写 |
| confirmation.en.evidence | ✅  Evidence satisfied<br>You are now supporting the need with something beyond your own assertion — what was observed, counted, or reported by other people.<br>This corresponds to the "justify" half of the A1 strand — the assessor needs a need that is demonstrated rather than claimed, which is why primary observation and sourced figures are treated as the strongest support at this stage. | ✅  Evidence satisfied<br>You are now supporting the need with something beyond your own assertion — what was observed, counted, or reported by other people.<br>This corresponds to the "justify" half of the A1 strand — a need that is demonstrated rather than claimed, which is why primary observation and sourced figures are treated as the strongest support at this stage. | 改写 |
| confirmation.zh.persona | ✅  用户画像 已达成<br>你已经从点出一个群体，走到了描述一个具体的人，并给出了会约束成品形态的特征。<br>这对应 A1 条目中的「特定客户或目标受众」——评估者需要一个足够明确的使用者，明确到后续每一个设计决定都能追溯回他身上。 | ✅  用户画像 已达成<br>你已经从点出一个群体，走到了描述一个具体的人，并给出了会约束成品形态的特征。<br>这对应 A1 条目中的「特定客户或目标受众」——这条标准要求一个足够明确的使用者，明确到后续每一个设计决定都能追溯回他身上。 | 改写 |
| confirmation.zh.problem | ✅  问题陈述 已达成<br>你现在陈述的是现有处境中什么正在失效，而不是你打算做出什么。<br>这对应 A1 中的「解决问题的必要性」——评估者需要看到需求先于方案存在，并且这个需求属于使用者，而不属于设计者。 | ✅  问题陈述 已达成<br>你现在陈述的是现有处境中什么正在失效，而不是你打算做出什么。<br>这对应 A1 中的「解决问题的必要性」——这条标准要求需求先于方案存在，并且这个需求属于使用者，而不属于设计者。 | 改写 |
| confirmation.zh.context | ✅  使用情境 已达成<br>你把使用者放进了一个具体时刻——他身在何处、正在做什么、困难在何时浮现。<br>这对应 A1 中说明需求的情境部分——评估者需要问题发生在真实条件之下，因为后续的设计规格正是要放回这些条件里去检验。 | ✅  使用情境 已达成<br>你把使用者放进了一个具体时刻——他身在何处、正在做什么、困难在何时浮现。<br>这对应 A1 中说明需求的情境部分——这条标准要求问题发生在真实条件之下，因为后续的设计规格正是要放回这些条件里去检验。 | 改写 |
| confirmation.zh.justification | ✅  必要性论证 已达成<br>你现在不只是在描述问题，而是在说明它为什么值得被解决。<br>这对应评估者在 A1 中最看重的「对问题重要性的判断」——评估者需要看到你理解的不只是「存在这个问题」，还有「这个问题为什么重要」。 | ✅  必要性论证 已达成<br>你现在不只是在描述问题，而是在说明它为什么值得被解决。<br>这对应 A1 中分量最重的「对问题重要性的判断」——展示出你理解的不只是「存在这个问题」，还有「这个问题为什么重要」。 | 改写 |
| confirmation.zh.evidence | ✅  支持性证据 已达成<br>你现在用自己断言之外的东西支撑这个需求——被观察到的、被计数的，或者由他人转述的内容。<br>这对应 A1 条目中「论证」的那一半——评估者需要一个被展示出来的需求，而不是一个被宣称的需求，这也是一手观察和有出处的数字在这个阶段被看作最有力支撑的原因。 | ✅  支持性证据 已达成<br>你现在用自己断言之外的东西支撑这个需求——被观察到的、被计数的，或者由他人转述的内容。<br>这对应 A1 条目中「论证」的那一半——一个被展示出来的需求，而不是一个被宣称的需求，这也是一手观察和有出处的数字在这个阶段被看作最有力支撑的原因。 | 改写 |
| rationale.en.by_cause.justification.anchor_missing | — | Reasoning about why solving this matters was detected, but the problem it argues for is not stated in this text. | 新增 |
| rationale.en.by_cause.justification.anchor_unconfirmed | — | Reasoning about why solving this matters was detected, but the problem it argues for was not confirmed in this text. | 新增 |
| rationale.en.by_cause.justification.model_uncertain | — | Reasoning about why this matters was detected, but could not be confirmed from the text alone. | 新增 |
| rationale.en.by_cause.*.span_verification_failed | — | The sentence this judgment relied on was not found in your text, so this checkpoint is held as not confirmed. | 新增 |
| rationale.en.by_cause.problem.label_domain | — | A difficulty was detected inside a list of persona details. A problem statement of its own was not detected outside that list. | 新增 |
| rationale.en.by_cause.evidence.benefit_source_only | — | A source was detected, but it supports why solving this matters — it was not read here as showing that the problem itself is happening. | 新增 |
| rationale.en.by_cause.evidence.artifact_reference | — | A reference to a photo or attachment was detected, but the item itself is not in the scanned text, so it cannot be checked here. | 新增 |
| rationale.en.by_cause.context.artifact_reference | — | A photo or attachment was pointed to as the setting, but the item itself is not in the scanned text, so it cannot be checked here. | 新增 |
| rationale.en.by_cause.context.coherence_mismatch | — | A situation was detected, but it describes a different matter from the problem stated in your text. | 新增 |
| rationale.en.by_cause.evidence.coherence_mismatch | — | A source was detected, but it concerns a different matter from the problem stated in your text. | 新增 |
| rationale.en.by_cause.justification.coherence_mismatch | — | A consequence was detected, but it follows from a different matter from the problem stated in your text. | 新增 |
| rationale.en.by_cause.context.duplicate_span | — | The words carrying the situation are the same words that describe the user, so a separate moment of use was not confirmed. | 新增 |
| rationale.en.by_cause.justification.duplicate_span | — | The words carrying the reason are the same words that state the problem, so why it matters was not confirmed on its own. | 新增 |
| rationale.zh.by_cause.justification.anchor_missing | — | 检测到了「为什么值得解决」的论证，但这段文字里没有它所论证的那个问题。 | 新增 |
| rationale.zh.by_cause.justification.anchor_unconfirmed | — | 检测到了「为什么值得解决」的论证，但它所论证的那个问题在这段文字里还没有被确认。 | 新增 |
| rationale.zh.by_cause.justification.model_uncertain | — | 检测到了「为什么值得解决」的论证，但仅凭这段文字还无法确认。 | 新增 |
| rationale.zh.by_cause.*.span_verification_failed | — | 本次判断所依据的句子没有在你的文字里找到，此项按「未确认」处理。 | 新增 |
| rationale.zh.by_cause.problem.label_domain | — | 在 persona 卡的列表里检测到了一个困难；在列表之外没有检测到一条独立的问题陈述。 | 新增 |
| rationale.zh.by_cause.evidence.benefit_source_only | — | 检测到了一个来源，但它支撑的是「为什么值得解决」，这里没有把它读作「这个问题正在发生」的证明。 | 新增 |
| rationale.zh.by_cause.evidence.artifact_reference | — | 检测到了对照片或附件的引用，但它本身不在这次扫描的文字里，这里无法核实它的内容。 | 新增 |
| rationale.zh.by_cause.context.artifact_reference | — | 情境指向了一张照片或附件，但它本身不在这次扫描的文字里，这里无法核实它的内容。 | 新增 |
| rationale.zh.by_cause.context.coherence_mismatch | — | 检测到了一个情境，但它描述的与你文中陈述的问题不是同一件事。 | 新增 |
| rationale.zh.by_cause.evidence.coherence_mismatch | — | 检测到了一个来源，但它讲的不是你文中陈述的那个问题。 | 新增 |
| rationale.zh.by_cause.justification.coherence_mismatch | — | 检测到了一个后果，但它源自的并不是你文中陈述的那个问题。 | 新增 |
| rationale.zh.by_cause.context.duplicate_span | — | 承载情境的这段话，和描述使用者的是同一段话；一个独立的使用时刻还没有被确认。 | 新增 |
| rationale.zh.by_cause.justification.duplicate_span | — | 承载理由的这段话，和陈述问题的是同一段话；「为什么值得解决」还没有被单独确认。 | 新增 |

## C. Criterion 展示层（content/criteria/A1.json — 仅列有变化的键）

| key | 旧（main） | 新（sprint-1） | 状态 |
|---|---|---|---|
| justification.why_it_matters_en | This is where the assessor judges whether you understand why the problem matters, not only that it exists. | This checkpoint is about whether you understand why the problem matters, not only that it exists. | 改写 |
| justification.why_it_matters_zh | 评估者在这里判断的是你是否理解问题为什么重要，而不只是它存在。 | 这一项看的是你是否理解问题为什么重要，而不只是它存在。 | 改写 |
| evidence.why_it_matters_zh | 被展示出来的需求和被宣称的需求，在评估者眼里是两回事。 | 被展示出来的需求和被宣称的需求，读起来是两回事。 | 改写 |

> 统计：UI 键 82（含新增/移除）；feedback 变化键 37；criteria 变化键 3。问题库 40 题文本本冲刺未改（v1.1.0 已批），仅待批 targets 标签映射（见 §D）。

---

## D. J5 · 40 题 targets 标签映射（**已批准并写入** `content/questions/A1.json` v1.2.0）

词表（reason_code / cause / sub-element）：`no_distinguishing_attribute, universal_audience, solution_as_problem, attribute_wish, restates_cause, restates_problem, unsourced_claim, self_rating, benefit_source_only, no_situation, no_stakes, context_is_persona_attribute, label_domain, artifact_reference, coherence_mismatch`。
未标注 = 只走梯子。标注从紧：只给「这道题正面回应该失败原因」的映射，宁缺毋滥。
运行时今天能产生的标签是 reason_code 与 cause；sub-element 标签（no_situation/no_stakes/…）为前瞻词表，
待未来判定通道产出后自动生效——本表仍先标好。

| 题 | 题干（EN） | targets |
|---|---|---|
| persona.q01 | Who's this for — who actually ends up using it? | universal_audience |
| persona.q02 | If I've never met this person, how would you describe them to me? | no_distinguishing_attribute |
| persona.q03 | How old are they, what do they do all day — what's their life like? | no_distinguishing_attribute |
| persona.q04 | Picture the hours they'd actually be using it — where are they spending that time? | — |
| persona.q05 | How do they get by right now — what do they already use or do? | — |
| persona.q06 | When they're choosing one of these, what matters most to them? | — |
| persona.q07 | Plenty of people might use the same thing — what makes your person different from them? | no_distinguishing_attribute, universal_audience |
| persona.q08 | Be honest — when you wrote this, whose face was in your head, and how do you know them? | universal_audience |
| problem.q01 | So for this person, what's not working right now? | solution_as_problem |
| problem.q02 | Forget what you're planning to make for a second — what happens today, as things are? | solution_as_problem, attribute_wish |
| problem.q03 | Out of all of it, which part is hardest for them? | — |
| problem.q04 | When it gets in their way, what do they end up doing to get around it? | — |
| problem.q05 | Think back — when did you first notice this, and what were you looking at right then? | — |
| problem.q06 | Finish this out loud: "The problem is that…" — how does it end? | solution_as_problem, label_domain |
| problem.q07 | Pin it down for me — what exactly goes wrong, and at what moment? | label_domain |
| problem.q08 | If someone said "that's just a generic complaint", how would you show them it's sharper than that? | attribute_wish |
| context.q01 | Where does this actually happen? | no_situation |
| context.q02 | The moment it goes wrong — what are they in the middle of doing? | no_situation, context_is_persona_attribute, **coherence_mismatch**（修订 4） |
| context.q03 | When does this usually hit — what time of day, and how often? | no_situation |
| context.q04 | Right then, what else is going on around them? | — |
| context.q05 | If I were standing next to them when this happens, what would I see? | context_is_persona_attribute |
| context.q06 | Each time it happens, how long does it drag on? | — |
| context.q07 | Who else is around when this happens? | — |
| context.q08 | What has to line up around them for this to even happen? | —（修订 4 清空：q08 问的是前置条件，不对症） |
| justification.q01 | Why is this worth solving at all?（修订 1 去口语化） | no_stakes |
| justification.q02 | If nothing changes, what happens to them? | restates_cause, no_stakes |
| justification.q03 | What is this costing them — time, energy, comfort, something else? | restates_problem |
| justification.q04 | Say this keeps happening every day — what does that start to do to them? | restates_cause |
| justification.q05 | When they're stuck with this, who else feels it? | — |
| justification.q06 | Imagine it's just gone tomorrow — what changes in their day? | restates_problem |
| justification.q07 | They've got other problems too — why does this one jump the queue? | — |
| justification.q08 | Someone says "that's too small to bother with" — what do you say back? | no_stakes |
| evidence.q01 | How do you know this is real, and not just a feeling? | unsourced_claim |
| evidence.q02 | Who's told you about this — and what exactly did they say? | unsourced_claim |
| evidence.q03 | What have you seen with your own eyes, and when was that? | benefit_source_only |
| evidence.q04 | How many people have you actually watched or talked to about this? | unsourced_claim, benefit_source_only |
| evidence.q05 | When you looked beyond your own experience, what did you find? | — |
| evidence.q06 | If you had to photograph this to show someone, what would you aim the camera at? | artifact_reference |
| evidence.q07 | What numbers could you put on it — how often, how bad? | self_rating, unsourced_claim |
| evidence.q08 | Picture the biggest doubter you know — what would they need to see before they believed you? | self_rating |

映射理由（抽样）：benefit_source_only 的缺口是「来源只证明值得解决、不证明问题发生」——
对症的追问是把学生推回一手观察（q03/q04）；artifact_reference 的缺口是「照片在文外不可核实」——
q06 恰好让学生把照片里的事实写成文字；label_domain 的缺口是「困难躺在 persona 卡里、没有独立陈述」——
q06/q07 逼出一条完整的问题陈述句。

## E. 附注

1. **移除键**：`checklist.rescan_button`（P2 规格明令移除）；`submit.framing`、`submit.shown_heading`
   （P3 四区结构删除 boilerplate；绿色状态由结构导图承载）。
2. **feedback §B 中的多数「改写」行**是 Batch 0 急救包（检测式诚实化）与 P6 assessor 替换；
   `by_cause.*` 全部行是 J1 新增（11 行规格终稿 + 1 行 `context.duplicate_span` 构建者起草）。
3. **问题库 40 题文本零改动**（v1.1.0 已批）；本冲刺只新增 §D 的标签，批准前不落 JSON。
4. ZH 草案全部通过红线扫描（禁词表 EN+ZH，`npm test` 门禁）；
   `ui.zh.json` 与 `ui.json` 共用同一 zod schema，缺键会在构建期失败。
