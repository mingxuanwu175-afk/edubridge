# 中文文案批次（执行者逐字落地的唯一来源）

**状态标记**
- **已批**：产品负责人逐字看过说"可以"。
- **已授权落地，上线后统一审**：产品负责人 2026-09-25 裁定「你写完 所有写完上线后我统一看 就按照现在的改后的来写」——按第一批放行的口径写完就落地，他上线后一次看完。
- 两种都逐字取用；撞红线或与代码行为不符就停手上报。每批一笔提交，`declared-changes` 登记。全部批次都已过 `lib/redlines.ts` 的 `redlineHits()`（架构师用临时 instrument 跑过，每次塞一个禁词确认它会咬，跑完已删）。
- 英文版：所有批次的英文由架构师另出一份 `copy_batches_en.md`，中文先落。

---

## 第一批 · 老师层界面（`content/ui.zh.json` › `teacher`）——**已批 2026-09-25**

产品负责人原话：「可以 我觉得你给我发的这个md里面写的还行」。不动的 6 键：`heading`、`check_yourself`、`checking`、`whole_piece`、`answer_button`、`answer_submit`。

| 键 | 新文案（逐字） |
|---|---|
| `failed` | 老师的要求这次没能检查，绿勾不受影响。再扫描一次。 |
| `too_short` | 草稿不够 25 个字（英文 25 个词），还没检查老师的要求。写够了再扫描一次。 |
| `legend_green` | 绿勾：官方标准的要求，已确认（是这个工具的判断，不是老师的）。 |
| `legend_blue_tick` | 蓝勾：老师的要求，已确认。 |
| `legend_blue_ring` | 蓝圈：老师的要求，还没确认。 |
| `legend_dashed` | 虚线框：这个工具看不到的要求（图片这一类），你自己核对。 |
| `all_clear_insert` | 老师的要求还有没确认的：蓝圈的还没确认，虚线框的你自己核对。 |
| `answer_not_confirmed` | 这一项还没确认。再答一次，或者写进草稿。 |
| `answer_exhausted` | 这一项这轮不再问了。写进草稿再扫描一次，照样能确认。 |
| `answer_failed` | 这次没检查成。再提交一次。 |
| `progress_template` | 已确认 {met} 项，共 {total} 项老师要求（虚线框的不算） |
| `all_clear_insert_confirmed` | 老师的要求都确认了。虚线框的你自己核对。 |
| `all_clear_insert_answers` | 老师的要求都确认了，有几项只在你的回答里，把回答插进草稿。虚线框的你自己核对。 |

落地注意：`too_short` 里的 25 与 `criteria.detection_policy.short_input_bypass.token_threshold` 对应，加一条测试钉住两者一致。

---

## 第二批 · 选择器、答完之后、总结页、出处——**已授权落地，上线后统一审**

`content/ui.zh.json`：

| 键 | 新文案（逐字） |
|---|---|
| `selector.official_item` | MYP Design 评估标准（一直开着，不用选） |
| `selector.choose_school_first` | 先选学校，再选老师 |
| `selector.teacher_none` | 不选老师，只按官方标准检查 |
| `selector.no_pack` | 这位老师在这一部分没有额外要求，这次只按官方标准检查。 |
| `fixnext.all_done_body` | 检查点都确认了。 |
| `fixnext.all_done_answers_note` | 有几个是靠回答确认的，回答还不在草稿里。打开总结，点「插入草稿」，再点「{scan}」。 |
| `fixnext.all_done_teacher_title` | 官方的题问完了，老师的要求还有题 |
| `submit.draft_hint` | 在这里改草稿，改完重新扫描。「插入草稿」把回答原样另起一段，放在你光标那一行的下面；没点过框就放在最后。 |
| `submit.answers_pending_template` | {names}：靠回答确认的，草稿里还没有。把回答插进草稿，再扫描一次。 |
| `submit.draft_too_long` | 草稿超过 4,000 个字符了。只扫描前 4,000 个，后面的不检查，插在末尾的回答也不检查。 |
| `submit.copy_failed` | 这个浏览器复制不了。自己选中文字复制。 |
| `submit.stronger_template` | 交之前还想改的话，先补 {name}。 |
| `checklist.delta_downgraded_prefix` | 上次确认了、这次没确认的： |

`content/criteria/A1.json` › `display`：

| 键 | 新文案（逐字） |
|---|---|
| `subtitle_zh` | 为一个特定的使用者或人群，说明并论证为什么需要解决某个问题。 |
| `provenance_zh` | 检查点的措辞译自官方 MYP Design 评估标准 A 的第一条。 |
| `provenance_teacher_zh` | 绿勾看官方标准（这个工具的判断），蓝勾看你老师的要求。 |
| `based_on_teacher_zh` | 依据官方 MYP Design 评估标准 A，加上你老师的要求。 |

老师包 `content/tasks/xcl/g9-lighting/A1.json`，quote 一条（产品负责人 2026-09-25 裁定「补」，字由架构师按他的路数写）：

| 键 | 新文案（逐字） |
|---|---|
| `items[quote].label_zh` | 引用一两句使用者说的话（加引号或标明是使用者说的），意思要来自老师提供的学生调查结果中大家自己写的回答。 |
| `items[quote].question.in_answer_zh` | 同上 |

不动：`selector` 其余 11 键、老师显示名（老师包不拆，不动）、`fixnext.all_done_title`、`all_done_set_aside_*`、`fix_button_template`、`submit.english_reminder`、`checklist.start_over_note`、`based_on_zh`。

---

## 第三批 · 诚信框、状态词、"为什么重要"、全绿收尾、确认语——**已授权落地，上线后统一审**

`content/ui.zh.json`：

| 键 | 新文案（逐字） |
|---|---|
| `integrity.body` | 这个工具不替你想点子，也不替你写。它找出作业里缺的部分，一次问你一个问题，让你自己想清楚。作业里的每一句都要来自你自己的回答。 |
| `input.genre_note` | Problem Statement、persona、design brief，贴哪种都行，都算 Criterion A 的作业。 |

`content/criteria/A1.json`：

| 键 | 新文案（逐字） |
|---|---|
| `internal_states.display_label_zh.uncertain` | 完成了一部分 |
| `internal_states.display_label_zh.missing` | 还没找到 |
| `checkpoints[persona].why_it_matters_zh` | 先定下使用者是谁，后面的问题、情境、证据才知道是在说谁。 |
| `checkpoints[problem].why_it_matters_zh` | 问题写清楚了，设计才知道要解决什么。 |
| `checkpoints[context].why_it_matters_zh` | 后面做出来的东西要放回问题发生的场合去试，所以要写清在哪儿、什么时候。 |
| `checkpoints[justification].why_it_matters_zh` | 光说有这个问题不够，还要说清它为什么值得解决。 |

不动：`display_label_zh.satisfied`（已完成）、`checkpoints[evidence].why_it_matters_zh`、`integrity.positioning`。

`content/feedback/A1.json`（确认语三行：第一行格式照旧 `✅  名称 已完成`，注意"已达成"改成"已完成"，和状态词一致；`⏎` 表示换行）：

| 键 | 新文案（逐字） |
|---|---|
| `all_clear.zh.lead` | 五个检查点都确认了，每一项在草稿里都有对应的话。 |
| `confirmation.zh.persona` | ✅  用户画像 已完成⏎你写出了使用者是谁，还有使用者的特征。⏎标准要使用者写得具体，因为后面每个设计决定都要对着这个人来做。 |
| `confirmation.zh.problem` | ✅  问题陈述 已完成⏎你写出了现在哪件事出了问题，也写出了这事落在使用者身上。⏎标准要先有问题再有方案，而且问题是使用者的，不是你的。 |
| `confirmation.zh.context` | ✅  使用情境 已完成⏎你写出了问题发生的场合：在哪儿，或者什么时候。⏎后面做出来的东西要放回这个场合去试，所以标准要这一格。 |
| `confirmation.zh.justification` | ✅  必要性论证 已完成⏎你写出了这个问题不解决会付出的代价，而且这些代价确实是这个问题造成的。⏎标准要的不只是"有这个问题"，还有"它为什么值得解决"。 |
| `confirmation.zh.evidence` | ✅  支持性证据 已完成⏎你拿出了别人能核实的来源，而且它显示问题正在发生。⏎光说有需求不算，拿出证据才算。 |

不动：`all_clear.zh.close`。

---

## 第四批 · 判定理由 47 句 ＋ 总结页感知线 5 句——**已授权落地，上线后统一审**

写法：只说这次扫描检测到了什么、没能确认什么；不断言学生写了或没写什么；不是问句。10 句现在走不到的（`*.uncertain.anchor_*`、`restates_problem`）按既有裁定保留原文不动。

`content/feedback/A1.json` › `rationale.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `by_cause.justification.anchor_missing` | 检测到了为什么值得解决的说法，但没找到它说的是哪个问题。 |
| `by_cause.justification.anchor_unconfirmed` | 检测到了为什么值得解决的说法，但它说的那个问题还没确认。 |
| `by_cause.persona.model_uncertain` | 提到了可能是使用者的人，但这次扫描没能确认是一个具体的人或人群。 |
| `by_cause.problem.model_uncertain` | 检测到了一个困难，但这次扫描没能确认是哪件事出了问题、发生在谁身上。 |
| `by_cause.context.model_uncertain` | 检测到了一个场合，但这次扫描没能确认它就是问题发生的场合。 |
| `by_cause.evidence.model_uncertain` | 检测到了可能算证据的东西，但这次扫描没能确认它显示问题正在发生。 |
| `by_cause.justification.model_uncertain` | 检测到了为什么值得解决的说法，但光凭这段文字没能确认。 |
| `by_cause.*.span_verification_failed` | 这次判断引用的那句话在你的文字里没找到，这一项按没确认算。 |
| `by_cause.problem.label_domain` | 困难只出现在人物卡的列表里，列表外没找到单独的问题陈述。 |
| `by_cause.evidence.benefit_source_only` | 检测到了一个来源，但它说的是为什么值得解决，不是问题正在发生。 |
| `by_cause.evidence.artifact_reference` | 文字里提到了照片或附件，但照片本身不在扫描的文字里，没法核实。 |
| `by_cause.context.artifact_reference` | 场合是用照片或附件说明的，但照片本身不在扫描的文字里，没法核实。 |
| `by_cause.context.coherence_mismatch` | 检测到了一个场合，但它说的不是文中那个问题。 |
| `by_cause.evidence.coherence_mismatch` | 检测到了一个来源，但它说的不是文中那个问题。 |
| `by_cause.justification.coherence_mismatch` | 检测到了一个后果，但它不是文中那个问题引出来的。 |
| `by_cause.context.duplicate_span` | 说场合的那句话和介绍使用者的是同一句，没有单独写出使用的时刻。 |
| `by_cause.justification.duplicate_span` | 说理由的那句话和陈述问题的是同一句，没有单独写出为什么值得解决。 |
| `by_cause.answer.evidence.artifact_reference` | 回答里提到了照片或附件，这里只能读文字，没法核实。 |
| `by_cause.answer.context.artifact_reference` | 回答里的场合是用照片或附件说明的，这里只能读文字，没法核实。 |
| `by_cause.answer.shared.span_verification_failed` | 这次判断引用的那句话在你这条回答里没找到，这一项按没确认算。 |
| `by_cause.persona.elements_unlinked` | 分别检测到了一个人和一个特征，但这次扫描没能确认说的是同一个使用者。 |
| `by_cause.problem.elements_unlinked` | 分别检测到了一个困难和一个使用者，但这次扫描没能确认这个困难是这个使用者的。 |
| `by_cause.context.elements_unlinked` | 分别检测到了地点和时间，但这次扫描没能确认是同一个使用的时刻。 |
| `by_cause.justification.elements_unlinked` | 分别检测到了一个后果和那个问题，但这次扫描没能确认后果是这个问题引出来的。 |
| `by_cause.evidence.elements_unlinked` | 分别检测到了一个来源和那个问题，但这次扫描没能确认这个来源显示了问题正在发生。 |
| `cold_start.persona.default` | 没检测到具体的使用者。文字里还没写出这是为谁做的。 |
| `cold_start.persona.if_solution_as_problem` | 没检测到具体的使用者。检测到了要做什么东西，没检测到谁会用它。 |
| `cold_start.problem` | 没检测到问题是什么，也没检测到现在谁遇到了什么状况。 |
| `cold_start.context` | 没检测到问题发生的场合，也没检测到在哪儿、什么时候。 |
| `cold_start.justification` | 没检测到问题为什么重要的说法，也没检测到不解决会怎样。 |
| `cold_start.evidence` | 没检测到数据、观察或别人的话。 |
| `persona.missing.anchor_na` | 没检测到具体的使用者，也就是这是为谁做的。 |
| `problem.missing.anchor_satisfied` | 检测到了使用者是谁，但没检测到使用者现在遇到的困难是什么。 |
| `problem.missing.anchor_unsatisfied` | 没检测到问题是什么，也没检测到具体的使用者。 |
| `problem.reason_codes.solution_as_problem` | 检测到了要做什么产品，没检测到在它之前现在出了什么问题。 |
| `problem.reason_codes.attribute_wish` | 检测到了希望产品有什么特性，没检测到这个特性要解决的困难。 |
| `context.missing.anchor_satisfied` | 检测到了使用者是谁，但没检测到问题在什么场合发生。 |
| `context.missing.anchor_unsatisfied` | 没检测到问题发生的场合，也没检测到具体的使用者。 |
| `context.reason_codes.context_is_persona_attribute` | 检测到了一个地点，但它写成了使用者的一个特点，不是问题发生的那个时候。 |
| `justification.missing.anchor_satisfied` | 检测到了问题是什么，但没检测到不解决会怎样。 |
| `justification.missing.anchor_unsatisfied` | 没检测到问题为什么值得解决，也没检测到说清楚的问题。 |
| `justification.reason_codes.restates_cause` | 检测到了问题为什么会发生的解释，但这次扫描没能确认不解决会怎样。 |
| `evidence.missing.anchor_satisfied` | 检测到了问题是什么，但没检测到观察、数据或别人的话。 |
| `evidence.missing.anchor_unsatisfied` | 没检测到数据或观察，也没检测到说清楚的问题。 |
| `evidence.reason_codes.self_rating` | 检测到了数字，但它们说的是喜欢什么，不是问题多常发生、多严重。 |
| `evidence.reason_codes.unsourced_claim.default` | 检测到了"影响很多人"这类说法，但没检测到这个数是怎么来的。 |
| `evidence.reason_codes.unsourced_claim.quantified` | 检测到了带数字的说法，但没检测到数字的来源。 |

`content/feedback/A1.json` › `submit_perception.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `persona` | 这个设计是为谁做的，草稿里还没落定。 |
| `problem` | 现在出了什么问题，草稿里还没写清。 |
| `context` | 问题在哪儿、什么时候发生，草稿里还没写清。 |
| `justification` | 这个问题不解决会怎样，草稿里还没写清。 |
| `evidence` | 别人能核实的证据，草稿里还没确认。 |

落地注意：这批不进判定提示词（`test/prompt-dump.test.ts` 钉子不得变），进录像；`test/forbidden_copy_keys.json` 若钉着旧句的键，按新句重钉，不许为了过测试改字。

---

## 第五批 · 题库 E1-1 的"回答里说清"——**已授权落地，上线后统一审**

修复轮改过的 17 处里唯一不是代词替换的一处（其余 16 处按修复轮二第 8 项恢复 master 原文）。

| 键 | 新文案（逐字） |
|---|---|
| `content/questions/A1.json` › `A1.evidence.q01.in_answer_zh` | 一样别人能核实的东西——问过或观察过的人数（几个人、其中几个遇到这个问题）、某个说得出是谁的人的原话、查到的资料和数据。 |

E1-1 是 FA 族考题的题干之一，但改的是说清、不是题干，说清不进判定 → 不跑战役；`prompt-dump` 钉子不得变。

---

## 第六批 · 重写被拦下的句子＋同病的几句——**已授权落地，上线后统一审**

来源：执行者 2026-09-25 独立核查拦下 20 句（中文 8、英文 12，见 `docs/fixround2_battles.md` 第 10 项），架构师按拦下的理由逐句重写。原则只有一条：**只说这个工具真的知道的事**——它只知道上一次扫描和回答确认了什么，不知道学生的字现在在哪、别处还写没写。所以一律说"还没确认"，不说"不在草稿里""没有写"。另收三类同病句：已上线的第一批 `teacher.all_clear_insert_answers`（产品负责人逐字批过，他转发本批即为同意改）；三句 `coherence_mismatch`（答题路径上换了人或地点、问题相同时也会触发，"不是那个问题"不成立）；状态词 `missing`（短稿模式根本不找，"还没找到"不成立）。本批每句落地前照样走独立核查。

`content/ui.zh.json`：

| 键 | 新文案（逐字） |
|---|---|
| `fixnext.all_done_answers_note` | 有的是靠回答确认的，还没从草稿里确认。打开总结，点「插入草稿」，再点「{scan}」。 |
| `submit.answers_pending_template` | {names}：靠回答确认的，还没从草稿里确认。把回答插进草稿，再扫描一次。 |
| `submit.draft_hint` | 在这里改草稿，改完重新扫描。「插入草稿」把回答原样另起一段，放在你光标最后停的那一行下面；还没在框里动过，就放在最后。 |
| `teacher.all_clear_insert_answers` | 老师的要求都确认了，有的是靠回答确认的，还没从草稿里确认：把回答插进草稿，再扫描一次。虚线框的你自己核对。 |

`content/criteria/A1.json` › `display`：

| 键 | 新文案（逐字） |
|---|---|
| `provenance_zh` | 标准原句译自官方 MYP Design 评估标准 A 的第一条；五个检查点是这个工具按这一条拆出来的。 |

`content/criteria/A1.json` › `internal_states.display_label_zh`：

| 键 | 新文案（逐字） |
|---|---|
| `missing` | 还没完成 |

`content/feedback/A1.json` › `rationale.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `by_cause.evidence.model_uncertain` | 检测到了可能算证据的东西，但这次扫描没能确认它是别人能核实、又显示问题正在发生的证据。 |
| `by_cause.problem.label_domain` | 检测到的困难写在「Frustrations:」「Problems:」这类标签栏里，这个工具不把它算作问题陈述，这次扫描也没能确认别处另有一句。 |
| `by_cause.context.duplicate_span` | 说场合的那段话和介绍使用者的是同一段，还没确认有单独的使用时刻。 |
| `by_cause.justification.duplicate_span` | 说理由的那段话和陈述问题的是同一段，「为什么值得解决」还没单独确认。 |
| `by_cause.context.coherence_mismatch` | 检测到了一个场合，但它和文中其他部分对不上。 |
| `by_cause.evidence.coherence_mismatch` | 检测到了一个来源，但它和文中其他部分对不上。 |
| `by_cause.justification.coherence_mismatch` | 检测到了一个后果，但它和文中其他部分对不上。 |

红线已过（架构师临时 instrument，塞入禁词确认会咬，已删）。这批不进判定提示词，`prompt-dump` 钉子不得变。

---

## 第七批 · coherence_mismatch 三句重写——**已授权落地，上线后统一审**

第六批的新句「和文中其他部分对不上」被核查拦下：程序只拿它和扫描认定的那一对（使用者＋问题，`project_frame`）比过，没看文中其他部分；旧句「说的不是文中那个问题」在答题路径上也不成立（换了人或地点、问题相同也会触发）。机制见 `lib/merge.ts`（`project_frame` 须两段都在原文里才成立，否则不判一致性）与 `lib/ai/answer.ts`（答题路径拿扫描认定的这一对来比）。所以新句只说"它说的使用者或问题，和检测到的不是同一个"。

`content/feedback/A1.json` › `rationale.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `by_cause.context.coherence_mismatch` | 检测到了一个场合，但它说的使用者或问题，和检测到的不是同一个。 |
| `by_cause.evidence.coherence_mismatch` | 检测到了一个来源，但它说的使用者或问题，和检测到的不是同一个。 |
| `by_cause.justification.coherence_mismatch` | 检测到了一个后果，但它说的使用者或问题，和检测到的不是同一个。 |

不进判定提示词，`prompt-dump` 钉子不得变。落地前照常逐句核查（扫描、答题两条路径各种触发情况都要成立）。

---

## 第七批之二 · coherence_mismatch 三句再写——**已授权落地，上线后统一审**

第七批被拦的理由（执行者 2026-09-29 核查）：提示词第 10 条定义 frame_link 为"它的内容和 **problem_span**（文中**最先**写到、挂在使用者身上的那个问题）是不是同一件事"，只在明显换了话题时判"不同"——比的是问题，不比使用者；答题路径上模型判得更松（同一人、同一问题、换了物件也会判"不同"）。合并层只在 problem_span 逐字在原文里时才判一致性（`lib/merge.ts` 注释：「"different from the problem stated in your text" may only be asserted when a problem span was actually located」）。所以句子只说一件由构造保证为真的事：它和你最先写到的那个问题不是一回事——不提使用者，不说"不同的问题"（执行者给的上限是"不是一回事"）。已落地的中文 justification 那句一起换，三句同一个句式。

`content/feedback/A1.json` › `rationale.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `by_cause.context.coherence_mismatch` | 检测到了一个场合，但它和你最先写到的那个问题不是一回事。 |
| `by_cause.evidence.coherence_mismatch` | 检测到了一个来源，但它和你最先写到的那个问题不是一回事。 |
| `by_cause.justification.coherence_mismatch` | 检测到了一个后果，但它和你最先写到的那个问题不是一回事。 |

不进判定提示词。落地前照常逐句核查，特别查：答题路径上"你最先写到的"是否总成立（project_frame 来自扫描，problem_span 逐字在草稿里）。

---

## 第七批之三 · coherence_mismatch 三句——**已授权落地，上线后统一审**

第七批之二被拦（修复轮三核查，`docs/fixround3_battles.md`）："最先写到的"是位置断言，提示词第 10 条定的是"挂在使用者身上的第一个问题"，程序只核对这段话逐字在原文里、从不核对位置（反例：开头先写一个不挂在人身上的问题；实测 F7 有 18/33 次比的是草稿最后一句）。本批**逐字采用执行者核过的写法**"和检测到的那个问题不是一回事"，不再另拟。三句同一个句式（已落地的中文 justification 一起换）。

`content/feedback/A1.json` › `rationale.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `by_cause.context.coherence_mismatch` | 检测到了一个场合，但它和检测到的那个问题不是一回事。 |
| `by_cause.evidence.coherence_mismatch` | 检测到了一个来源，但它和检测到的那个问题不是一回事。 |
| `by_cause.justification.coherence_mismatch` | 检测到了一个后果，但它和检测到的那个问题不是一回事。 |

不进判定提示词。照常逐句核查。

---

## 第八批 · 拿掉"这次扫描"＋短稿每格一句——**已授权落地，上线后统一审**

修复轮二核查登记的代码缺陷之一：这些句子会在答题路径上显示，那里没有扫描，"这次扫描"是假话。拿掉它，说"没能确认"，两条路径都成立（走不到的 `justification.uncertain.anchor_satisfied`、`restates_problem` 按既有裁定不动）。另加短稿模式每格一句（修复轮四第 3 项用）：短稿不做任何检测，不能说"没检测到"。

`content/feedback/A1.json` › `rationale.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `by_cause.persona.model_uncertain` | 提到了可能是使用者的人，但没能确认是一个具体的人或人群。 |
| `by_cause.problem.model_uncertain` | 检测到了一个困难，但没能确认是哪件事出了问题、发生在谁身上。 |
| `by_cause.context.model_uncertain` | 检测到了一个场合，但没能确认它就是问题发生的场合。 |
| `by_cause.evidence.model_uncertain` | 检测到了可能算证据的东西，但没能确认它是别人能核实、又显示问题正在发生的证据。 |
| `by_cause.problem.label_domain` | 检测到的困难写在「Frustrations:」「Problems:」这类标签栏里，这个工具不把它算作问题陈述，也没能确认别处另有一句。 |
| `by_cause.persona.elements_unlinked` | 分别检测到了一个人和一个特征，但没能确认说的是同一个使用者。 |
| `by_cause.problem.elements_unlinked` | 分别检测到了一个困难和一个使用者，但没能确认这个困难是这个使用者的。 |
| `by_cause.context.elements_unlinked` | 分别检测到了地点和时间，但没能确认是同一个使用的时刻。 |
| `by_cause.justification.elements_unlinked` | 分别检测到了一个后果和那个问题，但没能确认后果是这个问题引出来的。 |
| `by_cause.evidence.elements_unlinked` | 分别检测到了一个来源和那个问题，但没能确认这个来源显示了问题正在发生。 |
| `justification.reason_codes.restates_cause` | 检测到了问题为什么会发生的解释，但没能确认不解决会怎样。 |

新键（位置由执行者按现有结构定，建议 `rationale.zh.low_information_row`）：

| 键 | 新文案（逐字） |
|---|---|
| `low_information_row` | 草稿还太短，这一格还没检查。 |

红线已过，且已查 11 句里不再有"这次扫描"。不进判定提示词。

---

## 第九批 · 全亮句、restates_cause、短稿提示——**已授权落地，上线后统一审**

修复轮四账本（`docs/fixround4_battles.md`）登记给架构师的三处，全是"句子说了触发条件保证不了的事"：

1. **全亮句（`*.elements_unlinked`）**：problem、justification、evidence 三格的第二个子点本身就是"连起来"那一半（这事落在使用者身上／代价确实是这个问题造成的／来源显示问题正在发生），旧句偏偏说那一半没确认，两点全亮时和圆点当场矛盾。这个原因只在**两个子点都上报为 present** 时才会判出（`lib/merge.ts`：ONLY on strictly-all-present），全亮句的显示也已改为比对全部定义的子点（修复轮四第 4 项）——所以"两部分都已确认"在它出现的每种情况下都成立。句子紧挨着圆点，用图例原字（`checklist.sub_element_legend`：实心＝已从你写下的内容中确认；空心＝还没能确认）。persona、context 两句原本没错（它们说的"同一个使用者／同一个时刻"不是子点），一并换成同一套说法。
2. **`restates_cause`**：还有两种误触发靠词法分不开（解释别的事的 because；"X, so Y" 里 Y 是结果）。规则收不动，就让句子对所有触发情况都成立：不再说"问题为什么会发生的解释"，只说"一段讲原因的话"。
3. **短稿提示 `low_information.body`**："下面是它找到的第一个缺口"——短稿什么都没检查，没有"找到"。门槛数字照第一批 `teacher.too_short` 的写法写出来（落地时照那次加钉子，确认 low_information 只由这一个门槛触发；若还有别的触发条件，删掉数字那半句再落）。

`content/feedback/A1.json` › `rationale.zh`：

| 键 | 新文案（逐字） |
|---|---|
| `by_cause.persona.elements_unlinked` | 两部分都已从你写下的内容中确认，但还没能确认说的是同一个使用者。 |
| `by_cause.context.elements_unlinked` | 两部分都已从你写下的内容中确认，但还没能确认是同一个使用的时刻。 |
| `by_cause.problem.elements_unlinked` | 两部分都已从你写下的内容中确认，但这一格整体还没能确认。 |
| `by_cause.justification.elements_unlinked` | 两部分都已从你写下的内容中确认，但这一格整体还没能确认。 |
| `by_cause.evidence.elements_unlinked` | 两部分都已从你写下的内容中确认，但这一格整体还没能确认。 |
| `justification.reason_codes.restates_cause` | 检测到了一段讲原因的话，但没能确认不解决会怎样。 |

`content/ui.zh.json`：

| 键 | 新文案（逐字） |
|---|---|
| `low_information.body` | 草稿不够 25 个字（英文 25 个词），扫描还给不出有用的判断。先回答下面的问题，草稿写多了再贴进来重新扫描。 |

红线已过。不进判定提示词。落地后第 1 项的否认表要跟着更新（这五句不再否认任何子点）。

---

## 第十批 · 答题卡新句、短稿提示、restates_cause、老师层太短——**待产品负责人逐字点头（他转发修复轮五即为同意）**

来源：架构师工作流核查（`docs/fixround5_design_notes.md`，四项各一名调查者＋一名反驳者，全部对照代码）。"上线后统一看"那次授权按文案标准只管那一轮，本批是新写的字，所以先给他看。第 4 句改的是他第一批逐字批过的字。

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `ui.revise.whole_unconfirmed`（新键，`content/ui.zh.json`） | 已读取你的回答，这一格整体还没能确认。 | 答题卡碰上扫描判为 coherence 的格子、两个点都亮了时说的话：不确认任何一半，也不否认任何一半（修复轮五第 2 项） |
| `ui.low_information.body` | 扫描还给不出有用的判断。还有题的话先答题，草稿写多了再扫描一次。 | 旧句"先回答下面的问题"在总结页、全部完成、暂停时下面没有题；核过每个画面都成立 |
| `rationale.zh.justification.reason_codes.restates_cause` | 还没能确认：不解决会怎样。 | 规则收不准（时间的 since、日程的 due to be 也会触发），就只说"没确认"，用图例原字，对所有触发情况都成立 |
| `ui.teacher.too_short` | 扫描的那份草稿不够 25 个字（英文 25 个词），还没检查老师的要求。写够了再扫描一次。 | 学生在总结里插入回答、还没重扫时，框里的草稿已经够了，"草稿不够 25 个字"就成了假话；说"扫描的那份"就一直是真的 |

红线已过（执行者落地时照常再跑）。不进判定提示词。

---

## 撤回 · 第九批 context 那句全亮句（架构师，2026-09-29）

`by_cause.context.elements_unlinked` 的第九批新句（"两部分都已从你写下的内容中确认，但还没能确认是同一个使用的时刻。"）**撤回，永久保留现行句**（第八批："分别检测到了地点和时间，但没能确认是同一个使用的时刻。"）。理由：当初改它只为五句统一；现行句不否认任何子点（它说的"同一个时刻"不是子点），也不和 coherence 句冲突；新句碰上跑题回答自己点亮"在哪儿／什么时候"时会和卡片矛盾（修复轮五核查）。不需要再处理。

---

## 第十一批 · A2 修复轮 1（七个 AI 角色测试之后）——**待产品负责人在执行者对话里打字授权落地（他打了以后状态是"已授权落地，上线后统一审"；授权的原话和时刻记在执行者的账本和收工报告里，本节标题和正文都不改）**

来源：2026-10-23 A2 角色测试（7 个 AI 角色）、两份只读代码核查、三路对抗审查，见 `docs/A2_fixround1_order.md`（第 3 版）和 `docs/A2_fixround1_design_notes.md`。产品负责人 2026-10-23 在架构师对话里把这一轮的方案交给架构师定；这些字是架构师照那句写的，落地要他本人在执行者对话里打字授权，上线后他统一看。中文先定，英文见 `docs/copy_batches_en.md` Batch 11。

这一批第 1 版有 16 句撞了网站自己的禁用词（"比如""for example""such as""you can"，还有"point"），架构师当时写了"已逐条过了红线正则"，其实没跑——架构师的错。第 2、3 版每一句都按 `lib/redlines.ts` 的同一套词表跑过，0 处命中。

几组要和别的项同一笔落（工单写明）：五格 `template_echo` 跟 J1；英文的"回答里说清"和那一处英文题干跟 J5（以题库母本 v2b 为准；中文以 v2a 为准，随 W1）。带 `{tail}`、`{line}`、`{landed}`、`{parts}` 的句子跟填空的代码同一笔落。`content/criteria/A2.json` › `display` 里的新字段只在 A2 显示，A1 照旧用原来的字。

`content/ui.zh.json`（新键；随共用的 bug 修复一起落，A1 也会显示）

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `ui.submit.entry_note_answers_only`（新键，`content/ui.zh.json`） | 你的回答和草稿的结构图。 | 有回答、没有没完成的格时（U3） |
| `ui.submit.entry_note_open_only`（新键，`content/ui.zh.json`） | 草稿的结构图，以及还没完成的部分。 | 没有回答、有没完成的格时（U3） |
| `ui.submit.entry_note_map_only`（新键，`content/ui.zh.json`） | 草稿的结构图。 | 既没回答、也全完成时（U3，Sophie） |
| `ui.submit.draft_hint_no_answers`（新键，`content/ui.zh.json`） | 在这里改草稿，改完重新扫描。 | 页面上没有可插的回答时（U3） |
| `ui.submit.answer_lit_parts`（新键，`content/ui.zh.json`） | 发出这条回答时确认了：{landed}。 | 只点亮了点、没完成整格的回答下面，只说当时（U2，Leo） |
| `ui.submit.answers_note_plain`（新键，`content/ui.zh.json`） | 这是你这次自己打的字，一字未改。 | 列出的回答里一条高亮都没有时（U2） |
| `ui.fixnext.why_line_template`（新键，`content/ui.zh.json`） | {label}：{why} | 冒号写进文字、不写死在组件里（U6，小雨） |
| `ui.fixnext.in_answer_line_template`（新键，`content/ui.zh.json`） | {label}{items} | "回答里说清："后面不再多一个空格（U6，小雨） |
| `ui.selector.chip_not_listed`（新键，`content/ui.zh.json`） | 官方标准｜我的学校不在列表里 | 点了"我的学校不在列表里"以后收起的那一行（U10） |
| `ui.selector.no_pack_tag`（新键，`content/ui.zh.json`） | 这一部分只按官方标准 | 这一部分没有要求的老师名字下面（U12） |

`content/criteria/A2.json` › `display`（新字段，只在 A2 显示）

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `truncation_notice_zh`（新字段） | 贴进来的内容超过 4,000 个字符，只会检查前 4,000 个，到“{tail}”为止。研究计划要是在这之后，就只把研究计划那部分贴进来。 | 原来那句在还没扫描时就说"本次只扫描了"（英文那句 Kai 读到）；补上停在哪一句，下一步按这一部分说（U14） |
| `scanned_up_to_zh`（新字段） | 这次扫描只判断了前 4,000 个字符，到“{tail}”为止。 | 结果页：扫描的那份草稿超过 4,000 时（U14） |
| `draft_too_long_zh`（新字段） | 草稿超过 4,000 个字符了。扫描只判断前 4,000 个，到“{tail}”为止。 | 总结页；A2 不再说"插在末尾的回答也不检查"（J3 以后对 A2 不成立），也不许诺插进去一定算（U14） |
| `pointer_notice_zh`（新字段） | 扫描的那份草稿里有一行提到了本工具打不开的东西：“{line}”。这里只读得到文字；计划要是在那里面，就把计划的文字复制进来。 | U11（Sophie 的照片说明、Omar 指向思维导图的那一行） |
| `parts_note_zh`（新字段） | 本工具现在只查 Criterion A 的 {parts}。 | 选部分的框里；`{parts}` 从注册表填（U13，Kai、Sophie） |
| `zh_in_draft_zh`（新字段） | 草稿里还有中文的回答，交之前记得自己把它写成英文。 | 总结页全部确认那一块（不进弹窗，照「1①」）（U15，小雨） |
| `limits_note_zh` | 本工具看不出：研究有没有真去做、资料来源是不是真的、想法是不是你自己的、每一项写得够不够细、需要的研究列全了没有、是不是每一项研究都各排了先后或轻重、计划有没有照老师要的样子摆。截图、附件和链接里的内容，本工具也读不到。 | 英文那句三人读成"看不出优先级却给'哪个先做'打了勾"，Sophie 读成"看不出我做的是表格"；中文这句小雨嫌一口气列七件事（W1） |
| `provenance_zh` | 页面最上面那句标准，译自官方 MYP Design 指南里标准 A 的第二条目标；五个检查点是本工具按这一条拆出来的。 | 小雨不知道"标准原句"指哪句（W1） |

`content/criteria/A2.json` › `task_layer`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `input_guidance_zh` | 把作业里 Research Plan（研究计划）那部分的文字粘贴进来。如果计划是表格，就打开表格所在的原文件（PPT 或文档），选中表格里的文字复制。 | 小雨："少了'如果'；'能编辑的文件'不知道指什么"（W1） |

`content/criteria/A2.json` › `checkpoints[primary].sub_elements[sub:primary.method]`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `student_open_note_zh`（新字段） | 一手研究是你自己去做、亲自拿到新信息的研究；去查别人已经整理好的资料，算二手研究。 | 答题卡上这颗点还没着落时，另起一行；字段挂在子点上，客户端按包里的声明显示，不写死格名（U17，Omar） |

`content/feedback/A2.json` › `confirmation.zh`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `secondary` | ✅  查资料 已完成⏎你写出了打算去哪类资料里查，也写出了要查什么。⏎标准要计划里有二手研究（secondary research），也就是去查别人已经整理好的资料。 | 英文 "also wants"（Amara）和中文"标准也要"（小雨）都读着像还要再写一条；照一手研究那句的说法，前两行不变（W1） |

`content/feedback/A2.json` › `rationale.zh`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `questions.reason_codes.template_echo` | 模板、任务单或官方标准里原有的字，不算这一格的内容。 | 跟 J1 同一笔：接在说真缺口的那句后面，不再单独出现（英文那句 Amara、Omar 读成"网站说我抄了模板"） |
| `primary.reason_codes.template_echo` | 同上 | 同上 |
| `secondary.reason_codes.template_echo` | 同上 | 同上 |
| `purpose.reason_codes.template_echo` | 同上 | 同上 |
| `priority.reason_codes.template_echo` | 同上 | 同上 |
| `by_cause.*.span_verification_failed` | 引用的那句话在扫描的那份草稿里没找到，这一格整体还没能确认。 | 旧句"这次判断……按没确认算"读着像报错，又和"完成了一部分"打架（英文那句 Kai 读到）（W1） |

`content/feedback/A2.json` › `all_clear.zh`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `close` | 自己再从头读一遍：要是加进过回答，把它挪到计划里该放的地方，再看看每一项研究是不是你真打算去做的。读完把草稿复制回你自己的文档：这个标签页一关，草稿就没了。 | 插进去的回答是零散的一段段（Leo、Amara）；没提醒复制回去（Omar）。`lead`（弹窗那一句）不动，照「1①」（W1） |

`content/questions/A2.json`（中文这几行只显示、不进任何模型调用，随 W1 落；以题库母本 v2a 为准）

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `A2.secondary.q01.in_answer_zh` | 你打算去查的是哪一类资料（别人已经整理好的那种）。 | 小雨："'类'说了两遍，像没写完"；三道题本来就一样，一起改 |
| `A2.secondary.q01.in_answer_parts_zh[0]` | 你打算去查的是哪一类资料（别人已经整理好的那种） | 同上 |
| `A2.secondary.q02.in_answer_zh` | 你打算去查的是哪一类资料（别人已经整理好的那种）。 | 同上 |
| `A2.secondary.q02.in_answer_parts_zh[0]` | 你打算去查的是哪一类资料（别人已经整理好的那种） | 同上 |
| `A2.secondary.q03.in_answer_zh` | 你打算去查的是哪一类资料（别人已经整理好的那种）。 | 同上 |
| `A2.secondary.q03.in_answer_parts_zh[0]` | 你打算去查的是哪一类资料（别人已经整理好的那种） | 同上 |
| `A2.secondary.q04.in_answer_zh` | 要从资料里查的是什么（不是已经查到的东西）。 | 英文那句 Leo 读不懂（他还没开始查）；中文同一句一起改 |
| `A2.purpose.q01.in_answer_zh` | 这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能），或者帮你在几种做法里选出或排除哪一种，或者帮你解决你要解决的问题的哪一部分。写的是你拿这个答案来做什么，不是你为什么选了某种研究方法。 | 英文那几处 Leo、Omar、Kai、Jun 读不懂（Kai 做视频，觉得尺寸、数量不关他的事；Leo、Omar、Jun 读不懂最后一句），中文同一句一起改（判官定义本来就写了功能、尺寸、数量）；中文"排除"本身好懂，不改 |
| `A2.purpose.q01.in_answer_parts_zh[0]` | 这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能） | 同上 |
| `A2.purpose.q03.in_answer_zh` | 这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能）。 | 同上 |
| `A2.purpose.q03.in_answer_parts_zh[0]` | 这个答案会帮你定下产品的哪一样（尺寸、数量，或者要有的功能） | 同上 |

以上文案已由架构师用 `lib/redlines.ts` 的同一套词表逐句跑过，0 处命中（第 1 版漏跑、写了不实的话，见本批开头）。**任何一条撞了测试，或者你发现某句与代码的实际行为不符，停手上报，不许自己改字。** 落地前照常逐句真值核查；除了英文题库那几行（J5），执行者 grep 提示词构建器确认这些字不进任何提示词。

---

## 第十一批之二 · A2 修复轮 1 补充令 1（第十一批真值核查扣下之后）——**待产品负责人在执行者对话里打字授权落地（他打了以后状态是"已授权落地，上线后统一审"；授权的原话和时刻记在执行者的账本和收工报告里，本节标题和正文都不改）**

来源：第十一批真值核查扣下 5 句（见 `docs/A2_fixround1_battles.md`）。这里只改其中两行，按核查者指出的问题改；其余三句（`display.scanned_up_to_*`、`display.draft_too_long_*`、`display.pointer_notice_*`）随 J3、U11 登记到下一轮，不在这一批。英文见 `docs/copy_batches_en.md` Batch 11b。这两行已按 `lib/redlines.ts` 的同一套词表跑过，0 处命中。

`content/ui.zh.json`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `ui.submit.answer_lit_parts` | 发出这条回答时确认了：{landed}。 | 中文和第十一批一字不差（核查者判真）；只改英文那一边，见 Batch 11b |

`content/feedback/A2.json` › `all_clear.zh`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `close` | 自己再从头读一遍：要是加进过回答，把它挪到计划里该放的地方，再看看每一项研究是不是你真打算去做的。读完把草稿复制回你自己的文档。 | 第十一批那句最后半句"这个标签页一关，草稿就没了"不成立：浏览器"重新打开关闭的标签页"会带回草稿（核查者查出）。去掉那半句，其余一字不改 |

**任何一条撞了测试，或者你发现某句与代码的实际行为不符，停手上报，不许自己改字。** 落地前照常逐句真值核查；这两行都不进任何提示词。

---

## 第十二批 · A2 修复轮 2——**待产品负责人在执行者对话里打字授权落地（他打了以后状态是"已授权落地，上线后统一审"；授权的原话和时刻记在执行者的账本和收工报告里，本节标题和正文都不改）**

来源：产品负责人 2026-10-26 在架构师对话里的裁定（「字符扩展吧 2万字」「要」指出一手标签标错），和 A2 修复轮 1 登记的 R20–R26、R30–R32。见 `docs/A2_fixround2_order.md`。英文见 `docs/copy_batches_en.md` Batch 12。每一行都已按 `lib/redlines.ts` 的同一套词表跑过，0 处命中。

带"共用"的行 A1 页面也会显示（修的是两块板共用的毛病）；其余只在 A2。

`content/criteria/A2.json` › `display`（只在 A2）

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `char_limit_note_zh`（新字段） | 每次扫描最多读取前 20,000 个字符。 | A2 上限扩到 20,000（产品负责人 10-26）；共用那句写着 4,000 |
| `truncation_notice_zh` | 贴进来的内容超过 20,000 个字符，扫描最多只判断前 20,000 个。研究计划要是在这之后，就只把研究计划那部分贴进来。 | 粘贴页，还没扫描，用将来时、只说扫描（上一轮那句因为没限定"扫描"被扣） |
| `draft_too_long_zh`（新字段） | 草稿超过 20,000 个字符了。下次扫描最多只判断前 20,000 个。 | 总结页，说的是当前草稿和下一次扫描；"最多"盖住降级和低信息那两种什么都没判的情形 |
| `pointer_notice_zh`（新字段；第十一批原句，换了触发条件） | 扫描的那份草稿里有一行提到了本工具打不开的东西：“{line}”。这里只读得到文字；计划要是在那里面，就把计划的文字复制进来。 | R20：只在那一行指的东西没贴在正文里时才出（见工单 V2） |

`content/criteria/A2.json` › `checkpoints[primary].sub_elements[sub:primary.method]`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `label_only_note_zh`（新字段） | 只写一个标签，不算你自己去做的研究。 | R13（产品负责人 10-26「要」）：扫描结果"自己动手的研究"那一行，研究计划表格的某一格只写了一手／Primary 标签、这一格没完成、"自己去做的研究"那颗点被判为没写时，接在 U17 那句定义前面（见工单 V1）。U17 那句定义原字不改，只是也显示在扫描结果这一行 |

`content/feedback/A2.json` › `rationale.zh`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `by_cause.*.span_verification_failed` | 这一格没有一句在扫描的那份草稿里找得到的引文，所以整体还没能确认。 | R22：模型判完成却没给引文时也归到这里，旧句"引用的那句话"预设了一句引文 |
| `by_cause.answer.shared.span_verification_failed` | 这一格没有一句在你的回答里找得到的引文，按没确认算。 | 同上，答题路径 |

`content/feedback/A2.json` › `all_clear.zh`

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `close_after_answers`（新字段） | 自己再从头读一遍：要是加进过回答，把它挪到计划里该放的地方，再看看每一项研究是不是你真打算去做的。读完把草稿复制回你自己的文档。 | R25：第十一批之二那句，只在这次会话里有回答原样留在草稿里时才用（框里有学生文件里还没有的字）；其余时候照旧用现行收尾句 |

`content/ui.zh.json`（共用，A1 也会显示）

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `ui.revise.sub_element_partial` | 发出这条回答时确认了：{landed}。还没着落的：{open}。 | R23：判官把这一格的几次回答合起来读，点亮的可能是前一条回答；照第十一批之二的说法只说时间 |
| `ui.footer.session_note` | 你粘贴的内容不会存储到任何服务器。会话只存在于这个浏览器里。 | R24：浏览器"重新打开关闭的标签页""复制标签页"都会带回会话，"关闭即消失"不成立 |
| `ui.revise.mock_answer_complete`（新键） | 演示模式：这条回答没有经过判断，按完成算。 | R21：带 ?mock 的演示通道按空格分词数判完成，原来配的确认语断言学生写了什么；新句不提长短（中文回答没有空格，长短说法不成立） |
| `ui.revise.mock_answer_not_confirmed`（新键） | 演示模式：这条回答没有经过判断，按没确认算。 | 同上 |
| `ui.checklist.evidence_line_template`（新键） | {label}{quote} | R26：引文前缀后面写死的空格（中文显示成「来自你的草稿： “…”」） |
| `ui.checklist.delta_line_template`（新键） | {label}{items} | 同一类：「本次新完成：」「上次确认了、这次没确认的：」后面写死的空格 |

**任何一条撞了测试，或者你发现某句与代码的实际行为不符，停手上报，不许自己改字。** 落地前照常逐句真值核查；这些字都不进任何提示词（执行者 grep 提示词构建器确认）。

---

## 第十二批之二 · A2 修复轮 2，页脚（R41）——**已批（产品负责人 2026-10-26 在架构师对话里回「1」，选的就是下表这一句，逐字）**

来源：第十二批真值核查登记的 R41。页脚前半句"不会存储到任何服务器"不成立：草稿要发给 AI 判断；服务器开着时会在内存里暂存最近约 200 次判断结果（里面有草稿里原样摘出的句子，`lib/ai/cache.ts`、`lib/ai/teacher.ts` 的缓存）。删掉缓存也不成立，所以改字，不改代码。英文见 `docs/copy_batches_en.md` Batch 12b。已按 `lib/redlines.ts` 的同一套词表跑过，0 处命中。

`content/ui.zh.json`（共用，A1 也会显示）

| 键 | 新文案（逐字） | 为什么 |
|---|---|---|
| `ui.footer.session_note` | 你粘贴的内容会发给 AI 判断，本工具不把它存进数据库。会话只存在于这个浏览器里。 | R41：只说真的——内容确实发给 AI；本工具没有数据库（只有服务器内存里的临时缓存和浏览器里的会话存储）；后半句是第十二批 R24 那句，原样保留 |

**任何一条撞了测试，或者你发现某句与代码的实际行为不符，停手上报，不许自己改字。** 落地前照常逐句真值核查；这句不进任何提示词（执行者 grep 提示词构建器确认）。


---

## 第十三批 · A2 修复轮 2，写在研究计划外面的那句（R34）——**已批（产品负责人 2026-11-05 在执行者对话里选中第一版，中英都算）**

来源：真实走查。整份作业末尾插入回答后，扫描把 A3 里的一句判成完成。修法是宿主按草稿自己的标题核对引文位置；这一句只在那种情况下显示。只在扫描路径出现，所以"检测到了"成立；说"扫描的那份草稿"，因为学生可能已经改过草稿。

`content/feedback/A2.json` › `rationale.zh`

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.*.outside_own_section` | 扫描的那份草稿里检测到了可能算这一格的内容，但它写在研究计划那一段外面，所以这一格还没确认。 | 只说宿主核对到的事：引文每一处都在别的部分的标题下面，草稿也标明了研究计划 |


---

## 第十四批 · A2 修复轮 3，只写了研究问题的那一行（R49）——**已批（产品负责人 2026-11-05 在执行者对话里选中第一版，中英都算）**

来源：模型偶尔把研究问题本身判成"为什么需要这个答案"已完成。宿主现在核对：引文只是问句、里面没写用途，这一格就不算完成；这一句只在那种情况下显示。只在扫描路径出现。

`content/feedback/A2.json` › `rationale.zh`

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.purpose.question_without_use` | 检测到了要研究的问题，但没能确认这个问题的答案拿来在设计里做什么。 | 只说宿主核对到的事：引文以问号结尾，里面没有内容包声明的用途短语 |


---

## 第十五批 · 修复轮 R35–R53，崩溃屏（R50）和版面建议单数——**架构师裁定放行（2026-11-27；产品负责人 2026-11-26 的规矩：架构师决定了就发），上线后统一审**

来源：崩溃屏说草稿还在，唯一的按钮却清空所有会话和选择（R50）。现在第一个按钮只刷新，会话照留；页面刷新后一挂载又崩时，才多出第二个按钮清空记录。核真：崩溃发生在 QuickCheckScreen 返回的子树里时，保存会话照常进行，草稿、回答、选择都在；贴进来的截图本来就不存，所以正文只说文字。版面建议的中文三句与原句相同，只为单数分出键。

`content/ui.zh.json`

| key | new text (verbatim) | why |
|---|---|---|
| `errors.body` | 页面出错了。你在这里写的和贴进来的文字都还在这个浏览器里，刷新一下就能接着用。 | 第一次崩；只说文字，所有板都为真 |
| `errors.restart_button` | 刷新页面 | 按钮只刷新，不清空 |
| `errors.body_repeat` | 刷新以后还是出错。可以再刷新一次；还不行，就清空这个网站在本浏览器里的记录再重新开始，这会删掉所有部分的草稿、回答和选择。 | 刷新后一挂载又崩（标记还在）；说清清空会丢什么 |
| `errors.clear_button` | 清空记录并重新开始 | 第二个按钮，只在上一句那种情况出现 |
| `input.pptx.layout.font_item_one`、`colour_item_one`、`more_slides_one` | 与 `font_item`、`colour_item`、`more_slides` 相同 | 中文不分单复数 |
| `checklist.delta_name_separator`、`delta_remaining_line_template` | 「 · 」、「 · {remaining}」 | R35：从组件挪进内容，字不变 |


---

## 第十六批 · 修复轮（2026-11-27 全站角色测试）——**架构师裁定放行（2026-11-27），上线后统一审**

来源：7 个 AI 角色的线上测试。①只从回答判的老师层（G10 在 C1、D1）：再扫描不再清掉答出来的蓝勾，并把叫学生"写进草稿"的几句换成在这两包上为真的说法。②全绿不再弹奖杯（产品负责人 2026-11-27 选「奖杯和字改低调」），页内一行＝本板全绿句第一句＋下面的共用句。③整份作业页的部分名改成首页的写法。

`content/ui.zh.json`

| key | new text (verbatim) | why |
|---|---|---|
| `teacher.answers_only_note` | 老师的要求只从你的回答判：贴进来的草稿不会让蓝勾亮，答过的会一直留着。 | 只在 `draft_call: "off"` 的包出现（页面老师块上方、总结页老师块标题下） |
| `teacher.answer_not_confirmed_answers_only` | 这一项还没确认。再答一次。 | 这两包上"写进草稿"不会让蓝勾亮 |
| `teacher.answer_exhausted_answers_only` | 这一项这轮不再问了。再扫描一次，就能接着答。 | 扫描会重置每项的答题次数，所以为真 |
| `teacher.hint_template_answers_only` | 还差：{parts}。再答一次。 | 同上；只换框，缺的部分照旧是产品负责人的原字 |
| `all_green.note` | 写得好不好、够不够深，本工具判不了；交之前自己再读一遍。 | 接在本板全绿句第一句后面；取代奖杯弹窗和 `celebrate.title`、`celebrate.close`（两键已删） |
| `portfolio.not_checked_note` | C2、C3、C5 看的是做出来的成品和制作过程，要老师看实物或照片，本工具不查。 | 只换编号写法（原 C ii、C iii、C v），其余字不动 |
| `content/portfolio.json` C2、C3、C5 的 `label_zh` | C2 · 技术技能／C3 · 按计划制作／C5 · 展示成品 | 只换前缀，和首页一致 |


---

## 第十七批 · §7 登记收口修复轮（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

来源：ROADMAP §7 里排给"下一轮修复轮"的登记。新字只有一句（R22），其余是把写死在组件里的符号挪进文案键，字不变。

`content/feedback/<每块板>.json` › `rationale.zh`（17 块板同一句）

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.*.quote_missing` | 检查时说这一格写到了，但没指出是草稿里的哪一句，所以还不算确认。 | 只在扫描路径、判满足却一句引文都没给时出现；原来借用的"引用的那句话没找到"预设了一条不存在的引文 |

`content/ui.zh.json`

| key | text | why |
|---|---|---|
| `checklist.quote_template` | “{quote}” | 三个组件里写死的弯引号，字不变 |
| `input.pptx.layout.more_join` | ， | 字体、颜色那一行超过 5 页时，接在页码后面、「另外还有 {n} 页」前面的连接符 |


---

## 第十八批 · D4「两样都写到了」那句（2026-12-04 角色测试第 6 项）——**架构师裁定放行（2026-12-04），上线后统一审**

来源：D4 Impact 两半（带来什么变化、影响到谁）各自都写到了、整格却没确认时，原句只说"两部分都确认了，但整格还没确认"，没说为什么、该怎么办。只换字，选句条件不动。

`content/feedback/D4.json` › `rationale.zh`

| key | new text (verbatim) | why |
|---|---|---|
| `by_cause.impact.elements_unlinked` | 两样都写到了，但不在同一件事里。用一句话说清：你的产品让谁发生了什么变化。 | 这一格要的是同一个影响里既有变化又有人；两半按各自的定义都报到了、整格没确认，剩下的就是它们没说在同一个影响里 |


---

## 第十九批 · 八块板 12 格的「两样都写到了」那句（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

来源：12-04 角色测试里看不懂 "Both parts were confirmed … but the checkpoint as a whole isn't confirmed yet."。D4 已在第十八批换掉；这一批照同一路子换 A2、A3、A4、B1、B3、B4、C1、C4：不再只说两半都亮、整格没亮，改说这一格要什么。每句是该格判定定义的复述。只换字，选句条件不动。A1 和还没上线的 C2、C3、C5 不动。

`content/feedback/<板>.json` › `rationale.zh` › `by_cause.<格>.elements_unlinked`

| 板 · 格 | new text (verbatim) |
|---|---|
| A2 · `primary` | 两样都写到了。要确认这一格，同一项研究里要既写出你自己去做什么，也写出它会得到什么或问谁。 |
| A2 · `secondary` | 两样都写到了。要确认这一格，同一项里要既写出去哪类资料查，也写出要在里面查什么。 |
| A3 · `analysis` | 两样都写到了。要确认这一格，要有两个现有产品各写出一个部件怎么起作用，还要有一个结论说清它根据的是什么。 |
| A4 · `findings` | 两样都写到了。要确认这一格，至少要有两条发现，每条都写出来自哪项研究。 |
| B1 · `criteria` | 两样都写到了。要确认这一格，至少要有两条成功标准，每条都能用数字、范围或测试来检验。 |
| B3 · `chosen` | 两样都写到了。要确认这一格，写出的特征要属于你最后选定的那一个设计，而不是还没选定的几个想法。 |
| B3 · `selection` | 两样都写到了。要确认这一格，至少要有两条理由，其中一条要写出规格里的哪一条要求，以及这个设计怎么达到它。 |
| B4 · `requirements` | 两样都写到了。要确认这一格，材料和工具要是做你选定的这个设计用的，而不是一份通用清单。 |
| C1 · `steps` | 两样都写到了。要确认这一格，至少要有两步按做得通的顺序排好，而且一半以上的步骤写出做什么、对哪个部件、用什么。 |
| C1 · `time_resources` | 两样都写到了。要确认这一格，一半以上的制作步骤要写出时间，还要写出至少两样具体的材料或工具。 |
| C4 · `design_change` | 两样都写到了。要确认这一格，理由要说的是这同一处对设计的改动。 |
| C4 · `plan_change` | 两样都写到了。要确认这一格，理由要说的是这同一处对计划的改动。 |


---

## 第十九批之二 · A3 `analysis`、C1 `steps` 两句换准（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

第十九批里这两句比各自的判定定义说得窄了或多了一点（执行者核真时报的），这里换成和定义对得上的写法。只换字，取代第十九批表里的同名两行。

| 板 · 格 | new text (verbatim) | why |
|---|---|---|
| A3 · `analysis` | 两样都写到了。要确认这一格，要有两个现有产品各写出一个部件怎么起作用、起什么作用或为什么这样做，还要有一个结论说清它根据的是什么。 | 定义里"怎么起作用""为产品或使用者做了什么""为什么做成这样"三种都算，原句只写了一种 |
| C1 · `steps` | 两样都写到了。要确认这一格，至少要有两步按做得通的顺序排好，而且一半以上的步骤写出做什么、对哪个部件或材料，用到工具的写出工具。 | 定义里工具是用到时才要写，"对什么"是部件或材料 |

---

## 第二十批 · 读图和版面（2026-12-04 补测之后）——**架构师裁定放行（2026-12-04），上线后统一审**

架构师的字（工单 `fixround_persona1204b` 第七节），照写落地，下面注明的几处除外。

| 位置 | new text (verbatim) |
|---|---|
| `content/criteria/B2.json` › `display.genre_note` | 勾选的图会和文字一起检查，图上写的字也能算。没勾选的图不会被读。 |
| `content/explain/B2.json` › `intro[3]` | 这一部分主要看草图。本工具不评判草图画得好不好，只查每一项有没有。 |
| `content/explain/B2.json` › `intro[4]` | 勾选的图上写的字也能算。没算进去的，把它也打成文字。 |
| `ui` › `checklist.sub_element_legend_images` (B2, B4, D1) | 实心＝从你写的字或你勾选的图里确认到的。空心＝还没能确认。 |
| `ui` › `input.pptx.layout.contrast_unchecked` | 第 {slides} 页没查文字和背景的对比度：本工具读不出那里的背景颜色。 |
| `ui` › `input.pptx.layout.slide_item_size_words` | 第 {n} 页：最小 {size} pt，在“{words}”这段 |
| `ui` › `input.pptx.images_where` | 没读的图：第 {slides} 页。 |
| `ui` › `portfolio.heading_picture_row` | 只有标题和图。图不会被读，所以这一部分还没有文字。 |
| `ui` › `input.pptx.layout.list_join` / `list_last_join` | `、` / `、` |

和工单表格不同的地方：
- 图例保留了原来已批的后半句（"空心＝还没能确认。"）；工单只给了前半句。
- 小字那句的槽位用 `{size}`（和它接着的那句一致）；省略号放在 `{words}` 里，只有那段字被截短时才带，不写死在模板里。
- 两个列表连接符是新键，内容是别处已在用的分隔符。
- **没落地**：B2 `display.coverage_note`、`display.limits_note`。中文里有红线表拦下的词（夸奖类），中英都没落，这两句保持原样，等架构师换中文。


---

## 第二十批之二 · 其余写着"读不了图"的句子（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

架构师的字。头两行是第二十批里没落的两句 B2 说明（中文重写过）。每一条里只换了表里这一句或这一分句。

| 位置 | new text (verbatim) |
|---|---|
| B2 `display.coverage_note` | 绿勾只说明这一项有了，不说明它的质量。这一部分主要看草图，本工具不评判草图画得好不好。 |
| B2 `display.limits_note` | 本工具不评判草图、效果图或照片画得怎么样。图上的字如果没算进去，把它打成文字再查一次。 |
| B2 explain `pitfalls[0].body` (from "Why it doesn't count") | 为什么不算：只有一个编号或一句图注，说不清这个想法是什么，就算写在勾选的图上也一样。 |
| B4 `display.genre_note` | 表格、列表、步骤都可以。勾选的图上写的字也能算；图本身画得怎么样不判。 |
| B4 `display.coverage_note` (first sentence) | 这一部分有一半是规划图，本工具不评判规划图：清单全绿只说明制作要求有了，写在你的文字里或勾选的图上。 |
| B4 `display.limits_note` (first part) | 本工具完全不评判规划图：不看视图和线条，也不看尺寸对不对。勾选的图，它只读图上写着的字。 |
| B4 explain `intro[3]` (first sentence) | 本工具不评判规划图，看不出画得准不准。勾选的图上写的字仍然能算。 |
| B4 explain `terms[0].def` (last clause) | ……develop 说的是规划图，本工具不评判它们。 |
| B4 explain `pitfalls[0].body` (one clause) | ……本工具不评判图，只把人指去看图的字，并没有写出任何材料或工具。 |
| D1 `display.genre_note` (last sentence) | 图表或截图里的字，只有勾选了那张图才算；没勾选就打成文字。 |
| D1 `display.limits_note` (last sentence) | 它不评判图表画得怎么样，图里的字只在你勾选那张图时才读。 |
| D1 explain `intro[4]` | 表格或几段文字都可以。图表或截图里的字，只有勾选了那张图才算；没勾选就打成文字。 |


---

## 第二十批之三 · 整份作业页（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

| 位置 | new text (verbatim) |
|---|---|
| `ui` › `portfolio.heading_picture_row` (replaces batch 20's) | 只有标题和图。图不会被读，所以这一部分目前只有标题这一行字。 |
| `ui` › `portfolio.start_over_note` | 重新开始只清掉这次的分段。各部分里已有的草稿和回答会留着。 |
| `ui` › `portfolio.start_over_note_layout` (while a layout result is kept) | 重新开始只清掉这次的分段和版面结果。各部分里已有的草稿和回答会留着。 |

第二句 Start over 的话是架构师给的条件半句：重新开始也会清掉留着的版面结果，所以留着结果的时候这句把它也说上。
| B2 反馈 `features.label_only`（后半句） | ……只有一个标签，不管是打出来的还是写在图上的，都不算关键特征。 |

B4 的四句按架构师 12-04 的裁定统一写"规划图"（原稿写的是"计划图纸"）。

---

## 第二十批之四 · 两处小字（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

| 位置 | new text (verbatim) |
|---|---|
| 版面"没查对比度"那行 | 中文不变；英文多页时用 slides，一页时仍是 slide。 |
| B2 反馈 `features.label_only`（后半句） | ……只有一个指向图的字或一个标签，不管是打出来的还是写在图上的，都不算关键特征。 |


---

## 第二十一批 · 第三轮角色测试之后（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

| 位置 | new text (verbatim) |
|---|---|
| 整份作业页检查跑完那句 | 中文不变（原来就是"查完了。点进每一部分，看结果、接着回答问题。"）；英文只把开头的 All done 换成 Checked。 |
| `ui` › `all_green.answers_note`（清单上方：每格都确认了，其中至少一格来自还没进草稿的回答） | 有几个勾来自你的回答，不是草稿。交作业前，把这些回答放进草稿。 |

另外没有新字的两处：确认面板的按钮在还有下一题时用现成的"回答下一题"那句；A1 的标签页标题照别的板的写法补上。


---

## 第二十一批之二 · 总结页"还没确认的回答"一组（2026-12-04）——**架构师裁定放行（2026-12-04），上线后统一审**

| 位置 | new text (verbatim) |
|---|---|
| `ui` › `submit.unconfirmed_heading` | 还没确认的回答 |
