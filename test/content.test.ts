import { describe, expect, it } from "vitest";
import { getContentPack, listCriterionIds } from "@/content/registry";
import { RULE_FAMILIES } from "@/lib/rules/engine";
import { CriterionSchema, JudgmentRulesSchema } from "@/lib/types";

/**
 * Content integrity: the registry zod-parses every JSON at import, so simply
 * importing it validates the packs. The assertions below check the cross-file
 * relations zod cannot see from one file alone.
 */
describe("content registry", () => {
  it("parses every registered pack (zod runs at import)", () => {
    expect(listCriterionIds()).toContain("A1");
    expect(getContentPack("A1")).not.toBeNull();
    expect(getContentPack("NOPE")).toBeNull();
  });

  const pack = getContentPack("A1")!;

  it("has exactly the five A1 checkpoints in canonical order", () => {
    expect(pack.criterion.checkpoints.map((c) => c.id)).toEqual([
      "persona",
      "problem",
      "context",
      "justification",
      "evidence",
    ]);
  });

  // Round 4: layer-1 families are declared, not switched on the id. What
  // the compiler used to guarantee is now a content test, no looser.
  it("every declared layer-1 family exists, and every lexicon it reads is in the pack", () => {
    for (const id of listCriterionIds()) {
      const crit = getContentPack(id)!.criterion;
      for (const c of crit.checkpoints) {
        const name = c.layer1.family;
        if (name === undefined) continue;
        expect(RULE_FAMILIES[name], `${id}.${c.id}: unknown family ${name}`).toBeDefined();
        for (const lx of RULE_FAMILIES[name].lexicons) {
          expect(Array.isArray(crit.lexicons[lx]) && crit.lexicons[lx].length > 0, `${id}.${c.id}: family ${name} reads ${lx}, missing from the pack`).toBe(true);
        }
      }
    }
  });

  // Round 4: judgment rules name their checkpoints in the pack. The set of
  // rule types is closed in code; a pack cannot invent one.
  it("a pack naming an unknown judgment rule is refused", () => {
    const raw = structuredClone(pack.criterion) as Record<string, unknown>;
    raw.judgment_rules = { ...(raw.judgment_rules as object), made_up_rule: ["persona"] };
    expect(CriterionSchema.safeParse(raw).success).toBe(false);
    expect(Object.keys(JudgmentRulesSchema.shape).length).toBe(14);
  });

  it("every checkpoint a judgment rule names exists in its pack", () => {
    for (const id of listCriterionIds()) {
      const crit = getContentPack(id)!.criterion;
      const ids = new Set(crit.checkpoints.map((c) => c.id));
      const jr = crit.judgment_rules;
      const named = [
        ...(jr.artifact_policy ?? []),
        ...(jr.coherence_scope_scan ?? []),
        ...(jr.coherence_scope_answer ?? []),
        ...(jr.distinct_span ?? []).flatMap((d) => [d.dependent, d.base]),
        ...[jr.consequence_veto?.checkpoint, jr.label_domain?.checkpoint, jr.anchor_gate?.checkpoint, jr.anchor_gate?.anchor,
            jr.dual_role?.checkpoint, jr.cold_start_variant?.source_checkpoint, jr.cold_start_variant?.target,
            jr.priority_exception?.checkpoint, jr.evidence_strictness_key?.checkpoint].filter((x): x is string => Boolean(x)),
        ...Object.keys(jr.scan_extra_reason_codes ?? {}),
        ...Object.keys(jr.answer_reason_codes ?? {}),
      ];
      for (const n of named) expect(ids.has(n), `${id}: judgment_rules names unknown checkpoint ${n}`).toBe(true);
    }
  });

  // Fix round 5, item 3: the halves demoted on an off-frame answer exist, and
  // belong to a checkpoint the answer-path coherence gate can fire on.
  it("every half answer_coherence_demotes names exists, under a checkpoint the answer coherence gate covers", () => {
    for (const id of listCriterionIds()) {
      const jr = getContentPack(id)!.criterion.judgment_rules;
      const owner = new Map(getContentPack(id)!.criterion.checkpoints.flatMap((c) => (c.sub_elements ?? []).map((s) => [s.id, c.id] as const)));
      for (const half of jr.answer_coherence_demotes ?? []) {
        expect(owner.has(half), `${id}: unknown half ${half}`).toBe(true);
        expect(jr.coherence_scope_answer ?? [], `${id}: ${half}`).toContain(owner.get(half));
      }
    }
  });

  it("the J1.8 veto reads the same lexicon its checkpoint proves absence with", () => {
    // Otherwise "layer 1 locked it" and "the lexicon matched" stop being
    // mutually exclusive, and J1.8-b could lift a proven absence.
    for (const id of listCriterionIds()) {
      const crit = getContentPack(id)!.criterion;
      const veto = crit.judgment_rules.consequence_veto;
      if (!veto) continue;
      const family = crit.checkpoints.find((c) => c.id === veto.checkpoint)?.layer1.family;
      expect(family, `${id}: veto checkpoint needs a family`).toBeDefined();
      expect(RULE_FAMILIES[family!].absenceLexicon).toBe(veto.lexicon);
    }
    expect(pack.criterion.judgment_rules.consequence_veto).toEqual({ checkpoint: "justification", lexicon: "CONSEQUENCE" });
  });

  // Round 4: the feedback schema no longer names A1's checkpoints, so what
  // the type used to guarantee is asserted here, per pack.
  it("every pack covers each of its checkpoints in every copy block, both languages", () => {
    for (const id of listCriterionIds()) {
      const { criterion, feedback } = getContentPack(id)!;
      const ids = criterion.checkpoints.map((c) => c.id);
      const variant = criterion.judgment_rules.cold_start_variant;
      for (const lang of ["en", "zh"] as const) {
        const r = feedback.rationale[lang] as Record<string, unknown> & { cold_start: Record<string, unknown> };
        for (const cp of ids) {
          const block = r[cp] as { missing?: unknown; uncertain?: unknown } | undefined;
          expect(block && typeof block.missing === "object" && typeof block.uncertain === "object", `${id} ${lang} rationale.${cp}`).toBe(true);
          const cold = r.cold_start[cp];
          expect(cold, `${id} ${lang} cold_start.${cp}`).toBeDefined();
          if (typeof cold === "object") {
            // the object form belongs to the declared variant target only
            expect(variant?.target, `${id} ${lang}: cold_start.${cp} has a variant but is not the declared target`).toBe(cp);
            expect(Object.keys(cold as object).sort()).toEqual(["default", `if_${variant!.reason_code}`].sort());
          }
        }
        for (const block of ["revise", "submit_perception", "confirmation"] as const) {
          const table = feedback[block][lang] as Record<string, string>;
          for (const cp of ids) expect(typeof table[cp] === "string" && table[cp].length > 0, `${id} ${block}.${lang}.${cp}`).toBe(true);
        }
      }
    }
  });

  it("every by_cause key names a real checkpoint (notes, wildcards and answer.shared exempt)", () => {
    for (const id of listCriterionIds()) {
      const { criterion, feedback } = getContentPack(id)!;
      const ids = new Set(criterion.checkpoints.map((c) => c.id));
      for (const lang of ["en", "zh"] as const) {
        for (const key of Object.keys(feedback.rationale[lang].by_cause ?? {})) {
          if (key.startsWith("_") || key.startsWith("*.")) continue;
          const parts = key.split(".");
          const target = parts[0] === "answer" ? parts[1] : parts[0];
          const ok = ids.has(target) || (parts[0] === "answer" && target === "shared");
          expect(ok, `${id} ${lang} by_cause.${key} names no checkpoint`).toBe(true);
        }
      }
    }
  });

  it("relations agree with the checkpoints: same ids, same anchors", () => {
    // Two sources of one truth that nobody compared until round 4.
    for (const id of listCriterionIds()) {
      const crit = getContentPack(id)!.criterion;
      if (!crit.relations) continue;
      expect(Object.keys(crit.relations).sort()).toEqual(crit.checkpoints.map((c) => c.id).sort());
      for (const c of crit.checkpoints) {
        expect(crit.relations[c.id].anchor ?? null, `${id} relations.${c.id}.anchor`).toBe(c.anchor);
      }
    }
  });

  it("A1: each checkpoint keeps its own family and its absence proof", () => {
    expect(pack.criterion.checkpoints.map((c) => [c.id, c.layer1.family])).toEqual([
      ["persona", "persona"],
      ["problem", "problem"],
      ["context", "context"],
      ["justification", "justification"],
      ["evidence", "evidence"],
    ]);
    for (const c of pack.criterion.checkpoints) {
      expect(c.layer1.absence_proof, `A1.${c.id} absence_proof`).toBeDefined();
    }
  });

  it("anchors reference existing checkpoints (or null)", () => {
    const ids = new Set(pack.criterion.checkpoints.map((c) => c.id));
    for (const c of pack.criterion.checkpoints) {
      if (c.anchor !== null) expect(ids.has(c.anchor)).toBe(true);
    }
  });

  it("every checkpoint has a question set, and every point has parallel angles", () => {
    // S2-P1 ruling 5: set sizes float (persona 8, problem 6, …). What is fixed
    // is the FLOOR — every point a question can target needs at least three
    // different ways in, because three failed attempts is what the fuse allows
    // and a student should never see the same angle twice inside that budget.
    let total = 0;
    for (const c of pack.criterion.checkpoints) {
      const set = pack.questions.sets[c.question_set];
      expect(set, `question set ${c.question_set}`).toBeDefined();
      total += set.length;
      for (const se of c.sub_elements ?? []) {
        const angles = set.filter((q) => q.primary_target === se.id);
        expect(angles.length, `${se.id} needs >= 3 parallel angles`).toBeGreaterThanOrEqual(3);
      }
    }
    expect(total).toBe(34);
  });

  it("every checkpoint has rationale + confirmation copy in both languages", () => {
    for (const lang of ["en", "zh"] as const) {
      const rationale = pack.feedback.rationale[lang];
      for (const c of pack.criterion.checkpoints) {
        expect(
          rationale[c.id as keyof typeof rationale],
          `${lang} rationale for ${c.id}`
        ).toBeDefined();
        expect(
          pack.feedback.confirmation[lang][c.id],
          `${lang} confirmation for ${c.id}`
        ).toBeTruthy();
      }
    }
  });

  it("kickoff rulings are applied: teacher evidence tier + 25-word threshold", () => {
    const evidence = pack.criterion.checkpoints.find((c) => c.id === "evidence")!;
    expect(evidence.evidence_strictness?.v1_setting).toBe("teacher");
    expect(pack.criterion.detection_policy.short_input_bypass.token_threshold).toBe(25);
  });

  it("anchored rationale carries both anchor branches; root carries anchor_na", () => {
    for (const lang of ["en", "zh"] as const) {
      const r = pack.feedback.rationale[lang];
      for (const c of pack.criterion.checkpoints) {
        const entry = r[c.id as "persona"];
        if (c.anchor === null) {
          expect(entry.missing.anchor_na, `${lang}/${c.id}`).toBeTruthy();
        } else {
          expect(entry.missing.anchor_satisfied, `${lang}/${c.id}`).toBeTruthy();
          expect(entry.missing.anchor_unsatisfied, `${lang}/${c.id}`).toBeTruthy();
          expect(entry.uncertain.anchor_satisfied, `${lang}/${c.id}`).toBeTruthy();
          expect(entry.uncertain.anchor_unsatisfied, `${lang}/${c.id}`).toBeTruthy();
        }
      }
    }
  });
});
