import { z } from "zod";
import { ANSWER_IMAGE_IDS, MAX_ANSWER_IMAGES, MAX_IMAGES, MAX_IMAGES_MULTI, REQUEST_IMAGE_IDS } from "./image-limits";

/**
 * Single source of truth for every shape in the system (TECH_SPEC §2).
 * Types are inferred from these schemas — never hand-write a parallel interface.
 *
 * Two different status vocabularies exist on purpose:
 *  - Verdict      = what the judgment pipeline can say about a checkpoint (3 states)
 *  - PointStatus  = what the session can hold (adds "skipped", user-initiated only)
 */

// ---------------------------------------------------------------------------
// status enums
// ---------------------------------------------------------------------------

export const VerdictSchema = z.enum(["satisfied", "uncertain", "missing"]);
export type Verdict = z.infer<typeof VerdictSchema>;

export const PointStatusSchema = z.enum([
  "satisfied",
  "uncertain",
  "missing",
  "skipped",
]);
export type PointStatus = z.infer<typeof PointStatusSchema>;

// Layer-1 prior labels: advisory context for the LLM, never a verdict.
export const PriorSchema = z.enum([
  "likely_absent",
  "unknown",
  "possibly_present",
]);
export type Prior = z.infer<typeof PriorSchema>;

// The TRUE cause of a downgraded/held verdict (CLAUDE.md invariant 8). Written
// only by the deterministic merge gates — never free text, never model-chosen.
// `duplicate_span` extends the sprint-spec enum for the pre-existing
// distinct-span gates (disclosed, ruling D): without it the context/persona
// duplicate downgrade would route to anchor-keyed copy asserting things the
// pipeline did not detect — exactly the defect class this enum exists to kill.
export const DowngradeCauseSchema = z.enum([
  "span_verification_failed",
  // section 7 close-out, item 15 (R22): the model said satisfied and gave no quote at all; the
  // sentence for span_verification_failed presumes a quote that was looked for (invariant 8)
  "quote_missing",
  "artifact_reference",
  "label_domain",
  "duplicate_span",
  "anchor_missing",
  "anchor_unconfirmed",
  "coherence_mismatch",
  "benefit_source_only",
  // S2-J2 (增补 F): every sub-element detected separately, none of them
  // confirmed as joined into one statement. A NEW cause rather than a reuse of
  // model_uncertain: those four rows say "the model could not be sure", which
  // is a different fact, and reusing them would be a false explanation in the
  // invariant-8 sense. Strictly all-present only — one `unclear` and this does
  // not fire, because "detected" is exactly what unclear is not.
  "elements_unlinked",
  "model_uncertain",
  // A2 fix round 2, JM: the draft's own headings put the quote outside the part
  // this board judges. A fact the host checked (lib/section-gate.ts), not the model's doubt.
  "outside_own_section",
  // A2 fix round 3, R49: the quote is only a question, with no use written in it.
  // A fact the host checked (lib/question-span.ts), not the model's doubt.
  "question_without_use",
  // F11 reading pictures (design §2.4): the model offered a picture as the evidence, and
  // the picture number is not one sent with this scan, or the checkpoint is not one the
  // board lets a picture confirm. A fact the host checked, ranked with a failed quote.
  "image_ref_invalid",
  // C photo addendum 1 (multi-picture evidence): the pictures cited, once each was checked (sent,
  // not cited twice, with a line on what is seen), are fewer than the checkpoint's min_images.
  // A fact the host counted. Only a pack with image_evidence "multi" can produce it.
  "image_count_short",
]);
export type DowngradeCause = z.infer<typeof DowngradeCauseSchema>;

// Priority when several could apply (factual gates > semantic classification >
// model uncertainty; unverifiable outranks semantic). Execution order in merge
// does NOT enforce this, and this comment used to claim it did: several gates
// act on rows that are not satisfied, so a later gate can meet a cause an
// earlier one wrote. Every cause write in merge asks mayOverwrite()
// (lib/cause-priority.ts), derived from this table alone.
// Still open, and unreachable with A1: a gate that acts only on satisfied rows
// does not run at all once an earlier gate has lowered the row, even an earlier
// gate ranked below it (fix round 1 closing report §九, the unscheduled list,
// item 7: the execution-order inversions).
export const DOWNGRADE_CAUSE_PRIORITY: DowngradeCause[] = [
  "span_verification_failed",
  "quote_missing",
  "image_ref_invalid",
  "image_count_short",
  "artifact_reference",
  "label_domain",
  "outside_own_section",
  "question_without_use",
  "duplicate_span",
  "anchor_missing",
  "anchor_unconfirmed",
  "coherence_mismatch",
  "benefit_source_only",
  // More specific than plain model uncertainty, so it outranks it.
  "elements_unlinked",
  "model_uncertain",
];

// ---------------------------------------------------------------------------
// content pack: criteria/*.json
// ---------------------------------------------------------------------------

const RuleFamilySchema = z.object({
  id: z.string(),
  rule: z.string(),
  weight: z.number(),
});

const AbsenceProofSchema = z.object({
  // assigns is pinned to "missing" at the schema level: Layer 1 proving
  // "satisfied" is an architecture violation, not a data choice.
  rule: z.string(),
  confidence: z.string(),
  assigns: z.literal("missing"),
  note: z.string().optional(),
});

const PresencePriorSchema = z.object({
  // gating pinned false: priors feed the prompt, they never gate verdicts.
  gating: z.literal(false),
  families: z.array(RuleFamilySchema),
  map: z.record(z.string(), z.string()),
});

const AntiSignalSchema = z.object({
  id: z.string(),
  rule: z.string(),
  reason_code: z.string().optional(),
  note: z.string().optional(),
});

const Layer1Schema = z.object({
  /**
   * Which layer-1 rule family judges this checkpoint (lib/rules/engine.ts
   * RULE_FAMILIES). Absent = no rule at all: never locked, prior "unknown".
   * Round 4 — was a switch on the checkpoint id.
   */
  family: z.string().optional(),
  // Optional since round 4: a checkpoint with no family has no absence proof.
  // A1 declares one on every checkpoint (pinned in test/content.test.ts).
  absence_proof: AbsenceProofSchema.optional(),
  presence_prior: PresencePriorSchema,
  anti_signals: z.array(AntiSignalSchema),
});

const EvidenceStrictnessSchema = z.object({
  v1_setting: z.enum(["lenient", "teacher"]),
  lenient: z.string(),
  teacher: z.string(),
});

/**
 * S2-J1 — a checkpoint is a compound thing (persona = a person AND a
 * distinguishing attribute), and one verdict cannot say which half is missing.
 *
 * `id` is namespaced `sub:<checkpoint>.<slug>` (增补 E) so it can share the
 * question bank's `targets` vocabulary with reason codes and causes without
 * collision. `label_*` is what the UI may render: a bare DIMENSION name and
 * nothing else. The gloss that documents a dimension for us ("age / role /
 * routine / limitation") lives in `note`, which is internal — rendered, it
 * would be a menu of content directions, which is red line 3 (see the
 * structural-reference boundary in the Sprint 2 spec).
 */
export const SubElementSchema = z.object({
  id: z.string(),
  /**
   * Question-targeting order within a checkpoint (higher first). Foundational
   * halves outrank refining ones — asking about a distinguishing attribute
   * before a user has been named puts the second question first. Ties are real
   * and deliberate: context's place and occasion are co-equal, which is what
   * makes the absent-before-unclear tiebreak load-bearing rather than
   * theoretical.
   */
  weight: z.number().int().positive().default(1),
  label_en: z.string(),
  label_zh: z.string(),
  /**
   * The DEFINITION of a half — and NOT a judgment input. It was shipped into
   * both prompts once (S2-J1, 2026-08-08) and measured: it did not move the
   * cell it was aimed at and collapsed evidence toward "missing", because the
   * model read the definitions as criteria. Reverted the same day. Two pins in
   * test/prompt-dump.test.ts keep it out of both prompts; reintroducing it is
   * a judgment change and needs the full battle (CLAUDE.md).
   *
   * It is never RENDERED either. `label_*` is the only student-facing string;
   * a definition on screen would be a menu of content directions (red line 3).
   */
  note: z.string().optional(),
  /**
   * A2 fix round 1, U17: a definition line for the student, without examples,
   * shown on the answer card while this half is still open after an answer
   * (lib/open-note.ts). Student-visible, so red-line checked
   * (test/helpers/pack-guards.ts); like `note`, never a judgment input: no
   * prompt reads it. A1 writes none.
   */
  student_open_note_en: z.string().optional(),
  student_open_note_zh: z.string().optional(),
  /**
   * A2 fix round 2, V1: labels a plan writes for this half's research type
   * ("Primary", 「一手」). A table cell holding only one of them, on a row the
   * model reported this half absent for, adds `label_only_note_*` to the scan's
   * row (lib/label-only.ts, lib/viewmodel.ts). Read by the host only; no prompt
   * reads either field. A1 writes none.
   */
  label_shapes: z.array(z.string()).optional(),
  label_only_note_en: z.string().optional(),
  label_only_note_zh: z.string().optional(),
});
export type SubElement = z.infer<typeof SubElementSchema>;

/**
 * Where a checkpoint comes from (round 4): the official MYP wording, a school's
 * task brief, or both. DOCUMENTATION ONLY — no code reads it and nothing
 * renders it (pinned in test/teacher-layer.test.ts). A1's five are all
 * "official" by ruling 10 (2026-09-22): where the official and teacher
 * requirements overlap, the official layer owns it.
 */
const BasisSchema = z.object({
  kind: z.enum(["official", "task", "both"]),
  source: z.string(),
});

export const CheckpointSchema = z.object({
  id: z.string(), // stable, namespaced at runtime as `${criterionId}.${id}`, never renumbered
  order: z.number().int().positive(),
  weight: z.number().int().positive(),
  anchor: z.string().nullable(), // the ONE upstream checkpoint rationale copy depends on
  name_en: z.string(),
  name_zh: z.string(),
  estimated_minutes: z.number().int().positive(),
  why_it_matters_en: z.string(),
  why_it_matters_zh: z.string(),
  student_description_en: z.string(),
  student_description_zh: z.string(),
  satisfied_test_en: z.string(),
  // Round 4: what the model reads for this checkpoint (both prompts). Moved
  // verbatim out of lib/ai/prompt.ts; a judgment input, never rendered.
  definition: z.string(),
  basis: BasisSchema.optional(),
  evidence_strictness: EvidenceStrictnessSchema.optional(),
  // S2-J1. Optional so a criterion pack without them still validates.
  sub_elements: z.array(SubElementSchema).optional(),
  layer1: Layer1Schema,
  question_set: z.string(),
});
export type Checkpoint = z.infer<typeof CheckpointSchema>;

/**
 * WHICH CHECKPOINTS EACH JUDGMENT RULE APPLIES TO (round 4, step 3).
 *
 * The rules themselves stay in code — lib/merge.ts, lib/answer-merge.ts,
 * lib/priority.ts, lib/copy.ts, lib/ai/cache.ts — and so does their order of
 * evaluation and the cause priority (DOWNGRADE_CAUSE_PRIORITY, applied through
 * lib/cause-priority.ts); no JSON array order can change either. A pack only
 * says, per rule, which of ITS
 * checkpoints the rule covers. The set of rule types is closed: `.strict()`
 * refuses a pack that names a rule the code does not have.
 *
 * Every field is optional: a pack that declares nothing gets no rule at all
 * (the X1 synthetic board proves that). Never derive membership from `anchor`
 * — every gate covers a proper subset of the anchored checkpoints.
 */
export const JudgmentRulesSchema = z
  .object({
    /** J3③: artifact_reference is admitted as a reason code, and becomes a cause */
    artifact_policy: z.array(z.string()).optional(),
    /**
     * J1.8 / J1.8-b: on this checkpoint a restates_* code, or a bare missing,
     * is refuted by a hit in this lexicon. Must be the lexicon that checkpoint's
     * layer-1 family proves absence with, or lock and hit stop being exclusive.
     */
    consequence_veto: z.object({ checkpoint: z.string(), lexicon: z.string() }).optional(),
    /** L2b: identical words cannot satisfy both; the dependent is downgraded */
    distinct_span: z
      .array(z.object({ dependent: z.string(), base: z.string(), reason_code: z.string().nullable() }))
      .optional(),
    /** a difficulty quoted from a persona-card field cannot satisfy this checkpoint */
    label_domain: z.object({ checkpoint: z.string() }).optional(),
    /** stakes cannot be satisfied while their anchor is not (a carried anchor counts) */
    anchor_gate: z.object({ checkpoint: z.string(), anchor: z.string() }).optional(),
    /** J4 coherence caps, scan path */
    coherence_scope_scan: z.array(z.string()).optional(),
    /** J4 coherence caps, answer path — declared separately on purpose */
    coherence_scope_answer: z.array(z.string()).optional(),
    /**
     * Fix round 5, item 3: halves that say a checkpoint's material is linked to
     * THIS problem. When an answer's own cause is coherence_mismatch (it is a
     * different matter from the detected problem), such a half reported present
     * contradicts the model's own finding, so it is resolved toward the finding:
     * present becomes unclear. Context's halves ("where", "when") are not
     * listed, by the order: demoting them would also move the fuse. So an
     * off-frame context answer can still light them, which is why the context
     * all-lit line was held (docs/fixround5_battles.md).
     */
    answer_coherence_demotes: z.array(z.string()).optional(),
    /** role1_required: a source of the disqualifying role cannot satisfy this checkpoint */
    dual_role: z
      .object({ checkpoint: z.string(), disqualifying_role: z.literal("supports_justification") })
      .optional(),
    /**
     * cold start: `target`'s cold_start copy has a variant keyed if_<reason_code>,
     * selected when `source_checkpoint` carries that reason code.
     */
    cold_start_variant: z
      .object({ source_checkpoint: z.string(), reason_code: z.string(), target: z.string() })
      .optional(),
    /** subject-first phase: this checkpoint jumps ahead when missing and the root is not */
    priority_exception: z.object({ checkpoint: z.string() }).optional(),
    /** whose evidence_strictness is an ingredient of the scan cache key */
    evidence_strictness_key: z.object({ checkpoint: z.string() }).optional(),
    /** scan path: model codes admitted beyond the checkpoint's anti-signal codes */
    scan_extra_reason_codes: z.record(z.string(), z.array(z.string())).optional(),
    /** answer path: the only codes each checkpoint may carry */
    answer_reason_codes: z.record(z.string(), z.array(z.string())).optional(),
    /**
     * A2 addendum 7, its first gate (answer path only). On `checkpoint`, when
     * every answer shown to the judge is empty once these words, every number
     * and everything that is not a letter or a Han character are taken out,
     * and at least one answer names a column, satisfied is vetoed with no
     * cause: levels put on a template's pre-printed column names are not an
     * order among the student's own research items. `words` match whole and
     * case-insensitive; `substrings` match anywhere (written for Chinese).
     */
    answer_column_name_gate: z
      .object({
        checkpoint: z.string(),
        column_names: z.object({ words: z.array(z.string()), substrings: z.array(z.string()) }),
        rank_words: z.object({ words: z.array(z.string()), substrings: z.array(z.string()) }),
      })
      .optional(),
    /**
     * A2 addendum 7, its second gate (answer path only): the dots of
     * checkpoints that have only one. Lighting such a dot claims the same as
     * meeting the checkpoint, so when an answer's merged status is missing, a
     * listed dot it reports becomes absent (after the coherence demotion).
     */
    answer_miss_clears: z.array(z.string()).optional(),
    /**
     * Answer-reds round, 2026-12-04 (the architect's ruling): a checkpoint whose satisfied
     * needs at least one of these words in the student's answers. The judge was confirming
     * answers that never wrote the thing the definition asks to be written out (B3 selection:
     * what the requirement is; C1 efficiency: what is saved). A rule may only prove missing:
     * this takes a satisfied away, with no cause (the plain-miss sentence and the hint), and
     * lights nothing. `words` are whole words or phrases, case-insensitive; `substrings` match
     * anywhere (written for Chinese). `unless_board_dot`: the gate stands aside when the board
     * already holds that dot (the draft wrote it). `clears`: this answer's dots set to absent
     * with the veto, so no line says the half was found.
     */
    /**
     * A3 FA14 (the architect's ruling, 2026-12-04): on the answer path the model is given only
     * the board's own part of the draft, cut by the draft's own headings through section_gate
     * (lib/section-gate.ts draftForAnswerModel). A judgment input: declaring it on a board
     * changes that board's answer and hint requests and needs its answer battle.
     */
    answer_draft_own_section: z.literal(true).optional(),
    answer_needs_words: z
      .array(
        z
          .object({
            checkpoint: z.string().min(1),
            words: z.array(z.string().min(1)),
            substrings: z.array(z.string().min(1)),
            unless_board_dot: z.string().min(1).optional(),
            clears: z.array(z.string().min(1)).optional(),
          })
          .strict()
      )
      .min(1)
      .optional(),
    /**
     * A2 fix round 1, J1: on a row that is not satisfied, not a cold start,
     * not a short draft and has no cause, a template_echo reason code no
     * longer replaces the row's sentence: the sentence the row shows without
     * the code comes first, and the board's template_echo line follows it
     * (lib/copy.ts templateEchoFollows). Copy only: no verdict, cause or model
     * input moves.
     */
    template_echo_after_base: z.boolean().optional(),
    /**
     * A2 fix round 2, JM (R34): the part of a whole criterion this board judges,
     * and the others, as a draft's own headings write them: part labels ("a2")
     * and names, lower case. A satisfied quote that every occurrence of sits under
     * another part's heading, in a draft with a heading for this part, is lowered
     * to uncertain (lib/section-gate.ts). Absent = no such gate.
     */
    section_gate: z
      .object({
        own_parts: z.array(z.string().min(1)).min(1),
        other_parts: z.array(z.string().min(1)).min(1),
        own_names: z.array(z.string().min(1)).min(1),
        other_names: z.array(z.string().min(1)).min(1),
      })
      .strict()
      .optional(),
    /**
     * A2 fix round 3, R49: on these checkpoints, a satisfied quote that is only a
     * question, holding none of these phrases (lower case), is lowered to uncertain
     * (lib/question-span.ts). Absent = no such gate.
     */
    question_span_gate: z
      .object({ checkpoints: z.array(z.string().min(1)).min(1), use_markers: z.array(z.string().min(1)).min(1) })
      .strict()
      .optional(),
    /**
     * A3 scan battle 1, F32 (the architect's ruling; the product owner's consent,
     * 2026-11-12): on these checkpoints a satisfied whose own dots, as the model
     * reported them, are not all present is lowered to uncertain. The dots still
     * decide nothing: only the model's own "I did not see this half" refuses its
     * satisfied. Absent = no such rule.
     */
    satisfied_needs_present_dots: z.array(z.string().min(1)).min(1).optional(),
    /**
     * C1 (the architect's triage 2, the product owner's consent, 2026-11-21): the
     * mirror of satisfied_needs_present_dots, resolved toward the model's own claim.
     * Scan path: on these checkpoints a missing the model itself returned, while it
     * reported one of the checkpoint's own dots as present, is raised to uncertain.
     * Never raises past uncertain, never touches a rules-proven absence. Absent = no
     * such rule.
     */
    missing_needs_absent_dots: z.array(z.string().min(1)).min(1).optional(),
    /**
     * C2 (the architect's ruling, 2026-11-26, item 6): scan path, a missing the model itself
     * returned with one of these reason codes on that checkpoint is raised to uncertain, so the
     * code's own line shows (the definition calls that case uncertain). Absent = no such rule.
     */
    missing_reason_uncertain: z
      .array(z.object({ checkpoint: z.string().min(1), reason_code: z.string().min(1) }).strict())
      .min(1)
      .optional(),
    /**
     * C3 (the architect's ruling, 2026-11-26, item 3): answer path, a satisfied on these
     * checkpoints whose verified quote is the draft's own text, word for word, from a part
     * other than this board's (lib/section-gate.ts) is vetoed. No cause. Absent = no such rule.
     */
    answer_draft_echo_gate: z.object({ checkpoints: z.array(z.string().min(1)).min(1) }).strict().optional(),
    /**
     * A4 (the product owner's consent, 2026-11-21): a checkpoint may not be
     * satisfied while its anchor holds nothing. Scan path: the anchor came back
     * missing in the same scan, so the checkpoint is lowered to uncertain. Answer
     * path: the request says the anchor is missing and none of the anchor's dots
     * is lit on the board, so the satisfied is vetoed. Absent = no such rule.
     * `when_anchor_outside_section` (fix round R55-R61, R59; the product owner's
     * consent, 2026-11-26): scan path only, the veto also fires when the section gate
     * refused the anchor's quote. A board that does not declare it is unchanged.
     */
    anchor_veto: z
      .array(
        z
          .object({ checkpoint: z.string().min(1), anchor: z.string().min(1), when_anchor_outside_section: z.literal(true).optional() })
          .strict()
      )
      .min(1)
      .optional(),
    /**
     * A4 (the product owner's consent, 2026-11-21): on the answer path the
     * artifact_reference reason counts only when the answer just written, or the one its quote came from, holds one of these
     * words (lower case, matched as substrings). Absent = the reason counts as
     * the model gives it.
     */
    answer_artifact_words: z.array(z.string().min(1)).min(1).optional(),
  })
  .strict();
export type JudgmentRules = z.infer<typeof JudgmentRulesSchema>;

/**
 * Board-specific fragments of the two system prompts (round 4). The skeleton
 * every board shares stays in lib/ai/prompt.ts / lib/ai/answer.ts; these are
 * the parts that name a board's checkpoints, codes and examples. A judgment
 * input — editing one is a prompt change and needs the full battle.
 */
/** A regex as data: source + flags, compiled where it is used. */
const PatternSchema = z.object({ pattern: z.string(), flags: z.string().default("") });

/**
 * MOCK_MODE / ?mock=1 canned verdicts, per board (round 4). Was a block of A1
 * literals in lib/mock.ts; moved verbatim — the same regex sources and the
 * same per-tier statuses — so the demo parachute (and the screenshots taken
 * through it) render exactly as before. Never a judgment input.
 */
const MockTierSchema = z.object({
  statuses: z.record(z.string(), z.enum(["satisfied", "uncertain", "missing"])),
  reason_codes: z
    .array(PatternSchema.extend({ checkpoint: z.string(), reason_code: z.string() }))
    .default([]),
  quotes: z.record(z.string(), PatternSchema).default({}),
});
const MockPolicySchema = z.object({
  _note: z.string().optional(),
  build_intent: PatternSchema.extend({ checkpoint: z.string(), reason_code: z.string() }).optional(),
  mid: MockTierSchema,
  full: MockTierSchema,
});

const PromptsSchema = z.object({
  _note: z.string().optional(),
  header: z.string(),
  /**
   * F11 reading pictures (design §2.2): the three places the picture variant of the scan
   * prompt differs, used ONLY on a scan that carries pictures (lib/ai/image-prompt.ts).
   * A board that declares input_images must declare these; a scan with no pictures never
   * reads them, so its prompt is the one above, byte for byte.
   */
  scan_images: z
    .object({
      inputs_line: z.string(),
      rule_2_images: z.string(),
      rule_7_images: z.string(),
    })
    .optional(),
  /**
   * C photo addendum 1: the answer prompt's picture lines, read only when the board has
   * input_images.answer_images and a picture goes with the answer; worded by the pack.
   */
  answer_images: z
    .object({
      inputs_line: z.string(),
      rule_2_images: z.string(),
    })
    .optional(),
  scan: z.object({
    intro_scope: z.string(),
    definitions_heading: z.string(),
    rule_3: z.string(),
    rule_5: z.string(),
    rule_7: z.string(),
    rule_9: z.string(),
    rule_10: z.string(),
    rule_11: z.string(),
    rule_8: z.string(),
    entries_rule: z.string(),
    examples: z.string(),
  }),
  answer: z.object({
    rule_5: z.string(),
    rule_6: z.string(),
    signals_preamble: z.string(),
    rule_7: z.string(),
    rule_8: z.string(),
    rule_9: z.string(),
    rule_10: z.string(),
  }),
});

export const CriterionSchema = z.object({
  criterion_id: z.string(),
  schema_version: z.string(),
  content_version: z.string(),
  // A2 fix round 2, L1: the board's own input cap (lib/limits.ts inputCharLimit);
  // A1 declares none and keeps the site-wide 4,000. The host reads it; no prompt does.
  input_char_limit: z.number().int().positive().optional(),
  /** A3: this board also accepts a chosen .pptx, read in the browser (lib/pptx.ts). Absent = paste only (A1, A2). */
  input_pptx: z.boolean().optional(),
  /**
   * F11 reading pictures (the architect's order, 2026-11-26): this board also takes
   * pictures with the text. Absent = text only, and every request is what it was before
   * pictures existed. `image_evidence_checkpoints` are the checkpoints a picture may
   * confirm on its own; on the rest a picture is background only.
   */
  input_images: z
    .object({
      enabled: z.boolean(),
      /** 6 at most with one-picture evidence; up to 10 with image_evidence "multi" (C photo addendum 1) */
      max_images: z.number().int().min(1).max(10),
      image_evidence_checkpoints: z.array(z.string()),
      /**
       * C photo addendum 1: "multi" lets a satisfied cite several pictures (evidence_image_ids, each
       * with a line on what is seen); absent keeps one picture per satisfied, byte for byte.
       */
      image_evidence: z.literal("multi").optional(),
      /** with "multi": the fewest distinct pictures a satisfied on that checkpoint must cite (default 1) */
      min_images: z.record(z.string(), z.number().int().min(1).max(10)).optional(),
      /** C photo addendum 1: answers to this board's questions may carry pictures (at most 3) */
      answer_images: z.boolean().optional(),
      /**
       * Architect's ruling, 2026-11-26 (C packs): checkpoints only a picture can confirm. A
       * satisfied there needs at least one picture that passed the host's checks; a typed
       * quote alone is lowered (cause image_count_short). Multi boards only.
       */
      image_only_checkpoints: z.array(z.string()).optional(),
      /**
       * Architect's ruling, 2026-11-26 (C2, C5): dots only a picture can supply. On the scan and
       * answer paths such a dot stays lit only with a valid picture citation (each id sent, once,
       * with its line on what is seen, on a checkpoint pictures may confirm); otherwise the host
       * clears it to absent, so typed text never lights it. Multi boards only.
       */
      image_only_dots: z.array(z.string()).optional(),
    })
    .superRefine((v, ctx) => {
      if (v.max_images > MAX_IMAGES && v.image_evidence !== "multi") ctx.addIssue({ code: "custom", message: "more than 6 pictures needs image_evidence multi (the one-picture prompt names img1-img6)" });
      if (v.min_images && v.image_evidence !== "multi") ctx.addIssue({ code: "custom", message: "min_images needs image_evidence multi" });
      if (v.image_only_checkpoints && v.image_evidence !== "multi") ctx.addIssue({ code: "custom", message: "image_only_checkpoints needs image_evidence multi" });
      if (v.image_only_dots && v.image_evidence !== "multi") ctx.addIssue({ code: "custom", message: "image_only_dots needs image_evidence multi" });
      for (const d of v.image_only_dots ?? []) {
        if (!v.image_evidence_checkpoints.some((cp) => d.startsWith(`sub:${cp}.`))) ctx.addIssue({ code: "custom", message: `image_only_dots names ${d}, on a checkpoint no picture may confirm` });
      }
      for (const cp of v.image_only_checkpoints ?? []) {
        if (!v.image_evidence_checkpoints.includes(cp)) ctx.addIssue({ code: "custom", message: `image_only_checkpoints names ${cp}, which no picture may confirm` });
      }
      for (const [cp, n] of Object.entries(v.min_images ?? {})) {
        if (!v.image_evidence_checkpoints.includes(cp)) ctx.addIssue({ code: "custom", message: `min_images names ${cp}, which no picture may confirm` });
        if (n > v.max_images) ctx.addIssue({ code: "custom", message: `min_images for ${cp} is more than max_images` });
      }
    })
    .optional(),
  applied_addenda: z.array(z.string()).optional(),
  display: z.object({
    label_en: z.string(),
    label_zh: z.string(),
    subtitle_en: z.string(),
    subtitle_zh: z.string(),
    artifact_en: z.string(),
    artifact_zh: z.string(),
    unit_noun_en: z.string(),
    unit_noun_zh: z.string(),
    provenance_en: z.string(),
    provenance_zh: z.string(),
    // Round 4: the footer line names a board ("Criterion A"), so it is the
    // board's — shared site-wide it would be false on every other board.
    based_on_en: z.string(),
    based_on_zh: z.string(),
    // Round 4 (C21, C22, C23): the teacher-mode line of the provenance and of
    // the footer, used ONLY while a teacher pack covers this board (a board
    // some teacher pack covers must declare both — test/teacher-layer.test.ts);
    // and a board's own note on reading its official wording more strictly,
    // shown in both modes. Board copy, so it lives with the board. Optional:
    // a board no teacher covers, with no stricter reading, has none of them.
    provenance_teacher_en: z.string().optional(),
    provenance_teacher_zh: z.string().optional(),
    based_on_teacher_en: z.string().optional(),
    based_on_teacher_zh: z.string().optional(),
    evidence_note_en: z.string().optional(),
    evidence_note_zh: z.string().optional(),
    // A2 code order, item 5: the browser tab's title and the page description,
    // per board. A board without them (A1) keeps app/layout.tsx's two lines.
    tab_title_en: z.string().optional(),
    tab_title_zh: z.string().optional(),
    page_description_en: z.string().optional(),
    page_description_zh: z.string().optional(),
    // A2 code order, item 6: three site-wide lines that are not true on every
    // board — the genre note under the paste box, the line shown when a chosen
    // teacher has no pack for this board, and the degraded banner's body. A
    // board that declares one replaces the site-wide line on its own page.
    genre_note_en: z.string().optional(),
    genre_note_zh: z.string().optional(),
    no_pack_en: z.string().optional(),
    no_pack_zh: z.string().optional(),
    degraded_note_en: z.string().optional(),
    degraded_note_zh: z.string().optional(),
    // A2 code order, item 7: "green is not the teacher's mark" and "what this
    // tool cannot see", shown under the progress bar and at the top of the
    // Summary while the board has them (ROADMAP §0, A2 ruling 4).
    coverage_note_en: z.string().optional(),
    coverage_note_zh: z.string().optional(),
    limits_note_en: z.string().optional(),
    limits_note_zh: z.string().optional(),
    // A2 fix round 1, U1: a complete checkpoint draws every reported dot solid
    // (lib/subdisplay.ts solidWhenSatisfied). Only a board whose definitions
    // ask for every dot before "satisfied" may set it; A1 does not.
    solid_dots_when_satisfied: z.boolean().optional(),
    // A2 fix round 1, U16: the checklist writes each dot's name after it (the
    // dot labels), and the map draws solid dots in the checklist's green.
    dot_names_inline: z.boolean().optional(),
    // A2 fix round 1, U13: the part picker names the parts this tool checks
    // ({parts}, from the registry) while fewer than Criterion A's four exist.
    parts_note_en: z.string().optional(),
    parts_note_zh: z.string().optional(),
    // A2 fix round 1, U14 (addendum 1: the paste screen only): the amber line
    // over the limit, with {tail} quoting where the scan will stop.
    truncation_notice_en: z.string().optional(),
    truncation_notice_zh: z.string().optional(),
    // A2 fix round 1, U15: in the Summary's all-confirmed block while a
    // Chinese answer still sits in an English draft (lib/langmix.ts).
    zh_in_draft_en: z.string().optional(),
    zh_in_draft_zh: z.string().optional(),
    // A2 fix round 2, L1: the board's own lines for its cap, in place of the
    // shared ones (ui.input.char_limit_note, ui.submit.draft_too_long). A1 has none.
    char_limit_note_en: z.string().optional(),
    char_limit_note_zh: z.string().optional(),
    draft_too_long_en: z.string().optional(),
    draft_too_long_zh: z.string().optional(),
    // A2 fix round 2, V2: above the result's checklist while a line of the
    // scanned draft stands for a picture ({line}; lib/pointer.ts).
    pointer_notice_en: z.string().optional(),
    pointer_notice_zh: z.string().optional(),
    // A3: "analyse more than one product" — shown all the time beside the two board lines
    one_product_note_en: z.string().optional(),
    one_product_note_zh: z.string().optional(),
    // A3, A4: the board's own "still missing" frames, in place of ui.revise's, whose
    // ending names the research plan. Absent = the shared ones (A1, A2).
    hint_template_en: z.string().includes("{parts}").optional(),
    hint_template_zh: z.string().includes("{parts}").optional(),
    hint_template_any_en: z.string().includes("{parts}").optional(),
    hint_template_any_zh: z.string().includes("{parts}").optional(),
    hint_template_mixed_en: z.string().includes("{parts}").includes("{group}").optional(),
    hint_template_mixed_zh: z.string().includes("{parts}").includes("{group}").optional(),
  }),
  naming_policy: z.object({
    forbidden_display_strings: z.array(z.string()),
    note: z.string(),
  }),
  detection_policy: z.object({
    layer1_may_assign: z.array(z.string()),
    layer1_may_not_assign: z.array(z.string()),
    layer1_default_when_absence_unproven: z.string(),
    layer2_required_for: z.array(z.string()),
    span_grounding_required_for: z.array(z.string()),
    verified_by_code: z.array(z.string()),
    short_input_bypass: z.object({
      token_threshold: z.number().int().positive(),
      action: z.string(),
    }),
  }),
  internal_states: z.object({
    enum: z.array(z.string()),
    display_label_en: z.record(z.string(), z.string()),
    display_label_zh: z.record(z.string(), z.string()),
    note: z.string(),
  }),
  lexicons: z.record(z.string(), z.array(z.string())),
  // J1.5: the explicit logic graph (copy pipeline / structure map / future
  // Module 1 share this data instead of re-deriving relationships).
  relations: z
    .record(
      z.string(),
      z.object({
        role: z.string(),
        anchor: z.string().optional(),
        roles: z.array(z.string()).optional(),
      })
    )
    .optional(),
  checkpoints: z.array(CheckpointSchema),
  // Round 4: which checkpoints each judgment rule covers (see above).
  judgment_rules: JudgmentRulesSchema.default({}),
  // Round 4: the board-specific parts of both system prompts.
  prompts: PromptsSchema,
  // Round 4: the demo parachute's canned verdicts (lib/mock.ts).
  mock_policy: MockPolicySchema.optional(),
  // What is left of the task layer in an OFFICIAL pack (round 4). The teacher
  // material moved to content/tasks/. evidence_role_policy is a scan cache-key
  // ingredient; the input guidance is the default paste hint. Strict, so a key
  // added here fails loudly instead of being silently dropped by zod — a
  // dropped evidence_role_policy would change every cache key.
  task_layer: z
    .object({
      evidence_role_policy: z.string().optional(),
      input_guidance_en: z.string().optional(),
      input_guidance_zh: z.string().optional(),
    })
    .strict()
    .optional(),
  // A2 code order, item 10: per-board orchestration switches (lib/answer-continuation.ts).
  // fuse_newly_lit_only: only an answer that lights a dot the board did not
  // already show counts as progress; three answers in a row without one stop
  // the checkpoint, and stopped checkpoints step aside from "start here". Not
  // in judgment_rules: that block holds judgment rules and is pinned to its
  // keys. A1 does not set it, so A1 is byte-for-byte unchanged.
  // alternate_dots_when_all_lit (persona fix round 2026-12-04c, item 1): when every dot of a
  // checkpoint is lit and it is still not confirmed, the next question is aimed at the dot asked
  // about least (lib/orchestration.ts linkTarget). Declared on A3 alone; a board that does not
  // declare it keeps the bank's order, and A1's order is the product owner's.
  orchestration: z.object({ fuse_newly_lit_only: z.boolean().optional(), alternate_dots_when_all_lit: z.boolean().optional() }).strict().optional(),
});
export type Criterion = z.infer<typeof CriterionSchema>;

// ---------------------------------------------------------------------------
// teacher layer (round 4): content/tasks/
// ---------------------------------------------------------------------------

/** One teacher requirement, as a student sees it. */
export const TeacherItemSchema = z.object({
  /** task:<task id>.<slug> — neutral; never a teacher's name */
  id: z.string().regex(/^task:[a-z0-9-]+\.[a-z0-9_]+$/),
  /** the official checkpoint row it renders on; null = "the whole piece" */
  checkpoint: z.string().nullable(),
  /** false = the machine cannot see it (a dashed box, "check this yourself") */
  machine: z.boolean(),
  basis: z.literal("task"),
  label_en: z.string(),
  label_zh: z.string(),
  /**
   * The teacher layer's own question (D5), in the official question's two
   * parts: the stem and what the answer should include. Every machine-judgeable
   * item has one; the dashed-box item has none (nothing to judge an answer by).
   * The answer goes only to the separate teacher call — never an official one.
   */
  question: z
    .object({
      en: z.string(),
      zh: z.string(),
      in_answer_en: z.string(),
      in_answer_zh: z.string(),
      /**
       * T1 addendum 4: the parts of "what to include" the hint may name as
       * still missing, in the product owner's own split. Each is a verbatim
       * substring of the clause in the same language, in the clause's order,
       * none overlapping; optional parts ("can be based on…") are never listed,
       * so they can never be called missing. The hint shows these words and
       * nothing else.
       */
      in_answer_parts_en: z.array(z.string().min(1)).min(1),
      in_answer_parts_zh: z.array(z.string().min(1)).min(1),
    })
    .strict()
    .optional(),
}).superRefine((it, ctx) => {
  if (it.machine !== (it.question !== undefined)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `${it.id}: a machine-judgeable item needs a question, and a dashed-box item must not have one`,
    });
  }
  if (!it.question) return;
  for (const lang of ["en", "zh"] as const) {
    const clause = it.question[`in_answer_${lang}`];
    // searching from just past the previous part makes a part that is out of
    // order or overlaps its neighbour not found at all
    let from = 0;
    for (const part of it.question[`in_answer_parts_${lang}`]) {
      const at = /[\p{L}\p{N}]/u.test(part) ? clause.indexOf(part, from) : -1;
      if (at < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${it.id}: in_answer_parts_${lang} must be words, verbatim, in order and not overlapping — "${part}"`,
        });
        break;
      }
      from = at + part.length;
    }
  }
});
export type TeacherItem = z.infer<typeof TeacherItemSchema>;

/**
 * A teacher's extra requirements for one board. `display` is what a student
 * may see; `judge` is what only the separate teacher call sees — it never
 * enters a view model, the page chrome, or any OFFICIAL call. `notes` is
 * documentation and is neither shown nor sent.
 */
export const TeacherPackSchema = z.object({
  task_id: z.string(),
  criterion_id: z.string(),
  /** a teacher-call cache-key ingredient */
  version: z.string(),
  display: z.object({
    _note: z.string().optional(),
    items: z.array(TeacherItemSchema),
  }),
  judge: z
    .object({
      _note: z.string().optional(),
      brief_en: z.string(),
      /** keyed by item slug; exactly the machine-judgeable items */
      criteria: z.record(z.string(), z.string()),
      survey_note: z.string().optional(),
      /**
       * G10 order (code_change.md): a pack may have no survey. Each list comes with the line
       * that introduces it to the judge, from the pack, never written in code; a list without
       * its line, or a line without its list, does not load.
       */
      survey: z.array(z.string()).default([]),
      written_responses: z.array(z.string()).default([]),
      survey_intro_en: z.string().optional(),
      written_responses_intro_en: z.string().optional(),
      /**
       * G10 fix round (the architect, 2026-11-26), all three optional: a pack without them
       * builds the prompts, schemas and cache keys it always built (G9 pinned byte for byte).
       *
       * counts: an item whose criterion counts ("at least N", "more than half of the tests")
       * returns one verbatim quote per instance, and the HOST counts them: verified, distinct,
       * at least `min`; with `more_than_half_of`, also more than half of that item's verified
       * instances in the same reply. `min` alone is what the answer path checks.
       */
      counts: z.record(z.string(), z.object({ min: z.number().int().min(1), more_than_half_of: z.string().optional() }).strict()).optional(),
      /** the courseware's own example lines and column names, word for word, with their slide */
      template_lines: z.array(z.object({ text: z.string().min(1), slide: z.string() }).strict()).optional(),
      /** the machine items split into separate calls (by slug); together they are every machine item once */
      call_groups: z.array(z.array(z.string()).min(1)).optional(),
      /**
       * G10 fix round 2 (the architect, 2026-11-26): "per_item" judges a draft one item per call,
       * the calls side by side, as the answer path always has. Absent: the one call it always was.
       */
      /** F13 wrap-up (2026-11-26): "off" judges this pack from answers only; a draft makes no call */
      draft_call: z.enum(["per_item", "off"]).optional(),
    })
    .superRefine((j, ctx) => {
      if ((j.survey.length > 0) !== (j.survey_intro_en !== undefined)) ctx.addIssue({ code: "custom", message: "survey and survey_intro_en come together or not at all" });
      if ((j.written_responses.length > 0) !== (j.written_responses_intro_en !== undefined)) ctx.addIssue({ code: "custom", message: "written_responses and written_responses_intro_en come together or not at all" });
    }),
  notes: z.record(z.string(), z.string()).optional(),
});
export type TeacherPack = z.infer<typeof TeacherPackSchema>;

/** School -> teacher task -> the boards that task has a teacher pack for. */
export const TaskRegistrySchema = z.object({
  version: z.string(),
  _note: z.string().optional(),
  schools: z.array(
    z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      name_en: z.string(),
      name_zh: z.string(),
      tasks: z.array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          name_en: z.string(),
          name_zh: z.string(),
          packs: z.array(z.string()),
        })
      ),
    })
  ),
});
export type TaskRegistry = z.infer<typeof TaskRegistrySchema>;

/** POST /api/teacher, draft mode (round 4): the text the last scan judged, under one teacher task. */
export const TeacherDraftRequestSchema = z.object({
  mode: z.literal("draft").optional(),
  criterionId: z.string(),
  teacherTaskId: z.string(),
  text: z.string(),
  mock: z.boolean().optional(),
});

/**
 * POST /api/teacher, answer mode (D5): one answer to one teacher item's
 * question. No question text travels: the server takes the stem from the pack
 * by itemId. scannedText is the text the last scan judged, background only —
 * evidence must come from the answer. An empty answer is refused.
 */
export const TeacherAnswerRequestSchema = z.object({
  mode: z.literal("answer"),
  criterionId: z.string(),
  teacherTaskId: z.string(),
  itemId: z.string(),
  answer: z.string().refine((a) => a.trim().length > 0),
  scannedText: z.string(),
  mock: z.boolean().optional(),
  /** T1: the language the student reads — picks the stem and clause the hint call sees. Never a judgment input. */
  lang: z.enum(["en", "zh"]).optional(),
});

export const TeacherRequestSchema = z.union([TeacherAnswerRequestSchema, TeacherDraftRequestSchema]);
export type TeacherRequest = z.infer<typeof TeacherRequestSchema>;

/**
 * Only judged / mock carry items, and only machine-judgeable ones; every other
 * state draws no box at all (invariant 8: nothing was checked, so nothing is
 * marked). Items the machine cannot see are static and never appear here.
 */
export const TeacherResponseSchema = z.object({
  state: z.enum(["judged", "low_information", "mock", "unavailable", "no_pack"]),
  items: z.array(
    z.object({
      itemId: z.string(),
      status: z.enum(["met", "not_met"]),
      evidence: z.string().nullable(),
    })
  ),
  /**
   * T1: answer mode only, and only for a judged not_met — which parts of this
   * requirement are still missing, named by a separate call after the verdict
   * and shown as the product owner's own words in a fixed frame (T1 addendum
   * 4, lib/teacher-hint-parts.ts). null when it named none, it failed, or the
   * rendered line hit a red line; the fixed sentence shows instead.
   */
  hint: z.string().nullable().optional(),
});
export type TeacherResponse = z.infer<typeof TeacherResponseSchema>;

// ---------------------------------------------------------------------------
// content pack: questions/*.json
// ---------------------------------------------------------------------------

export const QuestionSchema = z.object({
  id: z.string(),
  en: z.string(),
  zh: z.string(),
  // S2-P1 ruling 4: every question is two parts — the stem, plus what a
  // complete answer contains. REQUIRED, not optional: the old "structural
  // note, when it seemed useful" shape is gone, and a missing clause should
  // fail the build rather than render an empty line under a question.
  in_answer_en: z.string(),
  in_answer_zh: z.string(),
  // S2-P1 ruling 2 (one question, one point): the single point this question
  // tests. Enforced below to be a member of `targets` — selection reads that
  // list, so a primary target outside it would be unreachable.
  primary_target: z.string(),
  // Extra labels widen which failures can reach this question. A question only
  // ever CONSUMES the label it was selected for, so a co-tag riding along
  // never counts as covered.
  targets: z.array(z.string()).optional(),
  // A2 code order, item 11 (「19细」甲): "what to include" split into its parts,
  // which the hint call after a missed answer may name as still missing (by
  // id; the host shows the parts verbatim). Each part is a verbatim substring
  // of the clause in the same language, in order, none overlapping — the same
  // check as a teacher question's parts. All the parts belong to the
  // question's primary_target. `must`: the answer needs it; `any_of`: any one
  // of its group will do. All three or none; A1's questions have none.
  in_answer_parts_en: z.array(z.string().min(1)).min(1).optional(),
  in_answer_parts_zh: z.array(z.string().min(1)).min(1).optional(),
  in_answer_parts_rules: z
    .array(z.object({ rule: z.enum(["must", "any_of"]), group: z.string().nullable() }).strict())
    .min(1)
    .optional(),
}).superRefine((q, ctx) => {
  if (!(q.targets ?? []).includes(q.primary_target)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `${q.id}: primary_target ${q.primary_target} is not in targets`,
    });
  }
  const issue = (message: string) => ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${q.id}: ${message}` });
  const en = q.in_answer_parts_en, zh = q.in_answer_parts_zh, rules = q.in_answer_parts_rules;
  const given = [en, zh, rules].filter((x) => x !== undefined).length;
  if (given === 0) return;
  if (given !== 3 || !en || !zh || !rules) return issue("in_answer_parts_en, in_answer_parts_zh and in_answer_parts_rules come together or not at all");
  if (en.length !== zh.length || en.length !== rules.length) {
    return issue("in_answer_parts_en, in_answer_parts_zh and in_answer_parts_rules must be the same length");
  }
  for (const lang of ["en", "zh"] as const) {
    const clause = q[`in_answer_${lang}`];
    // searching from just past the previous part makes a part that is out of
    // order or overlaps its neighbour not found at all
    let from = 0;
    for (const part of lang === "en" ? en : zh) {
      const at = /[\p{L}\p{N}]/u.test(part) ? clause.indexOf(part, from) : -1;
      if (at < 0) {
        issue(`in_answer_parts_${lang} must be words, verbatim, in order and not overlapping — "${part}"`);
        break;
      }
      from = at + part.length;
    }
  }
  const groups = new Map<string, number>();
  rules.forEach((r, i) => {
    if (r.rule === "must" && r.group !== null) issue(`in_answer_parts_rules[${i}]: a "must" part has no group`);
    if (r.rule === "any_of") {
      if (r.group === null) issue(`in_answer_parts_rules[${i}]: an "any_of" part names its group`);
      else groups.set(r.group, (groups.get(r.group) ?? 0) + 1);
    }
  });
  for (const [g, n] of groups) if (n < 2) issue(`in_answer_parts_rules: group "${g}" has ${n} part; a group has at least two`);
});
export type Question = z.infer<typeof QuestionSchema>;

export const QuestionBankSchema = z.object({
  criterion_id: z.string(),
  version: z.string(),
  selection: z.string(),
  sets: z.record(z.string(), z.array(QuestionSchema)),
});
export type QuestionBank = z.infer<typeof QuestionBankSchema>;

// ---------------------------------------------------------------------------
// content pack: feedback/*.json
// ---------------------------------------------------------------------------

// A cold_start entry may carry a conditional variant (addendum v1.2 §7): in
// A1 the persona sentence implying a product is only accurate when the input
// actually stated a build intention. The variant's key is if_<reason code>,
// the pack's judgment_rules.cold_start_variant (A1: if_solution_as_problem);
// the content test holds the object form to that one target checkpoint.
const ColdStartEntrySchema = z.union([
  z.string(),
  z.object({ default: z.string() }).catchall(z.string()),
]);

// evidence.reason_codes.unsourced_claim branches deterministically on whether
// the input contains numerals (addendum §4: quantified-but-unsourced claims).
const ReasonCodeEntrySchema = z.union([
  z.string(),
  z.object({ default: z.string(), quantified: z.string() }),
]);

const RationalePerPointSchema = z.object({
  missing: z.record(z.string(), z.string()),
  uncertain: z.record(z.string(), z.string()),
  reason_codes: z.record(z.string(), ReasonCodeEntrySchema).optional(),
  // F11, vision supplement 1: a reason line that would be false on a scan that sent pictures
  // ("this tool doesn't read drawings") gives its picture version here; chosen only then.
  reason_codes_images_sent: z.record(z.string(), z.string()).optional(),
});

// Round 4: language-level keys are fixed; every other key is one checkpoint's
// block. This used to name A1's five checkpoints, and zod silently DROPS keys
// a schema does not name — another board's blocks would have vanished at
// import. Coverage (every checkpoint has its block and its cold_start entry)
// is a content test, per pack, no looser than the old compile-time shape.
const RationaleLangSchema = z
  .object({
    _when: z.string().optional(),
    cold_start: z.object({ _when: z.string().optional() }).catchall(ColdStartEntrySchema),
    // J1: cause-keyed honest copy. Keys are "pointId.cause" plus the wildcard
    // "*.span_verification_failed". A cause hit outranks reason-code and
    // anchor-keyed copy — the truth of WHY outranks the guess of WHAT.
    by_cause: z.record(z.string(), z.string()).optional(),
    // Fix round 4, item 3: the one line every row of a short (low_information)
    // draft shows — no row there was checked, so none may say "not detected".
    // Named here because the catchall would read it as a checkpoint block.
    low_information_row: z.string(),
    // F11: a board that takes pictures may give a checkpoint another cold-start line for a
    // scan that sent pictures, where its own line ("type the words of your sketches in")
    // would be false. Absent = the cold_start line on every scan.
    cold_start_images_sent: z.record(z.string(), z.string()).optional(),
  })
  .catchall(RationalePerPointSchema);

/**
 * The answer path's copy table (round 4: moved verbatim from lib/answer-copy.ts,
 * keys unchanged). Every reachable (checkpoint, cause) pair names its copy key
 * explicitly, or is a checked claim that it cannot occur. See lib/answer-copy.ts
 * for why reuse must be written down rather than inherited.
 */
export const AnswerCopyEntrySchema = z.union([
  z.object({ key: z.string(), note: z.string().optional() }),
  z.object({ unreachable: z.literal(true), note: z.string() }),
]);
export type AnswerCopyEntry = z.infer<typeof AnswerCopyEntrySchema>;

/** The Summary's all-clear line, split so a teacher line can sit before the close. */
const AllClearSchema = z.object({
  lead: z.string(),
  sep: z.string(),
  close: z.string(),
  // A2 fix round 2, V7: the close to use while an answer of this session is
  // still in the draft word for word (lib/insert.ts answerStillInDraft); A1 has none.
  close_after_answers: z.string().optional(),
});

export const FeedbackPackSchema = z.object({
  criterion_id: z.string(),
  version: z.string(),
  rationale: z.object({ en: RationaleLangSchema, zh: RationaleLangSchema }),
  revise: z.object({
    _shape: z.string().optional(),
    en: z.record(z.string(), z.string()),
    zh: z.record(z.string(), z.string()),
  }),
  submit_perception: z.object({
    _shape: z.string().optional(),
    en: z.record(z.string(), z.string()),
    zh: z.record(z.string(), z.string()),
  }),
  /** the summary page's teacher view (PRD 4.6; the architect's order, 2026-11-26): one conditional line per checkpoint */
  submit_reader: z
    .object({
      _shape: z.string().optional(),
      en: z.record(z.string(), z.string()),
      zh: z.record(z.string(), z.string()),
    })
    .optional(),
  confirmation: z.object({
    en: z.record(z.string(), z.string()),
    zh: z.record(z.string(), z.string()),
  }),
  answer_copy_table: z.record(z.string(), z.record(z.string(), AnswerCopyEntrySchema)).optional(),
  /**
   * Fix round 4, item 5: for each sentence key (the canonical rationale key, or
   * `revise.<checkpoint>` for the answer path's per-checkpoint line), the halves
   * it says were not found or not confirmed — the union of what the English and
   * the Chinese sentence deny. A sentence may not be shown beside a lit mark it
   * denies; the table is how the host knows which marks those are. A key that is
   * absent denies nothing.
   */
  rationale_denies: z.record(z.string(), z.array(z.string())).optional(),
  // Round 4: board copy (it counts the board's checkpoints), moved out of ui.json.
  all_clear: z.object({ en: AllClearSchema, zh: AllClearSchema }).optional(),
});
export type FeedbackPack = z.infer<typeof FeedbackPackSchema>;

// ---------------------------------------------------------------------------
// content pack: ui.json (app-level copy, criterion-independent)
// ---------------------------------------------------------------------------

/** F15: one layout category's words, its label and why it can make reading harder */
const LayoutCategoryCopy = z.object({ label: z.string(), why: z.string() }).strict();

export const UiCopySchema = z.object({
  version: z.string(),
  integrity: z.object({
    title: z.string(),
    body: z.string(),
    positioning: z.string(),
  }),
  input: z.object({
    heading: z.string(),
    label: z.string(),
    fallback_placeholder: z.string(),
    scan_button: z.string(),
    char_limit_note: z.string(),
    truncation_notice: z.string(),
    genre_note: z.string(),
    /**
     * 修二: says the thing the product never said — that there is no upload.
     * A tester arrived from "it checks your PPT", found no upload button, and
     * nearly closed the tab. Absence of a feature is not self-evident; it has
     * to be stated, or the student infers it by failing to find it.
     */
    no_upload_note: z.string(),
    /** A3: the .pptx picker's words, sent only to a board with input_pptx (lib/chrome.ts) */
    pptx: z
      .object({
        no_upload_note: z.string(),
        choose_button: z.string(),
        choose_another_button: z.string(),
        choose_note: z.string(),
        /** the architect's ManageBac finding (2026-11-26): a handed-in file can be downloaded and chosen here */
        managebac_note: z.string(),
        reading: z.string(),
        list_heading: z.string(),
        list_note: z.string(),
        slide_label: z.string(),
        slide_empty: z.string(),
        tick_all_button: z.string(),
        clear_ticks_button: z.string(),
        insert_button: z.string(),
        replace_note: z.string(),
        inserted_note: z.string(),
        images_note_one: z.string(),
        images_note_many: z.string(),
        /** persona fix round 2026-12-04b, item 6: which slides the unread pictures are on; {slides} */
        images_where: z.string(),
        notes_not_read: z.string(),
        error_not_pptx: z.string(),
        error_old_or_locked: z.string(),
        error_unreadable: z.string(),
        error_too_big: z.string(),
        image_only_insert_button: z.string(),
        image_only_inserted_note: z.string(),
        image_only_no_usable_images: z.string(),
        empty_content: z.string(),
        error_no_text: z.string(),
        /**
         * F15 the layout check (design §5.2): rides in the pptx block, so it reaches only the
         * boards that take a .pptx and /portfolio. Authorised to land, reviewed after go-live
         * (the architect's order v1, DESIGN_LAWS §九).
         */
        layout: z
          .object({
            heading: z.string(),
            hint: z.string(),
            button: z.string(),
            running: z.string(),
            intro: z.string(),
            scope_note: z.string(),
            none: z.string(),
            unreadable: z.string(),
            stale: z.string(),
            slide_item: z.string(),
            slide_item_size: z.string(),
            /** persona fix round 2026-12-04b, item 5: the same line with the start of the text the size was read from; {n} {size} {words} */
            slide_item_size_words: z.string(),
            /** item 4: the slides where contrast was not measured because the background could not be worked out; {slides} */
            contrast_unchecked: z.string(),
            /** the same for one slide (batch 20d) */
            contrast_unchecked_one: z.string(),
            /** how a list of slide numbers is joined, and its last two */
            list_join: z.string(),
            list_last_join: z.string(),
            slide_item_contrast: z.string(),
            slide_item_list: z.string(),
            slide_item_words: z.string(),
            slide_item_chars: z.string(),
            slide_item_boxes: z.string(),
            font_item: z.string(),
            colour_item: z.string(),
            more_slides: z.string(),
            /** fix round R35-R53 (architect, 2026-11-27): the same three lines when there is only one slide */
            font_item_one: z.string(),
            colour_item_one: z.string(),
            more_slides_one: z.string(),
            /** section 7 close-out, item 2: what joins a font's or colour's slide list to its "and N more" */
            more_join: z.string(),
            /** one per category, the same ten as LAYOUT_CATEGORIES (pinned by test/pptx-layout-copy.test.ts) */
            categories: z
              .object({
                small_text: LayoutCategoryCopy,
                low_contrast: LayoutCategoryCopy,
                off_slide: LayoutCategoryCopy,
                overlap: LayoutCategoryCopy,
                picture_no_title: LayoutCategoryCopy,
                many_fonts: LayoutCategoryCopy,
                many_colours: LayoutCategoryCopy,
                crowded_slide: LayoutCategoryCopy,
                long_list: LayoutCategoryCopy,
                many_boxes: LayoutCategoryCopy,
              })
              .strict(),
          })
          .strict(),
      })
      .strict(),
    /**
     * F11 reading pictures (design §4.2): the picture tray's words, sent only to a board
     * that takes pictures (lib/chrome.ts); a board that does not keeps every word it had.
     * Authorised to land, reviewed after go-live (DESIGN_LAWS §九, 2026-11-26).
     */
    images: z
      .object({
        send_note: z.string(),
        no_upload_note: z.string(),
        choose_note: z.string(),
        heading: z.string(),
        add_button: z.string(),
        paste_note: z.string(),
        limit_reached: z.string(),
        total_reached: z.string(),
        unreadable_one: z.string(),
        unreadable_many: z.string(),
        error_format: z.string(),
        error_too_big: z.string(),
        memory_note: z.string(),
        slide_image_label: z.string(),
        added_image_label: z.string(),
        evidence_slide_image: z.string(),
        evidence_added_image: z.string(),
        /** C photo addendum 1: several pictures, all added by the student: "{list}" is their numbers */
        evidence_added_images: z.string(),
        /** C photo addendum 1: several pictures from mixed places: "{list}" is their short labels */
        evidence_images: z.string(),
        list_separator: z.string(),
        /** C photo addendum 1: the "attach a picture" entry on the answer box, and its lines */
        answer_attach_button: z.string(),
        answer_attach_note: z.string(),
        answer_limit_reached: z.string(),
        answer_remove: z.string(),
        answer_attached_label: z.string(),
        evidence_answer_images: z.string(),
      })
      .strict(),
  }),
  /**
   * The board picker at the top of every screen (A2 code order, item 3). Shown
   * only when more than one board is registered. Authorised to land, reviewed
   * after go-live (product owner, 2026-10-16).
   */
  board: z.object({
    current_template: z.string(),
    change: z.string(),
    heading: z.string(),
    note: z.string(),
    keep: z.string(),
  }),
  scanning: z.object({
    stage_reading: z.string(),
    stage_checking: z.string(),
    stage_preparing: z.string(),
  }),
  checklist: z.object({
    heading: z.string(),
    satisfied_heading: z.string(),
    missing_heading: z.string(),
    progress_template: z.string(),
    delta_newly_complete_prefix: z.string(),
    delta_remaining_template: z.string(),
    delta_downgraded_prefix: z.string(),
    evidence_prefix: z.string(),
    evidence_prefix_answer: z.string(),
    // A2 fix round 2, V8: "{label} {quote}" / "{label} {items}", so the space
    // after the caption is the language's own (none in Chinese)
    evidence_line_template: z.string(),
    // section 7 close-out, item 3: the marks around a quoted excerpt, out of three components
    quote_template: z.string(),
    delta_line_template: z.string(),
    // fix round R35-R53 (R35): the " · " between names, and " · {remaining}" before the count,
    // out of components/DeltaStrip.tsx; the characters are the ones it drew
    delta_name_separator: z.string(),
    delta_remaining_line_template: z.string(),
    skipped_label: z.string(),
    skipped_action: z.string(),
    start_over: z.string(),
    /** S2-P1 §2: what Start over actually destroys, said before it is pressed */
    start_over_note: z.string(),
    /** S2-P1 §2.2: what a filled vs hollow mark means. Never a count. */
    sub_element_legend: z.string(),
    /** Persona fix round 2026-12-04b, item 2: the legend on a board that takes pictures, where a mark can stand on a ticked picture */
    sub_element_legend_images: z.string(),
    /**
     * Fix round 4, item 5 (product owner, 2026-09-29: the legend's own words):
     * a row whose sentence would deny a lit mark says which halves are lit and
     * which are not. {landed} and {open} are DIMENSION labels only.
     */
    sub_element_partial: z.string(),
    /**
     * A2 code order, item 9: a one-dot checkpoint whose dot is lit while the
     * row is not confirmed, and the row's sentence would deny that dot (or the
     * cause is model_uncertain). {landed} is the dot's label.
     */
    sub_element_whole_unconfirmed: z.string(),
  }),
  fixnext: z.object({
    recommend_label: z.string(),
    why_label: z.string(),
    question_label: z.string(),
    answer_placeholder: z.string(),
    fix_button_template: z.string(),
    choose_different: z.string(),
    gap_picker_heading: z.string(),
    gap_picker_hint: z.string(),
    skip_link: z.string(),
    /** S2-P1 裁定 4: label above every question's "what to include" clause */
    in_answer_label: z.string(),
    /** A2 fix round 1, U6: "{label}…{why}" and "{label}…{items}", the language's own punctuation */
    why_line_template: z.string(),
    in_answer_line_template: z.string(),
    all_done_title: z.string(),
    all_done_body: z.string(),
    /** C25: the all-done state when some checkpoint was set aside */
    all_done_set_aside_title: z.string(),
    all_done_set_aside_body: z.string(),
    /** fix round F3: appended when a checkpoint is confirmed only from an answer */
    all_done_answers_note: z.string(),
    /** fix round F3: the teacher's own questions are still open */
    all_done_teacher_title: z.string(),
  }),
  confirmation: z.object({ continue_button: z.string() }),
  /**
   * All green, said quietly (the product owner, 2026-11-27, docs/DESIGN_LAWS.md): no dialog,
   * no trophy, no title. The board's own all-clear lead shows in the page, followed by this
   * shared line on what the tool cannot judge.
   */
  all_green: z.object({ note: z.string(), answers_note: z.string() }),
  parked: z.object({
    body: z.string(),
    skip_button: z.string(),
    summary_button: z.string(),
  }),
  revise: z.object({
    heading: z.string(),
    generic_body: z.string(),
    degraded_body: z.string(),
    action: z.string(),
    try_next: z.string(),
    ladder_note: z.string(),
    // S2-J3, provisional pending pause ②. Templates over DIMENSION labels
    // only; the verb is "confirms / still open", not "detected", because this
    // path ran no detector over the draft.
    _status_sub_element_partial: z.string().optional(),
    sub_element_partial: z.string(),
    sub_element_open_only: z.string(),
    sub_element_join: z.string(),
    /**
     * Fix round 5, item 2 (copy batch 10): every half is lit on the board but
     * the scan found this checkpoint to be a different matter, so neither "both
     * parts were confirmed" nor a line denying a lit half may show. Confirms no
     * half and denies none.
     */
    whole_unconfirmed: z.string(),
    // S2-J2, provisional. ONE sentence true of both stop states.
    _status_stopped: z.string().optional(),
    stopped: z.string(),
    /**
     * A2 fix round 2, V3 (R21): on the `?mock` demo channel the judge is never
     * asked and the status comes from the answer's word count, so these replace
     * the confirmation and the revise line there (app/api/answer/route.ts).
     */
    mock_answer_complete: z.string(),
    mock_answer_not_confirmed: z.string(),
    /**
     * A2 code order, item 11 (「19细」): the "still missing" line after an
     * official answer that was not enough, built from the question's own parts
     * of "what to include", and the card's note and button. Authorised to land,
     * reviewed after go-live (product owner, 2026-10-16).
     */
    hint_template: z.string(),
    hint_template_any: z.string(),
    hint_template_mixed: z.string(),
    hint_part: z.string(),
    hint_join: z.string(),
    hint_any_join: z.string(),
    same_question_note: z.string(),
    try_again: z.string(),
    next_question_note: z.string(),
  }),
  low_information: z.object({
    title: z.string(),
    body: z.string(),
    /** F8 (PRD 4.3): the one question of a short draft, and the line once it has been answered */
    body_one_question: z.string(),
    answer_button: z.string(),
    body_after_answer: z.string(),
  }),
  /** F10 (PRD 4.4): saving the checklist as a picture, drawn in the browser */
  progress_image: z.object({ button: z.string(), home_button: z.string(), note: z.string(), footer: z.string(), failed: z.string() }),
  /**
   * F14 the expression layer (design §5.2): the summary page's block that shows where the
   * draft may be hard to read, and why. Fixed words only; the model writes none of them.
   * Authorised to land, reviewed after go-live (DESIGN_LAWS §九, 2026-11-26).
   */
  expression: z
    .object({
      heading: z.string(),
      hint: z.string(),
      button: z.string(),
      running: z.string(),
      intro: z.string(),
      snapshot_heading: z.string(),
      select_in_box: z.string(),
      none: z.string(),
      unavailable: z.string(),
      rate_limited: z.string(),
      stale: z.string(),
      truncated: z.string(),
      more: z.string(),
      too_short: z.string(),
      categories: z
        .object({
          several_ideas: z.object({ label: z.string(), why: z.string() }).strict(),
          undefined_term: z.object({ label: z.string(), why: z.string() }).strict(),
          unsourced_claim: z.object({ label: z.string(), why: z.string() }).strict(),
          unclear_reference: z.object({ label: z.string(), why: z.string() }).strict(),
          wall_of_text: z.object({ label: z.string(), why: z.string(), why_cjk: z.string() }).strict(),
          point_at_end: z.object({ label: z.string(), why: z.string() }).strict(),
        })
        .strict(),
    })
    .strict(),
  degraded: z.object({ banner_title: z.string(), banner_body: z.string() }),
  submit: z.object({
    entry_button: z.string(),
    /** S2-P1 §2: what is behind the Summary button */
    entry_note: z.string(),
    /** A2 fix round 1, U3: the same line when the Summary holds less (lib/summary-entry.ts) */
    entry_note_answers_only: z.string(),
    entry_note_open_only: z.string(),
    entry_note_map_only: z.string(),
    back_button: z.string(),
    title: z.string(),
    map_heading: z.string(),
    open_heading: z.string(),
    skipped_note: z.string(),
    stronger_template: z.string(),
    answers_heading: z.string(),
    /** persona fix round 2026-12-04c, item 10: the group of answers that were not confirmed */
    unconfirmed_heading: z.string(),
    answers_note: z.string(),
    /** A2 fix round 1, U2b: the note when no listed answer has a highlight */
    answers_note_plain: z.string(),
    /** U2b: under an answer that newly lit dots and carried nothing; {landed} */
    answer_lit_parts: z.string(),
    copy_button: z.string(),
    copied_note: z.string(),
    final_scan_button: z.string(),
    // S2-P2 workbench
    draft_hint: z.string(),
    /** A2 fix round 1, U3: the hint when no answer on the Summary can be inserted */
    draft_hint_no_answers: z.string(),
    insert_button: z.string(),
    inserted_note: z.string(),
    copy_entry_button: z.string(),
    /** fix round F2: checkpoints confirmed from an answer that is not in the draft yet */
    answers_pending_template: z.string(),
    names_join: z.string(),
    /** fix round F1: over the scan's character limit, and a Chinese answer in an English draft */
    draft_too_long: z.string(),
    english_reminder: z.string(),
    copy_failed: z.string(),
    // S2-P3 map — the closed type vocabulary, localised
    map_types: z.object({
      photo: z.string(),
      link: z.string(),
      survey: z.string(),
      quote: z.string(),
      observation: z.string(),
      count: z.string(),
      measurement: z.string(),
    }),
  }),
  skip_dialog: z.object({
    title_template: z.string(),
    consequence_intro: z.string(),
    consequences: z.array(z.string()),
    keep_button: z.string(),
    confirm_button: z.string(),
  }),
  errors: z.object({
    title: z.string(),
    body: z.string(),
    restart_button: z.string(),
    // fix round R35-R53 (R50): the reloaded page crashed again; the second button clears
    body_repeat: z.string(),
    clear_button: z.string(),
    scan_failed: z.string(),
    answer_failed: z.string(),
  }),
  /** Round 4 (D3): the teacher selector and its chip (C1-C12, C29). */
  selector: z.object({
    collapsed: z.string(),
    expand: z.string(),
    official_heading: z.string(),
    official_item: z.string(),
    school_heading: z.string(),
    teacher_heading: z.string(),
    choose_school_first: z.string(),
    teacher_none: z.string(),
    change: z.string(),
    chip_official: z.string(),
    /** {school} and {task}: display names from the catalog */
    chip_template: z.string(),
    no_pack: z.string(),
    /** fix round F7: the way out for a school this tool does not carry */
    not_listed: z.string(),
    /** A2 fix round 1, U10: the folded row once that way out was taken */
    chip_not_listed: z.string(),
    /** A2 fix round 1, U12: under a teacher whose notes do not cover this part */
    no_pack_tag: z.string(),
    done: z.string(),
  }),
  /** Round 4 (D4, D5): the teacher block, its legend and its questions (C13-C19, C24, C30-C33). */
  teacher: z.object({
    heading: z.string(),
    check_yourself: z.string(),
    failed: z.string(),
    too_short: z.string(),
    checking: z.string(),
    whole_piece: z.string(),
    legend_green: z.string(),
    legend_blue_tick: z.string(),
    legend_blue_ring: z.string(),
    legend_dashed: z.string(),
    all_clear_insert: z.string(),
    /** fix round F4: the same sentence once nothing is left ringed, and when answers carried it */
    all_clear_insert_confirmed: z.string(),
    // persona fix round 2026-11-27, item 1: above the teacher block, only for a pack judged from answers only
    answers_only_note: z.string(),
    // the three lines that point at the draft, as they read for a pack judged from answers only
    answer_not_confirmed_answers_only: z.string(),
    answer_exhausted_answers_only: z.string(),
    hint_template_answers_only: z.string(),
    all_clear_insert_answers: z.string(),
    /** fix round F5: the teacher layer's own progress bar (product owner's ruling 3) */
    progress_template: z.string(),
    answer_button: z.string(),
    answer_not_confirmed: z.string(),
    answer_exhausted: z.string(),
    answer_failed: z.string(),
    /**
     * T1 addendum 4: the hint's fixed frame. The only words the hint shows are
     * this frame and the product owner's own parts of "what to include".
     */
    hint_template: z.string().includes("{parts}"),
    hint_part: z.string().includes("{part}"),
    hint_join: z.string().min(1),
    /** approved 2026-09-22: the official card's submit text is a {name}/{minutes} template */
    answer_submit: z.string(),
  }),
  footer: z.object({
    // Conditional wording ("where provided") so deployments without a school
    // task layer are not lied to (P6).
    about_standards_label: z.string(),
    session_note: z.string(),
  }),
  /** The explain pages' fixed words (app/explain); every key required, so a missing one fails the build. */
  explain: z.object({
    what_asks: z.string(),
    terms: z.string(),
    items: z.string(),
    items_unchecked: z.string(),
    pitfalls: z.string(),
    not_checked_tag: z.string(),
    check_link: z.string(),
    home_link: z.string(),
    row_link: z.string(),
    picker_link: z.string(),
    misconceptions_link: z.string(),
    misconceptions_intro: z.string(),
    counts: z.string(),
    doesnt_count: z.string(),
    template: z.string(),
    resources: z.string(),
    /** F20 the walkthrough player (design §6, the order v1): authorised to land, reviewed after go-live */
    player_open: z.string(),
    player_close: z.string(),
    player_region: z.string(),
    player_note: z.string(),
    player_play: z.string(),
    player_pause: z.string(),
    player_back: z.string(),
    player_next: z.string(),
    player_restart: z.string(),
    player_reduced: z.string(),
    player_falls_short: z.string(),
    player_end: z.string(),
  }),
  /** F18 peer review (design §4.4): authorised to land, reviewed after go-live (the order v1) */
  peer: z
    .object({
      share_button: z.string(),
      share_heading: z.string(),
      share_intro: z.string(),
      include_draft: z.string(),
      draft_moment: z.string(),
      include_draft_note: z.string(),
      integrity_author: z.string(),
      no_draft_note: z.string(),
      too_long: z.string(),
      storage_note: z.string(),
      copy_link: z.string(),
      copied: z.string(),
      copy_failed: z.string(),
      review_heading_template: z.string(),
      review_day_template: z.string(),
      review_intro: z.string(),
      review_intro_no_draft: z.string(),
      draft_heading: z.string(),
      draft_note: z.string(),
      pick_found: z.string(),
      pick_not_found: z.string(),
      use_quote: z.string(),
      quote_prompt: z.string(),
      quote_needed: z.string(),
      quote_too_long: z.string(),
      make_reply: z.string(),
      reply_note: z.string(),
      not_teacher: z.string(),
      paste_reply_button: z.string(),
      paste_reply_label: z.string(),
      reply_heading_template: z.string(),
      reply_found: z.string(),
      reply_not_found: z.string(),
      reply_unpicked: z.string(),
      reply_quote_label: z.string(),
      reply_quote_missing: z.string(),
      reply_open_in_board: z.string(),
      reply_not_tool: z.string(),
      reply_other_board_template: z.string(),
      link_broken: z.string(),
    })
    .strict(),
  /** The home page's words (lib/home.ts, lib/chrome.ts buildHomeChrome); every key required, so a missing one fails the build. */
  home: z.object({
    title: z.string(),
    subtitle: z.string(),
    resume_heading: z.string(),
    left_template: z.string(),
    left_one: z.string(),
    resume_button: z.string(),
    portfolio_button: z.string(),
    legend_satisfied: z.string(),
    legend_uncertain: z.string(),
    legend_missing: z.string(),
    legend_none: z.string(),
    group_a: z.string(),
    group_b: z.string(),
    group_c: z.string(),
    group_d: z.string(),
    action_start: z.string(),
    action_continue: z.string(),
    action_results: z.string(),
    off_note: z.string(),
    off_tag: z.string(),
    footer: z.string(),
    back_link: z.string(),
  }),
  /** The whole-portfolio page's words (lib/portfolio-chrome.ts); every key required, so a missing one fails the build. */
  portfolio: z.object({
    entry_link: z.string(),
    title: z.string(),
    subtitle: z.string(),
    paste_label: z.string(),
    sort_button: z.string(),
    file_note: z.string(),
    ai_sort_note: z.string(),
    sorting: z.string(),
    preview_heading: z.string(),
    preview_note: z.string(),
    summary_pages_template: z.string(),
    summary_segments_template: z.string(),
    unassigned_template: z.string(),
    unassigned_one: z.string(),
    blank_skipped_template: z.string(),
    sort_failed: z.string(),
    slide_label: z.string(),
    segment_label: z.string(),
    by_heading: z.string(),
    by_carry: z.string(),
    by_ai: z.string(),
    by_none: z.string(),
    hidden_tag: z.string(),
    no_text_row: z.string(),
    images_row_template: z.string(),
    contents_row: z.string(),
    divider_row: z.string(),
    /** persona fix round 2026-12-04b, item 7: a page that is a heading and a picture, its part's own section */
    heading_picture_row: z.string(),
    option_none: z.string(),
    option_not_live_suffix: z.string(),
    option_not_checked_suffix: z.string(),
    add_part_button: z.string(),
    not_live_note: z.string(),
    not_checked_note: z.string(),
    over_limit_template: z.string(),
    run_button_template: z.string(),
    run_button_one: z.string(),
    replace_note_template: z.string(),
    queued: z.string(),
    running: z.string(),
    done_degraded: z.string(),
    failed: z.string(),
    retry_button: z.string(),
    not_run: z.string(),
    all_done: z.string(),
    open_button: z.string(),
    back_to_sort_button: z.string(),
    start_over_button: z.string(),
    /** persona fix round 2026-12-04b, item 8: what the portfolio page's Start over clears and what it leaves */
    start_over_note: z.string(),
    /** the same while a layout result is kept, which Start over clears too */
    start_over_note_layout: z.string(),
  }),
});
export type UiCopy = z.infer<typeof UiCopySchema>;
/** The site's words as a page receives them: the .pptx picker's block goes separately, and only to a board that accepts a .pptx (lib/chrome.ts). */
export type PageUiCopy = Omit<UiCopy, "input"> & { input: Omit<UiCopy["input"], "pptx" | "images"> };

// ---------------------------------------------------------------------------
// runtime: analysis results (server-assembled)
// ---------------------------------------------------------------------------

export const AssessmentSourceSchema = z.enum([
  "rules", // Layer 1 absence gate (can only ever say missing)
  "ai", // Layer 2 adjudication (verified by Layer 2b)
  "ai_downgraded", // Layer 2 said satisfied but span verification failed
  "carryover", // knownStatuses from an earlier confirmed answer
  "fallback", // degraded path default
]);

/** F11: where a picture sent with a scan came from, as the browser read it. */
export const ImageOriginSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("slide"),
    slide: z.number().int().min(1),
    /** the slide's title placeholder text (or its first line), at most 80 characters; null when it has none */
    heading: z.string().max(80).nullable(),
    /** which picture on that slide, counting from 1 */
    index: z.number().int().min(1),
  }),
  z.object({ kind: z.literal("pasted"), index: z.number().int().min(1) }),
]);
export type ImageOrigin = z.infer<typeof ImageOriginSchema>;

/** F11: a picture that confirmed a checkpoint. The host writes every word shown about it. */
export const EvidenceImageSchema = z.object({
  id: z.string(),
  sha256: z.string(),
  origin: ImageOriginSchema,
});
export type EvidenceImage = z.infer<typeof EvidenceImageSchema>;

export const PointAssessmentSchema = z.object({
  pointId: z.string(),
  status: PointStatusSchema,
  // Internal only. The view-model builder must never copy this into anything
  // a component receives — no score-like number renders anywhere.
  confidence: z.enum(["high", "medium", "low"]).nullable(),
  source: AssessmentSourceSchema,
  rationale: z.string(),
  evidenceQuote: z.string().nullable(),
  // J3②: the complete sentence containing evidenceQuote in the text this
  // judgment was made against (draft or answer). The client echoes it back in
  // previousAssessments; carry on a re-scan requires this sentence to survive
  // verbatim and unique in the new text.
  evidenceSentence: z.string().nullable(),
  reasonCode: z.string().nullable(),
  // J1: the true downgrade cause (null = primary verdict, nothing downgraded).
  cause: DowngradeCauseSchema.nullable(),
  // J1: canonical, language-independent key of the resolved rationale string —
  // the observable for the forbidden-copy-key gate (F11) and honest-pipeline
  // audits. Never rendered; components receive the resolved string only.
  rationaleKey: z.string().nullable(),
  // S2-J1: which halves of this compound checkpoint were seen. Presentation
  // and question-targeting only — nothing downstream of a verdict reads these
  // to decide one. Defaulted so older persisted results still parse.
  subElements: z
    .record(z.string(), z.enum(["present", "absent", "unclear"]))
    .default({}),
  /**
   * F11: a satisfied row confirmed by a picture sent with this scan rather than by a
   * quote (evidenceQuote is then null). Absent on every other row, and on every row of a
   * scan with no pictures, so those results are what they were.
   */
  evidenceImage: EvidenceImageSchema.optional(),
  /** C photo addendum 1: the pictures a multi-picture satisfied rests on, in the order cited */
  evidenceImages: z.array(EvidenceImageSchema).optional(),
});
export type PointAssessment = z.infer<typeof PointAssessmentSchema>;

// Sprint 2 增补 C: the project frame outlives the scan that produced it,
// because the answer path needs the same context the scan had. It carries the
// hash of the draft it was extracted from — a frame is only usable against
// that exact draft (see lib/frame.ts for the three ways it can go stale).
// `.default(null)` keeps older persisted snapshots parseable.
export const ProjectFrameSchema = z.object({
  userSpan: z.string().nullable(),
  problemSpan: z.string().nullable(),
  draftHash: z.string(),
});
export type ProjectFrame = z.infer<typeof ProjectFrameSchema>;

export const AnalysisResultSchema = z.object({
  resultVersion: z.literal(1),
  criterionId: z.string(),
  // J3②: version of the content pack this judgment ran under — echoed back in
  // previousAssessments; a mismatch abandons carry.
  contentVersion: z.string(),
  mode: z.enum(["full", "low_information"]),
  degraded: z.boolean(),
  assessments: z.array(PointAssessmentSchema),
  satisfiedCount: z.number().int().nonnegative(),
  totalCount: z.number().int().positive(),
  priorityPointId: z.string().nullable(),
  nextQuestionId: z.string().nullable(),
  // 增补 C: null on a degraded scan (rules-only produces no frame) and on any
  // scan whose frame failed server verification.
  projectFrame: ProjectFrameSchema.nullable().default(null),
  analyzedAt: z.string(),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

// ---------------------------------------------------------------------------
// runtime: view model (rendering-ready strings; the client is criterion-blind)
// ---------------------------------------------------------------------------

/**
 * S2-P1 ruling 4: a question is two parts. `inAnswer` is not decoration — it
 * is what makes an imperative or a yes/no-shaped stem an open question.
 */
export const QuestionVMSchema = z.object({
  id: z.string(),
  text: z.string(),
  inAnswer: z.string(),
});

export const ChecklistRowVMSchema = z.object({
  pointId: z.string(),
  order: z.number(),
  name: z.string(),
  description: z.string(),
  status: PointStatusSchema,
  statusLabel: z.string(),
  // S2-J1: rendering-ready dots. The client is criterion-blind, so the server
  // pairs each sub-element with its already-localised DIMENSION label. Never a
  // count, never a total, never a percentage (红线 / 增补 I) — the row shows
  // filled and hollow marks and nothing that can be added up.
  subElements: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        present: z.boolean(),
      })
    )
    .default([]),
  /**
   * 修二: the sentence to show once the BOARD has every half lit and the
   * checkpoint still is not satisfied — a state reached by ANSWERS, after the
   * scan that wrote `rationale`. Pre-resolved server-side; the client only
   * chooses between two strings it was given, which keeps it criterion-blind.
   */
  rationaleAllLit: z.string().nullable().default(null),
  /**
   * Fix round 4, item 4: every half the checkpoint DEFINES, not only the ones a
   * verdict reported. `subElements` above is what renders (no data → no marks);
   * this is what "every half is lit" is measured against, so one reported and
   * lit half of two can no longer read as all of them.
   */
  subElementsDefined: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        /** A2 fix round 1, U17: the half's definition line for the student, where the pack gives one */
        openNote: z.string().optional(),
      })
    )
    .default([]),
  /** Fix round 4, item 5: the halves `rationale` says were not found or confirmed. */
  rationaleDenies: z.array(z.string()).default([]),
  /**
   * A2 fix round 1, J1: the sentence that follows the row's own on a row
   * lowered by template_echo (lib/copy.ts templateEchoFollows): its key, and
   * the sentence in this view's language. Absent otherwise — never null.
   */
  rationaleAfter: z.object({ key: z.string(), text: z.string() }).optional(),
  /**
   * A2 fix round 2, V1: the sentence saying a label alone is not research the
   * student will do, in this view's language, where a plan's table cell holds
   * only the label of the half that carries the definition line (the first
   * defined half with `openNote`) and the model reported that half absent.
   * Shown with the definition line until that half is lit (lib/rowtext.ts
   * labelOnlyLines). Absent otherwise — never null.
   */
  labelOnlyNote: z.string().optional(),
  /**
   * Fix round 4, item 5: the sentence that replaces `rationale` when it would
   * deny a lit mark — {landed}/{open} over the labels above, joined by `join`.
   * Null where the checkpoint has fewer than two halves.
   */
  rationalePartial: z.object({ template: z.string(), join: z.string() }).nullable().default(null),
  // A2 code order, item 9: for a checkpoint with exactly ONE dot, whose
  // sentence denies that dot (or whose cause is model_uncertain), the template
  // to show once the dot is lit while the row is not confirmed ({landed} = the
  // dot's label). Absent otherwise — never null, so no A1 row (every A1
  // checkpoint has two dots) ever carries the key.
  rationaleWholeUnconfirmed: z.string().optional(),
  // S2-P3: type labels for the structure map, from a CLOSED system vocabulary
  // (see lib/maptypes.ts). Localised server-side like every other rendered
  // string, because the client is criterion-blind and cannot read the lexicon
  // the labels are derived from. Empty when the student's words support none —
  // an unlabelled node is correct, a guessed one is not.
  typeLabels: z.array(z.string()).default([]),
  rationale: z.string(),
  evidenceQuote: z.string().nullable(),
  // Where the green quote was earned. Answer-earned quotes must not render
  // under a "From your text:" prefix — the sentence is not in the draft yet
  // (Batch 0 item 4). Optional: absent means "draft" (older snapshots).
  evidenceSource: z.enum(["draft", "answer"]).optional(),
  /**
   * F11: the row is confirmed by a picture sent with the scan (evidenceQuote is null).
   * `label` is the host's own words ("Evidence: picture 2 on slide 3"); `sha256` lets the
   * page show its own thumbnail, which never leaves the page. Absent on every other row.
   */
  evidenceImage: z.object({ id: z.string(), sha256: z.string(), label: z.string() }).optional(),
  /** C photo addendum 1: the row is confirmed by several pictures; one host-written line for all of them */
  evidenceImages: z
    .object({ items: z.array(z.object({ id: z.string(), sha256: z.string() })), label: z.string() })
    .optional(),
  why: z.string(),
  estimatedMinutes: z.number(),
  // Pre-resolved question so "Choose a different gap" needs no round-trip —
  // null for satisfied rows or an exhausted bank.
  question: QuestionVMSchema.nullable(),
});
export type ChecklistRowVM = z.infer<typeof ChecklistRowVMSchema>;

export const ScanViewModelSchema = z.object({
  criterionId: z.string(),
  title: z.string(),
  subtitle: z.string(),
  artifact: z.string(),
  unitNoun: z.string(),
  provenance: z.string(),
  mode: z.enum(["full", "low_information"]),
  degraded: z.boolean(),
  // Labels for every PointStatus so the client can relabel a row it mutates
  // locally (answer confirmation, skip) without knowing criterion data.
  statusLabels: z.record(z.string(), z.string()),
  rows: z.array(ChecklistRowVMSchema),
  satisfiedCount: z.number().int().nonnegative(),
  totalCount: z.number().int().positive(),
  priority: z
    .object({
      pointId: z.string(),
      name: z.string(),
      why: z.string(),
      estimatedMinutes: z.number(),
    })
    .nullable(),
  question: z
    .object({
      id: z.string(),
      pointId: z.string(),
      text: z.string(),
      inAnswer: z.string(),
    })
    .nullable(),
  // Teacher-perspective lines for the client-side submit read (zero AI, zero
  // fetch): keyed by pointId, shown for any non-satisfied status.
  submitPerception: z.record(z.string(), z.string()),
  // The summary page's teacher view (PRD 4.6): keyed by pointId, shown on open rows of a scan that ran.
  submitReader: z.record(z.string(), z.string()).optional(),
  // Static weight-descending order of checkpoints, so purely-local status
  // changes (skip) can move the spotlight sensibly without the client ever
  // seeing criterion data. The server's computed priority stays authoritative
  // on every round-trip.
  weightOrder: z.array(z.string()),
});
export type ScanViewModel = z.infer<typeof ScanViewModelSchema>;

// ---------------------------------------------------------------------------
// runtime: session (sessionStorage; versioned, dropped on mismatch)
// ---------------------------------------------------------------------------

export const AnswerRecordSchema = z.object({
  questionId: z.string(),
  text: z.string(),
  at: z.string(),
});

export const QuickCheckSessionSchema = z.object({
  sessionVersion: z.literal(1),
  criterionId: z.string(),
  draftText: z.string(),
  answers: z.record(z.string(), z.array(AnswerRecordSchema)),
  // Authoritative source for the checklist. Monotonic within a scan
  // generation: reducers may only upgrade via applyStatus, never silently
  // downgrade a satisfied point.
  statuses: z.record(z.string(), PointStatusSchema),
  lastResult: AnalysisResultSchema.nullable(),
  requestSeq: z.number().int().nonnegative(),
});
export type QuickCheckSession = z.infer<typeof QuickCheckSessionSchema>;

// ---------------------------------------------------------------------------
// API contracts (TECH_SPEC §3)
// ---------------------------------------------------------------------------

// The client is criterion-blind, so anything requiring criterion data —
// priority, question selection — happens server-side. The client contributes
// only its session history so questions never repeat.
export const QuestionHistorySchema = z.object({
  askedIds: z.array(z.string()),
  timesTargeted: z.record(z.string(), z.number().int().nonnegative()),
});
export type QuestionHistory = z.infer<typeof QuestionHistorySchema>;

// J3②: what the client knows about previously satisfied checkpoints. Carry on
// a re-scan is CONDITIONAL: the anchoring sentence must survive verbatim and
// unique in the new text (lib/carry.ts) — this replaces the old unconditional
// knownStatuses satisfied-carry for scans (ruling E). knownStatuses still
// transports skipped (a user choice, not a judgment).
export const PreviousAssessmentSchema = z.object({
  pointId: z.string(),
  status: PointStatusSchema,
  evidenceQuote: z.string().nullable(),
  evidenceSentence: z.string().nullable(),
  contentVersion: z.string(),
  /** F11: a picture confirmed it; carry needs that same picture in the new scan (lib/carry.ts) */
  evidenceImageSha: z.string().optional(),
  /** C photo addendum 1: a multi-picture tick stands on all of these; carry needs every one of them */
  evidenceImageShas: z.array(z.string()).optional(),
});
export type PreviousAssessment = z.infer<typeof PreviousAssessmentSchema>;

export const AnalyzeImageSchema = z.object({
  id: z.enum(REQUEST_IMAGE_IDS),
  media_type: z.enum(["image/jpeg", "image/png"]),
  /** base64, no data: prefix */
  data: z.string().min(1),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  origin: ImageOriginSchema,
});
export type AnalyzeImage = z.infer<typeof AnalyzeImageSchema>;

/**
 * C photo addendum 1: a picture on an answer request. The scan's pictures still on the page
 * come first (attached false), then the ones attached to this answer (attached true), ids
 * numbered on across both (lib/image-check.ts checkAnswerImages).
 */
export const AnswerImageSchema = AnalyzeImageSchema.extend({
  id: z.enum(ANSWER_IMAGE_IDS),
  attached: z.boolean(),
});
export type AnswerImage = z.infer<typeof AnswerImageSchema>;

export const AnalyzeRequestSchema = z.object({
  criterionId: z.string(),
  text: z.string(),
  // Skipped points (user choice) — and, from pre-J3 clients, possibly stale
  // satisfied entries, which the server no longer honors for scans.
  knownStatuses: z.record(z.string(), PointStatusSchema).optional(),
  // Earlier satisfied judgments with their sentence anchors (J3②).
  previousAssessments: z.array(PreviousAssessmentSchema).optional(),
  questionHistory: QuestionHistorySchema.optional(),
  // P7: language for the assembled view model (judgment itself is lang-blind;
  // the J3① raw-verdict cache is shared across languages by design).
  lang: z.enum(["en", "zh"]).optional(),
  mock: z.boolean().optional(),
  /**
   * F11: the pictures the student ticked, shrunk and re-encoded in the browser. Absent,
   * never an empty list, when there are none (lib/images.ts withImages): an absent key is
   * the request as it was before pictures existed. The route checks every field again.
   */
  // C photo addendum 1: up to 10 on the wire; each board's own max_images is the route's check
  images: z.array(AnalyzeImageSchema).min(1).max(MAX_IMAGES_MULTI).optional(),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

/**
 * W1 (architect ruling, 2026-08-07): every server-produced user-facing payload
 * ships in BOTH languages, so switching language is a pure client re-render —
 * zero requests, zero cache dependency, and therefore zero chance that a
 * language toggle changes a verdict. Re-scanning on switch was rejected for
 * exactly that reason: the client cache keys on lang (always a miss), and the
 * server LRU is per-instance and short-lived, so a switch could reach L2 again
 * and resample. A language toggle must be incapable of moving a judgment.
 *
 * Cost is a few KB of duplicated strings per response. Judgment data
 * (`result`) is language-blind and is never duplicated.
 */
export const AnalyzeResponseSchema = z.object({
  result: AnalysisResultSchema,
  views: z.object({ en: ScanViewModelSchema, zh: ScanViewModelSchema }),
});
export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;

export const AnswerRequestSchema = z.object({
  /**
   * C photo addendum 1: pictures for this answer, only on a board with answer_images. Absent,
   * never empty, otherwise: the request is then the one it was before pictures existed.
   */
  images: z.array(AnswerImageSchema).min(1).max(MAX_IMAGES_MULTI + MAX_ANSWER_IMAGES).optional(),
  criterionId: z.string(),
  pointId: z.string(),
  questionId: z.string(),
  answer: z.string(),
  draftText: z.string(),
  // Current statuses so the server can recompute priority + next question
  // after this verdict lands (client cannot: it is criterion-blind).
  knownStatuses: z.record(z.string(), PointStatusSchema).optional(),
  // J5: last-known failure label per point (reason_code ?? cause from the
  // latest scan) so the next question can target the actual gap.
  targetLabels: z.record(z.string(), z.string()).optional(),
  /**
   * Fix round 5, item 2: each checkpoint's own `cause` from the latest scan —
   * never `reasonCode ?? cause`, which is what targetLabels carries. The answer
   * card must not say both halves were confirmed while the row above says the
   * scan found the checkpoint to be a different matter. Null or absent (an
   * older client, a session saved before the deploy): the route assumes a
   * coherence cause wherever the scan could have recorded one.
   */
  boardCauses: z.record(z.string(), z.string()).nullable().optional(),
  // P5: failed attempts per point THIS GENERATION (client resets on scan).
  // Two failures pull the next question to the sharpest rung; the ladder's
  // global counter stays separate so escalation depth never resets.
  attemptsThisGen: z.record(z.string(), z.number().int().nonnegative()).optional(),
  questionHistory: QuestionHistorySchema.optional(),
  // 增补 C: the frame from the scan this answer continues. Optional because a
  // degraded scan produces none, and because older clients will not send it;
  // absent frame = no coherence claim, which is the correct degrade.
  projectFrame: ProjectFrameSchema.nullable().optional(),
  // S2-J3: earlier (question, answer) exchanges for THIS checkpoint in THIS
  // generation, oldest first, excluding the one being submitted. Judged
  // together with it — a count in one reply and the people in the next are one
  // account, not two failures.
  priorAnswers: z
    .array(z.object({ questionId: z.string(), text: z.string() }))
    .optional(),
  // S2-J2 orchestration: this generation's attempt log. Everything the budget
  // and fuse need is derived from it, so there are no counters to drift.
  generationAttempts: z
    .array(
      z.object({
        checkpointId: z.string(),
        targetSubId: z.string().nullable(),
        satisfied: z.boolean(),
        litUp: z.boolean(),
      })
    )
    .optional(),
  /** which sub-element the question being answered was aimed at */
  targetSubId: z.string().nullable().optional(),
  /**
   * The BOARD's graded sub-element state, keyed by checkpoint. Every
   * checkpoint, not just the one being answered: the next question may land on
   * a different row, and sending only the current one leaves targeting with no
   * view of that row at all.
   *
   * It decides what the refusal sentence may call "still open" and which half
   * the next question aims at — never what the verdict is. Optional so an older
   * client degrades to the previous behaviour rather than failing.
   */
  boardSubElements: z
    .record(z.string(), z.record(z.string(), z.enum(["present", "absent", "unclear"])))
    .optional(),
  lang: z.enum(["en", "zh"]).optional(),
  mock: z.boolean().optional(),
});
export type AnswerRequest = z.infer<typeof AnswerRequestSchema>;

const NextStepSchema = z.object({
  priority: z
    .object({
      pointId: z.string(),
      name: z.string(),
      why: z.string(),
      estimatedMinutes: z.number(),
    })
    .nullable(),
  question: z
    .object({
      id: z.string(),
      pointId: z.string(),
      text: z.string(),
      inAnswer: z.string(),
    })
    .nullable(),
});

export const AnswerResponseSchema = z.object({
  pointId: z.string(),
  // Binary by design: the answer path never returns "uncertain" (Quick Check
  // semantics — one question, one call, no second-round probing).
  status: z.enum(["satisfied", "missing"]),
  // Batch 0 (invariant 8 on the answer path): the true reason this answer did
  // not carry the checkpoint, so the revise panel can say what was actually
  // detected instead of a fixed per-checkpoint absence claim. null = a plain
  // miss with no sharper signal, which the per-checkpoint copy states honestly.
  cause: DowngradeCauseSchema.nullable().default(null),
  // S2-J3: language-neutral sub-element states from this answer, so the client
  // can tell whether anything lit up (the fuse's reset condition) without
  // re-deriving it from rendered rows.
  subElements: z
    .record(z.string(), z.enum(["present", "absent", "unclear"]))
    .default({}),
  // S2-P1 defect fix: the same states, RENDERING-READY, in both languages.
  // Sent on every response — not only a satisfying one — because a partial
  // answer is exactly the case where the copy says "confirms X" and the mark
  // used to stay hollow. Labels come from the server because the client is
  // criterion-blind and could not name a half the scan never reported.
  subElementRows: z
    .object({
      en: z.array(z.object({ id: z.string(), label: z.string(), present: z.boolean() })),
      zh: z.array(z.object({ id: z.string(), label: z.string(), present: z.boolean() })),
    })
    .default({ en: [], zh: [] }),
  /** S2-J2: which sub-element the NEXT question is aimed at, null if none */
  nextTargetSubId: z.string().nullable().default(null),
  /** S2-J2: questioning stopped for this checkpoint this generation */
  stopped: z.boolean().default(false),
  /**
   * A2 code order, item 11: for a question with parts, whether the next card
   * is this same question again (a "still missing" hint was shown). Absent for
   * a question without parts (every A1 question), so A1's replies carry no key.
   */
  sameQuestionNext: z.boolean().optional(),
  /**
   * A2 code order, item 10: whether this answer lit a dot the board did not
   * already show — what the client logs as progress. Sent only by a board with
   * orchestration.fuse_newly_lit_only on; absent otherwise (A1), and the client
   * then derives it as before.
   */
  litUp: z.boolean().optional(),
  // Bilingual for the same reason as the scan views (W1): the panel a student
  // is looking at must survive a language toggle without a round-trip.
  confirmation: z.object({ en: z.string(), zh: z.string() }).nullable(),
  revisePrompt: z.object({ en: z.string(), zh: z.string() }).nullable(),
  degraded: z.boolean(),
  /**
   * 残留 B: the CURRENT question for every still-open checkpoint, recomputed
   * from the merged board, this generation's attempts and the session's asked
   * set. The client renders these instead of the questions the scan left on
   * its rows — display stock that the selector had already moved past is how a
   * session re-served a question it had asked.
   */
  refreshedQuestions: z
    .object({
      en: z.record(z.string(), QuestionVMSchema),
      zh: z.record(z.string(), QuestionVMSchema),
    })
    .default({ en: {}, zh: {} }),
  // Rendering-ready replacement row when the verdict changed the checklist.
  updatedRow: z
    .object({ en: ChecklistRowVMSchema, zh: ChecklistRowVMSchema })
    .nullable(),
  // J3②: carry anchor for an answer-earned satisfied — quote + its containing
  // sentence IN THE ANSWER + content version. The client echoes this in
  // previousAssessments; it survives a re-scan only once the student has
  // woven the sentence into the draft itself.
  carryAnchor: z
    .object({
      evidenceQuote: z.string().nullable(),
      evidenceSentence: z.string().nullable(),
      contentVersion: z.string(),
      /** C photo addendum 1: an answer confirmed by pictures; a re-scan carries it only with all of them sent */
      evidenceImageShas: z.array(z.string()).optional(),
    })
    .nullable(),
  // Server-computed continuation for the reviewing state after ACK.
  next: z.object({ en: NextStepSchema, zh: NextStepSchema }),
});
export type AnswerResponse = z.infer<typeof AnswerResponseSchema>;

/**
 * The whole-portfolio page (content/portfolio.json, app/api/portfolio-sort). One entry
 * per strand of the four criteria: its two display names, the extra heading names the
 * sort recognises (the registered boards' own section_gate names join them on the
 * server), the official wording the model call is shown, and whether the tool checks it.
 */
export const PortfolioStrandSchema = z
  .object({
    id: z.string().regex(/^[A-D][1-5]$/),
    label_zh: z.string().min(1),
    label_en: z.string().min(1),
    names: z.array(z.string().min(1)),
    official_en: z.string().min(1),
    checked: z.boolean(),
  })
  .strict();
export const PortfolioFileSchema = z.object({ strands: z.array(PortfolioStrandSchema).min(1) }).strict();
export type PortfolioStrand = z.infer<typeof PortfolioStrandSchema>;

/** At most this many units go to the sort call in one request (lib/portfolio-split.ts MAX_UNITS). */
export const PORTFOLIO_SORT_MAX_UNITS = 120;
export const PortfolioSortRequestSchema = z.object({
  units: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        // the first few lines of a page, never its whole text
        text: z.string().max(600),
        // the criterion letter a bare "criterion b" heading named
        hint: z.string().regex(/^[A-D]$/).nullable(),
      })
    )
    .min(1)
    .max(PORTFOLIO_SORT_MAX_UNITS),
  mock: z.boolean().optional(),
});
export type PortfolioSortRequest = z.infer<typeof PortfolioSortRequestSchema>;

/** A strand id, "none" (not part of any strand) or "uncertain" for every unit the request named. */
export const PortfolioSortResponseSchema = z.object({
  state: z.enum(["ok", "unavailable"]),
  results: z.record(z.string(), z.string()),
});
export type PortfolioSortResponse = z.infer<typeof PortfolioSortResponseSchema>;

/**
 * Usage events (the anonymous statistics order). Behaviour only: a random browser id, a
 * session id, one of six actions, a board and one small whole number. A strict object, so an
 * event with any other field is dropped whole: no draft, answer, file name, address or
 * browser string has a place to go. `ts` is added by the server (app/api/event).
 */
export const USAGE_EVENTS = ["visit", "scan_done", "answer_sent", "summary_open", "portfolio_run", "active"] as const;
const UsageIdSchema = z.string().regex(/^[A-Za-z0-9-]{8,64}$/);
export const UsageEventSchema = z.strictObject({
  anon: UsageIdSchema,
  session: UsageIdSchema,
  event: z.enum(USAGE_EVENTS),
  board: z.string().regex(/^[A-D][1-5]$/).nullable(),
  /** visit: the page (lib/track.ts PAGE); scan_done: 1 when degraded, else 0; portfolio_run: parts run */
  n: z.number().int().min(0).max(100).nullable(),
});
export type UsageEvent = z.infer<typeof UsageEventSchema>;
export type UsageEventName = UsageEvent["event"];
export const StoredUsageEventSchema = UsageEventSchema.extend({ ts: z.number().int().positive() });
export type StoredUsageEvent = z.infer<typeof StoredUsageEventSchema>;

/**
 * The explain pages (the explain-pages order, 2026-11-26): one page per part, the
 * criterion in a student's words. Content only, never a judgment input; nothing here
 * reaches a prompt. content/explain/<id>.json, loaded by content/explain/loader.ts.
 */
const ExplainLangSchema = z
  .object({
    intro: z.array(z.string().min(1)).min(1),
    terms: z.array(z.object({ term: z.string().min(1), def: z.string().min(1) }).strict()),
    items: z.array(z.object({ title: z.string().min(1), body: z.string().min(1) }).strict()).min(1),
    pitfalls: z.array(z.object({ title: z.string().min(1), body: z.string().min(1) }).strict()),
    closing: z.string().min(1),
  })
  .strict();
export const ExplainPageSchema = z
  .object({
    id: z.string().regex(/^[A-D][1-5]$/),
    checked: z.boolean(),
    top_en: z.string().min(1),
    zh: ExplainLangSchema,
    en: ExplainLangSchema,
  })
  .strict();
export type ExplainPage = z.infer<typeof ExplainPageSchema>;

const ZhEn = z.object({ zh: z.string().min(1), en: z.string().min(1) }).strict();
export const MisconceptionsSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-z0-9_]+$/),
            title: ZhEn,
            why_wrong: ZhEn,
            how_it_works: ZhEn,
            contrast: z.object({ board: z.string().regex(/^[A-D][1-5]$/), checkpoint: z.string().min(1), counts: ZhEn, does_not_count: ZhEn }).strict(),
            boards: z.array(z.string().regex(/^[A-D][1-5]$/)).min(1),
          })
          .strict()
      )
      .min(1),
  })
  .strict();
export type Misconception = z.infer<typeof MisconceptionsSchema>["items"][number];

const ResourceSchema = z
  .object({
    title: z.string().min(1),
    url: z.string().url().startsWith("https://"),
    publisher: z.string().min(1),
    line_zh: z.string().min(1),
    line_en: z.string().min(1),
    checked_on: z.string().regex(/^\d{4}-\d\d-\d\d$/),
  })
  .strict();
export const ResourcesSchema = z
  .object({
    checked_on: z.string().regex(/^\d{4}-\d\d-\d\d$/),
    letters: z.record(
      z.enum(["A", "B", "C", "D"]),
      z.object({ understand: z.array(ResourceSchema).max(3), method: z.array(ResourceSchema).max(3), tool: z.array(ResourceSchema).max(3) }).strict()
    ),
  })
  .strict();
export type Resource = z.infer<typeof ResourceSchema>;

/** The one-slide structure templates (scripts/build-templates.mjs reads this; the site serves the built files). */
export const TemplatesSchema = z
  .object({
    parts: z
      .array(
        z
          .object({
            id: z.string().regex(/^[A-D][1-5]$/),
            title_zh: z.string().min(1),
            title_en: z.string().min(1),
            layout: z.literal("one_slide"),
            notice_zh: z.string().min(1),
            notice_en: z.string().min(1),
            fixed_notes_zh: z.array(z.string().min(1)),
            fixed_notes_en: z.array(z.string().min(1)),
            tables: z.array(
              z
                .object({
                  id: z.string().min(1),
                  rows: z.number().int().min(1).max(10),
                  row_label_zh: z.string().min(1),
                  row_label_en: z.string().min(1),
                  heading_zh: z.string().nullable(),
                  heading_en: z.string().nullable(),
                })
                .strict()
            ),
            sections: z.array(
              z
                .object({
                  kind: z.enum(["box", "column"]),
                  table: z.string().nullable(),
                  heading_zh: z.string().min(1),
                  heading_en: z.string().min(1),
                  hint_zh: z.string().min(1),
                  hint_en: z.string().min(1),
                  maps_to: z.array(z.string().min(1)),
                  outside_checkpoints: z.boolean().optional(),
                })
                .strict()
            ),
          })
          .strict()
      )
      .length(17),
  })
  .strict();
export type TemplatePart = z.infer<typeof TemplatesSchema>["parts"][number];

// ---------------------------------------------------------------------------
// F14 the expression layer (the architect's order, 2026-11-26; design §4.6). Not a
// judgment: one model call made only when the student presses the button on the summary
// page. The reply carries no string that renders: two enums, offsets, booleans and a
// checkpoint id the browser only looks a name up with.
// ---------------------------------------------------------------------------

export const EXPRESSION_CATEGORIES = ["several_ideas", "undefined_term", "unsourced_claim", "unclear_reference", "wall_of_text", "point_at_end"] as const;
/** the four the model may report; the other two the host works out itself */
export const EXPRESSION_MODEL_CATEGORIES = ["several_ideas", "undefined_term", "unsourced_claim", "unclear_reference"] as const;
export type ExpressionCategory = (typeof EXPRESSION_CATEGORIES)[number];

export const ExpressionRequestSchema = z.object({
  criterionId: z.string(),
  text: z.string().min(1),
  lang: z.enum(["en", "zh"]),
  confirmed: z.array(z.object({ pointId: z.string(), quote: z.string() })).max(40),
  mock: z.boolean().optional(),
});
export type ExpressionRequest = z.infer<typeof ExpressionRequestSchema>;

export const ExpressionFlagSchema = z
  .object({
    category: z.enum(EXPRESSION_CATEGORIES),
    start: z.number().int().nonnegative(),
    end: z.number().int().positive(),
    /** only on point_at_end: a checkpoint of this board the host checked */
    pointId: z.string().nullable(),
  })
  .strict();
export type ExpressionFlag = z.infer<typeof ExpressionFlagSchema>;

export const ExpressionResponseSchema = z
  .object({
    state: z.enum(["marked", "none", "too_short", "unavailable", "rate_limited"]),
    truncated: z.boolean(),
    more: z.boolean(),
    flags: z.array(ExpressionFlagSchema).max(6),
  })
  .strict();
export type ExpressionResponse = z.infer<typeof ExpressionResponseSchema>;

// ---------- F15 the layout check (design §4): what the browser measured in a .pptx ----------

/** The ten categories, in the fixed order they are shown (design §4). */
export const LAYOUT_CATEGORIES = [
  "small_text",
  "low_contrast",
  "off_slide",
  "overlap",
  "picture_no_title",
  "many_fonts",
  "many_colours",
  "crowded_slide",
  "long_list",
  "many_boxes",
] as const;
export type LayoutCategory = (typeof LAYOUT_CATEGORIES)[number];

const LayoutHex = z.string().regex(/^#[0-9A-F]{6}$/);
const LayoutSlide = z.number().int().min(1);
/** A font name as the file writes it: shown as it is (red line 5: the student's own words are not filtered). */
const LayoutFontName = z.string().min(1).max(64);
const LayoutUses = z.array(LayoutSlide).min(1);

/**
 * One measured category. Only enums, integers, numbers, slide numbers, colour hex, font names
 * and, on small text, the capped start of one paragraph: nothing else from the file can reach
 * the screen (test/pptx-layout-display.test.ts).
 */
export const LayoutFindingSchema = z.discriminatedUnion("id", [
  z.strictObject({
    id: z.literal("small_text"),
    // words: the start of the paragraph the size was read from, the student's own text (red line 5), capped in checks.ts
    slides: z.array(z.strictObject({ slide: LayoutSlide, size: z.number().positive(), words: z.string().min(1).max(64).optional() })).min(1),
  }),
  z.strictObject({ id: z.literal("low_contrast"), slides: z.array(z.strictObject({ slide: LayoutSlide, text: LayoutHex, fill: LayoutHex })).min(1) }),
  z.strictObject({ id: z.literal("off_slide"), slides: z.array(z.strictObject({ slide: LayoutSlide })).min(1) }),
  z.strictObject({ id: z.literal("overlap"), slides: z.array(z.strictObject({ slide: LayoutSlide })).min(1) }),
  z.strictObject({ id: z.literal("picture_no_title"), slides: z.array(z.strictObject({ slide: LayoutSlide })).min(1) }),
  z.strictObject({
    id: z.literal("many_fonts"),
    latin: z.number().int().min(0),
    ea: z.number().int().min(0),
    fonts: z.array(z.strictObject({ font: LayoutFontName, slides: LayoutUses })).min(1),
  }),
  z.strictObject({ id: z.literal("many_colours"), count: z.number().int().min(1), colours: z.array(z.strictObject({ hex: LayoutHex, slides: LayoutUses })).min(1) }),
  z.strictObject({
    id: z.literal("crowded_slide"),
    slides: z.array(z.strictObject({ slide: LayoutSlide, unit: z.enum(["words", "chars"]), count: z.number().int().min(1) })).min(1),
  }),
  z.strictObject({ id: z.literal("long_list"), slides: z.array(z.strictObject({ slide: LayoutSlide, items: z.number().int().min(1) })).min(1) }),
  z.strictObject({ id: z.literal("many_boxes"), slides: z.array(z.strictObject({ slide: LayoutSlide, boxes: z.number().int().min(1) })).min(1) }),
]);
export type LayoutFinding = z.infer<typeof LayoutFindingSchema>;

/**
 * One finished layout measurement: the findings, and the slides whose contrast was not measured
 * because the background could not be worked out (persona fix round 2026-12-04b, items 3 and 4).
 * The portfolio page keeps it under a key of its own for the visit, so it is still there after
 * the parts are checked; it is in no request and in no part's session.
 */
export const LayoutResultSchema = z.strictObject({ findings: z.array(LayoutFindingSchema), contrastUnchecked: z.array(LayoutSlide) });
export type LayoutResult = z.infer<typeof LayoutResultSchema>;

// ---------- F18 peer review (the order v1, design §4.2): what a link carries ----------

/**
 * Author → classmate. No status field: a classmate never sees this tool's checks (design §2.3);
 * strict, so a link with one is not read at all.
 */
export const PeerRequestSchema = z.strictObject({
  v: z.literal(1),
  board: z.string().min(1).max(16),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  draft: z.string().max(20_000).nullable(),
});
export type PeerRequest = z.infer<typeof PeerRequestSchema>;

/**
 * Classmate → author. Apart from `quote` there is no free text anywhere: no comment field can
 * ride in (design §2.2). `pick` is the judgment the classmate made, so it is strict: a link
 * with any other value is not read, never defaulted. A quote is shown only after it is found,
 * word for word, in the author's own current draft.
 */
export const PeerReplySchema = z.strictObject({
  v: z.literal(1),
  board: z.string().min(1).max(16),
  picks: z
    .array(
      z.strictObject({
        cp: z.string().min(1).max(64),
        pick: z.enum(["found", "not_found"]),
        quote: z.string().min(1).max(200).nullable(),
      })
    )
    .max(12),
});
export type PeerReply = z.infer<typeof PeerReplySchema>;
