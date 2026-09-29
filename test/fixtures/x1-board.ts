/**
 * X1 — a synthetic board that exists only in tests (round 4, step 3g).
 *
 * The first proof that "adding a board = content JSON + registration" now holds
 * at the JUDGMENT layer, not only in rendering. Three unfamiliar checkpoint ids
 * with 1, 3 and 2 halves; no layer-1 families; an EMPTY judgment_rules block;
 * its own prompt fragments. Two traps are set on purpose:
 *   - presence_prior.map maps "0" to "likely_absent", exactly as A1 does — a
 *     checkpoint with no family must still come out "unknown";
 *   - tide and ember have anchors — no gate may apply just because an anchor
 *     exists (membership is declared, never derived from `anchor`).
 * Invented words only; nothing here is an A1 id, sub id or example word.
 */

const block = (tag: string) => ({
  missing: { anchor_na: `${tag}: not found.`, anchor_satisfied: `${tag}: not found.`, anchor_unsatisfied: `${tag}: not found.` },
  uncertain: { anchor_na: `${tag}: not sure yet.`, anchor_satisfied: `${tag}: not sure yet.`, anchor_unsatisfied: `${tag}: not sure yet.` },
});
const rationale = (lang: "en" | "zh") => {
  const t = (s: string) => (lang === "en" ? s : `（中文）${s}`);
  return {
    cold_start: { orbit: t("Orbit is empty."), tide: t("Tide is empty."), ember: t("Ember is empty.") },
    by_cause: {
      "orbit.elements_unlinked": t("Orbit all parts, unjoined."),
      "tide.elements_unlinked": t("Tide all parts, unjoined."),
      "ember.elements_unlinked": t("Ember all parts, unjoined."),
      "orbit.model_uncertain": t("Orbit unsure."),
      "tide.model_uncertain": t("Tide unsure."),
      "ember.model_uncertain": t("Ember unsure."),
    },
    low_information_row: t("Too short, not checked."),
    orbit: block(t("Orbit")),
    tide: block(t("Tide")),
    ember: block(t("Ember")),
  };
};
const perPoint = (s: string) => ({ orbit: `${s} orbit.`, tide: `${s} tide.`, ember: `${s} ember.` });

const checkpoint = (id: string, order: number, anchor: string | null, subs: string[]) => ({
  id,
  order,
  weight: 1,
  anchor,
  name_en: `The ${id}`,
  name_zh: `${id}（中）`,
  estimated_minutes: 2,
  why_it_matters_en: `Why ${id} matters.`,
  why_it_matters_zh: `${id} 为什么重要。`,
  student_description_en: `Describe the ${id}.`,
  student_description_zh: `描述 ${id}。`,
  satisfied_test_en: `The ${id} is stated.`,
  definition: `${id} — the ${id} is stated plainly and belongs to this piece.`,
  sub_elements: subs.map((s, i) => ({ id: `sub:${id}.${s}`, weight: 1, label_en: `${s} part`, label_zh: `${s} 部分`, order: i + 1 })),
  layer1: {
    presence_prior: { gating: false, families: [], map: { "0": "likely_absent", "1-2": "unknown", "3+": "possibly_present" } },
    anti_signals: [],
  },
  question_set: `${id}_set`,
});

export const X1_CRITERION = {
  criterion_id: "X1",
  schema_version: "1",
  content_version: "x1-test",
  display: {
    label_en: "X1 · Synthetic",
    label_zh: "X1 · 合成",
    subtitle_en: "A synthetic board for tests.",
    subtitle_zh: "测试用的合成板块。",
    artifact_en: "piece",
    artifact_zh: "作品",
    unit_noun_en: "part",
    unit_noun_zh: "部分",
    provenance_en: "Synthetic.",
    provenance_zh: "合成。",
    based_on_en: "Synthetic.",
    based_on_zh: "合成。",
  },
  naming_policy: { forbidden_display_strings: [], note: "test" },
  detection_policy: {
    layer1_may_assign: ["missing"],
    layer1_may_not_assign: ["satisfied", "uncertain"],
    layer1_default_when_absence_unproven: "unknown",
    layer2_required_for: ["satisfied", "uncertain"],
    span_grounding_required_for: ["satisfied"],
    verified_by_code: [],
    short_input_bypass: { token_threshold: 25, action: "skip" },
  },
  internal_states: {
    enum: ["satisfied", "uncertain", "missing"],
    display_label_en: { satisfied: "Done", uncertain: "Partly", missing: "Not yet", skipped: "Skipped" },
    display_label_zh: { satisfied: "完成", uncertain: "部分", missing: "未完成", skipped: "已跳过" },
    note: "test",
  },
  lexicons: {},
  checkpoints: [
    checkpoint("orbit", 1, null, ["one"]),
    checkpoint("tide", 2, "orbit", ["a", "b", "c"]),
    checkpoint("ember", 3, "orbit", ["x", "y"]),
  ],
  judgment_rules: {},
  prompts: {
    header: "a synthetic course,\nboard X1",
    scan: {
      intro_scope: "for each of three parts",
      definitions_heading: "## THE THREE PARTS",
      rule_3: "3. No two parts may be satisfied by the same words.",
      rule_5: "5. Judge only what is written.",
      rule_7: "7. Set reason_code to null.",
      rule_9: "9. Decide presence before fit.",
      rule_10: "10. Extract the frame as spans of the text, or null.",
      rule_11: "11. sub_elements: report each listed id as present, absent or unclear.",
      rule_8: "8. There is no source classification on this board.",
      entries_rule: "exactly three entries, in the order above",
      examples: "(no examples on this board)",
    },
    answer: {
      rule_5: "5. Read each answer as a reply to its own question.",
      rule_6: "6. Read several answers together.",
      signals_preamble: "The fields below are reported, never acted on.",
      rule_7: "7. reason_code: always null here.",
      rule_8: "8. frame_link: same, different or unclear.",
      rule_9: "9. There is no source classification on this board.",
      rule_10: "10. sub_elements: which parts the answers supply.",
    },
  },
};

export const X1_FEEDBACK = {
  criterion_id: "X1",
  version: "x1-test",
  rationale: { en: rationale("en"), zh: rationale("zh") },
  revise: { en: perPoint("Revise"), zh: perPoint("改") },
  submit_perception: { en: perPoint("Perceived"), zh: perPoint("感知") },
  confirmation: { en: perPoint("Confirmed"), zh: perPoint("确认") },
};

const q = (set: string, target: string, n: number) => ({
  id: `X1.${set}.q0${n}`,
  en: `What is the ${set}?`,
  zh: `${set} 是什么？`,
  in_answer_en: `what the ${set} is`,
  in_answer_zh: `${set} 是什么`,
  primary_target: target,
  targets: [target],
});
export const X1_QUESTIONS = {
  criterion_id: "X1",
  version: "x1-test",
  selection: "parallel",
  sets: {
    orbit_set: [q("orbit", "sub:orbit.one", 1)],
    tide_set: [q("tide", "sub:tide.a", 1), q("tide", "sub:tide.b", 2), q("tide", "sub:tide.c", 3)],
    ember_set: [q("ember", "sub:ember.x", 1), q("ember", "sub:ember.y", 2)],
  },
};
