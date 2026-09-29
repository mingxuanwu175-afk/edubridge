import type { ContentPack } from "@/content/registry";
import {
  anchorStatusFor,
  hasQuantifiedClaim,
  resolveRationale,
  type Lang,
} from "./copy";
import { selectPriority } from "./priority";
import { carriedPointIds, sentenceContaining } from "./carry";
import type {
  AnalysisResult,
  PointAssessment,
  PointStatus,
  PreviousAssessment,
} from "./types";

/**
 * Canned results for MOCK_MODE / ?mock=1 (the demo parachute) and for the
 * pre-AI build phases. Deterministic by input length only — no randomness, no
 * network. Verdicts are canned; everything downstream of the verdicts (copy
 * selection, priority, question choice) runs the REAL code paths, so the mock
 * exercises the same rendering pipeline the live system uses.
 */

const WORD_TIERS = { partial: 25, full: 80 } as const;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Pick a display quote that really is a substring of the student's text. */
function pickQuote(text: string, pattern: RegExp, maxLen = 90): string | null {
  const sentences = text.split(/(?<=[.!?。！？])\s+/).filter(Boolean);
  const hit = sentences.find((s) => pattern.test(s)) ?? sentences[0];
  if (!hit) return null;
  const trimmed = hit.trim();
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen).trim() : trimmed;
}

export function runMockScan(
  pack: ContentPack,
  rawText: string,
  knownStatuses: Record<string, PointStatus> = {},
  lang: Lang = "en",
  previousAssessments?: PreviousAssessment[]
): AnalysisResult {
  const { criterion } = pack;
  const text = rawText.trim();
  const words = wordCount(text);
  const mode: AnalysisResult["mode"] =
    words < criterion.detection_policy.short_input_bypass.token_threshold
      ? "low_information"
      : "full";

  // Round 4: every per-checkpoint literal below is the pack's mock_policy,
  // moved verbatim. A board without one gets "uncertain" everywhere.
  const policy = criterion.mock_policy;
  const re = (p: { pattern: string; flags: string }) => new RegExp(p.pattern, p.flags);
  const buildIntent = policy?.build_intent ? re(policy.build_intent).test(text) : false;

  // Canned verdict tiers.
  const statuses: Record<string, PointStatus> = {};
  const reasonCodes: Record<string, string | null> = {};
  const quotes: Record<string, string | null> = {};

  if (mode === "low_information") {
    for (const cp of criterion.checkpoints) statuses[cp.id] = "missing";
    if (buildIntent && policy?.build_intent) {
      reasonCodes[policy.build_intent.checkpoint] = policy.build_intent.reason_code;
    }
  } else {
    const tier = words < WORD_TIERS.full ? policy?.mid : policy?.full;
    for (const cp of criterion.checkpoints) statuses[cp.id] = tier?.statuses[cp.id] ?? "uncertain";
    for (const rc of tier?.reason_codes ?? []) {
      if (re(rc).test(text)) reasonCodes[rc.checkpoint] = rc.reason_code;
    }
    for (const [id, p] of Object.entries(tier?.quotes ?? {})) quotes[id] = pickQuote(text, re(p));
  }

  // Carryover mirrors the real pipeline (J3②): skipped survives as a user
  // choice; satisfied survives only via a surviving sentence anchor.
  const carried = carriedPointIds(criterion, previousAssessments, text);
  const prevById = new Map((previousAssessments ?? []).map((p) => [p.pointId, p]));
  for (const [pointId, status] of Object.entries(knownStatuses)) {
    if (status === "skipped" && statuses[pointId] !== "satisfied") {
      statuses[pointId] = "skipped";
    }
  }
  for (const id of carried) {
    if (statuses[id] !== "satisfied") {
      statuses[id] = "satisfied";
      quotes[id] = prevById.get(id)?.evidenceQuote ?? null;
    }
  }

  const coldStart = criterion.checkpoints.every(
    (cp) => statuses[cp.id] === "missing"
  );
  const numerals = hasQuantifiedClaim(text);

  const assessments: PointAssessment[] = criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((cp) => {
      const status = statuses[cp.id];
      const reasonCode = reasonCodes[cp.id] ?? null;
      const resolved = resolveRationale(pack.feedback, lang, {
        pointId: cp.id,
        status,
        anchorStatus: anchorStatusFor(criterion, cp.id, statuses),
        reasonCode,
        cause: null,
        coldStart,
        coldStartReasonCode: criterion.judgment_rules.cold_start_variant
          ? reasonCodes[criterion.judgment_rules.cold_start_variant.source_checkpoint] ?? null
          : null,
        textHasQuantifiedClaim: numerals,
        // fix round 4, item 3: same as the real pipeline — a short draft's rows were not checked
        lowInformation: mode === "low_information",
      });
      const quote = status === "satisfied" ? quotes[cp.id] ?? null : null;
      return {
        pointId: cp.id,
        status,
        confidence: null,
        source:
          carried.has(cp.id) || status === "skipped" ? "carryover" : "fallback",
        rationale: resolved.text,
        evidenceQuote: quote,
        evidenceSentence: carried.has(cp.id)
          ? prevById.get(cp.id)?.evidenceSentence ?? null
          : quote
            ? sentenceContaining(text, quote)
            : null,
        reasonCode,
        cause: null,
        rationaleKey: resolved.key,
        // No L2 verdict here, so no sub-element description.
        subElements: {},
      };
    });

  const satisfiedCount = assessments.filter(
    (a) => a.status === "satisfied"
  ).length;

  return {
    resultVersion: 1,
    criterionId: criterion.criterion_id,
    contentVersion: criterion.content_version,
    mode,
    degraded: false,
    assessments,
    satisfiedCount,
    totalCount: criterion.checkpoints.length,
    priorityPointId: selectPriority(criterion, statuses),
    nextQuestionId: null, // resolved by the view-model layer against history
    // No L2 verdict in mock, so no frame — the answer path skips coherence.
    projectFrame: null,
    analyzedAt: new Date().toISOString(),
  };
}
