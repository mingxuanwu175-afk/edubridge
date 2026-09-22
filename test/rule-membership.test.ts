import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { applyAnswerGates } from "@/lib/answer-merge";
import { resolveRationale } from "@/lib/copy";
import { selectPriority } from "@/lib/priority";
import { runMockScan } from "@/lib/mock";
import { verdictCacheKey } from "@/lib/ai/cache";
import { sentenceContaining } from "@/lib/carry";
import { draftHash } from "@/lib/frame";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnalysisResult, PointStatus, PreviousAssessment } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";
import { A1_RULE_MEMBERSHIP as M } from "./helpers/a1-rule-membership";

/**
 * Rule membership, proven against the CURRENT code (round 4, B2).
 *
 * Each rule is probed on every checkpoint and the set that responds is
 * compared with the pinned value in test/helpers/a1-rule-membership.ts. The
 * probes call the real merge, gates, copy, priority, mock and cache code with
 * synthetic model verdicts — no network. After step 3 moves the "which
 * checkpoint" of every rule into the content pack, this file additionally
 * asserts the pack's declarations equal the same values.
 */

const pack = getContentPack("A1")!;
const JR = pack.criterion.judgment_rules;
const ANSWER_REASON_CODES = JR.answer_reason_codes ?? {};
const PIDS = pack.criterion.checkpoints
  .slice()
  .sort((a, b) => a.order - b.order)
  .map((c) => c.id);

type V = { v: "satisfied" | "uncertain" | "missing"; span?: string | null; rc?: string | null; fl?: "same" | "different" | "unclear" };
function ai(cells: Partial<Record<string, V>>, extra: Partial<AiVerdict> = {}): AiVerdict {
  const verdicts = PIDS.map((id) => {
    const c = cells[id] ?? { v: "missing" as const };
    return {
      checkpoint_id: id,
      verdict: c.v,
      evidence_span: c.span ?? null,
      reason_code: c.rc ?? null,
      layer1_agreement: true,
      frame_link: c.fl ?? ("unclear" as const),
      sub_elements: {},
    };
  });
  return {
    criterion_id: "A1",
    verdicts,
    project_frame: { user_span: null, problem_span: null },
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: "unclear",
    priority_checkpoint_id: null,
    next_question_id: null,
    ...extra,
  } as AiVerdict;
}
function merge(text: string, verdict: AiVerdict, previousAssessments?: PreviousAssessment[]): AnalysisResult {
  return mergeVerdicts({ pack, rules: runRules(pack.criterion, text), ai: verdict, studentText: text, knownStatuses: {}, previousAssessments });
}
const at = (r: AnalysisResult, id: string) => r.assessments.find((a) => a.pointId === id)!;
// Membership is a set: probes discover in checkpoint order, the pins list the
// code's evaluation order.
const sorted = (xs: readonly string[]) => [...xs].sort();

// An English fixture with no layer-1 lock and no layer-1 reason code anywhere.
const EN = FIXTURES.find((f) => f.id === "F4_full_pass")!.text;
const S = EN.split(/(?<=[.!?])\s+/).map((s) => s.replace(/[.!?]+$/, "")).filter((s) => s.length > 12);
// A Chinese text: the gate steps aside (no locks), the English CONSEQUENCE
// lexicon cannot match (so J1.8 cannot veto), and no layer-1 reason code
// fires — the one place a model code reaches merge unfiltered by anything
// but the allow-list itself.
const ZH = "我的同学晚上在书桌上写作业，灯太暗，她看不清课本上的字，眼睛很累，写字的时候手的影子挡住了纸。";

describe("preconditions of the probes", () => {
  it("the English probe text has no lock and no layer-1 code", () => {
    const r = runRules(pack.criterion, EN);
    expect(r.points.map((p) => [p.absent, p.reasonCode])).toEqual(PIDS.map(() => [false, null]));
    expect(S.length).toBeGreaterThanOrEqual(4);
  });
  it("the Chinese probe text has no lock and no layer-1 code", () => {
    const r = runRules(pack.criterion, ZH);
    expect(r.gateSkipped).toBe(true);
    expect(r.points.map((p) => [p.absent, p.reasonCode])).toEqual(PIDS.map(() => [false, null]));
  });
});

describe("scan-path membership, probed on every checkpoint", () => {
  it("allowed reason codes: exactly the pinned sets survive merge", () => {
    const universe = new Set<string>([
      ...pack.criterion.checkpoints.flatMap((c) => c.layer1.anti_signals.map((a) => a.reason_code).filter(Boolean) as string[]),
      ...Object.values(ANSWER_REASON_CODES).flatMap((s) => [...s]),
      "artifact_reference", "restates_problem", "label_domain", "solution_as_problem", "attribute_wish", "not_a_code",
    ]);
    const kept: Record<string, string[]> = {};
    for (const id of PIDS) {
      kept[id] = [...universe].filter((code) => at(merge(ZH, ai({ [id]: { v: "uncertain", rc: code } })), id).reasonCode === code).sort();
    }
    expect(kept).toEqual(M.scanAllowedReasonCodes);
  });

  it("distinct-span gate: exactly the pinned (dependent, base) pairs", () => {
    const hits: Array<[string, string, string | null]> = [];
    for (const d of PIDS) for (const b of PIDS) {
      if (d === b) continue;
      const r = merge(EN, ai({ [b]: { v: "satisfied", span: S[1] }, [d]: { v: "satisfied", span: S[1] } }));
      if (at(r, d).cause === "duplicate_span") hits.push([d, b, at(r, d).reasonCode]);
    }
    const byDependent = (xs: Array<[string, string, string | null]>) => [...xs].sort((a, b) => a[0].localeCompare(b[0]));
    expect(byDependent(hits)).toEqual(byDependent(M.distinctPairs));
  });

  it("coherence caps exactly the pinned checkpoints", () => {
    const frame = { user_span: S[0], problem_span: S[1] };
    const capped = PIDS.filter((x) => {
      const cells: Partial<Record<string, V>> = { problem: { v: "satisfied", span: S[1], fl: x === "problem" ? "different" : "same" } };
      if (x !== "problem") cells[x] = { v: "satisfied", span: S[2], fl: "different" };
      return at(merge(EN, ai(cells, { project_frame: frame })), x).cause === "coherence_mismatch";
    });
    expect(sorted(capped)).toEqual(sorted(M.coherenceScopeScan));
  });

  it("artifact_reference becomes a cause on exactly the pinned checkpoints", () => {
    const hit = PIDS.filter((x) => at(merge(ZH, ai({ [x]: { v: "uncertain", rc: "artifact_reference" } })), x).cause === "artifact_reference");
    expect(sorted(hit)).toEqual(sorted(M.artifactPolicy));
  });

  it("anchor gate: only its checkpoint is held to its anchor, and a carried anchor counts", () => {
    const gated = PIDS.filter((x) => {
      if (x === M.anchorGate.anchor) return false;
      const c = at(merge(EN, ai({ [M.anchorGate.anchor]: { v: "uncertain" }, [x]: { v: "satisfied", span: S[2] } })), x).cause;
      return c === "anchor_missing" || c === "anchor_unconfirmed";
    });
    expect(gated).toEqual([M.anchorGate.checkpoint]);
    // carry: the anchor's earlier confirmation survives through its sentence
    const carried: PreviousAssessment[] = [{
      pointId: M.anchorGate.anchor, status: "satisfied", evidenceQuote: S[1],
      evidenceSentence: sentenceContaining(EN, S[1]), contentVersion: pack.criterion.content_version,
    }];
    const r = merge(EN, ai({ [M.anchorGate.anchor]: { v: "uncertain" }, [M.anchorGate.checkpoint]: { v: "satisfied", span: S[2] } }), carried);
    expect(at(r, M.anchorGate.checkpoint).status).toBe("satisfied");
  });

  it("dual role: only the pinned checkpoint is refused a benefit-only source", () => {
    const hit = PIDS.filter((x) =>
      at(merge(EN, ai({ problem: { v: "satisfied", span: S[1] }, [x]: { v: "satisfied", span: S[3] } }, { evidence_role: M.dualRole.disqualifyingRole as "supports_justification" })), x).cause === "benefit_source_only"
    );
    expect(hit).toEqual([M.dualRole.checkpoint]);
  });

  it("label-domain gate: only the pinned checkpoint", () => {
    const f3 = FIXTURES.find((f) => f.id === "F3_selfrating_persona")!.text;
    const inField = "Laptop is too high, blocks light from the lamp on the ceiling";
    expect(f3.includes(inField)).toBe(true);
    const locks = runRules(pack.criterion, f3).points;
    const hit = PIDS.filter((x) => !locks.find((p) => p.pointId === x)!.absent)
      .filter((x) => at(merge(f3, ai({ [x]: { v: "satisfied", span: inField } })), x).cause === "label_domain");
    expect(hit).toEqual([M.labelDomain.checkpoint]);
  });

  it("cold-start variant: only the target has one, keyed on the source's code", () => {
    const withVariant = PIDS.filter((id) =>
      resolveRationale(pack.feedback, "en", {
        pointId: id, status: "missing", anchorStatus: null, reasonCode: null, cause: null,
        coldStart: true, coldStartReasonCode: M.coldStartVariant.reasonCode, textHasQuantifiedClaim: false,
      }).key?.endsWith(`.if_${M.coldStartVariant.reasonCode}`)
    );
    expect(withVariant).toEqual([M.coldStartVariant.target]);
    // and the source is the one checkpoint whose code is read: a layer-1
    // solution_as_problem on problem (F1) selects it end to end
    const f1 = FIXTURES.find((f) => f.id === "F1_vague_intent")!.text;
    expect(runRules(pack.criterion, f1).points.find((p) => p.pointId === M.coldStartVariant.sourceCheckpoint)!.reasonCode).toBe(M.coldStartVariant.reasonCode);
  });

  it("priority: only the pinned checkpoint jumps the subject-first phase", () => {
    const jumped = PIDS.filter((x) => {
      if (x === "persona") return false;
      const st: Record<string, PointStatus> = Object.fromEntries(PIDS.map((p) => [p, "uncertain" as PointStatus]));
      st[x] = "missing";
      return selectPriority(pack.criterion, st) === x;
    });
    expect(jumped).toEqual([M.priorityException.checkpoint]);
  });

  it("mock: fixed statuses per word tier", () => {
    const mid = Array.from({ length: 40 }, (_, i) => ["the", "student", "desk", "light"][i % 4]).join(" ");
    const full = FIXTURES.find((f) => f.id === "F15_long_text")!.text;
    const st = (t: string) => Object.fromEntries(runMockScan(pack, t).assessments.map((a) => [a.pointId, a.status]));
    expect(st(mid)).toEqual(M.mockStatuses.mid);
    expect(st(full)).toEqual(M.mockStatuses.full);
  });

  it("cache key: only the pinned checkpoint's evidence strictness is an ingredient", () => {
    const base = verdictCacheKey(pack.criterion, EN);
    const moved = PIDS.filter((id) => {
      const c = structuredClone(pack.criterion);
      const cp = c.checkpoints.find((x) => x.id === id)!;
      (cp as { evidence_strictness?: { v1_setting: string } }).evidence_strictness = { v1_setting: "probe-changed" };
      return verdictCacheKey(c, EN) !== base;
    });
    expect(moved).toEqual([M.cacheStrictnessCheckpoint]);
  });
});

describe("answer-path membership", () => {
  it("reason codes are the pinned sets (label_domain deliberately absent)", () => {
    expect(Object.fromEntries(Object.entries(ANSWER_REASON_CODES).map(([k, v]) => [k, [...v].sort()]))).toEqual(M.answerReasonCodes);
    expect([...ANSWER_REASON_CODES.problem]).not.toContain("label_domain");
  });

  it("coherence caps exactly the pinned checkpoints, probed through the gates", () => {
    expect(JR.coherence_scope_answer).toEqual(M.coherenceScopeAnswer);
    const draft = EN;
    const frame = { userSpan: S[0], problemSpan: S[1], draftHash: draftHash(draft) };
    const capped = PIDS.filter((x) =>
      applyAnswerGates({
        checkpointId: x,
        ai: { verdict: "satisfied", reason_code: null, frame_link: "different", evidence_role: "unclear", sub_elements: {}, evidence_span: "answer words" },
        answers: [{ id: "current", text: "these are the answer words" }],
        draftText: draft,
        frame,
        rules: JR,
      }).cause === "coherence_mismatch"
    );
    expect(sorted(capped)).toEqual(sorted(M.coherenceScopeAnswer));
  });
});

describe("after step 3: A1's declarations equal the pinned membership, item for item", () => {
  it("every rule's checkpoints", () => {
    expect((JR.distinct_span ?? []).map((d) => [d.dependent, d.base, d.reason_code])).toEqual(M.distinctPairs);
    expect(JR.coherence_scope_scan).toEqual(M.coherenceScopeScan);
    expect(JR.coherence_scope_answer).toEqual(M.coherenceScopeAnswer);
    expect(JR.artifact_policy).toEqual(M.artifactPolicy);
    expect(JR.anchor_gate).toEqual(M.anchorGate);
    expect(JR.dual_role).toEqual({ checkpoint: M.dualRole.checkpoint, disqualifying_role: M.dualRole.disqualifyingRole });
    expect(JR.label_domain).toEqual(M.labelDomain);
    expect(JR.cold_start_variant).toEqual({
      source_checkpoint: M.coldStartVariant.sourceCheckpoint,
      reason_code: M.coldStartVariant.reasonCode,
      target: M.coldStartVariant.target,
    });
    expect(JR.priority_exception).toEqual(M.priorityException);
    expect(JR.evidence_strictness_key).toEqual({ checkpoint: M.cacheStrictnessCheckpoint });
    expect(Object.fromEntries(Object.entries(JR.answer_reason_codes ?? {}).map(([k, v]) => [k, [...v].sort()]))).toEqual(M.answerReasonCodes);
  });

  it("the scan allow-list the pack implies is the pinned one", () => {
    const implied = Object.fromEntries(
      pack.criterion.checkpoints.map((c) => {
        const codes = new Set<string>(c.layer1.anti_signals.map((a) => a.reason_code).filter(Boolean) as string[]);
        for (const x of JR.scan_extra_reason_codes?.[c.id] ?? []) codes.add(x);
        if (JR.artifact_policy?.includes(c.id)) codes.add("artifact_reference");
        return [c.id, [...codes].sort()];
      })
    );
    expect(implied).toEqual(M.scanAllowedReasonCodes);
  });
});
