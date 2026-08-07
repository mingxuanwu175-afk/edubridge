# 暂停点② · 线上走查报告（V1 Sprint 1）

环境：本地 dev 服务器跑**真实管线**（非 mock），代码 = `main` 合并后 `8a93949`。
真实文本、完整闭环、中英双语态各一遍。

> **截图缺口（需要你配合）**：本轮无法产出截图——Browser 面板未在你的界面上显示，
> 页面不合成帧，`screenshot` 超时。下方以**逐字页面文本**作为证据（比截图更精确、可复核）。
> 若你打开 Browser 面板并告知，我可在一分钟内补拍 J3② 两形态的截图。

---

## 1. EN 完整闭环

**① paste → scan**（草稿：九年级书包，3/5 完成）

```
3 of 5 checkpoints complete
✓ User Persona     From your text: "Grade 9 students at my school carry their full schoolbag to the bus every morning"
  Problem Statement  Not yet
✓ Context          From your text: "carry their full schoolbag to the bus every morning"
  Justification      Not yet
✓ Evidence         From your text: "I surveyed twelve classmates and nine of them said the bag feels too heavy on the walk"
```

**② Fix Next → answer → 确认**（priority 指向 Problem Statement）

```
✅ Problem Statement satisfied
4 of 5 checkpoints complete
✓ Problem Statement  From your answer: "The bag is so heavy that my classmates have to switch
                     shoulders every few minutes on the walk, and two of them stop to put it
                     down before they reach the bus stop."
```

→ **Batch 0 的"From your answer:"溯源正确**：该 span 来自回答、不在草稿里，文案如实说明。

**③ Summary**（四区齐全）

```
Summary
If you want it stronger before submitting: Justification is the gap to work on first.
YOUR DRAFT AS A MAP
  Grade 9 students at my school carry their… · The bag is so heavy that my classmates…
  User Persona / Problem Statement / Context / Justification（无引用）/ Evidence
YOUR ANSWERS FROM THIS SESSION   [Copy all as text]
  Your own words from this session, exactly as you typed them. The highlighted part is
  what carried the checkpoint. Weave them into your draft yourself.
WHAT IS STILL OPEN
  Justification — What this problem costs — what is lost while it stays unsolved — is not yet shown.
```

→ 导图中心是**学生原话**（persona span · problem span），非系统措辞；P4 零 AI 成立。
→ 回答面板存**全文**、标明高亮承载句（P2 形态，取代早期 span-only）。

---

## 2. ⭐ J3② 句子锚定 —— 两形态实测

### 形态一：把回答句织入草稿 → Final scan → ✅ 保留

Final scan 按钮 → 输入屏预填 + 顶部引导条：

```
Copy your answers from the Summary into your draft above, then scan the new version.
```

把那句回答**原样织入草稿第三句**后扫描：

```
4 of 5 checkpoints complete            ← ✅ 未掉
✓ Problem Statement
  From your text: "The bag is so heavy that my classmates have to switch shoulders every few
  minutes on the walk, and two of them stop to put it down before they reach the bus stop."
```

**结论**：织入后该格保持 ✅，且前缀由 `From your answer:` 转为 `From your text:` ——
因为这一轮模型在**草稿本身**里找到了它。学生看到的语义正确：这句话现在真的在你的作业里了。

**顺带实证 J5 对症选题**：上一轮 justification 带 `restates_cause`，
本轮问题即变为针对性的 `If nothing changes, what happens to them?`（非梯子顺位题）。

### 形态二：删掉那句 → Final scan → **可见降级**

把该句从草稿删除后扫描：

```
No longer confirmed after this re-scan: Problem Statement     ← 顶部 delta 条，橙色
3 of 5 checkpoints complete
  Problem Statement  Not yet
  （rationale 回到诚实的锚键文案）
```

**结论**：降级发生且**显式告知**，不静默。J3② 的产品承诺——"✅ 只因删句而降"——在真实浏览器里成立。

---

## 3. ZH 完整闭环

中文草稿（同一题材）扫描后**全中文渲染**：格名、状态标签、原文引用前缀、诚实解释文案。

```
4 个完成，共 5 个 checkpoint
✓ 用户画像    来自你的草稿："我们班的九年级学生每天早上背着装满的书包走去公交站"
✓ 问题陈述    来自你的草稿："书包在路上压得肩膀很难受"
✓ 使用情境    来自你的草稿："每天早上背着装满的书包走去公交站"
  必要性论证  尚未出现 — 这里的第二句被读作问题的另一种说法——由它引出什么，这次扫描还没有检测到。
✓ 支持性证据  来自你的草稿："我问了十二位同学，其中九位说书包在路上压得肩膀很难受"
```

回答后：

```
✅ 必要性论证 已达成
5 个完成，共 5 个 checkpoint
✓ 必要性论证  来自你的回答："长期下去可能影响体态，也会让他们放弃放学后的球队训练"
```

Summary 全绿收束（P3 终稿 ZH）：

```
五个 checkpoint 都有着落了。每一项背后现在都有支撑。自己再通读一遍，然后交上去。
草稿的结构图 …（五格全部挂原文引用）
本次会话中你的回答  [复制全部文本]
  这些是你自己的原话，一字未改。高亮部分是承载 checkpoint 的句子。请你自己把它们织进草稿。
最终扫描 / 返回快速检查
```

→ 中文态无一处英文残留；红线禁词零命中（构建期已由 `redlines.test.ts` 覆盖 EN+ZH）。

---

## 4. 走查中发现的问题（非阻塞，登记待裁）

**W1 · 语言切换后清单滞留上一语言，直到下次扫描。**
点「中文」后，chrome（按钮、标签、提示）立即变中文，但**清单行**（格名、状态、rationale）
仍是上一次扫描生成的英文视图模型：

```
这个 checkpoint 为什么重要: Until a difficulty is stated, the design has nothing to respond to.
一个问题
Forget what you're planning to make for a second — what happens today, as things are?
```

这是设计时的明示取舍（视图模型由服务端按 lang 组装，切换不重扫就不会重建），
代码注释里写了。但学生视角是**半翻译页面**，观感不佳。

三个处置方向，供裁定：
- **A** 切换语言时自动触发一次重扫（J3① 缓存命中，零 token、零延迟，判定恒等）
- **B** 切换语言时清空清单、回到输入屏（明确"换语言=重新开始一次"）
- **C** 维持现状，仅在切换处加一行说明

我倾向 **A**：判定缓存正是为此设计的——同文重扫必然命中，学生感知是"瞬间全变中文"，
且不会丢失已有进度。

**W2 · 无观察项**：本轮未发现其它异常。降级模式、错误横幅、疲劳/parked 未在本轮触发
（各有独立单测覆盖），如需现场演示可另跑一轮。

---

## 5. W1 处置与验收（2026-08-07，裁定后追加）

**裁定**：A 方案被驳回，理由是我的前提本身错了——J3① 判定缓存是进程内的，serverless
冷启动就会 miss，重扫可能给出**不同判定**。「按了个语言按钮，判定就变了」是最违反
"无意外"原则的一类事故。改为**双语视图模型**：一次 pipeline 运行同时产出两种语言，
语言切换 = 同世代纯客户端重渲染。

**实测（本机真实 pipeline，非 mock）**

| 观测项 | 结果 |
|---|---|
| 切换耗时 | 17 ms（两帧内完成） |
| 新增网络请求 | 0 |
| statuses | 切换前后逐键相等 |
| carryAnchors | 切换前后序列化后字节相同 |
| delta 条 | 未出现（重渲染不是重扫世代） |
| 答题挣来的 ✅ | 保留，前缀正确本地化为「来自你的回答：」 |

**走查中第二个缺陷（看中文页面才看得见，看 diff 看不见）**

首版双语改造落地后，中文视图里每行的 rationale 仍是英文。原因：pipeline 只把**一种**
语言烤进 `PointAssessment.rationale`，两个视图模型读的是同一个字符串。修在了正确的层：
`rationaleKey` 按构造就是语言无关的（J1 当初把它建成诚实解释的可观测量），所以
`buildScanViewModel` 现在用这个 key 为自己的语言**重解出同一句**。不改 schema、不改文案、
不改判定——选哪一句仍然只在 pipeline 里发生一次。

修复后中文态复验：

```
必要性论证  尚未出现
未检测到对问题重要性的说明，也未检测到被定义清楚的问题。文本未指出什么正处在风险之中。

问题陈述  已完成
来自你的回答："The bag is so heavy that my classmates have to switch shoulders
every few minutes on the walk, and two of them stop to put it down before they
reach the bus stop."
```

**钉死的两条单测**
1. 裁定指定的 `answer-earned ✅ survives a language switch with statuses unchanged`
2. 文案完整性钉：每一个**可达**的 rationale key 必须在中英两侧都解得出，且中文串必须
   真的含中文字符。这条钉子当场就还本了——它揪出 `resolveRationale` 会为不可达上下文
   造出 key（给无 anchor 的 persona 行造了一个带 anchor 的 key），现在显式排除而非碰巧不踩。

**W1 修复后重跑的完整闭环**（真实 pipeline，同一条草稿）

| 环节 | 结果 |
|---|---|
| 首扫 | 3/5（persona ✅ / context ✅ / evidence ✅；problem、justification 未达成） |
| 回答 problem 的问题 | ✅ 达成，行内前缀 "From your answer:" |
| Summary | 结构图五格 + 本次会话回答（高亮承载句）+ 仍开着的缺口 |
| **J3② 形态一**：把该句织进草稿后 Final scan | ✅ **保留**，前缀正确翻成 "From your text:"，4/5 |
| **J3② 形态二**：删掉该句再扫 | **可见降级**：delta 条「No longer confirmed after this re-scan: Problem Statement」，4/5 → 3/5 |
| 切中文 | 4/5 不变、无 delta 条、全中文（含 rationale） |

问题递进（J5）也在闭环里被观察到：同一 checkpoint 第二次被指向时，问题从
"So for this person, what's not working right now?" 前进到
"Forget what you're planning to make for a second — what happens today, as things are?"。

**CI**：[run 31173752327](https://github.com/mingxuanwu175-afk/edubridge/actions/runs/31173752327) 绿灯（47s）。657 通过 / 1 跳过，typecheck 与 build 均干净。

**截图**：四张已落盘于 `docs/screenshots/`，并挂进 README「What it looks like」一节。

- `j3-carry-kept.png` — J3② 形态一：织入后 ✅ 保留，前缀翻成 "From your text:"
- `j3-visible-downgrade.png` — J3② 形态二：删句后 delta 条 + 4/5 → 3/5
- `summary.png` — Summary（结构图 / 本次会话回答 / 仍开着的缺口）
- `zh-state.png` — 中文态，带答题挣来的 ✅（引文保持英文，因为那是学生自己的原话）

生成方式不是手动截屏：把四个时刻的 reducer 状态从会话里取出，用无头 Chrome 经 CDP
注入 sessionStorage 后按真实渲染路径整页捕获（1280 CSS px，2× 像素密度，隐藏 Next
开发徽标）。因此不重跑判定、不产生 API 调用，同一批状态可随时重新出图。驱动脚本与
状态快照留在会话 scratchpad，未入库——若要长期可复现，需要新建 `scripts/` 顶层目录，
按 CLAUDE.md 得先问。
