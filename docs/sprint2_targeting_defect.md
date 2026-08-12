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
