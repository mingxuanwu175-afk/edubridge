import type { ContentPack } from "@/content/registry";
import type { RulesReport } from "./rules/engine";
import { normalizeForSpan } from "./rules/normalize";
import type { AiVerdict } from "./ai/schema";
import {
  anchorStatusFor,
  hasNumerals,
  selectRationale,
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
 * Layer 2b + merge policy (TECH_SPEC §1, architecture invariants 2/3):
 *
 *  - L1 absence locks are final: the model's opinion on a locked checkpoint is
 *    ignored. Rules may only ever prove missing.
 *  - "satisfied" survives ONLY with a verbatim evidence span: normalized
 *    substring check against the student text; failure downgrades to
 *    uncertain. Hallucinated satisfaction is structurally impossible.
 *  - Distinct-span checks: justification's span must not equal problem's;
 *    context's must not equal persona's.
 *  - reason_code from the model is validated against the checkpoint's allowed
 *    list; L1's anti-signal code is the fallback when the model gave none.
 *  - knownStatuses (answer-confirmed / skipped) carry over monotonically.
 */

function allowedReasonCodes(pack: ContentPack, pointId: string): Set<string> {
  const cp = pack.criterion.checkpoints.find((c) => c.id === pointId);
  const fromAntiSignals =
    cp?.layer1.anti_signals
      .map((a) => a.reason_code)
      .filter((r): r is string => Boolean(r)) ?? [];
  // restates_problem is produced by the L2b distinct-span gate and by the
  // model itself; it has copy but no L1 anti-signal on some checkpoints.
  if (pointId === "justification") fromAntiSignals.push("restates_problem");
  return new Set(fromAntiSignals);
}

export interface MergeInput {
  pack: ContentPack;
  rules: RulesReport;
  ai: AiVerdict;
  studentText: string;
  knownStatuses: Record<string, PointStatus>;
  lang?: Lang;
}

export function mergeVerdicts(input: MergeInput): AnalysisResult {
  const { pack, rules, ai, studentText, knownStatuses } = input;
  const lang = input.lang ?? "en";
  const criterion = pack.criterion;
  const normText = normalizeForSpan(studentText);

  const ordered = criterion.checkpoints.slice().sort((a, b) => a.order - b.order);

  interface Working {
    status: Verdict;
    source: PointAssessment["source"];
    reasonCode: string | null;
    span: string | null;
  }
  const working: Record<string, Working> = {};

  for (const cp of ordered) {
    const l1 = rules.points.find((p) => p.pointId === cp.id);
    const modelVerdict = ai.verdicts.find((v) => v.checkpoint_id === cp.id);

    // L1 lock: proven absent stays missing regardless of the model.
    if (l1?.absent) {
      working[cp.id] = {
        status: "missing",
        source: "rules",
        reasonCode: l1.reasonCode,
        span: null,
      };
      continue;
    }

    let status: Verdict = modelVerdict?.verdict ?? "missing";
    let source: PointAssessment["source"] = "ai";
    let span = modelVerdict?.evidence_span ?? null;

    // Span-grounding gate: satisfied requires a verbatim substring.
    if (status === "satisfied") {
      const ok =
        span !== null &&
        span.trim().length > 0 &&
        normText.includes(normalizeForSpan(span));
      if (!ok) {
        status = "uncertain";
        source = "ai_downgraded";
        span = null;
      }
    } else {
      span = null;
    }

    // reason_code determinization (★2 ruling): when an L1 anti-signal fired,
    // its deterministic code outranks whatever the model returned — the same
    // input then always routes to the same rationale string. The model's code
    // fills in only where lexical rules see nothing.
    const allowed = allowedReasonCodes(pack, cp.id);
    let reasonCode: string | null = null;
    if (status !== "satisfied" && l1?.reasonCode) {
      reasonCode = l1.reasonCode;
    } else if (
      modelVerdict?.reason_code &&
      allowed.has(modelVerdict.reason_code)
    ) {
      reasonCode = modelVerdict.reason_code;
    }

    working[cp.id] = { status, source, reasonCode, span };
  }

  // Distinct-span gates (verified_by_code): identical words cannot satisfy
  // two checkpoints.
  const distinctPairs: Array<[string, string, string | null]> = [
    ["justification", "problem", "restates_problem"],
    ["context", "persona", null],
  ];
  for (const [dependent, base, code] of distinctPairs) {
    const d = working[dependent];
    const b = working[base];
    if (
      d?.status === "satisfied" &&
      b?.span &&
      d.span &&
      normalizeForSpan(d.span) === normalizeForSpan(b.span)
    ) {
      d.status = "uncertain";
      d.source = "ai_downgraded";
      d.span = null;
      if (code) d.reasonCode = code;
    }
  }

  // Labelled-field gate (the F3 class): a difficulty quoted from inside a
  // persona-card field ("Common problems:", "Frustrations:") cannot carry a
  // satisfied problem verdict — the card notes it, a statement was not made.
  // Deliberately narrow: "Problem Statement:" is a template heading, never a
  // card field, and stays untouched (F4).
  const prob = working["problem"];
  if (prob?.status === "satisfied" && prob.span) {
    const labelRe = /\b(?:common\s+)?problems?\s*:|frustrations?\s*:/gi;
    const norm = normText;
    const spanIdx = norm.indexOf(normalizeForSpan(prob.span));
    let m: RegExpExecArray | null;
    while ((m = labelRe.exec(norm)) !== null) {
      if (/problem statement\s*:/.test(norm.slice(Math.max(0, m.index - 10), m.index + m[0].length))) {
        continue;
      }
      const fieldStart = m.index + m[0].length;
      const nextLabel = norm.slice(fieldStart).search(/[a-z][a-z ]{1,30}:/);
      const fieldEnd = nextLabel === -1 ? norm.length : fieldStart + nextLabel;
      if (spanIdx >= fieldStart && spanIdx < fieldEnd) {
        prob.status = "uncertain";
        prob.source = "ai_downgraded";
        prob.span = null;
        break;
      }
    }
  }

  // Anchor-dependency gate (the F6 class): stakes cannot be satisfied for a
  // problem that is not itself satisfied. Deterministic, so this
  // trust-killing false positive stays dead even if the model drifts.
  // Justification ONLY — evidence and context may stand alone by design
  // (F7 requires evidence satisfied with persona missing; F10 requires
  // context satisfied with persona uncertain).
  const just = working["justification"];
  if (just?.status === "satisfied") {
    const problemEffective =
      knownStatuses["problem"] === "satisfied"
        ? "satisfied"
        : working["problem"]?.status;
    if (problemEffective !== "satisfied") {
      just.status = "uncertain";
      just.source = "ai_downgraded";
      just.span = null;
    }
  }

  // Monotonic carryover: answer-confirmed and skipped points survive scans.
  const statuses: Record<string, PointStatus> = {};
  for (const cp of ordered) {
    const known = knownStatuses[cp.id];
    if (known === "satisfied" || known === "skipped") {
      statuses[cp.id] = known;
    } else {
      statuses[cp.id] = working[cp.id].status;
    }
  }

  const coldStart = ordered.every((cp) => statuses[cp.id] === "missing");
  const numerals = hasNumerals(studentText);
  const problemReason = working["problem"]?.reasonCode ?? null;

  const assessments: PointAssessment[] = ordered.map((cp) => {
    const w = working[cp.id];
    const status = statuses[cp.id];
    const carried = status !== w.status;
    return {
      pointId: cp.id,
      status,
      confidence: carried || w.source === "rules" ? null : ai.confidence,
      source: carried ? "carryover" : w.source,
      rationale: selectRationale(pack.feedback, lang, {
        pointId: cp.id,
        status,
        anchorStatus: anchorStatusFor(criterion, cp.id, statuses),
        reasonCode: w.reasonCode,
        coldStart,
        problemReasonCode: problemReason,
        textHasNumerals: numerals,
      }),
      evidenceQuote: status === "satisfied" && !carried ? w.span : null,
      reasonCode: w.reasonCode,
    };
  });

  const satisfiedCount = assessments.filter((a) => a.status === "satisfied").length;

  return {
    resultVersion: 1,
    criterionId: criterion.criterion_id,
    mode: "full",
    degraded: false,
    assessments,
    satisfiedCount,
    totalCount: ordered.length,
    // Model priority/question ids are advisory only — recomputed here.
    priorityPointId: selectPriority(criterion, statuses),
    nextQuestionId: null,
    analyzedAt: new Date().toISOString(),
  };
}
