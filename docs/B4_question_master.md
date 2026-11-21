状态：草稿（B 内容代理，2026-11-21），已授权落地、上线后统一审（产品负责人 2026-11-12「一直做到A4做完 整个A做完」、2026-11-21「我要abcd全部做好」）

# B4 题库 · 规划图和制作要求 · 第一版（按 B4 设计定稿写；已授权落地，上线后产品负责人统一审）

> 本文件是 B4 题库 v1.0.0 的唯一交付源，格式照 A4 的题库（`docs/A4_question_master.md`）。构建者落地时以本文为准，不得改写任何字词；仓库 `test/question-master.test.ts` 的同一个解析器读本文件，逐字比对题库四个字段。
> 状态：这里的字**不是"已批"**。产品负责人 2026-11-21 授权 A–D 全部做好，上线后统一审。所以每一行标"已授权落地，上线后统一审"。
> 编写规范：一题一个主目标点；同点内为并列角度（直问在前、情景在后、更具体最后）；每题两段式（题干＋"回答里说清"清单）。提示语为全站公共字符串：ZH「回答里说清：」/ EN "Your answer should include:"。
> 答得不够时说出还差哪几小条，学生对着同一题再答（同 A2「19细」）。每题能被说成"还差"的小条另列在文末"小条表"，也写进题库 JSON 的 in_answer_parts 字段，两处逐字一样（同一份数据生成）。
> 题号：K1＝「制作要求」第一颗圆点（要用的材料或零件）的题，K2＝第二颗圆点（要用的工具、设备或软件）的题。短横后面是第几道。题号字母只在本板文件里唯一（各板 master 分开解析）。
> 6 题 = 制作要求 6。每颗圆点 3 道（同 A2—A4：拿到"还差"后同一题再答一次，还不够换下一个没问过的问法）。

---

## 制作要求 板块（6 题 = 点1×3 + 点2×3） · 已授权落地，上线后统一审

计分：两颗都要；点 1（要用的材料或零件）先问。规划图那一半不判，所以没有题。
（设计记录：制作要求的白话定义放在全板第一道直问 K1-1：做出选定设计要准备的材料和要用的工具，题干说「先说材料」，K2-1 接「再说工具」。材料那一项的括号写数字作品的素材，照设计稿「数字作品照样两颗」；括号里列的是素材的几类，不列具体项目。K2-1 的说清带一句「光列出车间里所有的工具不算」：generic_list，直问「要用哪些工具」最容易引出把车间工具全抄一遍。drawing_reference_only、timeline_only 没挂：没有一道题往「见图」或时间表上带。K2-2 的情景是做第一步，答句落在这一步用的工具上，不问顺序和时间（归 C i）。）

### 点 1 · 要用的材料或零件（必填，先问）

**K1-1【直问】**
- ZH：requirements（制作要求）说的是：要把你选定的设计做出来，得准备的材料和要用的工具。先说材料：做出你选定的设计，要用哪些材料或零件？
  - 回答里说清：要用的材料或零件（做数字作品的话，是要用的图片、文字、声音或字体这类素材）。
- EN：Requirements for making simply means: the materials you need to get ready and the tools you'll use to make your chosen design. Start with the materials: what materials or parts will you use to make your chosen design?
  - Your answer should include: the materials or parts you'll use (for a digital product, the images, text, sound or fonts you'll use).

**K1-2【情景】**
- ZH：想象你明天就要开始做选定的设计，今天得把材料都准备好。你要准备哪些材料或零件？
  - 回答里说清：要用的材料或零件（做数字作品的话，是要用的图片、文字、声音或字体这类素材）。
- EN：Imagine you start making your chosen design tomorrow, and today you need to get all the materials ready. What materials or parts do you need?
  - Your answer should include: the materials or parts you'll use (for a digital product, the images, text, sound or fonts you'll use).

**K1-3【更具体】**
- ZH：用你自己的话补完这句：「我选定的设计要用……做成。」
  - 回答里说清：要用的材料或零件（做数字作品的话，是要用的图片、文字、声音或字体这类素材）。
- EN：Finish this sentence in your own words: "My chosen design will be made from…"
  - Your answer should include: the materials or parts you'll use (for a digital product, the images, text, sound or fonts you'll use).

### 点 2 · 要用的工具、设备或软件

**K2-1【直问】**
- ZH：再说工具：做出你选定的设计，要用哪些工具、设备或软件？
  - 回答里说清：要用的工具、设备或软件。光列出车间里所有的工具不算。
- EN：Now the tools: what tools, equipment or software will you use to make your chosen design?
  - Your answer should include: the tools, equipment or software you'll use. Just listing every tool in the workshop doesn't count.

**K2-2【情景】**
- ZH：想象你正在做选定的设计的第一步。这一步要用到哪些工具、设备或软件？
  - 回答里说清：要用的工具、设备或软件。
- EN：Imagine you're doing the first step of making your chosen design. What tools, equipment or software does that step need?
  - Your answer should include: the tools, equipment or software you'll use.

**K2-3【更具体】**
- ZH：用你自己的话补完这句：「做它的时候，我要用……」
  - 回答里说清：要用的工具、设备或软件。
- EN：Finish this sentence in your own words: "To make it, I'll use…"
  - Your answer should include: the tools, equipment or software you'll use.

---

## 附：小条表（答不够时能被说成"还差"的那几小条）

每一小条都是这道题"回答里说清"里逐字的一段，按出现顺序，互不重叠；全部是「必须」，B4 没有"任写一样就行"的组。题库 JSON 的 in_answer_parts_en / in_answer_parts_zh / in_answer_parts_rules 与本表逐字一致。

### 制作要求

| 题号·小条 | 中文（逐字） | English（逐字） | 规则 |
|---|---|---|---|
| K1-1 | 要用的材料或零件（做数字作品的话，是要用的图片、文字、声音或字体这类素材） | the materials or parts you'll use (for a digital product, the images, text, sound or fonts you'll use) | 必须 |
| K1-2 | 要用的材料或零件（做数字作品的话，是要用的图片、文字、声音或字体这类素材） | the materials or parts you'll use (for a digital product, the images, text, sound or fonts you'll use) | 必须 |
| K1-3 | 要用的材料或零件（做数字作品的话，是要用的图片、文字、声音或字体这类素材） | the materials or parts you'll use (for a digital product, the images, text, sound or fonts you'll use) | 必须 |
| K2-1 | 要用的工具、设备或软件 | the tools, equipment or software you'll use | 必须 |
| K2-2 | 要用的工具、设备或软件 | the tools, equipment or software you'll use | 必须 |
| K2-3 | 要用的工具、设备或软件 | the tools, equipment or software you'll use | 必须 |

### 答不够时屏幕上大概是这样（只为看小条单拿出来读不读得通）

框的字用 B4 自己的"还差"句（`content/criteria/B4.json` 的 display.hint_template_*）；共用的那句写的是"草稿里的研究计划"，在 B4 不真。
- K1-1 只写了「见三视图」：还差：「要用的材料或零件（做数字作品的话，是要用的图片、文字、声音或字体这类素材）」。再答一次，或者写进草稿里的制作要求。
- K2-2 只写了「先把布剪好」：还差：「要用的工具、设备或软件」。再答一次，或者写进草稿里的制作要求。

*（全部写完，已授权落地，上线后统一审。本文件为 B4 题库 v1.0.0 落地的唯一交付源。）*
