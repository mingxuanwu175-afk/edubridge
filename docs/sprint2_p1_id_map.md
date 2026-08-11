# 题库 v1.3.0 · id 映射表 + S2-J5 映射 v2（送批稿）

> 依据交付令步骤 1：**两表经架构师批准后才动 `content/questions/A1.json`。**
> 交付源 = `docs/sprint2_question_rewrite_master.md`（34 题，一字不改写）。
> 本表只做 id 与标签的归属，不含任何题目文字的改动。

---

## §0 三条判定规则（我据此归属，请复核）

1. **承袭 = 意图相同**，措辞可以完全重写。判据是「它探的是哪个缺口、用哪个切入角度」，
   不是字面相似度。意图不变 → 保留旧 id。
2. **id 不跨板块转移。** 选题按 `bank.sets[question_set]` 取题，一个 `A1.persona.q05`
   出现在 problem 池里会是个陷阱。故意图跨板移动时：原 id 在原板**退役**，新位置用**该板**
   的 id。
3. **退役 id 永不复用、永不重编号**（CLAUDE.md 命名约定）。新题从各板现有最大编号往后取。

**总账**：旧 40 题 = 承袭 31 + 退役 9；新 34 题 = 承袭 31 + 新增 3。

---

## §1 id 映射表

图例：`disposition` = `rewritten`（同 id 换文）/ `new`（新 id）/ `retired`（id 退役）。
`?` 列标出我判断而非直接匹配的行，请重点复核。

### persona（8 题；新增 2，退役 2）

| 序 | 新题 | old_id | new_id | disposition | primary_target | ? | 依据 |
|---|---|---|---|---|---|---|---|
| 1 | P1-1 | `A1.persona.q01` | `A1.persona.q01` | rewritten | `sub:persona.named_user` | | 同为「你的使用者是谁」的直问 |
| 2 | P1-2 | `A1.persona.q08` | `A1.persona.q08` | rewritten | `sub:persona.named_user` | | 旧题「写的时候你脑子里浮现的是谁」＝新题「拿到任务时脑袋里冒出来的是谁」，同为回忆式指人 |
| 3 | P1-3 | — | **`A1.persona.q09`** | new | `sub:persona.named_user` | | 「做好后第一个给谁用」为新角度 |
| 4 | P2-1 | `A1.persona.q02` | `A1.persona.q02` | rewritten | `sub:persona.distinguishing_attribute` | | 「假设我没见过他，介绍给我」题干几乎原样 |
| 5 | P2-2 | — | **`A1.persona.q10`** | new | `sub:persona.distinguishing_attribute` | | 「设计必须考虑进去的特点」为新角度 |
| 6 | P2-3 | `A1.persona.q04` | `A1.persona.q04` | rewritten | `sub:persona.distinguishing_attribute` | | 同为「真会用到的那些时候他在哪、在干嘛」 |
| 7 | P2-4 | `A1.persona.q06` | `A1.persona.q06` | rewritten | `sub:persona.distinguishing_attribute` | | 同为「他最看重哪一点」 |
| 8 | P2-5 | `A1.persona.q07` | `A1.persona.q07` | rewritten | `sub:persona.distinguishing_attribute` | | 同为「他跟别人不一样／更需要在哪」 |
| — | — | `A1.persona.q03` | — | **retired** | — | | 「年龄／整天做什么」的内容已并入 P2-1 的「说清」清单，题本身不再单列 |
| — | — | `A1.persona.q05` | — | **retired** | — | ★ | 「现在怎么应付」经裁定移入 problem 板（终稿 B2-1）。**按规则 2，id 不跨板**，故 persona.q05 退役 |

### problem（6 题；新增 0，退役 2）

| 序 | 新题 | old_id | new_id | disposition | primary_target | ? | 依据 |
|---|---|---|---|---|---|---|---|
| 1 | B1-1 | `A1.problem.q01` | `A1.problem.q01` | rewritten | `sub:problem.stated_deficiency` | | 同为「现在哪件事出了问题」的直问 |
| 2 | B1-2 | `A1.problem.q02` | `A1.problem.q02` | rewritten | `sub:problem.stated_deficiency` | | 同为「先放下你要做的东西，今天实际发生什么」 |
| 3 | B1-3 | `A1.problem.q06` | `A1.problem.q06` | rewritten | `sub:problem.stated_deficiency` | | 同为补完「问题在于……」的填空式 |
| 4 | B2-1 | `A1.problem.q04` | `A1.problem.q04` | rewritten | `sub:problem.attached_to_user` | ★ | 旧 q04「被卡住时他怎么绕过去」＝新题「现在怎么应付、这办法差在哪」，同为**现行替代方案**角度。终稿注记的「自 persona 原 P2-4 移入」指起草过程；就旧题库而言，同板同意图的是 problem.q04 |
| 5 | B2-2 | `A1.problem.q03` | `A1.problem.q03` | rewritten | `sub:problem.attached_to_user` | | 同为「最难／最烦的是哪一部分」 |
| 6 | B2-3 | `A1.problem.q08` | `A1.problem.q08` | rewritten | `sub:problem.attached_to_user` | ★ | 旧 q08「怎么让人看出这不是句普通抱怨」＝新题「所有人都会遇到，还是你的使用者特别多」，同为**特指性**角度。**这是全表把握最低的一行**，若判为不同意图，改为 q08 退役 + B2-3 取新 id `A1.problem.q09` |
| — | — | `A1.problem.q05` | — | **retired** | — | | 「第一次注意到是什么时候、看到了什么」经产品负责人裁定砍除（预设亲眼见过＝锁死 evidence） |
| — | — | `A1.problem.q07` | — | **retired** | — | | 「到底什么出错、在哪一刻」——「什么出错」归 B1-3，「哪一刻」归 context 板，无独立位置 |

### context（6 题；新增 0，退役 2）

| 序 | 新题 | old_id | new_id | disposition | primary_target | ? | 依据 |
|---|---|---|---|---|---|---|---|
| 1 | C1-1 | `A1.context.q01` | `A1.context.q01` | rewritten | `sub:context.place` | | 同为「这问题发生在什么地方」的直问 |
| 2 | C1-2 | `A1.context.q04` | `A1.context.q04` | rewritten | `sub:context.place` | | 同为「那时候他周围还有什么」 |
| 3 | C1-3 | `A1.context.q05` | `A1.context.q05` | rewritten | `sub:context.place` | | 同为「我站在旁边会看到什么」 |
| 4 | C2-1 | `A1.context.q03` | `A1.context.q03` | rewritten | `sub:context.occasion` | | 同为「什么时候出现、多久一次」 |
| 5 | C2-2 | `A1.context.q02` | `A1.context.q02` | rewritten | `sub:context.occasion` | | 同为「出问题那一刻他正在做什么」 |
| 6 | C2-3 | `A1.context.q06` | `A1.context.q06` | rewritten | `sub:context.occasion` | | 同为「每次持续多久」 |
| — | — | `A1.context.q07` | — | **retired** | — | | 「旁边还有谁在」并入 C1-2 的「说清」清单 |
| — | — | `A1.context.q08` | — | **retired** | — | | 「要凑齐什么条件才会发生」无对应新题 |

### justification（7 题；新增 1，退役 2）

| 序 | 新题 | old_id | new_id | disposition | primary_target | ? | 依据 |
|---|---|---|---|---|---|---|---|
| 1 | J1-1 | `A1.justification.q01` | `A1.justification.q01` | rewritten | `sub:justification.consequence` | ★ | 旧 q01「这为什么值得解决」是本族定义式开场，新 J1-1 同为定义式开场（Justification 一词在此解释一次）。旧 q02「如果一切照旧会怎样」的语义被 J1-1 的「一直不解决会付出什么代价」吸收 → q02 退役 |
| 2 | J1-2 | `A1.justification.q03` | `A1.justification.q03` | rewritten | `sub:justification.consequence` | | 同为「这件事让他付出／损失了什么」 |
| 3 | J1-3 | `A1.justification.q04` | `A1.justification.q04` | rewritten | `sub:justification.consequence` | | 同为「天天发生，累积下来会怎样」 |
| 4 | J1-4 | `A1.justification.q05` | `A1.justification.q05` | rewritten | `sub:justification.consequence` | | 同为「还有谁跟着受影响」 |
| 5 | J2-1 | `A1.justification.q06` | `A1.justification.q06` | rewritten | `sub:justification.linked_to_problem` | | 同为「明天突然消失，他的一天有什么不同」 |
| 6 | J2-2 | `A1.justification.q07` | `A1.justification.q07` | rewritten | `sub:justification.linked_to_problem` | | 同为「麻烦不止这一件，为什么这件排前面」 |
| 7 | J2-3 | — | **`A1.justification.q09`** | new | `sub:justification.linked_to_problem` | | 「这些代价是不是专门由这个问题造成」为新角度，且是唯一直接考「连得回去」的题 |
| — | — | `A1.justification.q02` | — | **retired** | — | ★ | 语义并入 J1-1（见上） |
| — | — | `A1.justification.q08` | — | **retired** | — | | 「有人说这点小事犯不着，你怎么回」无对应新题 |

### evidence（7 题；新增 0，退役 1）

| 序 | 新题 | old_id | new_id | disposition | primary_target | ? | 依据 |
|---|---|---|---|---|---|---|---|
| 1 | E1-1 | `A1.evidence.q01` | `A1.evidence.q01` | rewritten | `sub:evidence.checkable_source` | | 同为「你怎么知道这是真的」的直问 |
| 2 | **E1-2** | `A1.evidence.q04` | `A1.evidence.q04` | rewritten | `sub:evidence.checkable_source` | | 同为「你观察过／问过多少人」。**FA-6 题干** |
| 3 | E1-3 | `A1.evidence.q05` | `A1.evidence.q05` | rewritten | `sub:evidence.checkable_source` | | 同为「跳出自己的经历去查，查到了什么」 |
| 4 | E1-4 | `A1.evidence.q07` | `A1.evidence.q07` | rewritten | `sub:evidence.checkable_source` | | 同为「能数出／量出什么，是多少」 |
| 5 | **E2-1** | `A1.evidence.q02` | `A1.evidence.q02` | rewritten | `sub:evidence.supports_problem` | | 同为「谁跟你说过、原话是什么」。**FA-7 题干** |
| 6 | E2-2 | `A1.evidence.q03` | `A1.evidence.q03` | rewritten | `sub:evidence.supports_problem` | | 同为「你亲眼见过什么、什么时候」 |
| 7 | E2-3 | `A1.evidence.q06` | `A1.evidence.q06` | rewritten | `sub:evidence.supports_problem` | | 同为照片题（旧「镜头对准什么」→ 新「照片里会有什么」） |
| — | — | `A1.evidence.q08` | — | **retired** | — | | 「最不信的人要看到什么」无对应新题 |

### §1.9 一处白得的好处

FA 族的题干按 **id** 从题库读（`bankQuestion()`）。本表让
**E1-2 = `A1.evidence.q04`（FA-6）· E2-1 = `A1.evidence.q02`（FA-7）**，
与 fixture 现在引用的 id **完全一致** → `test/fixtures/answer-samples.ts` **一字不用改**，
新题文自动生效。这不是巧合，是承袭规则挑出来的结果；若哪一行被否决改成新 id，
对应 fixture 的引用需同步改，我会在报告里点名。

---

## §2 数组顺序 ≠ id 顺序（落地注意）

选题按**数组下标**走，不按 id 数字走。承袭后各板的 id 序列会是非单调的，例如 persona：

```
q01, q08, q09, q02, q10, q04, q06, q07
 └─ 点1（3 题）──┘ └──── 点2（5 题）────┘
```

这是**正确的**：id 是标签，顺序是数组位置，终稿的「同点内编号序＝选题顺序」由数组落实。
落地脚本按终稿的 P1-1…P2-5 次序写入数组，不排序。

---

## §3 S2-J5 映射 v2

### 3.1 每题的标签（主目标 + 保留的次级标签）

次级标签沿用旧题的 reason_code 标注（意图未变则仍适用）。**消费规则不变**：
一道题只消耗它被**选中**时用的那个标签，同行的次级标签只扩大它的可达性。

| 题 | id | **primary_target** | 次级标签 |
|---|---|---|---|
| P1-1 | persona.q01 | `sub:persona.named_user` | `universal_audience` |
| P1-2 | persona.q08 | `sub:persona.named_user` | `universal_audience` |
| P1-3 | persona.q09 | `sub:persona.named_user` | `universal_audience`（新题，我提议） |
| P2-1 | persona.q02 | `sub:persona.distinguishing_attribute` | `no_distinguishing_attribute` |
| P2-2 | persona.q10 | `sub:persona.distinguishing_attribute` | `no_distinguishing_attribute`（新题，我提议） |
| P2-3 | persona.q04 | `sub:persona.distinguishing_attribute` | — |
| P2-4 | persona.q06 | `sub:persona.distinguishing_attribute` | — |
| P2-5 | persona.q07 | `sub:persona.distinguishing_attribute` | `no_distinguishing_attribute`, `universal_audience` |
| B1-1 | problem.q01 | `sub:problem.stated_deficiency` | `solution_as_problem` |
| B1-2 | problem.q02 | `sub:problem.stated_deficiency` | `solution_as_problem`, `attribute_wish` |
| B1-3 | problem.q06 | `sub:problem.stated_deficiency` | `solution_as_problem`, `label_domain` |
| B2-1 | problem.q04 | `sub:problem.attached_to_user` | — |
| B2-2 | problem.q03 | `sub:problem.attached_to_user` | — |
| B2-3 | problem.q08 | `sub:problem.attached_to_user` | `attribute_wish` |
| C1-1 | context.q01 | `sub:context.place` | `no_situation` |
| C1-2 | context.q04 | `sub:context.place` | — |
| C1-3 | context.q05 | `sub:context.place` | `context_is_persona_attribute` |
| C2-1 | context.q03 | `sub:context.occasion` | `no_situation` |
| C2-2 | context.q02 | `sub:context.occasion` | `no_situation`, `context_is_persona_attribute`, `coherence_mismatch` |
| C2-3 | context.q06 | `sub:context.occasion` | — |
| J1-1 | justification.q01 | `sub:justification.consequence` | `no_stakes`, `restates_cause`（自退役的 q02 继承，题干明写「不是它当初怎么来的」） |
| J1-2 | justification.q03 | `sub:justification.consequence` | `restates_problem` |
| J1-3 | justification.q04 | `sub:justification.consequence` | `restates_cause` |
| J1-4 | justification.q05 | `sub:justification.consequence` | — |
| J2-1 | justification.q06 | `sub:justification.linked_to_problem` | `restates_problem` |
| J2-2 | justification.q07 | `sub:justification.linked_to_problem` | — |
| J2-3 | justification.q09 | `sub:justification.linked_to_problem` | `restates_problem`（新题，我提议） |
| E1-1 | evidence.q01 | `sub:evidence.checkable_source` | `unsourced_claim` |
| E1-2 | evidence.q04 | `sub:evidence.checkable_source` | `unsourced_claim`, `benefit_source_only` |
| E1-3 | evidence.q05 | `sub:evidence.checkable_source` | — |
| E1-4 | evidence.q07 | `sub:evidence.checkable_source` | `self_rating`, `unsourced_claim` |
| E2-1 | evidence.q02 | `sub:evidence.supports_problem` | `unsourced_claim` |
| E2-2 | evidence.q03 | `sub:evidence.supports_problem` | `benefit_source_only` |
| E2-3 | evidence.q06 | `sub:evidence.supports_problem` | `artifact_reference` |

**唯一一处标签迁移**：`restates_cause` 从退役的 `justification.q02` 挂到 J1-1。
理由是 J1-1 的「说清」清单里逐字写着「不是它当初怎么来的」——这道题现在直接挡这条失败。
若不同意，删掉即可，选题会退回纯阶梯。

### 3.2 每子点的平行角度清单（按池序）

| 子点 | 角度（池序） | 数量 |
|---|---|---|
| `persona.named_user` | P1-1 直问 · P1-2 情景（回忆） · P1-3 情景（交付对象） | 3 |
| `persona.distinguishing_attribute` | P2-1 直问 · P2-2 直问换角度 · P2-3 情景（时地） · P2-4 情景（看重） · P2-5 情景（对比） | 5 |
| `problem.stated_deficiency` | B1-1 直问 · B1-2 情景 · B1-3 更具体（填空） | 3 |
| `problem.attached_to_user` | B2-1 直问（现行办法） · B2-2 情景（最难处） · B2-3 情景（特指性） | 3 |
| `context.place` | C1-1 直问 · C1-2 情景（周围） · C1-3 情景（站在旁边） | 3 |
| `context.occasion` | C2-1 直问 · C2-2 情景（正在做什么） · C2-3 情景（持续多久） | 3 |
| `justification.consequence` | J1-1 直问 · J1-2 情景（每次损失） · J1-3 情景（累积） · J1-4 情景（波及他人） | 4 |
| `justification.linked_to_problem` | J2-1 直问（消失实验） · J2-2 情景（优先级） · J2-3 更具体（归因） | 3 |
| `evidence.checkable_source` | E1-1 直问 · E1-2 情景（人数） · E1-3 情景（查证） · E1-4 更具体（量化） | 4 |
| `evidence.supports_problem` | E2-1 直问（谁说的） · E2-2 情景（亲眼） · E2-3 情景（照片） | 3 |

**覆盖自查：十个子点全部 ≥3 个平行角度**（裁定 5 下限）。最少 3，最多 5。

### 3.3 权重无需改动（已核）

终稿的「点1必填先问／格1先问／球1先问」与现有子点权重**已经一致**：
persona / problem / justification / evidence 的第一格 `weight=2`，第二格 `weight=1`；
context 两格 `weight=1`，对应「任一格亮即可」，同权下由「absent 优先于 unclear、
再按声明序」得出 place 先问。**故本批不改任何权重。**

---

## §4 落地校验（脚本自查，任一条失败即停）

1. 9 个退役 id 在 v1.3.0 中**一次都不出现**；
2. 3 个新 id 在 v1.3.0 中**各恰好出现一次**；
3. v1.3.0 的每个 id 都能在本表找到一行（防静默新增）；
4. 每题 `targets ⊇ {primary_target}`；
5. 每题 `in_answer_en` / `in_answer_zh` 非空；
6. 每板数组顺序与终稿的题号顺序逐位一致；
7. 34 题、五板计数 8/6/6/7/7。

---

## §5 一处实测结论（对应补充令 §2 的带条件项）

**问：圆点会不会被答题更新？答：会，但只在回答"拿下整格"时。**

实测代码路径：`app/api/answer/route.ts:318` —— `updatedRow` 仅在
`status === "satisfied"` 时产出；`hooks/useQuickCheck.ts:380` 用它整行替换 checklist 行，
`subElements` 随之更新。故：

- 回答**满足检查点** → 该行圆点按答题路径自己报的子点状态刷新；
- 回答**部分命中但未满足** → `updatedRow` 为 `null`，**整行不动，圆点不亮**。

**而部分命中恰恰是文案说「confirms」的那一档**：

> This answer confirms: {landed}. Still open: {open}.

**所以补充令预判的那处不一致是存在的**：文案说「这条回答确认了 X」，X 的圆点却仍是空心。
按补充令的二选一规则，我取**"from what you have written"** 版——它对两个来源（草稿／回答）
都成立，而 "in your draft" 版在「回答拿下整格」这一档是**假的**（那些词在回答里，不在草稿里，
正是 Batch 0 区分「From your answer:」与「From your text:」的同一条边界）。

不一致本身**单独报出**，不在本批擅自修：修它意味着让未满足的回答也能改行状态，
那会碰到单调性与「✅ 永不静默回退」的规则，属判定呈现层的设计改动，需要单独裁定。

---

## §6 待批项汇总

1. **§1 全表**，重点复核 4 处标 ★ 的判断行（persona.q05 跨板退役 · B2-1 承袭 problem.q04 ·
   **B2-3 承袭 problem.q08（把握最低）** · J1-1 吸收 q02 语义）；
2. **§3.1** 中 3 道新题的次级标签，与 `restates_cause` 迁到 J1-1 这一处；
3. **§5** 的图例版本选择（我已按规则取「from what you have written」版）与该处不一致的处置。
