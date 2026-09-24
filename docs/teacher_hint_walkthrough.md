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

## 中文

**还没有跑。** 提示句读的是中文题干和"回答里说清"，而这 7 道题的中文定稿（工单第 0 步第 6 项的附表）还没到——用旧题跑出来的样本，定稿一换就作废。附表到了、落地以后，用同一个脚本 `HINT_LANG=zh` 跑，结果补在这里。回答已经在脚本里写好（和英文一一对应）。
