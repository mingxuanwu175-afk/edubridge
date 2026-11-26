import { describe, expect, it } from "vitest";
import { getContentPack, listCriterionIds } from "@/content/registry";
import { RULE_FAMILIES } from "@/lib/rules/engine";
import { CriterionSchema, JudgmentRulesSchema } from "@/lib/types";
import { allClearHits, anchorBranchHits, anchorHits, angleHits, thresholdHits } from "./helpers/pack-guards";
import { guardedPack, guardedPackIds } from "./helpers/all-packs";

/** Each registered board's question total. A board missing here fails the build (A2 code order, item 1). */
const QUESTION_TOTALS: Record<string, number> = { A1: 34, A2: 21, A3: 15, A4: 12, B1: 9, B2: 9, B3: 12, B4: 6, C1: 15, C2: 12, C3: 9, C4: 12, C5: 9, D1: 9, D2: 9, D3: 6, D4: 9 };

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
    for (const id of guardedPackIds()) {
      const crit = guardedPack(id).criterion;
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
    expect(Object.keys(JudgmentRulesSchema.shape).length).toBe(26);
  });

  it("every checkpoint a judgment rule names exists in its pack", () => {
    for (const id of guardedPackIds()) {
      const crit = guardedPack(id).criterion;
      const ids = new Set(crit.checkpoints.map((c) => c.id));
      const jr = crit.judgment_rules;
      const named = [
        ...(jr.artifact_policy ?? []),
        ...(jr.coherence_scope_scan ?? []),
        ...(jr.coherence_scope_answer ?? []),
        ...(jr.distinct_span ?? []).flatMap((d) => [d.dependent, d.base]),
        ...[jr.consequence_veto?.checkpoint, jr.label_domain?.checkpoint, jr.anchor_gate?.checkpoint, jr.anchor_gate?.anchor,
            jr.dual_role?.checkpoint, jr.cold_start_variant?.source_checkpoint, jr.cold_start_variant?.target,
            jr.priority_exception?.checkpoint, jr.evidence_strictness_key?.checkpoint,
            jr.answer_column_name_gate?.checkpoint].filter((x): x is string => Boolean(x)),
        ...(jr.missing_needs_absent_dots ?? []),
        ...(jr.missing_reason_uncertain ?? []).map((r) => r.checkpoint),
        ...(jr.answer_draft_echo_gate?.checkpoints ?? []),
        ...(jr.answer_function_list ? [jr.answer_function_list.checkpoint] : []),
        ...(jr.anchor_veto ?? []).flatMap((r) => [r.checkpoint, r.anchor]),
        ...Object.keys(jr.scan_extra_reason_codes ?? {}),
        ...Object.keys(jr.answer_reason_codes ?? {}),
      ];
      for (const n of named) expect(ids.has(n), `${id}: judgment_rules names unknown checkpoint ${n}`).toBe(true);
    }
  });

  // Fix round 5, item 3: the halves demoted on an off-frame answer exist, and
  // belong to a checkpoint the answer-path coherence gate can fire on.
  it("every half answer_coherence_demotes names exists, under a checkpoint the answer coherence gate covers", () => {
    for (const id of guardedPackIds()) {
      const jr = guardedPack(id).criterion.judgment_rules;
      const owner = new Map(guardedPack(id).criterion.checkpoints.flatMap((c) => (c.sub_elements ?? []).map((s) => [s.id, c.id] as const)));
      for (const half of jr.answer_coherence_demotes ?? []) {
        expect(owner.has(half), `${id}: unknown half ${half}`).toBe(true);
        expect(jr.coherence_scope_answer ?? [], `${id}: ${half}`).toContain(owner.get(half));
      }
    }
  });

  // A2 addendum 7, its second gate: a missing answer cannot light these dots,
  // because each is its checkpoint's only one (lit = met). A dot of a
  // checkpoint with two would be a different claim, so it may not be listed.
  it("every dot answer_miss_clears names exists and is the only dot of its checkpoint", () => {
    for (const id of guardedPackIds()) {
      const crit = guardedPack(id).criterion;
      for (const dot of crit.judgment_rules.answer_miss_clears ?? []) {
        const owner = crit.checkpoints.find((c) => (c.sub_elements ?? []).some((s) => s.id === dot));
        expect(owner, `${id}: unknown dot ${dot}`).toBeDefined();
        expect(owner!.sub_elements!.length, `${id}: ${dot} is not its checkpoint's only dot`).toBe(1);
      }
    }
  });

  it("the J1.8 veto reads the same lexicon its checkpoint proves absence with", () => {
    // Otherwise "layer 1 locked it" and "the lexicon matched" stop being
    // mutually exclusive, and J1.8-b could lift a proven absence.
    for (const id of guardedPackIds()) {
      const crit = guardedPack(id).criterion;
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
    for (const id of guardedPackIds()) {
      const { criterion, feedback } = guardedPack(id);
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
    for (const id of guardedPackIds()) {
      const { criterion, feedback } = guardedPack(id);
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
    for (const id of guardedPackIds()) {
      const crit = guardedPack(id).criterion;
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

  it("anchors reference existing checkpoints (or null), on every board", () => {
    for (const id of guardedPackIds()) expect(anchorHits(guardedPack(id)), id).toEqual([]);
  });

  it("every checkpoint has a question set, and every point has parallel angles, on every board", () => {
    // S2-P1 ruling 5: set sizes float (persona 8, problem 6, …). What is fixed
    // is the FLOOR — every point a question can target needs at least three
    // different ways in, because three failed attempts is what the fuse allows
    // and, except for the one same-question retry straight after a "still
    // missing" hint, a student never sees the same angle twice inside that budget.
    for (const id of guardedPackIds()) {
      const { hits, total } = angleHits(guardedPack(id));
      expect(hits, id).toEqual([]);
      expect(QUESTION_TOTALS[id], `${id} has no question total in QUESTION_TOTALS`).toBeDefined();
      expect(total, `${id} question total`).toBe(QUESTION_TOTALS[id]);
    }
  });

  it("every board writes its all-clear line, lead and close, in both languages", () => {
    for (const id of guardedPackIds()) expect(allClearHits(guardedPack(id)), id).toEqual([]);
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

  // Split in the A2 code order: A2 has no evidence checkpoint, so the teacher-
  // tier half stays A1's (word for word), and the threshold half runs on every board.
  it("kickoff rulings are applied: teacher evidence tier (A1)", () => {
    const evidence = pack.criterion.checkpoints.find((c) => c.id === "evidence")!;
    expect(evidence.evidence_strictness?.v1_setting).toBe("teacher");
  });

  it("kickoff rulings are applied: 25-word threshold, on every board", () => {
    for (const id of guardedPackIds()) expect(thresholdHits(guardedPack(id)), id).toEqual([]);
  });

  it("anchored rationale carries both anchor branches; root carries anchor_na, on every board", () => {
    for (const id of guardedPackIds()) expect(anchorBranchHits(guardedPack(id)), id).toEqual([]);
  });
});
