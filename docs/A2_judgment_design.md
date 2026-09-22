# A2 判定设计（2026-08-13 · 架构师 · 待产品负责人审考点）

> ⛔ **作废（2026-09-22）**：2026-08-13 的早期草稿（3 格 × 2 点），已被推翻，**不得作为任何依据**。A2 现行设计按产品负责人要求暂不落盘；已定裁定见 `docs/ROADMAP_V2.md` §0，点数法则见 `docs/DESIGN_LAWS.md` §二推论 A，两层与年段见 §六。

> A2 = MYP Design Criterion A strand ii："identify and prioritize the primary and secondary research
> needed to develop a solution to the problem"。band 阶梯：3-4 指出部分调研 → 5-6 一手二手都指出 →
> 7-8 指出且**分主次**。本文只定考点与机制；题目在考点批准后按 ROADMAP_V2 流水线联合撰写。

## 一、板块结构（3 checkpoints × 各 2 子点 = 6 圆点）

| checkpoint | 球 1（先问） | 球 2 |
|---|---|---|
| **一手调研** | 指名至少一种**自己动手**的方法（问卷／访谈／观察／测量／实测实物） | 说清它要**弄明白什么**（对着你的问题） |
| **二手调研** | 指名至少一种**去查**的来源（文章／网站／现有产品资料／标准） | 说清它要弄明白什么 |
| **主次排序** | 排出了**先后或轻重**（哪个先做／哪个最要紧） | 给了**理由**（为什么它优先） |

计分：三个 checkpoint 各自两球都要。Fix Next 顺序 = 一手 → 二手 → 排序（启发式，登记同 A1 权重条款）。

## 二、判定层机制：全量复用，零新机制预期

规则证否（新词表）→ L2 证实（同 schema v7 形状，content pack 驱动新 checkpoint ids）→ span 逐字校验 →
artifact 政策（"调研计划在照片里"同样拒）→ 语境轴可用 → 答题路径三元组＋累积 → 编排/预算/保险丝全通用。

**新词表（L1 只证否）**：
- PRIMARY_METHOD：survey, questionnaire, interview, observe, observation, test, measure, count, ask,
  poll, 问卷, 访谈, 采访, 观察, 测量, 实测, 试用
- SECONDARY_SOURCE：website, article, book, video, guide, search, look up, online, review,
  existing product, 网上, 文章, 查, 资料, 现有产品
- PRIORITY_MARKER：first, then, before, after, most important, priority, order, main, 先, 然后,
  最重要, 优先, 主要
- 缺失闸门保守如 A1：仅在词表全脱靶时锁 missing。

**新 reason_code（配诚实文案，届时入 ② 批审）**：
- `method_without_purpose`：方法被指名，但没说它要弄明白什么
- `sequence_without_reason`：有先后，但没说为什么这个优先
- `vague_research`："做一些调研/上网查查"——无具体方法与来源（A2 版的 universal_audience）
- `mislabeled_type`（仅内部/文案不指责）：按**实质**分类计入正确格，不按学生自己的标签
  ——学生把"看视频"标成一手，材料计入二手格，不因标错而罚。

**两条预定裁定（需产品负责人确认）**：
1. **时态不罚**：写"我将要做问卷"与"我做了问卷"同等计分——rubric 动词是 identify，不是 propose；
   G9 实况是很多人做完调研才写 A2。
2. **按实质不按标签**：见 mislabeled_type。学生的一手/二手分类错误不扣该格，只在文案里如实陈述归类。

## 三、考题素材来源

- 12 份同学 PPT 的 A2 部分（真实、已授权）——含高分与低分对照
- 教师 Gr9 brief 的 A2 任务要求（`source_extracts/ANALYSIS_teacher_templates.md`）
- **产品负责人本人三月原始 A 作业的 A2 段**——教师实评 3-4 的真实锚点，充当 A2 版的 F9
  （待产品负责人定位原文；此题的硬门在读到原文后设定）
- 外部样本夹（`external myp a1 samples`，部分含调研计划段）

## 四、考题族雏形（~10 题，编号 A2-F1…；期望集在读素材后定稿）

1. 满分型（真实高分作业节选） 2. 只有二手没一手 3. 裸方法清单（球1 齐球2 全缺）
4. 有排序无理由 5. "做一些调研"泛指（全锁） 6. 错标型（实质分类测试）
7. 结论冒充计划（时态不罚的验证） 8. 产品负责人真实 A2（教师锚点，硬门）
9. 二语语法弱但要素齐（F8 同位保护） 10. 照片引用（artifact 政策移植验证）

## 五、落地连带（builder 届时执行）

- content pack 三件套新增 A2 文件 + 注册表三行（架构赌注的第二次兑现测试）
- **首页板块选择**：A1/A2 入口（全线唯一新组件，样式沿用现有语言）
- 战役：A2 族 ×3 全量 + A1 侧回归抽查（门槛沿用 TESTING.md 纪律，A2 门槛在期望集定稿时声明）
