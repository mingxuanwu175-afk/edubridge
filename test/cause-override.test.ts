import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, type ContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { causeRank, mayOverwrite } from "@/lib/cause-priority";
import { DOWNGRADE_CAUSE_PRIORITY, DowngradeCauseSchema, type DowngradeCause } from "@/lib/types";
import type { AiVerdict } from "@/lib/ai/schema";
import { ANSWER_CAUSE_PRIORITY, pickAnswerCause, type AnswerCause } from "@/lib/answer-merge";

/**
 * Fix round 2, item 2 — every cause override in lib/merge.ts goes through one
 * rule derived from DOWNGRADE_CAUSE_PRIORITY (lib/cause-priority.ts).
 *
 * The fix-round-1 audit (docs/fixround_closing_report.md §4) found, at 692da06:
 *   L251  elements_unlinked refused to replace the lower model_uncertain (J1.8-b)
 *   L289  dual-role, missing branch: no check, overwrote the higher artifact_reference
 *   L293  dual-role, uncertain branch: its list missed elements_unlinked
 *   L233  artifact_reference refused to replace the lower model_uncertain
 *         (unreachable with A1; reached here through a pack variant)
 * Each is pinned below through the real merge, and each pin was run against the
 * old code first.
 */

const pack = getContentPack("A1")!;
const TEXT =
  "The user is a Grade 9 student who does homework at the desk in their bedroom. The desk lamp is fixed in one place, so their hand throws a shadow over the page. Every evening after dinner they write under that lamp for two hours. If nothing changes their eyes will get sore and their homework will suffer this term. I asked eight classmates and six said their lamps cast the same shadow.";
const SPANS: Record<string, string> = {
  persona: "a Grade 9 student who does homework at the desk in their bedroom",
  problem: "their hand throws a shadow over the page",
  context: "every evening after dinner they write under that lamp for two hours",
  justification: "If nothing changes their eyes will get sore and their homework will suffer this term",
  evidence: "I asked eight classmates and six said their lamps cast the same shadow",
};
type V = AiVerdict["verdicts"][number];
function merge(over: Partial<Record<string, Partial<V>>>, role: AiVerdict["evidence_role"] = "problem_exists", p: ContentPack = pack) {
  const ai = {
    criterion_id: "A1",
    verdicts: ["persona", "problem", "context", "justification", "evidence"].map((id) => ({
      checkpoint_id: id, verdict: "satisfied", evidence_span: SPANS[id], reason_code: null,
      layer1_agreement: true, frame_link: "same", ...(over[id] ?? {}),
    })),
    satisfied: [], uncertain: [], missing: [], evidence_role: role,
    project_frame: { user_span: "a Grade 9 student", problem_span: SPANS.problem },
    priority_checkpoint_id: null, next_question_id: null,
  } as unknown as AiVerdict;
  return mergeVerdicts({ pack: p, rules: runRules(p.criterion, TEXT), ai, studentText: TEXT, knownStatuses: {} });
}
const cell = (r: ReturnType<typeof merge>, id: string) => {
  const a = r.assessments.find((x) => x.pointId === id)!;
  return { status: a.status, cause: a.cause };
};

describe("the rule itself: exhaustive over the table", () => {
  const causes = DowngradeCauseSchema.options as readonly DowngradeCause[];
  it("the table names every cause exactly once", () => {
    expect([...DOWNGRADE_CAUSE_PRIORITY].sort()).toEqual([...causes].sort());
    expect(new Set(DOWNGRADE_CAUSE_PRIORITY).size).toBe(DOWNGRADE_CAUSE_PRIORITY.length);
  });
  it("every pair: a cause replaces nothing, or only what the table ranks below it", () => {
    for (const incoming of causes) {
      expect(mayOverwrite(null, incoming), `null <- ${incoming}`).toBe(true);
      for (const existing of causes) {
        const expected = DOWNGRADE_CAUSE_PRIORITY.indexOf(incoming) < DOWNGRADE_CAUSE_PRIORITY.indexOf(existing);
        expect(mayOverwrite(existing, incoming), `${existing} <- ${incoming}`).toBe(expected);
      }
    }
  });
  it("a cause the table does not name is an error, never a silent rank", () => {
    expect(() => causeRank("no_such_cause" as DowngradeCause)).toThrow(/not in DOWNGRADE_CAUSE_PRIORITY/);
  });
});

describe("every cause assignment in merge.ts asks the rule first", () => {
  it("each 'cause = \"X\"' write is guarded by its own mayOverwrite(…, \"X\")", () => {
    // Character level, not a window of lines: the NEAREST guard before a write
    // must name the same cause, and no other cause write may sit between them.
    // A 12-line window let one branch borrow its neighbour's guard (found by
    // the item-2 review: un-guarding the dual-role uncertain branch passed).
    const src = readFileSync("lib/merge.ts", "utf8").replace(/\r\n/g, "\n");
    // a ternary write would put two causes under one guard; there must be none
    expect(src).not.toMatch(/(?:\b|\.)cause =\s*[^;"]*\?/);
    const writes = [...src.matchAll(/(?:\b|\.)cause = "([a-z_]+)"/g)].map((m) => ({ at: m.index!, cause: m[1] }));
    const guards = [...src.matchAll(/mayOverwrite\([^)]*"([a-z_]+)"\)/g)].map((m) => ({ at: m.index!, cause: m[1] }));
    expect(writes.length).toBeGreaterThanOrEqual(12);
    const line = (at: number) => src.slice(0, at).split("\n").length;
    const bad = writes.filter((w) => {
      const g = guards.filter((x) => x.at < w.at).at(-1);
      if (!g || g.cause !== w.cause) return true;
      return writes.some((o) => o !== w && o.at > g.at && o.at < w.at);
    });
    expect(bad.map((w) => `line ${line(w.at)}: ${w.cause}`)).toEqual([]);
  });
});

describe("the four sites the audit found, through the real merge", () => {
  it("L293 · dual role, uncertain evidence with every half present: benefit_source_only outranks elements_unlinked", () => {
    const r = merge(
      { evidence: { verdict: "uncertain", evidence_span: null, sub_elements: { "sub:evidence.checkable_source": "present", "sub:evidence.supports_problem": "present" } } },
      "supports_justification"
    );
    expect(cell(r, "evidence")).toEqual({ status: "uncertain", cause: "benefit_source_only" });
  });

  it("L289 · dual role, missing evidence flagged artifact_reference: uncertain, and artifact_reference stands", () => {
    const r = merge({ evidence: { verdict: "missing", evidence_span: null, reason_code: "artifact_reference" } }, "supports_justification");
    expect(cell(r, "evidence")).toEqual({ status: "uncertain", cause: "artifact_reference" });
  });

  it("L251 · justification missing with both halves present and a consequence named: elements_unlinked outranks J1.8-b's model_uncertain", () => {
    const r = merge({
      justification: {
        verdict: "missing",
        evidence_span: null,
        sub_elements: { "sub:justification.consequence": "present", "sub:justification.linked_to_problem": "present" },
      },
    });
    expect(cell(r, "justification")).toEqual({ status: "uncertain", cause: "elements_unlinked" });
  });

  it("L233 · (a pack that lets justification carry artifact_reference) artifact_reference outranks J1.8-b's model_uncertain", () => {
    const variant: ContentPack = {
      ...pack,
      criterion: {
        ...pack.criterion,
        judgment_rules: { ...pack.criterion.judgment_rules, artifact_policy: [...(pack.criterion.judgment_rules.artifact_policy ?? []), "justification"] },
      },
    };
    const r = merge({ justification: { verdict: "missing", evidence_span: null, reason_code: "artifact_reference" } }, "problem_exists", variant);
    expect(cell(r, "justification")).toEqual({ status: "uncertain", cause: "artifact_reference" });
  });

  it("L289 with a coherence finding on the same row: artifact_reference stands, where coherence_mismatch used to win", () => {
    // The fourth transition the item-2 review found. Before, the unguarded
    // missing branch wrote benefit_source_only over artifact_reference, and the
    // coherence section then overwrote that. The scan-path table ranks
    // artifact_reference (a factual gate) above coherence_mismatch, and the
    // uncertain sibling already ended at artifact_reference; now both do.
    const off = { frame_link: "different" as const };
    const missing = merge({ evidence: { verdict: "missing", evidence_span: null, reason_code: "artifact_reference", ...off } }, "supports_justification");
    expect(cell(missing, "evidence")).toEqual({ status: "uncertain", cause: "artifact_reference" });
    const uncertain = merge({ evidence: { verdict: "uncertain", evidence_span: null, reason_code: "artifact_reference", ...off } }, "supports_justification");
    expect(cell(uncertain, "evidence")).toEqual({ status: "uncertain", cause: "artifact_reference" });
    // without the artifact flag, coherence still wins over benefit_source_only
    const plain = merge({ evidence: { verdict: "missing", evidence_span: null, ...off } }, "supports_justification");
    expect(cell(plain, "evidence")).toEqual({ status: "uncertain", cause: "coherence_mismatch" });
  });

  it("controls that must not move: a missing evidence with no artifact still reconciles to benefit_source_only; J1.8-b alone stays model_uncertain", () => {
    expect(cell(merge({ evidence: { verdict: "missing", evidence_span: null } }, "supports_justification"), "evidence")).toEqual({ status: "uncertain", cause: "benefit_source_only" });
    expect(cell(merge({ justification: { verdict: "missing", evidence_span: null } }), "justification")).toEqual({ status: "uncertain", cause: "model_uncertain" });
  });
});

describe("the answer path: a cause outside its table is never silently null", () => {
  it("every subset of the table resolves to its first member in table order; the empty set to null", () => {
    const table = ANSWER_CAUSE_PRIORITY;
    for (let mask = 0; mask < 1 << table.length; mask++) {
      const subset = table.filter((_, i) => mask & (1 << i));
      // order of recording must not matter, only the table's
      const expected = subset.length === 0 ? null : subset[0];
      expect(pickAnswerCause(subset), subset.join(",")).toBe(expected);
      expect(pickAnswerCause([...subset].reverse()), `reversed ${subset.join(",")}`).toBe(expected);
    }
  });

  it("a cause the table does not name throws (the route degrades) instead of becoming null", () => {
    // under the old `.find(...) ?? null` this came out null, and null renders
    // the plain absence sentence
    for (const c of DOWNGRADE_CAUSE_PRIORITY.filter((x) => !(ANSWER_CAUSE_PRIORITY as readonly string[]).includes(x))) {
      expect(() => pickAnswerCause([c as AnswerCause]), c).toThrow(/not in ANSWER_CAUSE_PRIORITY/);
      expect(() => pickAnswerCause(["coherence_mismatch", c as AnswerCause]), c).toThrow(/not in ANSWER_CAUSE_PRIORITY/);
    }
  });

  it("the type refuses a gate recording such a cause", () => {
    const applied: AnswerCause[] = [];
    // @ts-expect-error elements_unlinked is not in the answer table
    applied.push("elements_unlinked");
    expect(applied).toHaveLength(1);
  });
});
