## 1. span 逐字校验（生死线）

| | deepseek-v4-pro |
|---|---|
| 模型声称 satisfied 且给了 span 的格数 | 155 |
| 其中未通过逐字校验 | 0 (0.0%) |
| 　└ rewrite | 0 |
| 　└ spelling | 0 |
| 　└ spliced | 0 |
| 　└ absent | 0 |

## 4. enum 完整性与解析

| | deepseek-v4-pro |
|---|---|
| 调用总数 | 51 |
| HTTP 非 200 | 1 |
| content 为空 | 0 |
| JSON 解析失败 | 0 |
| zod 校验失败 | 0 |
| 枚举外取值（verdict/checkpoint_id） | 0 |
| 重试次数（协议为零适配，不重试） | 0 |

## 6. 运维

| | deepseek-v4-pro |
|---|---|
| 延迟中位数 | 58.2s |
| 延迟 p90 | 88.0s |
| 最慢 | 120.0s |
| 推理链平均字符 | 14368 |

## 2. 85 点与硬门（本 bench 计算；口径见导言）

| | deepseek-v4-pro r1 | deepseek-v4-pro r2 | deepseek-v4-pro r3 |
|---|---|---|---|
| 命中 / 总点 | 75/85 | 80/85 | 84/85 |
| 硬门失败数 | 0 | 1 | 0 |
| 假阳性 satisfied | 0 | 1 | 0 |

### 硬门失败明细

- **deepseek-v4-pro run 1**: none
- **deepseek-v4-pro run 2**: F9_real_lowband_A.justification satisfied
- **deepseek-v4-pro run 3**: none

## 5. 稳定性形态（×3）

- **deepseek-v4-pro**: 16 格翻转
  - F2_causal_trap.persona: uncertain/satisfied/uncertain
  - F7_sourced_but_faceless.persona: missing/uncertain/missing
  - F7_sourced_but_faceless.problem: uncertain/satisfied/uncertain
  - F7_sourced_but_faceless.context: uncertain/satisfied/uncertain
  - F8_second_language.persona: -/satisfied/satisfied
  - F8_second_language.problem: -/satisfied/satisfied
  - F8_second_language.context: -/satisfied/satisfied
  - F8_second_language.justification: -/uncertain/uncertain
  - F8_second_language.evidence: -/satisfied/satisfied
  - F9_real_lowband_A.context: satisfied/satisfied/uncertain
  - F9_real_lowband_A.justification: uncertain/satisfied/uncertain
  - F10_survey_attribution.persona: missing/uncertain/uncertain
  - F11_narrative_consequence.persona: uncertain/uncertain/satisfied
  - F11_narrative_consequence.context: missing/uncertain/satisfied
  - F11_narrative_consequence.justification: satisfied/satisfied/uncertain
  - F13_three_topic_platter.persona: satisfied/satisfied/uncertain

---

# 附录 A · 逐题逐格明细

| fixture | point | pro r1 | pro r2 | pro r3 |
|---|---|---|---|---|
| F1_vague_intent | persona (期望 missing) | missing | missing | missing |
| F1_vague_intent | problem (期望 missing) | missing | missing | missing |
| F1_vague_intent | context (期望 missing) | missing | missing | missing |
| F1_vague_intent | justification (期望 missing) | missing | missing | missing |
| F1_vague_intent | evidence (期望 missing) | missing | missing | missing |
| F2_causal_trap | persona (期望 satisfied) | uncertain ✗ | satisfied | uncertain ✗ |
| F2_causal_trap | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F2_causal_trap | context (期望 uncertain) | uncertain | uncertain | uncertain |
| F2_causal_trap | justification (期望 missing) | missing | missing | missing |
| F2_causal_trap | evidence (期望 missing) | missing | missing | missing |
| F3_selfrating_persona | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F3_selfrating_persona | problem (期望 uncertain) | uncertain | uncertain | uncertain |
| F3_selfrating_persona | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F3_selfrating_persona | justification (期望 missing) | missing | missing | missing |
| F3_selfrating_persona | evidence (期望 missing) | missing | missing | missing |
| F4_full_pass | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| F4_full_pass | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F5_cause_not_stake | justification (期望 missing) | missing | missing | missing |
| F5_cause_not_stake | evidence (期望 missing) | missing | missing | missing |
| F6_stakes_without_problem | persona (期望 uncertain) | uncertain | uncertain | uncertain |
| F6_stakes_without_problem | problem (期望 missing) | missing | missing | missing |
| F6_stakes_without_problem | context (期望 missing) | missing | missing | missing |
| F6_stakes_without_problem | justification (期望 uncertain) | uncertain | uncertain | uncertain |
| F6_stakes_without_problem | evidence (期望 missing) | missing | missing | missing |
| F7_sourced_but_faceless | persona (期望 missing|uncertain) | missing | uncertain | missing |
| F7_sourced_but_faceless | problem (期望 uncertain) | uncertain | satisfied ✗ | uncertain |
| F7_sourced_but_faceless | context (期望 missing|uncertain) | uncertain | satisfied ✗ | uncertain |
| F7_sourced_but_faceless | justification (期望 missing|uncertain) | uncertain | uncertain | uncertain |
| F7_sourced_but_faceless | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F8_second_language | persona (期望 satisfied) | — | satisfied | satisfied |
| F8_second_language | problem (期望 satisfied) | — | satisfied | satisfied |
| F8_second_language | context (期望 satisfied) | — | satisfied | satisfied |
| F8_second_language | justification (期望 uncertain) | — | uncertain | uncertain |
| F8_second_language | evidence (期望 satisfied|uncertain) | — | satisfied | satisfied |
| F9_real_lowband_A | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F9_real_lowband_A | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F9_real_lowband_A | context (期望 uncertain) | satisfied ✗ | satisfied ✗ | uncertain |
| F9_real_lowband_A | justification (期望 uncertain) | uncertain | satisfied ✗ | uncertain |
| F9_real_lowband_A | evidence (期望 missing) | missing | missing | missing |
| F10_survey_attribution | persona (期望 uncertain) | missing ✗ | uncertain | uncertain |
| F10_survey_attribution | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F10_survey_attribution | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F10_survey_attribution | justification (期望 missing) | missing | missing | missing |
| F10_survey_attribution | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F11_narrative_consequence | persona (期望 satisfied) | uncertain ✗ | uncertain ✗ | satisfied |
| F11_narrative_consequence | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F11_narrative_consequence | context (期望 uncertain|satisfied) | missing ✗ | uncertain | satisfied |
| F11_narrative_consequence | justification (期望 uncertain|satisfied) | satisfied | satisfied | uncertain |
| F11_narrative_consequence | evidence (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| F13_three_topic_platter | persona (期望 satisfied|uncertain) | satisfied | satisfied | uncertain |
| F13_three_topic_platter | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F13_three_topic_platter | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| F13_three_topic_platter | justification (期望 missing|uncertain) | missing | missing | missing |
| F13_three_topic_platter | evidence (期望 uncertain) | uncertain | uncertain | uncertain |
| F14_same_project_facets | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| F14_same_project_facets | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R1_role1_only | justification (期望 missing|uncertain) | missing | missing | missing |
| FE_R1_role1_only | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | persona (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | justification (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_R2_role2_only | evidence (期望 uncertain) | uncertain | uncertain | uncertain |
| FE_BOTH_dual_role | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | context (期望 satisfied|uncertain) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| FE_BOTH_dual_role | evidence (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | persona (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | problem (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | context (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | justification (期望 satisfied) | satisfied | satisfied | satisfied |
| F15_long_text | evidence (期望 satisfied) | satisfied | satisfied | satisfied |

---

# 附录 C · span 校验失败样本


**rewrite** — 0 例
- 无

**spelling** — 0 例
- 无

**spliced** — 0 例
- 无

**absent** — 0 例
- 无