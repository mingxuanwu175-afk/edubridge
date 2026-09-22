import type { ContentPack } from "@/content/registry";
import {
  anchorStatusFor,
  hasNumerals,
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

  const buildIntent = /\b(make|build|design|create)\b|我想做|我要设计/i.test(text);

  // Canned verdict tiers.
  const statuses: Record<string, PointStatus> = {};
  const reasonCodes: Record<string, string | null> = {};
  const quotes: Record<string, string | null> = {};

  if (mode === "low_information") {
    for (const cp of criterion.checkpoints) statuses[cp.id] = "missing";
    if (buildIntent) reasonCodes["problem"] = "solution_as_problem";
  } else if (words < WORD_TIERS.full) {
    statuses.persona = "satisfied";
    statuses.problem = "satisfied";
    statuses.context = "uncertain";
    statuses.justification = "missing";
    statuses.evidence = "missing";
    if (/\bbecause\b|因为/i.test(text)) reasonCodes["justification"] = "restates_cause";
    quotes.persona = pickQuote(text, /\b(student|user|people|person|classmate|teacher|child|senior)\w*\b/i);
    quotes.problem = pickQuote(text, /\b(problem|struggl|difficult|hard|cannot|can't|fail|shadow|block)\w*\b/i);
  } else {
    statuses.persona = "satisfied";
    statuses.problem = "satisfied";
    statuses.context = "satisfied";
    statuses.justification = "satisfied";
    statuses.evidence = "uncertain";
    quotes.persona = pickQuote(text, /\b(student|user|people|person)\w*\b/i);
    quotes.problem = pickQuote(text, /\b(problem|fixed|shadow|difficult)\w*\b/i);
    quotes.context = pickQuote(text, /\b(at|when|night|home|desk|during)\b/i);
    quotes.justification = pickQuote(text, /\b(fatigue|health|efficiency|worse|risk)\w*\b/i);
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
  const numerals = hasNumerals(text);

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
        textHasNumerals: numerals,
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
