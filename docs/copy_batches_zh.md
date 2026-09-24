# 中文文案批次（产品负责人逐批放行，执行者逐字落地）

规矩：每批先由架构师按 `edubridge-copy-zh` 起草，产品负责人看过说"可以"才标**已批**；执行者只落地标了已批的，逐字取用，撞红线或与代码行为不符就停手上报。每批落地时把 `declared-changes` 登记上。

## 第一批 · 老师层界面（`content/ui.zh.json` › `teacher`）——**已批 2026-09-25**

产品负责人原话：「可以 我觉得你给我发的这个md里面写的还行」。不动的 6 键：`heading`、`check_yourself`、`checking`、`whole_piece`、`answer_button`、`answer_submit`。

| 键 | 新文案（逐字） |
|---|---|
| `failed` | 老师的要求这次没能检查，绿勾不受影响。再扫描一次。 |
| `too_short` | 草稿不够 25 个字（英文 25 个词），还没检查老师的要求。写够了再扫描一次。 |
| `legend_green` | 绿勾：官方标准的要求，已确认（是这个工具的判断，不是老师的）。 |
| `legend_blue_tick` | 蓝勾：老师的要求，已确认。 |
| `legend_blue_ring` | 蓝圈：老师的要求，还没确认。 |
| `legend_dashed` | 虚线框：这个工具看不到的要求（图片这一类），你自己核对。 |
| `all_clear_insert` | 老师的要求还有没确认的：蓝圈的还没确认，虚线框的你自己核对。 |
| `answer_not_confirmed` | 这一项还没确认。再答一次，或者写进草稿。 |
| `answer_exhausted` | 这一项这轮不再问了。写进草稿再扫描一次，照样能确认。 |
| `answer_failed` | 这次没检查成。再提交一次。 |
| `progress_template` | 已确认 {met} 项，共 {total} 项老师要求（虚线框的不算） |
| `all_clear_insert_confirmed` | 老师的要求都确认了。虚线框的你自己核对。 |
| `all_clear_insert_answers` | 老师的要求都确认了，有几项只在你的回答里，把回答插进草稿。虚线框的你自己核对。 |

落地注意：`too_short` 里的 25 与 `criteria.detection_policy.short_input_bypass.token_threshold` 对应，门槛改了这句要跟着改——加一条测试钉住两者一致。英文版不动，等中文全部定完再做。

## 第二批 · 选择器、答完之后、总结页、出处——**待批**

（草稿在架构师手上，产品负责人放行后抄进来。）
