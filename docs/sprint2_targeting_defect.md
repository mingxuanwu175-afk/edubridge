# 诊断报告 · 向已点亮的子点出题（2026-08-10）

**结论：真因是候选 1。** 编排读的是**这一条回答自己的判定输出**，不是棋盘合并态。
候选 2、候选 3 均已排除（依据见 §3）。**未修，等裁定。**

---

## 1. 机制（一行代码）

`app/api/answer/route.ts:182`

```ts
const known: Record<string, "present" | "absent" | "unclear"> =
  nextCp.id === pointId ? subElements : {};
const choice = selectTarget(nextCp, known, attempts);
```

`subElements` 是**本次回答**的判定输出。一条回答只谈它自己：学生答 E2-1（瞄 `supports_problem`）
失败时，这条回答对 `checkable_source` 自然报 `absent`/`unclear`——**它压根没提这件事**。
于是 `selectTarget` 看到「两个半边都没着落」，按权重取重的那个（`checkable_source` w=2），
而那正是扫描早已点亮、棋盘上显示为实心的半边。

## 2. 复现（跑真实 `selectTarget` + `selectQuestion`，非推理）

输入 = 生产序列：扫描点亮 `checkable_source`；E2-1 已问过且失败。

```
CURRENT (answer-only states):
  target=sub:evidence.checkable_source  phase=coverage rung=0  question=A1.evidence.q01
WITH BOARD STATE (checkable_source already present):
  target=sub:evidence.supports_problem  phase=retry    rung=1  question=A1.evidence.q03
OTHER CHECKPOINT (known = {} as the route passes today):
  target=sub:evidence.checkable_source  phase=coverage rung=0  question=A1.evidence.q01
```

第一行**逐字复现了实测**：出 `A1.evidence.q01` = E1-1，球 1 的直问，瞄已亮的半边。
第二行是喂进棋盘态后的行为：转向 `supports_problem`，出 `A1.evidence.q03` = **E2-2**，
与预期行为一致。

**编排本身没有错。** 覆盖遍、重试遍、预算、保险丝全部按设计工作——
它们只是被喂了错的世界状态。这一点决定了修法：不动编排，只换输入。

## 3. 另两个候选的排除依据

**候选 2（重试遍缺陷）——排除。** 复现第二行证明：一旦 `known` 正确，同池下一角度
（E2-2）被正确取出，phase 从 coverage 转 retry、rung 递增，全部符合设计。
问题从不在重试遍。

**候选 3（本批接线改变了选题输入）——排除。**
`git log -S "nextCp.id === pointId ? subElements"` → 该行引入于 **`ab9ceb5`**
（S2-J2 编排落地），**先于**本批。本批新增的 `boardSubElements` 只喂给了
`boardPresent` / `allLitOnBoard` 两个**文案**变量，未接入 `selectTarget`——
数据已经送到路由，只是没接到选题上。

## 4. 波及面：比实测所见更宽

复现第三行是**更严重的一半**：当优先级移到**另一个检查点**时，路由传的是 `known = {}`，
即「该格什么都不知道」。于是扫描早已点亮的半边，在跨格追问时**同样会被当成没着落**。

- 实测撞到的是同格路径（一条回答的视野）；
- 跨格路径的视野是**零**——扫描结果完全不参与。

两者是同一个病：**编排的世界状态窗口比棋盘窄。** 这是「逐条态 vs 棋盘态」的**第三例**
（前两例：答题卡清单、行文案），且是唯一一例后果不止于文案——它改变了系统问什么。

## 5. 修法提案（不自决）

**主张：编排与圆点读同一份合并态。** 与前两例同族修法。

1. 客户端已在发 `boardSubElements`（本批为文案加的）。把它从「布尔亮灭」升格为
   **带档位的合并态** `Record<subId, "present"|"absent"|"unclear">`，覆盖同格与跨格：
   ```ts
   const known = mergeStates(parsed.data.boardSubElements ?? {},
                             nextCp.id === pointId ? subElements : {});
   ```
   合并规则沿用 `lib/subdisplay.ts` 的 `higherState`（present > unclear > absent > 未报），
   **同一个函数**，不新写第二套语义——两例同源正是本病反复出现的原因。
2. 客户端改为按格发送整张合并态（现在只发亮的 id 列表，丢了 unclear/absent 的区别）。
3. `nextCp.id !== pointId` 时不再传 `{}`，传该格的棋盘态。

**判定面零触碰**：`selectTarget` / `selectQuestion` / 预算 / 保险丝一行不动；
verdict / status / cause / span 不受影响。属增补 D「确定性可测」范围，**无需战役**，
但按裁定必须带穷举钉子。

### 拟定钉子（穷举，覆盖三条路径）

| # | 断言 |
|---|---|
| 1 | 棋盘已亮的子点**永不**成为目标——同格路径（本次实测形态） |
| 2 | 同上——**跨格**路径（`known={}` 的那条，实测未撞到但更严重） |
| 3 | 一条回答的 `absent` **不得**推翻棋盘的 `present`（合并取最高档） |
| 4 | 一条回答的 `present` **能**点亮棋盘未亮的半边（合并不是只读棋盘） |
| 5 | 两半皆亮 → `selectTarget` 返回 null，且 `stopReason` 为 null（是完成，不是停问） |
| 6 | 重扫开新世代后，合并态由新扫描重置（与圆点世代规则同源） |
| 7 | verdict/status/cause/span 零影响 |

钉子 3 与 4 成对：它们证明这是**合并**，不是「用棋盘覆盖回答」——后者会让
新点亮的半边永远无法出现。

## 6. 一处需要一并裁的连带

修好后，`stopReason` 的语义会更常触发「完成」而非「停问」——因为过去被误判为
「还没着落」的已亮半边不再进入候选。这是**正确方向**（少问一道无谓的题），
但它会改变学生看到的停问频率。我认为不需要额外文案，`revise.stopped` 一句对两态都成立；
若认为需要区分「都亮了但没确认」与「问完了」，那是修二 elements_unlinked 句族的地盘，
已经在线，无需新串。

---

# 修复与复验（2026-08-10）：**已部署，验收通过**

提交 `6428b32`；`tsc` / **983 项测试** / `next build` / 红线三测全绿。
部署 `edubridge-iospuf808`，已挂学生链接。

## 拔根：状态语义收拢成一套

裁定要点 3 要求「任何子点状态的消费者只准读合并态」。这条不是靠注释保证的——
`mergeSubElementRows`（圆点）现在**由 `mergeStates` 实现**，不再自带一套布尔 `||` 语义；
路由的文案与选题读同一个 `mergeStates` 的输出。三个消费者，一个函数。

规则写在 `lib/subdisplay.ts` 合并函数正上方，点名了三次复发的实例，
并留了给第四个消费者的话。

## 复验：产品负责人的实测序列，走真实路径

原始记录：`test/results/targeting-fix-verify.txt`。

| 步 | 观测 |
|---|---|
| 扫描桌面稿 | 优先级 = evidence；棋盘 **●○**（`checkable_source: present`）；出题 **q02 = E2-1** ✔ |
| 答 E2-1 使其失败 | "no one really, I just think it is a problem" |
| **下一题** | 目标 = `supports_problem`；出题 **`A1.evidence.q03` = E2-2**<br>「Have you ever seen this problem happen with your own eyes? If so, what was it like?」 ✔ |
| 棋盘未回退 | `checkable_source` 仍为 `present`——失败回答报的 `absent` 没有推翻它（**pin 3 的生产验证**，不止单测） |

**修前该步出的是 `A1.evidence.q01`（E1-1）**，瞄已亮的半边。裁定四的验收条件逐字满足。

（截图未能取得：浏览器面板未显示时无法合成帧。以上为通过真实代码路径读取的会话状态与实际渲染题面，
非重建值。）

## 七钉全绿，含两条「已知阳性」对照

pin 1b 与 pin 2 后半各喂一次**修前的输入**，证明它们确实选中已亮的半边——
没有这两条，前面的钉子可能因无关原因通过。这是「空转的守卫等于没有」的直接应用。

---

# 走查中另外发现两处，**未修，报请裁定**

## 残留 A · 按格文案仍会点名已亮的半边

失败回答后渲染的是：

> Your answer was read, and it has not yet confirmed **a source anyone else could check**. The checkpoint stays open.

这句对**这条回答**为真，但它点名的正是棋盘显示为实心的那半。

机制：修一的交集**生效了**（`checkable_source` 已被排除出 open 集），于是 open 只剩
`supports_problem`；但该格状态是 `absent` 而非 `unclear`，compose 按既定规则返回 null
（「全 absent → cause 文案更真」），控制权交给**按格兜底串**——而那串是写死的整格描述，
不受交集约束。

这是同一疾病的**第四处**，且是唯一一处发生在「兜底」而非「组合」文案上。
修法方向（不自决）：全亮时已由 elements_unlinked 接管；此处是「部分亮 + 余下全 absent」，
可考虑让 compose 在该态也开口（只列 open），而不是让位给整格断言。

## 残留 B · 用「换一个检查点」回到某格时，会重发已问过的题

实测：evidence 的 q02 已问过，经「Work on a different checkpoint」再选 evidence，
**又出 q02**。

机制：行上的 `question` 是**扫描时**算好的；答题路由只替换 `nextCp` 那一行的题。
若答题后优先级移到别格，原格的行就留着扫描时的旧题，而 `CHOOSE_GAP` 直接渲染它。

这正是「为什么又问我同一道题」那类体感，且与选题的会话级 `asked` 集合矛盾——
`asked` 里明明有 q02。修法方向（不自决）：`CHOOSE_GAP` 时按当前 `asked` 与棋盘态重选，
而不是渲染行上的存货。

两处都**未在本批修**：它们各自需要裁定，且都不在本次批准的范围内。

---

# 残留 A / B 修复与复验（2026-08-10）：**已部署，两场景均通过**

提交 `6828b48`；`tsc` / **988 项测试** / `next build` / 红线三测全绿。判定面零触碰。
原始记录：`test/results/residual-ab-verify.txt`。

## 残留 A · 兜底串同样服从交集

`composeSubElementRevise` 的「全 absent」分支现在**开口**而不是让位。原裁定
「全 absent → cause 文案更真」的前提是**有 cause 可让**；无 cause 时让出去，落到的是
一句不受交集约束的整格断言——这正是本例的病。路由的顺序也随之写明：
**真 cause 最锋利，仍居首；compose 次之；按格兜底串只留给棋盘零知识态**
（L1 锁死 / 降级 / 无子点数据）。

**家族级钉子钉在输出上**：穷举 3×3 状态 × 3 种棋盘亮法，断言**已亮的半边永不出现在
「还没能确认」清单里**；配一条反向钉，确保有东西真的开着时它不会变哑——否则修复本身
就成了新的失语。

一处我把断言写宽了、随即收窄并说明：初版钉成「任何句子不得点名已亮的半边」，
结果拦下了 `This answer confirms: a source others can check` ——那句**点名已亮的半边是对的**，
它正是那个点亮起来的原因，与棋盘一致而非矛盾。缺陷从来只是「已亮的半边出现在缺失清单里」。
钉子已收窄到 `Still open:` 之后的部分。

**复验**：棋盘 ●○ 下答一句什么都没确认的回答，渲染

> This answer has not confirmed: that the source shows the problem happening.

只点名空着的那半。修前是整格断言「has not yet confirmed a source anyone else could check」。

## 残留 B · 展示的题永远是选题器的当前输出

答题响应新增 `refreshedQuestions`：为**每个未完成检查点**用「当前合并棋盘态 + 本世代尝试 +
会话已问集」重算题目（纯计算，无模型调用）。客户端渲染它，不再渲染扫描时留在行上的库存。

**复验（跨格路径，即报告的原形）**：两格未完成 → 答 evidence 的 q02 并失败 →
优先级移到 justification → **evidence 行仍被刷新为 q03** → 「换一个检查点」回到 evidence，
屏幕出的是 **E2-2**「Have you ever seen this problem happen with your own eyes?」，
`askedIds` 里的 q02 没有被重发。

这关掉的是产品负责人第一轮实测原始抱怨（「重进还是问同一道题」）在展示层的最后一个藏身处。
