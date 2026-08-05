import { z } from "zod";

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
  absence_proof: AbsenceProofSchema,
  presence_prior: PresencePriorSchema,
  anti_signals: z.array(AntiSignalSchema),
});

const EvidenceStrictnessSchema = z.object({
  v1_setting: z.enum(["lenient", "teacher"]),
  lenient: z.string(),
  teacher: z.string(),
});

export const CheckpointSchema = z.object({
  id: z.string(), // stable, namespaced at runtime as `${criterionId}.${id}`, never renumbered
  order: z.number().int().positive(),
  weight: z.number().int().positive(),
  anchor: z.string().nullable(), // the ONE upstream checkpoint rationale copy depends on
  name_en: z.string(),
  name_zh: z.string(),
  student_description_en: z.string(),
  student_description_zh: z.string(),
  satisfied_test_en: z.string(),
  evidence_strictness: EvidenceStrictnessSchema.optional(),
  layer1: Layer1Schema,
  question_set: z.string(),
});
export type Checkpoint = z.infer<typeof CheckpointSchema>;

export const CriterionSchema = z.object({
  criterion_id: z.string(),
  schema_version: z.string(),
  content_version: z.string(),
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
  checkpoints: z.array(CheckpointSchema),
  // Per-school/task calibration data (Content Pack task layer). Shape varies
  // per pack; judgment code never depends on it structurally.
  task_layer: z.record(z.string(), z.unknown()).optional(),
});
export type Criterion = z.infer<typeof CriterionSchema>;

// ---------------------------------------------------------------------------
// content pack: questions/*.json
// ---------------------------------------------------------------------------

export const QuestionSchema = z.object({
  id: z.string(),
  en: z.string(),
  zh: z.string(),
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

// cold_start.persona carries a conditional variant (addendum v1.2 §7): the
// product-implying sentence is only accurate when the input actually stated a
// build intention, so it is keyed to reason_code solution_as_problem.
const ColdStartEntrySchema = z.union([
  z.string(),
  z.object({ default: z.string(), if_solution_as_problem: z.string() }),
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
});

const RationaleLangSchema = z.object({
  cold_start: z.object({
    _when: z.string().optional(),
    persona: ColdStartEntrySchema,
    problem: z.string(),
    context: z.string(),
    justification: z.string(),
    evidence: z.string(),
  }),
  persona: RationalePerPointSchema,
  problem: RationalePerPointSchema,
  context: RationalePerPointSchema,
  justification: RationalePerPointSchema,
  evidence: RationalePerPointSchema,
});

export const FeedbackPackSchema = z.object({
  criterion_id: z.string(),
  version: z.string(),
  rationale: z.object({ en: RationaleLangSchema, zh: RationaleLangSchema }),
  confirmation: z.object({
    en: z.record(z.string(), z.string()),
    zh: z.record(z.string(), z.string()),
  }),
});
export type FeedbackPack = z.infer<typeof FeedbackPackSchema>;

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

export const PointAssessmentSchema = z.object({
  pointId: z.string(),
  status: PointStatusSchema,
  // Internal only. The view-model builder must never copy this into anything
  // a component receives — no score-like number renders anywhere.
  confidence: z.enum(["high", "medium", "low"]).nullable(),
  source: AssessmentSourceSchema,
  rationale: z.string(),
  evidenceQuote: z.string().nullable(),
  reasonCode: z.string().nullable(),
});
export type PointAssessment = z.infer<typeof PointAssessmentSchema>;

export const AnalysisResultSchema = z.object({
  resultVersion: z.literal(1),
  criterionId: z.string(),
  mode: z.enum(["full", "low_information"]),
  degraded: z.boolean(),
  assessments: z.array(PointAssessmentSchema),
  satisfiedCount: z.number().int().nonnegative(),
  totalCount: z.number().int().positive(),
  priorityPointId: z.string().nullable(),
  nextQuestionId: z.string().nullable(),
  analyzedAt: z.string(),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

// ---------------------------------------------------------------------------
// runtime: view model (rendering-ready strings; the client is criterion-blind)
// ---------------------------------------------------------------------------

export const ChecklistRowVMSchema = z.object({
  pointId: z.string(),
  order: z.number(),
  name: z.string(),
  description: z.string(),
  status: PointStatusSchema,
  statusLabel: z.string(),
  rationale: z.string(),
  evidenceQuote: z.string().nullable(),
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
  rows: z.array(ChecklistRowVMSchema),
  satisfiedCount: z.number().int().nonnegative(),
  totalCount: z.number().int().positive(),
  priority: z
    .object({ pointId: z.string(), name: z.string() })
    .nullable(),
  question: z
    .object({ id: z.string(), pointId: z.string(), text: z.string() })
    .nullable(),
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

export const AnalyzeRequestSchema = z.object({
  criterionId: z.string(),
  text: z.string(),
  // Points already confirmed by /api/answer. A re-scan may never overturn
  // them — monotonicity continues across requests.
  knownStatuses: z.record(z.string(), PointStatusSchema).optional(),
  mock: z.boolean().optional(),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export const AnalyzeResponseSchema = z.object({
  result: AnalysisResultSchema,
  view: ScanViewModelSchema,
});
export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;

export const AnswerRequestSchema = z.object({
  criterionId: z.string(),
  pointId: z.string(),
  questionId: z.string(),
  answer: z.string(),
  draftText: z.string(),
  mock: z.boolean().optional(),
});
export type AnswerRequest = z.infer<typeof AnswerRequestSchema>;

export const AnswerResponseSchema = z.object({
  pointId: z.string(),
  // Binary by design: the answer path never returns "uncertain" (Quick Check
  // semantics — one question, one call, no second-round probing).
  status: z.enum(["satisfied", "missing"]),
  confirmation: z.string().nullable(),
  revisePrompt: z.string().nullable(),
  degraded: z.boolean(),
});
export type AnswerResponse = z.infer<typeof AnswerResponseSchema>;
