# T1 补充令四（架构师，2026-09-25）：提示句不再造句，改为指出"回答里说清"里还差的原文

**效力**：方向产品负责人 2026-09-25 同意（原话「那我的思路是把题干拆分成多个点 我们一起拆吧」）；每条的点他 2026-09-29 拆定（第 1 节）。另有他同一轮裁定的一处判定改动：**年龄写年级也算**（第 1b 节，要跑战役，先做）。他转发本令即可开工。

## 为什么改

提示句由 AI 自己造句，走了三轮，每轮都冒出一种新的假话，没有一次是机器检查拦得住的：
1. 第一轮：带方向、说重（"去想想"、把"提到了"说成"必须包括"）；
2. 第二轮：清单缺判定那一层时，编一句"已经做到的事"（学生加了引号，还说"并加上引号标明"）；
3. 这一轮：把要求里的"或"写成"并"（"加引号或标明" → "并标明是使用者说的"），答对一半的学生会被告知没做到。

每次加一条针对那一句的规则，就是 CLAUDE.md 说的"用一条通用规则去补一个格子"——补了这格、坏在别格。根子是**让模型转述产品负责人的要求**：转述就会走样。项目自己的修法排序里，第一是找根子、第二是宿主端确定性处理，不是让模型自律。

## 新设计

AI 照样读题干、"回答里说清"和学生的回答，对比后判断差哪部分——**但不写句子，只挑出"回答里说清"里还差的那几段的编号**。屏幕上显示的是产品负责人的原字，套一个固定的框：

- 中文：`还差：「按照老师提供的学生调查结果中大多数学生的年龄来」。再答一次，或者写进草稿。`
- 英文：`Still missing: “based on the age most students gave in the survey results from your teacher”. Answer again, or put it in your draft.`

这样：不会说重、说轻（字就是原字）；不会回声学生的话、不会带出调查数据（原字里没有）；红线一重新完整——模型的输出里又没有自由文本了，只有编号。
剩下唯一可能的错：挑了一段学生其实写到了的。所以提示词要它"拿不准就不挑"——宁可退回固定那句（那句永远是真的），也不说假的"还差"。

## 改法

### 1. 老师包：每条题加"可挑的段"

`display.items[].question` 加两个数组 `in_answer_parts_zh`、`in_answer_parts_en`。**每一段都是产品负责人拆定的字**，互不重叠。可选的部分（"可以参考……"）**不列**——可选的东西永远不能被说成"还差"。能互相替代的必须在同一段里（"加引号或标明"；背景的"背景/兴趣/跟任务有关的历史"他 09-29 定为写一样就行，所以也是同一段）。**定稿（产品负责人 2026-09-29）：**

| 条目 | `in_answer_parts_zh` | `in_answer_parts_en` |
|---|---|---|
| name | `使用者的人名（自己取一个）` | `your user's name (make one up)` |
| age | `使用者的年龄（写年级也算）` ／ `按照老师提供的学生调查结果中大多数学生的年龄来` | `your user's age (their year at school counts too)` ／ `based on the age most students gave in the survey results from your teacher` |
| bio | `人物的背景介绍（Bio(背景/兴趣/跟任务有关的历史)）` ／ `需要跟你的产品有相关性` | `your user's background (Bio: background, interests, history related to the task)` ／ `has to connect to your product` |
| tasks | `人物在你的产品的使用场景中经常会做的事情` ／ `至少两件不同的` | `things your user often does where they'd use your product` ／ `at least two different ones` |
| characteristics | `使用者的性格特点` | `your user's personality traits` |
| quote | `引用一两句使用者说的话` ／ `加引号或标明是使用者说的` ／ `意思要来自老师提供的学生调查结果中大家自己写的回答` | `one or two sentences your user would say` ／ `in quotes, or clearly your user's words` ／ `with the meaning taken from the answers people wrote in their own words in the survey results from your teacher` |
| majority | `主要人物要代表大多数使用者，不能写成一个特例` | `your main user has to stand for most users, not one unusual case` |

（`／` 分隔各段，不是字的一部分。）以后"回答里说清"的字一改，段也要跟着改——下面第 4 条的钉子会逼着改。

### 1b. 年龄写年级也算（判定改动，**先做、先跑战役**）

产品负责人 2026-09-29：「这里写年级也算 年龄也算」。他不知道这份调查是哪个年级的学生填的，所以按年级的一般年龄换算：调查里最多的是 13–14 岁（72%），八年级、九年级的一般年龄落在这个范围，算对上；别的年级不算（架构师的换算，已告诉他）。

学生看得到的字（逐字；英文不能写 grade——红线二只放行后面跟数字的"Grade 10"，已用临时 instrument 验证 "a grade counts too" 会被拦）：

| 键 | 中文 | 英文 |
|---|---|---|
| `items[age].label_*` | 使用者的年龄（写年级也算），按照老师提供的学生调查结果中大多数学生的年龄来 | Your user's age (their year at school counts too), based on the age most students gave in the survey results from your teacher |
| `items[age].question.in_answer_*` | 使用者的年龄（写年级也算），按照老师提供的学生调查结果中大多数学生的年龄来。 | your user's age (their year at school counts too), based on the age most students gave in the survey results from your teacher. |

题干 `question.zh`／`question.en` 不动（"你的使用者多大？"／"How old is your user?"）。

只给模型看的判定标准（`judge.criteria`，红线测试不扫这一块）：

- `age` 改为：`an age or age range is stated, or the persona's school grade or year is stated, and it matches the survey's most common answer, 13–14. A grade or year counts as the typical age of students in it: Grade 8 and Grade 9 (G8/G9, 八年级/九年级, 初二/初三) are 13–14 and match; Grade 10 and above, or Grade 7 and below, do not. Any other age, or neither an age nor a grade: not met.`
- `majority` 里拿来对照的细节跟着改：`(age, tasks, problems)` → `(age or school grade, tasks, problems)`，并在句末加 `A grade matches as in the age requirement.`
- `bio` **不改**（他 09-29 定"写一样就行"，和现行判定一致）。

做法与验收：
- 包版本 4 → 5，旧判定不会从缓存里被端出来；`prompt-dump` 里老师层扫描与答题的钉子会动——预期内，和战役一起重钉。
- 考题先加、预测先交，再开火：答题那一族加 `"She is in Grade 9."`（met）、`"她是九年级学生。"`（met）、`"She is in Grade 11."`（not）；扫描那一族加一篇人物只写"Grade 9 student"、不写岁数的草稿，`age` 必须 met。原有各格预测不变；要声明的容差集开火前写下。
- **扫描、答题两族都跑 ×3**（判定标准两族都读）。破门即停。

### 2. 提示句那次调用

- 输入不变：题干、"回答里说清"、学生这条回答、语言；**加上**这一条的各段（带编号 `p1`…）。仍然看不到 judge 的 criteria、调查数据、草稿。
- 输出义务改为 `{ "missing": string[] }`，元素只能是这一条的段编号。**删掉** `line` 自由文本、写句子的那几条规则、以及只对自由文本有意义的守卫（回声、数字、长度）。
- 提示词的规则只有这几条：逐段判断学生的回答里有没有这一段的意思（换了说法也算有）；**拿不准就不列**；一段都说不出来就返回空数组；只输出编号。
- 宿主端：丢掉不认识的编号、去重、按段在原文里的顺序排；空了 → `hint: null` → 固定那句。渲染用 `ui.teacher.hint_template` ＋ `hint_part` ＋ `hint_join`（见下），渲染出的整句再过一遍 `redlineHits()`，不过就 null。
- hint 的 schema 版本升一，旧的提示句不会从缓存里被端出来。
- 补充令三的截止时间照旧。

### 3. 新文案键（`content/ui.zh.json`／`content/ui.json` › `teacher`）

| 键 | 中文（逐字） | 英文（逐字） |
|---|---|---|
| `hint_template` | 还差：{parts}。再答一次，或者写进草稿。 | Still missing: {parts}. Answer again, or put it in your draft. |
| `hint_part` | 「{part}」 | “{part}” |
| `hint_join` | 、 | ; |

（英文 `hint_join` 是分号加一个空格。）红线已过。

### 4. 钉子（每条都要先证明会咬）

1. 每条题每种语言至少一段；段的字逐字等于本令定稿表（从表里读，不手抄）；characteristics 的段里没有"可以参考"／"can be based on"。故意改坏一段 → 红。
2. 宿主端：不认识的编号被丢掉；全不认识 → null；重复去重；顺序按原文。
3. 判定那次调用的钉子（`test/prompt-dump.test.ts`）一个不动 → **不跑战役**。
4. 渲染出的每一句都等于"框＋原字"：从包里的段反推，不许手抄期望字符串。

## 验收

- 中英走查，同一批回答重跑，每行记下挑了哪几段、渲染出的整句。
- 独立复读（三个读者＋裁判），**只问两件事**：①每一段被说"还差"的，学生的回答里是不是真的没有（换了说法也算有）；②屏幕上的整句是不是恰好等于框＋原字。**0 违规才过**。
- 全量测试、tsc、lint；录像回放只在声明过的格子上变。

## 做完之后

顺序：①第 1b 节（判定改动＋战役）→ ②第 1～4 节（点＋提示句，不动判定）→ 走查＋复读 → ③第六批（`copy_batches_zh.md`／`copy_batches_en.md` 末尾）照常逐句核查后落地。三样都过了，本地这批提交一起上线：推 main、部署、线上复验（老师题答错出"还差：「…」"、拿不准时退回固定那句、答对点亮蓝勾、写"九年级"点亮年龄那一条）。

## 停手上报

- 复读有违规。
- 返回空数组（退回固定那句）的比例过半——说明模型挑不动，要重新看段是怎么切的。
