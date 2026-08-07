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
