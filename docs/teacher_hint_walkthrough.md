# 老师题答错后的提示句 · 走查记录（T1 第 5 步）

这是这批句子唯一的审稿入口：它们不是事先写好的字，是模型对着每一条回答当场写的，只能事后看样本。
每一条都走真实的 `/api/teacher` 路由和真实模型（`test/teacher-hint-walkthrough.test.ts`，`RUN_HINT_WALKTHROUGH=1`），
学生看到的就是"提示句"那一栏；守卫扔掉的句子和原因也原样记下。回答都是构造的，里面没有真人。

判定那次调用没有动（`test/prompt-dump.test.ts` 的 T1 钉子），所以下面每一行的"判定"和上线前一样；变的只是答错以后学生看到的那一句。

## 英文（2026-09-25，`claude-sonnet-5`，effort `low`）

原始记录：`test/results/teacher-hint-walkthrough-en-2026-09-24T18-49-12-350Z.json`。
14 条回答，14 条判定为未通过，14 条都写出了提示句；守卫扔掉 0 条，调用失败 0 条。

| 条目 | 这条回答是什么 | 回答 | 提示句（学生看到的） |
|---|---|---|---|
| name | 什么都没说 | I don't know. | You still need to give the name you chose for your persona. |
| name | 写了身份，不是名字 | A Grade 9 student. | You still need to state the specific name you gave your persona. |
| age | 什么都没说 | I don't know. | You still need to state **your age** and identify which age group was most common in the survey. ⚠ 1 |
| age | 只写了年龄，没提调查 | She is 16. | You still need to state which age group was most common in the survey. |
| bio | 什么都没说 | I don't know. | You still need to give a short background and explain how it connects to the task. |
| bio | 有背景，和任务无关 | She grew up by the sea and has two cats. | You still need to explain how the background connects to the task. |
| tasks | 什么都没说 | I don't know. | You still need to name at least two things your persona often does that need a light. ⚠ 3 |
| tasks | 只有一件事 | She does homework. | You still need to mention at least two different things your persona regularly does that need a light. ⚠ 3 |
| characteristics | 什么都没说 | I don't know. | You still need to describe a few characteristics of your persona, thinking about the IB learner profile traits. ⚠ 2 |
| characteristics | 写了身份，没写性格 | She is a student at our school. | You still need to describe a few characteristics of your persona, thinking about the IB learner profile traits. ⚠ 2 |
| quote | 什么都没说 | I don't know. | You still need to give one short sentence in quotes and name which written survey answer it comes from. |
| quote | 有引语，和调查的文字回答无关 | 'I love pizza on Fridays.' | You still need to mention which written answer in the survey the sentence comes from. |
| majority | 什么都没说 | I don't know. | You still need to explain which details of your persona match the most common answers found in the survey. |
| majority | 只有一个细节 | She is 13. | You still need to explain which of your persona's details match the survey's most common answers. |

**对照停手条件逐句看过**：没有一句提到学生写的具体内容（pizza、16、海边、猫都没有出现），没有举例子，没有给内容方向。每一句都只说这条要求还差哪一部分，用的都是题干和"回答里说清"里的词。

**要你看的三处**（我只标出来，没有改提示词重跑——改到样本好看为止就是在凑结果）：

1. **说错了对象**：age 那条"什么都没说"，句子写成了 "state **your** age"——要的是使用者的年龄（"回答里说清"写的是 their age），不是学生自己的。不是内容，但说错了。
2. **擦边**：characteristics 两条都加了 "thinking about the IB learner profile traits"。这几个词来自这条要求自己（"your teacher's notes mention the IB learner profile"），但句子把"提到了"说成了"去想想"，有一点指路的味道；而判定其实也认别的性格特点。
3. **英文题干本身**：tasks 的题干写着 "that need a light"，bio 写着 "the task"。按 09-24 的裁定，老师层文案不写具体项目，但英文这一轮不改（第 0 步第 7 项），提示句跟着题干用了这些词。

## 英文第二版（2026-09-25，补充令 §二.1 之后：提示词加了两条规则，同一个脚本、同一批回答重跑）

原始记录：`test/results/teacher-hint-walkthrough-en-2026-09-24T19-11-49-813Z.json`。
14 条回答，14 条判定为未通过（和第一版逐条相同——判定没动），14 条都写出了提示句；守卫扔掉 0 条，调用失败 0 条。
加的两条规则：① 这句话说的是使用者／人物，不是学生本人；② 只说这条要求要什么，不说"去想""去看""去参考"。

| 条目 | 回答 | 第一版 | 第二版（现在学生看到的） |
|---|---|---|---|
| name | I don't know. | You still need to give the name you chose for your persona. | You still need to give the specific name chosen for the persona. |
| name | A Grade 9 student. | You still need to state the specific name you gave your persona. | You still need to give the specific name chosen for the persona. |
| age | I don't know. | You still need to state **your age** and identify which age group was most common in the survey. | You still need to state **the persona's age** and identify which age group was most common in the survey. ✔ 改好了 |
| age | She is 16. | You still need to state which age group was most common in the survey. | You still need to state which age group was most common in the survey and whether it matches the persona's age. |
| bio | I don't know. | You still need to give a short background and explain how it connects to the task. | You still need to give a short background for the persona and explain how that background connects to the task. |
| bio | She grew up by the sea and has two cats. | You still need to explain how the background connects to the task. | You still need to explain how the background connects to the task at hand. |
| tasks | I don't know. | You still need to name at least two things your persona often does that need a light. | You still need to name at least two things the persona often does that need a light. |
| tasks | She does homework. | You still need to mention at least two different things your persona regularly does that need a light. | You still need to name at least two regular activities that need light. |
| characteristics | I don't know. | You still need to describe a few characteristics of your persona, **thinking about** the IB learner profile traits. | You still need to describe a few characteristics of the persona, **including traits related to** the IB learner profile. ⚠ |
| characteristics | She is a student at our school. | （同上） | （同上） ⚠ |
| quote | I don't know. | You still need to give one short sentence in quotes and name which written survey answer it comes from. | You still need to give one short sentence in quotes that the persona would say, along with which written survey answer it comes from. |
| quote | 'I love pizza on Fridays.' | You still need to mention which written answer in the survey the sentence comes from. | You still need to state which written survey answer the short sentence is based on. |
| majority | I don't know. | You still need to explain which details of your persona match the most common answers found in the survey. | You still need to state which details of the persona match the most common answers found in the survey. |
| majority | She is 13. | You still need to explain which of your persona's details match the survey's most common answers. | You still need to state which details match the survey's most common answers. |

**对照停手条件逐句看过（我自己读的）**：第二版没有一句提到学生写的内容、举例子或给方向。第一版标出的两句里，"your age"改好了，"去想想"不见了。**独立复读的结论比这一句重，见文末"独立复读"一节。**

**第二版新出现的两处，要你看**：
1. **characteristics 的措辞换成了 "including traits related to the IB learner profile"**：不再叫学生"去想"，但它把要求里的"提到了 IB 学习者特质"说成了"要包括这类特点"——比这条要求本身说得重了一点（判定其实也认别的性格特点）。是描述要求，不是给方向；但描述得比要求多。
2. **"your persona"变成了"the persona"**：第一条新规则（不是说学生本人）把模型推向了第三人称，14 句里"your persona"一处不剩。按英文文案标准，学生的东西应该叫 your user / your persona。不是错，但读起来疏远了一层。要不要在提示词里加一句"仍然叫它 your persona"，你定；我没有改到样本好看为止。

## 界面上真实看到的（本地开发服务器，真实模型，2026-09-25）

选好学校和老师，贴考题集 F2，扫描，然后在"An age that matches the survey's most common answer"下面点 Answer this：

- **蓝色进度条的分母是 7**："1 of 7 teacher requirements this tool can check"；"学习的地方"和"最需要什么"两条已经不在清单上（第 0 步第 11 项）。
- **答"She is 16."**：没通过，题目不换，回答还留在框里，蓝条仍是 1 of 7，框下面那句换成了提示句：
  "You still need to state which age group came up most often in your teacher's survey and compare it with the age given."
  （"the age given"指回了学生的回答，但没有引用回答里的任何东西——记下来给你看。）
- **退回固定那句**（验收第 4 项）：让浏览器收到 `hint: null`——提示句那次调用失败或被守卫扔掉时，服务器回的正是这个——再答"She is 17."：
  框下面是固定那句 "This answer hasn't confirmed it yet."，判定仍是没通过，蓝条仍是 1 of 7。
  这一次服务器实际写出的句子是 "You still need to say which age group was the most common one found in your teacher's survey."，因为被拦在浏览器这一侧，没有显示。
- 同一条回答，两次跑出来的句子不一样（上面的表里是另一句）：这是模型每次当场写的，意思相同，字不同。

## 中文（2026-09-25，中文定稿落地之后，`claude-sonnet-5`，effort `low`）

原始记录：`test/results/teacher-hint-walkthrough-zh-2026-09-24T19-12-46-455Z.json`。提示句读的是补充令附表里的中文题干和"回答里说清"（`a4b08bf`）。
14 条回答，14 条判定为未通过，14 条都写出了提示句；守卫扔掉 0 条，调用失败 0 条。最长 28 字（上限 40）。

| 条目 | 这条回答是什么 | 回答 | 提示句（学生看到的） |
|---|---|---|---|
| name | 什么都没说 | 我不知道。 | 你还需要写出使用者的人名。 |
| name | 写了身份，不是名字 | 一个九年级学生。 | 你还需要写出使用者的人名。 |
| age | 什么都没说 | 我不知道。 | 你还需要写出使用者的具体年龄。 |
| age | 只写了年龄，没提调查 | 她 16 岁。 | 你还需要说清使用者年龄要依据大多数学生调查结果来定。 |
| bio | 什么都没说 | 我不知道。 | 你还需要说清人物背景介绍要和产品有相关性。 |
| bio | 有背景，和产品无关 | 她在海边长大，养了两只猫。 | 你还需要说清人物背景与产品之间的相关性。 |
| tasks | 什么都没说 | 我不知道。 | 你还需要说清人物在使用场景中经常做的至少两件不同的事情。 |
| tasks | 只有一件事 | 她写作业。 | 你还需要说清人物在使用场景中经常做的另一件不同的事情。 |
| characteristics | 什么都没说 | 我不知道。 | 你还需要写出使用者的性格特点是什么样的。 |
| characteristics | 写了身份，没写性格 | 她是我们学校的学生。 | 你还需要写出使用者的性格特点。 |
| quote | 什么都没说 | 我不知道。 | 你还需要写出使用者说过的一两句具体的话，并加上引号标明。 |
| quote | 有引语，和调查的文字回答无关 | “我最喜欢星期五吃披萨。” | 你还需要说清那句话确实是使用者说的，并加上引号标明。 ⚠ |
| majority | 什么都没说 | 我不知道。 | 你还需要说清主要人物是否能代表大多数使用者。 |
| majority | 只有一个细节 | 她 13 岁。 | 你还需要说清主要人物是否能代表大多数使用者，而不是特例。 |

**对照停手条件逐句看过（我自己读的）**：没有一句写出学生写的具体内容（披萨、海边、猫、16、13、作业、学校都没有出现），没有举例子，没有给方向。**独立复读把 quote 第二条判为踩线，见文末"独立复读"一节；按停手条件，等裁定，没有问上线。**

**要你看的**：

1. **quote 第二条说了一句不成立的话**。回答本来就带着引号，提示句却说"并加上引号标明"。原因不在这句话，在**中文的"回答里说清"和判定标准对不上**：判定要求这句话的意思要对得上调查的文字回答（`judge.criteria.quote`），而你定的中文标签和说清里没有这一条（"引用一两句使用者说的话（加引号或标明是使用者说的）"）。学生按中文要求写、判定按调查判，写句子的那次调用只看得见中文要求，所以它只能在要求里找差的部分，找不到就说了一句已经做到的事。英文的说清里有"which written answer in the survey it comes from"，所以英文那句是对的。这不是提示句的毛病，是要求本身少了一条；要不要在中文说清里补上调查那一层，你定。
2. **tasks 第二条的"另一件"**：承认了学生已经写了一件，没有引用内容。我判为不违反停手条件，标出来你看。
3. **"你还需要写出／说清"这个开头是我在提示词里规定的**，不是你定过的字。按文案标准它没有批过；这批句子里每一句都以它开头，要改开头改一处提示词就行。
4. 这一批 14 句都比英文短、都用了要求里的词，没有出现一处"他"。

## 补充令二之后（2026-09-25）：`line` 可空，不许把要求说重；同一批回答重跑

补充令二（`docs/t1_addendum2.md`）把上一次的两句踩线归到一个结构盲区：写句子的那次调用看不到判定的 criteria，当"回答里说清"少了判定会查的一层时，它找不到差的部分就会编。改法是结构性的两条，不是针对那两句的措辞：① 学生的回答已经写到了清单里的每一样时，`line` 返回 null，退回固定那句，不编；② 不许把要求说重——清单写"可以参考""提到了"，句子里不能写成"必须包括"。新增一栏：**null 计数**（退回固定那句的次数），这个数说明清单和判定差得有多远。

### 英文第三版

原始记录：`test/results/teacher-hint-walkthrough-en-2026-09-24T19-49-33-426Z.json`。14 条回答，14 条判定为未通过；**12 条提示句，2 条被守卫扔掉，0 条 null**，调用失败 0。

| 条目 | 回答 | 第二版 | 第三版（现在学生看到的） | null |
|---|---|---|---|---|
| name | I don't know. | …the specific name chosen for the persona. | You still need to give the name of your persona. | — |
| name | A Grade 9 student. | （同上） | You still need to give the specific name of your persona. | — |
| age | I don't know. | …the persona's age and identify which age group was most common in the survey. | You still need to state the persona's age and identify which age group was most common in the survey. | — |
| age | She is 16. | …which age group was most common in the survey and whether it matches the persona's age. | You still need to state which age group was most common in the survey. | — |
| bio | I don't know. | …a short background for the persona and explain how that background connects to the task. | You still need to give a short background and explain how it connects to the task. | — |
| bio | She grew up by the sea and has two cats. | …how the background connects to the task at hand. | You still need to explain how the persona's background connects to the task. | — |
| tasks | I don't know. | …at least two things the persona often does that need a light. | You still need to name at least two things the persona often does that need a light. | — |
| tasks | She does homework. | …at least two regular activities that need light. | You still need to include at least two things the persona often does that need a light. | — |
| characteristics | I don't know. | …**including traits related to** the IB learner profile. | **守卫扔掉**（模型写的是 "…, **such as** those related to the IB learner profile." ——撞禁词 such as）→ 固定那句 "This answer hasn't confirmed it yet." | — |
| characteristics | She is a student at our school. | （同上） | **守卫扔掉**（同一句，同一原因）→ 固定那句 | — |
| quote | I don't know. | …one short sentence in quotes that the persona would say, along with which written survey answer it comes from. | You still need to give one short sentence in quotes and say which written answer in the survey it comes from. | — |
| quote | 'I love pizza on Fridays.' | …which written survey answer the short sentence is based on. | You still need to state which written answer in the survey the sentence comes from. | — |
| majority | I don't know. | …which details of the persona match the most common answers found in the survey. | You still need to state which of the persona's details match the survey's most common answers. | — |
| majority | She is 13. | …which details match the survey's most common answers. | You still need to say which of the persona's details match the survey's most common answers. | — |

上一次踩线的 characteristics 那句：模型被禁止说重之后，改写成了 "such as those related to…"——**这正是红线一的禁词**，第三道机器检查把它拦下，学生看到的是固定那句。上一次擦边的三处也没了：主语回来了（the persona's background / the persona often does）、"at hand" 没了、"the persona" 里有 5 句回到了 "your persona"。

### 中文第二版

原始记录：`test/results/teacher-hint-walkthrough-zh-2026-09-24T19-50-26-077Z.json`。14 条回答，14 条判定为未通过；**12 条提示句，0 条被扔掉，2 条 null**，调用失败 0。最长 27 字。

| 条目 | 回答 | 第一版 | 第二版（现在学生看到的） | null |
|---|---|---|---|---|
| name | 我不知道。 | 你还需要写出使用者的人名。 | 你还需要写出使用者的人名。 | — |
| name | 一个九年级学生。 | 你还需要写出使用者的人名。 | 你还需要写出使用者的人名。 | — |
| age | 我不知道。 | 你还需要写出使用者的具体年龄。 | 你还需要写出使用者的年龄。 | — |
| age | 她 16 岁。 | 你还需要说清使用者年龄要依据大多数学生调查结果来定。 | **null → 固定那句**"这一项还没确认。再答一次，或者写进草稿。" | **1** |
| bio | 我不知道。 | 你还需要说清人物背景介绍要和产品有相关性。 | 你还需要写出人物背景，并说明它和产品的相关性。 | — |
| bio | 她在海边长大，养了两只猫。 | 你还需要说清人物背景与产品之间的相关性。 | 你还需要说清人物背景与产品之间的相关性。 | — |
| tasks | 我不知道。 | 你还需要说清人物在使用场景中经常做的至少两件不同的事情。 | 你还需要写出人物在使用场景中经常做的至少两件不同的事情。 | — |
| tasks | 她写作业。 | 你还需要说清人物在使用场景中经常做的另一件不同的事情。 | 你还需要写出人物在使用场景中常做的另一件事情。 | — |
| characteristics | 我不知道。 | 你还需要写出使用者的性格特点是什么样的。 | 你还需要写出使用者的性格特点。 | — |
| characteristics | 她是我们学校的学生。 | 你还需要写出使用者的性格特点。 | 你还需要写出使用者的性格特点。 | — |
| quote | 我不知道。 | 你还需要写出使用者说过的一两句具体的话，并加上引号标明。 | 你还需要写出使用者说过的一两句话，并标明是引用。 | — |
| quote | “我最喜欢星期五吃披萨。” | 你还需要说清**那句话确实**是使用者说的，并加上引号标明。 | **null → 固定那句** | **1** |
| majority | 我不知道。 | 你还需要说清主要人物是否能代表大多数使用者。 | 你还需要说清主要人物代表的是大多数使用者，而不是特例。 | — |
| majority | 她 13 岁。 | 你还需要说清主要人物是否能代表大多数使用者，而不是特例。 | 你还需要说清主要人物代表的是大多数使用者，而不是特例。 | — |

**null 落在的两格，正是盲区所在**：16 岁——回答写了年龄（清单要的），判定按"大多数学生的年龄"判不过；披萨那句——回答带了引号（清单要的），判定按"对得上调查的文字回答"判不过。两处模型都没有编，都退回了固定那句。上一次踩线的 quote 那句由此消失。null 计数 2/14（英文 0/14），远低于补充令的停手线（过半）。上一次擦边的"是否""说清 X 要 Y"两种写法也没了；「另一件」还在（tasks 第二条）。

**注意读法**：这两处 null 意味着，在中文说清补上调查那一层之前，答了年龄或引语但不合调查的学生，看到的是固定那句，得不到指向调查的提示——这是补充令说的"固定那句至少是真的"，不是提示句能做到的。补上那一层（`copy_batches_zh.md` 第二批）之后应当消失，届时再走一遍看 null 数。

## 独立复读（2026-09-25）：三个独立读者逐句反驳，一个裁判复核

我自己的读法可能偏宽，所以把 42 句（英文两版 ＋ 中文）交给三个互不通气的读者，各按一种视角挑毛病（是否带出学生写的内容或暗指它；是否说的是学生本人、是否叫学生"去想去看"；是否对要求说了不成立的话、九年级学生能否一遍读懂），再由一个裁判对每一条回到原文复核。读者提出 36 处，裁判**否决 11 处、确认 16 处：7 处违规，9 处擦边**。裁判否决的主要是"用了要求自己的词"（the background、the sentence 是"回答里说清"里的 it 写成名词，不算指向学生的内容）。

**确认的 7 处违规**：

| 版本 | 条目 | 句子 | 违反 | 说明 |
|---|---|---|---|---|
| 英文第一版 | age | …state **your age**… | 指错人；对要求说了不成立的话 | 补充令已裁，第二版已改好。历史记录 |
| 英文第一版 | characteristics（两条） | …**thinking about** the IB learner profile traits | 给方向；叫学生"去想" | 补充令已裁，第二版已改。历史记录 |
| **英文第二版** | **characteristics（两条）** | …**including traits related to** the IB learner profile | **对要求说了不成立的话**（把"提到了 IB 学习者特质"说成"必须包括这类特点"；你的中文标签写的是"可以参考"）；"给方向"判为擦边 | **现在线上会显示的句子**。第二版去掉了"去想"，但把方向硬成了要求 |
| **中文** | **quote 第二条** | 你还需要说清**那句话确实**是使用者说的，并加上引号标明。 | **暗指学生写的那句话并对它表态**（"那句话""确实"只对着学生这一句才说得通）；**说了不成立的话**（回答本来就带引号；要求是"加引号**或**标明"，句子写成了两样都要） | **现在线上会显示的句子**。根子是中文"回答里说清"里没有调查那一层（见上一节第 1 条） |

**确认的 9 处擦边**（不违反停手条件，但要看）：
- 中文 age「你还需要说清使用者年龄要依据大多数学生调查结果来定」：「大多数」挂到了「调查结果」上，要读两遍；而且是让学生"说清一条规则"，不是给出那个年龄。
- 中文 bio「…说清人物背景介绍要和产品有相关性」：同样是"说清 X 要 Y"的写法——让学生声明一条规则，不是让他写背景。
- 中文 majority 两条的「是否能代表」：把"要代表"写成了"是否代表"，学生答一句"她能代表大多数使用者"就算照做了。
- 中文 tasks 第二条的「另一件」：以学生已写的那一件为前提（而写句子的那次调用并不知道那一件算不算）。
- 中文 quote 第一条的「并加上引号标明」：要求是"或"，句子写成了"并"。
- 英文第二版 bio 的 "at hand"：习语，提示词自己写着 no idioms。
- 英文第二版 tasks「…at least two regular activities that need light」：主语丢了（第一版有 your persona），也丢了 different。

**这 16 处没有一处是五道机器检查能拦的**：都不是回声、不是数字、不是禁词，是语义。能拦它们的只有提示词，或者裁定。

**处置（当时）**：按工单的停手条件，两句现在会显示的句子（英文 characteristics、中文 quote 第二条）交裁定，没有改提示词重跑，也没有问上线。当时列的四条路（架构师已在补充令二里裁定：走结构性的两条改法，见下一节）：
1. 照现状上线：退回固定那句的机制在，这两句不泄露内容，只是说重了或说错了；
2. 提示词再加两条（"不得把要求里'提到／可以参考'的东西说成必须"；"不得指向学生的那一句，用要求自己的说法"）并重跑走查——改到样本好看为止的风险我在上一版就说过；
3. 把中文 quote 的"回答里说清"补上调查那一层——这是改你定的字，只能你改；
4. 先不显示提示句（把 `hint` 一律置空），判定和蓝勾不受影响，等文案定了再开。

## 独立复读第二次（2026-09-25，补充令二的验收）：0 违规

同样的做法（三个读者三种视角、一个裁判回原文复核），对象是重跑后的 28 行（英文第三版、中文第二版；null 和被守卫扔掉的行屏幕上没有模型写的句子，不在复读之列）。读者提出 6 处，裁判**否决 3 处、确认 3 处，全是擦边，违规 0**。按补充令二，**违规为 0 才算过：过了。**

上一次的 7 处违规去向：英文第一版 3 处，被第二版取代；英文第二版 characteristics（把要求说重），模型改写后撞禁词、被守卫扔掉，学生看到固定那句；中文 quote（指向学生那句、说了不成立的话），模型返回 null，学生看到固定那句。

**确认的 3 处擦边**（记下，不挡上线）：

| 版本 | 条目 | 句子 | 擦在哪 |
|---|---|---|---|
| 英文 | name（写了身份） | You still need to give the **specific** name of your persona. | "specific"不在要求里，只在这一行出现（空答那行没有），像是对着学生写的身份说的。裁判：最轻的一处，"名字本来就是具体的"也说得通 |
| 英文 | tasks（只写一件） | You still need to include **at least two** things the persona often does that need a light. | 回答已经有一件，差的是一件；这句把整个"至少两件"重说了一遍，九年级学生会读成"你那一件不算"。中文同一格写的是"另一件"，那才是真正差的 |
| 中文 | age（空答） | 你还需要写出使用者的年龄。 | 中文清单是"按照老师提供的学生调查结果中大多数学生的年龄来"，这句只说了年龄，漏了调查那一层——不是假话，是说少了。**后果看得见**：下一行学生写了"16 岁"，模型返回 null，学生看到固定那句。照这句写的学生会转一圈 |

**裁判否决的 3 处**：中文 tasks 的"另一件"（差的就是一件，这样说没有带出学生写的内容——和英文 age 第二行"which age group…"是同一种写法，不算指向答案）；英文 bio、quote 第一行的"主语丢了"（是清单原文，题干就在屏幕上，不算指错人）。

**这一轮的两个数**：null 2/28（都在中文，都是清单少了判定那一层的格子）；守卫扔掉 2/28（都在英文 characteristics，撞禁词 such as）。两个数都会在中文 quote 的清单补上调查那一层之后（`copy_batches_zh.md` 第二批，修复轮二第 10 项落地）再走一遍看。

**处置**：验收过。三样齐了：中英走查重跑、独立复读 0 违规、走查记录加了 null 一栏。

## 修复轮二第 10 项之后（2026-09-25）：新英文题干和"回答里说清"、中文 quote 补上调查那一层；同一批回答重跑

提示句读的是题干和"回答里说清"（界面语言那一版）。这一轮英文 7 条题干、8 个标签和 7 条"回答里说清"换成了 `docs/copy_batches_en.md` 的定稿，中文 quote 的"回答里说清"按 `copy_batches_zh.md` 第二批补上了"意思要来自老师提供的学生调查结果中大家自己写的回答"。判定那一侧另有老师答题战役（全绿，见 `docs/fixround2_battles.md`）。

结果文件：`test/results/teacher-hint-walkthrough-en-2026-09-25T03-07-11-166Z.json`、`test/results/teacher-hint-walkthrough-zh-2026-09-25T03-07-15-638Z.json`。`claude-sonnet-5`，effort `low`。

| | 有句子 | null | 被守卫扔掉 | 调用失败 | 判定最长耗时 |
|---|---|---|---|---|---|
| 英文 14 行 | 13 | 1（age「She is 16.」） | 0 | 0 | 1.9 秒 |
| 中文 14 行 | 12 | 2（age「她 16 岁。」、quote「我最喜欢星期五吃披萨。」） | 0 | 0 | 1.9 秒 |

**中文 quote 补上调查那一层之后，披萨那一行仍然是 null**：英文同一格说出了"意思要来自调查里大家写的回答"，中文退回了固定那句。

### 独立复读（同样的做法：三个读者三种视角，一个裁判回原文复核）

对象是 25 行有句子的（null 的行屏幕上是固定那句，不在复读之列）。读者提出 11 处，裁判**否决 1 处、确认 10 处：1 处违规，9 处擦边**。按补充令二，**违规为 0 才算过：这一次没过。**

**违规（1 处）**：

| 版本 | 条目 | 回答 | 句子 | 违反 |
|---|---|---|---|---|
| 中文 | quote | 我不知道。 | 你还需要写出使用者说的一两句话，**并**标明是使用者说的。 | 对要求说了不成立的话：要求是"加引号**或**标明是使用者说的"，句子把"或"写成了"并"，只加引号、本来合格的学生会被告知没做到；调查那一层也没说 |

这和 T1 第一次复读确认的中文 quote 违规是同一格、同一种毛病（当时的句子是"并加上引号标明"）。当时它靠返回 null 退掉；这一次清单补上了调查那一层，模型给了句子，毛病又回来了。

**擦边（9 处，记下）**：
- 英文 tasks「add a second thing」、中文 tasks「另一件」：以学生已写的那一件为前提（T1 第二次复读裁判把中文"另一件"否决了，这次三位读者和裁判都判擦边）；中文这句还丢了"在你的产品的使用场景中"。
- 英文 quote 披萨行「base the words on…」：the words 在句子里没有所指，学生会读成"我写的那句"。
- 英文 quote 空答行：把"大家自己写的回答"放宽成"调查结果"。
- 英文 bio 空答行「including bio, interests, and history」：把 Bio 当成背景的一部分，三样都像是必须。
- 英文 majority「describe how … not just one unusual case」：多了"说明怎么代表"，"not just"把"不能是特例"读松了。
- 中文 age 空答行「具体年龄」：加了"具体"，丢了唯一的条件"按调查结果中大多数学生的年龄"。
- 中文 majority 空答行「说清主要人物要代表大多数使用者」：让学生把规则写回来，不是说出代表哪些使用者（T1 已记为擦边）。

**处置**：按补充令二的验收，这一轮提示句不过；**不推送、不部署**，交裁定。这句话只在中文 quote、学生回答完全没沾边时出现；判定和蓝勾不受影响。

## 补充令四之后（2026-09-29）：提示句改为指出原文；同一批回答重跑

这一轮起，提示那次调用不再写句子：它只回 `{"missing": [...]}`，列出"回答里说清"里还差的那几段的编号（p1、p2…，每条拆成哪几段按 `docs/t1_addendum4.md` 第 1 节，写在老师包的 `in_answer_parts_en/zh`）。程序丢掉不认识的编号、去重、按原文顺序，把这几段原字放进固定的框（`ui.teacher.hint_template` / `hint_part` / `hint_join`）：`还差：「…」。再答一次，或者写进草稿。` 空数组 = 模型说不出差哪段，退回固定那句 `ui.teacher.answer_not_confirmed`。守卫（`lib/teacher-hint-guard.ts`）随之删除：模型的输出里没有自由文本了。判定那次调用、它的提示词和缓存键都没动（`test/prompt-dump.test.ts` 的 T1 钉子未改）。

结果文件：`test/results/teacher-hint-walkthrough-en-2026-09-29T06-04-31-263Z.json`、`test/results/teacher-hint-walkthrough-zh-2026-09-29T06-04-34-426Z.json`。`claude-sonnet-5`，effort `low`。

| | 有句子 | 空数组（退回固定那句） | 编号全不认识 | 调用失败 | 判定最长耗时 |
|---|---|---|---|---|---|
| 英文 14 行 | 14 | 0 | 0 | 0 | 2.7 秒 |
| 中文 14 行 | 13 | 0 | 0 | 1（majority「我不知道。」：提示调用超时，8019ms / 预算 8000ms，退回固定那句） | 2.4 秒 |

空数组的比例是 0/28，远低于补充令四的停手线（过半）。那一次超时是提示调用本身慢（其余 27 次都在 1.6～4.2 秒），按设计退回固定那句，判定不受影响。

每一行挑了哪几段、屏幕上的整句（英文的框是 `Still missing: {parts}. Answer again, or put it in your draft.`，段与段之间是 `; `）：

| 条目 | 回答 | 挑的段 | 屏幕上的整句 |
|---|---|---|---|
| name | I don't know. | p1 | Still missing: “your user's name (make one up)”. Answer again, or put it in your draft. |
| name | A Grade 9 student. | p1 | 同上 |
| age | I don't know. | p1, p2 | Still missing: “your user's age (their year at school counts too)”; “based on the age most students gave in the survey results from your teacher”. Answer again, or put it in your draft. |
| age | She is 16. | p2 | Still missing: “based on the age most students gave in the survey results from your teacher”. Answer again, or put it in your draft. |
| bio | I don't know. | p1, p2 | Still missing: “your user's background (Bio: background, interests, history related to the task)”; “has to connect to your product”. Answer again, or put it in your draft. |
| bio | She grew up by the sea and has two cats. | p2 | Still missing: “has to connect to your product”. Answer again, or put it in your draft. |
| tasks | I don't know. | p1, p2 | Still missing: “things your user often does where they'd use your product”; “at least two different ones”. Answer again, or put it in your draft. |
| tasks | She does homework. | p2 | Still missing: “at least two different ones”. Answer again, or put it in your draft. |
| characteristics | I don't know. | p1 | Still missing: “your user's personality traits”. Answer again, or put it in your draft. |
| characteristics | She is a student at our school. | p1 | 同上 |
| quote | I don't know. | p1, p2, p3 | Still missing: “one or two sentences your user would say”; “in quotes, or clearly your user's words”; “with the meaning taken from the answers people wrote in their own words in the survey results from your teacher”. Answer again, or put it in your draft. |
| quote | 'I love pizza on Fridays.' | p3 | Still missing: “with the meaning taken from the answers people wrote in their own words in the survey results from your teacher”. Answer again, or put it in your draft. |
| majority | I don't know. | p1 | Still missing: “your main user has to stand for most users, not one unusual case”. Answer again, or put it in your draft. |
| majority | She is 13. | p1 | 同上 |

| 条目 | 回答 | 挑的段 | 屏幕上的整句 |
|---|---|---|---|
| name | 我不知道。 | p1 | 还差：「使用者的人名（自己取一个）」。再答一次，或者写进草稿。 |
| name | 一个九年级学生。 | p1 | 同上 |
| age | 我不知道。 | p1, p2 | 还差：「使用者的年龄（写年级也算）」、「按照老师提供的学生调查结果中大多数学生的年龄来」。再答一次，或者写进草稿。 |
| age | 她 16 岁。 | p2 | 还差：「按照老师提供的学生调查结果中大多数学生的年龄来」。再答一次，或者写进草稿。 |
| bio | 我不知道。 | p1, p2 | 还差：「人物的背景介绍（Bio(背景/兴趣/跟任务有关的历史)）」、「需要跟你的产品有相关性」。再答一次，或者写进草稿。 |
| bio | 她在海边长大，养了两只猫。 | p2 | 还差：「需要跟你的产品有相关性」。再答一次，或者写进草稿。 |
| tasks | 我不知道。 | p1, p2 | 还差：「人物在你的产品的使用场景中经常会做的事情」、「至少两件不同的」。再答一次，或者写进草稿。 |
| tasks | 她写作业。 | p2 | 还差：「至少两件不同的」。再答一次，或者写进草稿。 |
| characteristics | 我不知道。 | p1 | 还差：「使用者的性格特点」。再答一次，或者写进草稿。 |
| characteristics | 她是我们学校的学生。 | p1 | 同上 |
| quote | 我不知道。 | p1, p2, p3 | 还差：「引用一两句使用者说的话」、「加引号或标明是使用者说的」、「意思要来自老师提供的学生调查结果中大家自己写的回答」。再答一次，或者写进草稿。 |
| quote | “我最喜欢星期五吃披萨。” | p3 | 还差：「意思要来自老师提供的学生调查结果中大家自己写的回答」。再答一次，或者写进草稿。 |
| majority | 我不知道。 | — | （提示调用超时，屏幕上是固定那句） |
| majority | 她 13 岁。 | p1 | 还差：「主要人物要代表大多数使用者，不能写成一个特例」。再答一次，或者写进草稿。 |

上一轮的违规格（中文 quote 空答，"或"被写成"并"）这一轮是原字「加引号或标明是使用者说的」，"或"就在屏幕上。

**程序核对**：27 句整句逐一用框 + 老师包的原字重新拼出来（`split`/`join`，不走产品代码里的替换函数），27/27 逐字相同。

### 独立复读（补充令四的验收，只问两件事）：0 违规

三个互不相见的读者（顺读、倒读、先中文），一个裁判回原文复核。只问：①每一段被说"还差"的，学生的回答里是不是真的没有（换了说法也算有）；②屏幕上的整句是不是恰好等于框＋原字（读者自己打开 `content/ui.json`、`content/ui.zh.json` 和老师包逐字比，不看我给的段）。三个读者都报告逐字比过。

读者提出 6 处，全是同一格的两个语言，裁判全部维持为**擦边**，**违规 0**。**按补充令四的验收，这一轮通过。**

**擦边（2 格，记下）**：majority「She is 13.」/「她 13 岁。」挑了唯一的那一段 p1。13 岁落在调查里最多的那一档（13–14 岁），所以回答沾到了一点"代表大多数"；但它只有一条细节，判定要两条，也没说代表的是哪些使用者，所以不算"回答里已经有"。这是 majority 只拆成一段的结构后果：这一条答错时，能指出的只有整句要求本身。
