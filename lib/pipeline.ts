import type { ContentPack } from "@/content/registry";
import { isMockForced } from "./env";
import { runRules } from "./rules/engine";
import { callAnalysis } from "./ai/analyze";
import type { PriorInput } from "./ai/prompt";
import { mergeVerdicts } from "./merge";
import { runMockScan } from "./mock";
import {
  anchorStatusFor,
  hasNumerals,
  resolveRationale,
  type Lang,
} from "./copy";
import { selectPriority } from "./priority";
import type {
  AnalysisResult,
  PointAssessment,
  PointStatus,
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
  mockRequested?: boolean;
  lang?: Lang;
}

export async function runQuickScan(input: ScanInput): Promise<AnalysisResult> {
  const { pack, text } = input;
  const knownStatuses = input.knownStatuses ?? {};
  const lang = input.lang ?? "en";

  try {
    if (isMockForced() || input.mockRequested) {
      return runMockScan(pack, text, knownStatuses, lang);
    }

    const rules = runRules(pack.criterion, text);

    if (
      rules.text.wordCount <
      pack.criterion.detection_policy.short_input_bypass.token_threshold
    ) {
      return rulesOnlyResult(input, rules, "low_information", false, lang);
    }

    const priors: PriorInput[] = rules.points.map((p) => ({
      pointId: p.pointId,
      prior: p.absent ? "proven_absent_locked" : p.prior,
    }));
    const confirmed = Object.entries(knownStatuses)
      .filter(([, s]) => s === "satisfied")
      .map(([id]) => id);

    const ai = await callAnalysis(pack.criterion, text, priors, confirmed);
    return mergeVerdicts({
      pack,
      rules,
      ai,
      studentText: text,
      knownStatuses,
      lang,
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
      const rules = runRules(pack.criterion, text);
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

  const statuses: Record<string, PointStatus> = {};
  for (const cp of ordered) {
    const known = knownStatuses[cp.id];
    if (known === "satisfied" || known === "skipped") {
      statuses[cp.id] = known;
      continue;
    }
    const l1 = rules.points.find((p) => p.pointId === cp.id);
    const base: Verdict =
      mode === "low_information" ? "missing" : l1?.absent ? "missing" : "uncertain";
    statuses[cp.id] = base;
  }

  const coldStart = ordered.every((cp) => statuses[cp.id] === "missing");
  const numerals = hasNumerals(input.text);
  const problemReason =
    rules.points.find((p) => p.pointId === "problem")?.reasonCode ?? null;

  const assessments: PointAssessment[] = ordered.map((cp) => {
    const l1 = rules.points.find((p) => p.pointId === cp.id);
    const status = statuses[cp.id];
    const carried = knownStatuses[cp.id] === status;
    const resolved = resolveRationale(pack.feedback, lang, {
      pointId: cp.id,
      status,
      anchorStatus: anchorStatusFor(pack.criterion, cp.id, statuses),
      reasonCode: l1?.reasonCode ?? null,
      cause: null,
      coldStart,
      problemReasonCode: problemReason,
      textHasNumerals: numerals,
    });
    return {
      pointId: cp.id,
      status,
      confidence: null,
      source: carried ? "carryover" : l1?.absent ? "rules" : "fallback",
      rationale: resolved.text,
      evidenceQuote: null,
      reasonCode: l1?.reasonCode ?? null,
      cause: null,
      rationaleKey: resolved.key,
    };
  });

  return {
    resultVersion: 1,
    criterionId: pack.criterion.criterion_id,
    mode,
    degraded,
    assessments,
    satisfiedCount: assessments.filter((a) => a.status === "satisfied").length,
    totalCount: ordered.length,
    priorityPointId: selectPriority(pack.criterion, statuses),
    nextQuestionId: null,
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
      problemReasonCode: null,
      textHasNumerals: false,
    });
    return {
      pointId: cp.id,
      status: "missing" as const,
      confidence: null,
      source: "fallback" as const,
      rationale: resolved.text,
      evidenceQuote: null,
      reasonCode: null,
      cause: null,
      rationaleKey: resolved.key,
    };
  });

  return {
    resultVersion: 1,
    criterionId: pack.criterion.criterion_id,
    mode: "full",
    degraded: true,
    assessments,
    satisfiedCount: 0,
    totalCount: ordered.length,
    priorityPointId: selectPriority(pack.criterion, statuses),
    nextQuestionId: null,
    analyzedAt: new Date().toISOString(),
  };
}
