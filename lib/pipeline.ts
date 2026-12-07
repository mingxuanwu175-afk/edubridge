import type { ContentPack } from "@/content/registry";
import type { RulesReport } from "./rules/engine";
import { isMockForced } from "./env";
import { runRules } from "./rules/engine";
import { callAnalysis } from "./ai/analyze";
import type { PriorInput } from "./ai/prompt";
import {
  getCachedVerdict,
  deleteCachedVerdict,
  setCachedVerdict,
  verdictCacheKey,
} from "./ai/cache";
import { mergeVerdicts } from "./merge";
import { checkScanVerdictSet } from "./ai/verdict-integrity";
import { runMockScan } from "./mock";
import { carriedEvidenceImage, carriedEvidenceImages, carriedPointIds } from "./carry";
import {
  anchorStatusFor,
  hasQuantifiedClaim,
  resolveRationale,
  type Lang,
} from "./copy";
import { selectPriority } from "./priority";
import type {
  AnalysisResult,
  AnalyzeImage,
  PointAssessment,
  PointStatus,
  PreviousAssessment,
  Verdict,
} from "./types";

/**
 * runQuickScan NEVER throws (architecture invariant 5). Every failure path
 * returns a rules-only result with degraded: true, and the UI shows the
 * banner. Failure modes covered: missing/invalid API key, timeouts, schema
 * failures after the repair retry, any unexpected exception.
 *
 * Paths:
 *  - mock       (MOCK_MODE=1 or ?mock=1): canned verdicts, real copy layers
 *  - low_information (< 25 words): rules only, zero tokens
 *  - full       rules gate → LLM → verification → merge
 *  - degraded   full path failed → absence-proven missing, rest uncertain
 */

export interface ScanInput {
  pack: ContentPack;
  text: string;
  knownStatuses?: Record<string, PointStatus>;
  /** J3②: earlier satisfied judgments with sentence anchors */
  previousAssessments?: PreviousAssessment[];
  mockRequested?: boolean;
  lang?: Lang;
  /**
   * Fix round 3: epoch ms by which the model must have answered, or the scan
   * degrades to rules-only. The route passes request start + SERVER_DEADLINE_MS;
   * absent, the model call counts from its own start (lib/ai/analyze.ts).
   */
  deadline?: number;
  /**
   * F11: the pictures sent with this scan, already checked by the route (lib/image-check.ts)
   * against a board that takes them. None (or empty) and every step below is the one it
   * was before pictures existed.
   */
  images?: AnalyzeImage[];
}

/**
 * F11 (design §2.4): the rules read only the text and cannot see a picture, so on a scan
 * with pictures they may no longer prove absent a checkpoint a picture may confirm. The
 * proof becomes the hint "likely_absent", the model judges, and a degraded scan leaves
 * the row "uncertain", never "missing" (invariant 8: the rules did not read the picture).
 */
export function relaxForImages(criterion: ContentPack["criterion"], rules: RulesReport): RulesReport {
  const open = new Set(criterion.input_images?.image_evidence_checkpoints ?? []);
  return {
    ...rules,
    points: rules.points.map((p) => (p.absent && open.has(p.pointId) ? { ...p, absent: false, prior: "likely_absent" as const } : p)),
  };
}

export async function runQuickScan(input: ScanInput): Promise<AnalysisResult> {
  const { pack, text } = input;
  const knownStatuses = input.knownStatuses ?? {};
  const lang = input.lang ?? "en";
  const images = input.images !== undefined && input.images.length > 0 ? input.images : undefined;

  try {
    if (isMockForced() || input.mockRequested) {
      return runMockScan(pack, text, knownStatuses, lang, input.previousAssessments);
    }

    const textRules = runRules(pack.criterion, text);
    const rules = images ? relaxForImages(pack.criterion, textRules) : textRules;

    // F11: a draft of a dozen words and six sketches is not short; only a scan with no
    // pictures takes the short-draft path.
    if (
      !images &&
      rules.text.wordCount <
      pack.criterion.detection_policy.short_input_bypass.token_threshold
    ) {
      return rulesOnlyResult(input, rules, "low_information", false, lang);
    }

    const priors: PriorInput[] = rules.points.map((p) => ({
      pointId: p.pointId,
      prior: p.absent ? "proven_absent_locked" : p.prior,
    }));

    // J3① same-text short-circuit: the RAW verdict is cached (L2 is a pure
    // function of the key); the merge below always runs fresh against current
    // session state, so identity of judgment never fights carryover or lang.
    const cacheKey = images
      ? verdictCacheKey(pack.criterion, text, images.map((i) => i.sha256))
      : verdictCacheKey(pack.criterion, text);
    let ai = getCachedVerdict(cacheKey);
    if (ai && !checkScanVerdictSet(pack.criterion, ai)) {
      deleteCachedVerdict(cacheKey);
      ai = undefined;
    }
    if (!ai) {
      ai = images
        ? await callAnalysis(pack.criterion, text, priors, input.deadline, images)
        : await callAnalysis(pack.criterion, text, priors, input.deadline);
      if (!checkScanVerdictSet(pack.criterion, ai)) throw new Error("scan_verdict_set_invalid");
      setCachedVerdict(cacheKey, ai);
    }
    return mergeVerdicts({
      pack,
      rules,
      ai,
      studentText: text,
      knownStatuses,
      previousAssessments: input.previousAssessments,
      lang,
      ...(images ? { images: images.map(({ id, sha256, origin }) => ({ id, sha256, origin })) } : {}),
    });
  } catch (err) {
    // Degrade, never throw. Server-side log only — the user sees the banner,
    // operators see why (Vercel function logs).
    console.error(
      "[pipeline] layer2 failed, degrading to rules-only:",
      err instanceof Error ? `${err.name}: ${err.message}` : String(err)
    );
    // Recompute rules defensively in case the failure happened before/inside
    // runRules.
    try {
      const textRules = runRules(pack.criterion, text);
      const rules = images ? relaxForImages(pack.criterion, textRules) : textRules;
      return rulesOnlyResult(input, rules, "full", true, lang);
    } catch {
      return lastResortResult(input, lang);
    }
  }
}

/**
 * Rules-only scan. Low-information mode assigns missing across the board
 * (short_input_bypass action); degraded mode keeps unproven checkpoints at
 * "uncertain" — rules can prove absence, they can never confirm presence, and
 * the banner explains that no ✅ is granted rather than guessed.
 */
function rulesOnlyResult(
  input: ScanInput,
  rules: ReturnType<typeof runRules>,
  mode: "full" | "low_information",
  degraded: boolean,
  lang: Lang
): AnalysisResult {
  const { pack } = input;
  const knownStatuses = input.knownStatuses ?? {};
  const ordered = pack.criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order);

  // J3② carry is pure code — it works even with the AI down. A sentence that
  // survived carries its earlier confirmed judgment; nothing else can be
  // satisfied in rules-only mode.
  const imageShas = input.images?.map((i) => i.sha256);
  const carried = imageShas?.length
    ? carriedPointIds(pack.criterion, input.previousAssessments, input.text, imageShas)
    : carriedPointIds(pack.criterion, input.previousAssessments, input.text);
  const prevById = new Map(
    (input.previousAssessments ?? []).map((p) => [p.pointId, p])
  );

  const statuses: Record<string, PointStatus> = {};
  for (const cp of ordered) {
    if (knownStatuses[cp.id] === "skipped") {
      statuses[cp.id] = "skipped";
      continue;
    }
    if (carried.has(cp.id)) {
      statuses[cp.id] = "satisfied";
      continue;
    }
    const l1 = rules.points.find((p) => p.pointId === cp.id);
    const base: Verdict =
      mode === "low_information" ? "missing" : l1?.absent ? "missing" : "uncertain";
    statuses[cp.id] = base;
  }

  const coldStart = ordered.every((cp) => statuses[cp.id] === "missing");
  const numerals = hasQuantifiedClaim(input.text);
  const variant = pack.criterion.judgment_rules.cold_start_variant;
  const coldStartReason = variant
    ? rules.points.find((p) => p.pointId === variant.source_checkpoint)?.reasonCode ?? null
    : null;

  const assessments: PointAssessment[] = ordered.map((cp) => {
    const l1 = rules.points.find((p) => p.pointId === cp.id);
    const status = statuses[cp.id];
    const isCarryOrSkip = carried.has(cp.id) || status === "skipped";
    const resolved = resolveRationale(pack.feedback, lang, {
      pointId: cp.id,
      status,
      anchorStatus: anchorStatusFor(pack.criterion, cp.id, statuses),
      reasonCode: l1?.reasonCode ?? null,
      cause: null,
      coldStart,
      coldStartReasonCode: coldStartReason,
      textHasQuantifiedClaim: numerals,
      lowInformation: mode === "low_information",
    });
    const prev = carried.has(cp.id) ? prevById.get(cp.id) : undefined;
    const carriedImage = carriedEvidenceImage(prev, input.images);
    const carriedImages = carriedEvidenceImages(prev, input.images);
    return {
      pointId: cp.id,
      status,
      confidence: null,
      source: isCarryOrSkip ? "carryover" : l1?.absent ? "rules" : "fallback",
      rationale: resolved.text,
      evidenceQuote: prev?.evidenceQuote ?? null,
      evidenceSentence: prev?.evidenceSentence ?? null,
      reasonCode: l1?.reasonCode ?? null,
      cause: null,
      rationaleKey: resolved.key,
      // No L2 verdict here, so no sub-element description.
      subElements: {},
      ...(carriedImage ? { evidenceImage: carriedImage } : {}),
      ...(carriedImages ? { evidenceImages: carriedImages } : {}),
    };
  });

  return {
    resultVersion: 1,
    criterionId: pack.criterion.criterion_id,
    contentVersion: pack.criterion.content_version,
    mode,
    degraded,
    assessments,
    satisfiedCount: assessments.filter((a) => a.status === "satisfied").length,
    totalCount: ordered.length,
    priorityPointId: selectPriority(pack.criterion, statuses),
    nextQuestionId: null,
    // No L2 verdict here, so no frame — the answer path skips coherence.
    projectFrame: null,
    analyzedAt: new Date().toISOString(),
  };
}

/** Absolute floor: even rule evaluation failed. Everything missing, degraded. */
function lastResortResult(input: ScanInput, lang: Lang): AnalysisResult {
  const { pack } = input;
  const ordered = pack.criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order);
  const statuses: Record<string, PointStatus> = {};
  for (const cp of ordered) statuses[cp.id] = "missing";

  const assessments: PointAssessment[] = ordered.map((cp) => {
    const resolved = resolveRationale(pack.feedback, lang, {
      pointId: cp.id,
      status: "missing",
      anchorStatus: anchorStatusFor(pack.criterion, cp.id, statuses),
      reasonCode: null,
      cause: null,
      coldStart: true,
      coldStartReasonCode: null,
      textHasQuantifiedClaim: false,
    });
    return {
      pointId: cp.id,
      status: "missing" as const,
      confidence: null,
      source: "fallback" as const,
      rationale: resolved.text,
      evidenceQuote: null,
      evidenceSentence: null,
      reasonCode: null,
      cause: null,
      rationaleKey: resolved.key,
      // No L2 verdict here, so no sub-element description.
      subElements: {},
    };
  });

  return {
    resultVersion: 1,
    criterionId: pack.criterion.criterion_id,
    contentVersion: pack.criterion.content_version,
    mode: "full",
    degraded: true,
    assessments,
    satisfiedCount: 0,
    totalCount: ordered.length,
    priorityPointId: selectPriority(pack.criterion, statuses),
    nextQuestionId: null,
    // No L2 verdict here, so no frame — the answer path skips coherence.
    projectFrame: null,
    analyzedAt: new Date().toISOString(),
  };
}
