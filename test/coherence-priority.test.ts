import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getContentPack, type ContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache, setCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { isMockForced } from "@/lib/env";
import { DOWNGRADE_CAUSE_PRIORITY, DowngradeCauseSchema, type DowngradeCause } from "@/lib/types";
import type { AiVerdict } from "@/lib/ai/schema";
import { FIXTURES } from "./fixtures/student-samples";

/**
 * Fix round step 6 (architect ruling 2026-09-24): the coherence section of
 * merge may overwrite exactly the causes DOWNGRADE_CAUSE_PRIORITY ranks below
 * coherence_mismatch, plus null — no more, no less.
 *
 * Until now the section carried a hand-written list (null / benefit_source_only
 * / model_uncertain) while the table's own comment claimed that "execution
 * order in merge enforces" the ranking. elements_unlinked joined the table on
 * 2026-08-08 and never joined the list, so a context the model had placed in
 * a DIFFERENT project kept elements_unlinked as its cause, and the frame_link
 * the model reported reached neither the gate nor question targeting. Battle
 * B, run 2, F13 — the first of 33 runs in which the model itself returned that
 * context uncertain with both halves present. elements_unlinked needs exactly
 * that, so no earlier run could have shown it.
 *
 * These pins cover the recorded cause. What the row SAYS is decided later, in
 * ChecklistRow: with every half lit it shows the all-lit sentence whatever the
 * cause. On this verdict the fix changes the question the student is asked
 * (A1.context.q01 → A1.context.q02, which targets coherence_mismatch), not
 * the row's sentence.
 *
 * Every pin here drives the real merge. The expected cause is derived from the
 * table by rank alone, never from the code under test.
 */

const pack = getContentPack("A1")!;
const rank = (c: DowngradeCause) => DOWNGRADE_CAUSE_PRIORITY.indexOf(c);
const afterCoherence = (pre: DowngradeCause | null): DowngradeCause =>
  pre !== null && rank(pre) < rank("coherence_mismatch") ? pre : "coherence_mismatch";

afterEach(() => clearVerdictCache());

// ── (a) the real verdict that broke battle B ─────────────────────────────────

describe("(a) battle B, run 2, F13 — the recorded model verdict", () => {
  const RESULT = "test/results/regression-2026-09-22T19-56-17-735Z.json";
  const result = JSON.parse(readFileSync(RESULT, "utf8"));
  const ai = result.rawVerdicts[1]["F13_three_topic_platter"] as AiVerdict;
  const recorded = (result.runs[1] as Array<{ fixtureId: string; statuses: Record<string, string>; causes: Record<string, string | null> }>)
    .find((r) => r.fixtureId === "F13_three_topic_platter")!;
  const f13 = FIXTURES.find((f) => f.id === "F13_three_topic_platter")!;

  it("is the input the battle recorded: context came back elements_unlinked", () => {
    // The record itself, so this pin cannot drift onto a different input.
    expect(recorded.statuses.context).toBe("uncertain");
    expect(recorded.causes.context).toBe("elements_unlinked");
    const ctx = ai.verdicts.find((v) => v.checkpoint_id === "context")!;
    expect(ctx.frame_link).toBe("different");
  });

  it("through mergeVerdicts: context resolves coherence_mismatch, and nothing else moves", () => {
    const r = mergeVerdicts({ pack, rules: runRules(pack.criterion, f13.text), ai, studentText: f13.text, knownStatuses: {} });
    const ctx = r.assessments.find((a) => a.pointId === "context")!;
    expect(ctx.status).toBe("uncertain");
    expect(ctx.cause).toBe("coherence_mismatch");
    expect(ctx.rationaleKey).toBe("by_cause.context.coherence_mismatch");
    for (const a of r.assessments) {
      expect(a.status, `${a.pointId} status`).toBe(recorded.statuses[a.pointId]);
      if (a.pointId !== "context") expect(a.cause, `${a.pointId} cause`).toBe(recorded.causes[a.pointId]);
    }
  });

  it.skipIf(isMockForced())("through runQuickScan, from the verdict cache: the same", async () => {
    setCachedVerdict(verdictCacheKey(pack.criterion, f13.text), ai);
    const r = await runQuickScan({ pack, text: f13.text });
    expect(r.degraded).toBe(false);
    const ctx = r.assessments.find((a) => a.pointId === "context")!;
    expect(ctx.status).toBe("uncertain");
    expect(ctx.cause).toBe("coherence_mismatch");
    expect(ctx.rationaleKey).toBe("by_cause.context.coherence_mismatch");
  });
});

// ── (b) every cause × frame_link "different" ────────────────────────────────

// Constructed: no person in it is real. Every checkpoint carries enough signal
// that layer 1 locks nothing, so each gate below gets jurisdiction.
const TEXT =
  "The user is a Grade 9 student who does homework at the desk in their bedroom. The desk lamp is fixed in one place, so their hand throws a shadow over the page. Every evening after dinner they write under that lamp for two hours. If nothing changes their eyes will get sore and their homework will suffer this term. I asked eight classmates and six said their lamps cast the same shadow.";
// label_domain needs its span inside a card field, so it gets its own text.
const LABEL_TEXT =
  "The user is a Grade 9 student who does homework at the desk in their bedroom. The desk lamp is fixed in one place, so their hand throws a shadow over the page. If nothing changes their eyes will get sore and their homework will suffer this term. I asked eight classmates and six said their lamps cast the same shadow. Frustrations: every evening after dinner they write under that lamp for two hours.";

const SPANS: Record<string, string> = {
  persona: "a Grade 9 student who does homework at the desk in their bedroom",
  problem: "their hand throws a shadow over the page",
  context: "every evening after dinner they write under that lamp for two hours",
  justification: "If nothing changes their eyes will get sore and their homework will suffer this term",
  evidence: "I asked eight classmates and six said their lamps cast the same shadow",
};
const IDS = ["persona", "problem", "context", "justification", "evidence"];
const SUBS: Record<string, string[]> = {
  context: ["sub:context.place", "sub:context.occasion"],
  justification: ["sub:justification.consequence", "sub:justification.linked_to_problem"],
  evidence: ["sub:evidence.checkable_source", "sub:evidence.supports_problem"],
};

type V = AiVerdict["verdicts"][number];
interface Scenario {
  text?: string;
  pack?: ContentPack;
  role?: AiVerdict["evidence_role"];
  /** F11: the pictures sent with the scan, for the picture-evidence gate */
  images?: Parameters<typeof mergeVerdicts>[0]["images"];
  /** the verdict overrides that put this cause on the target */
  verdicts: Partial<Record<string, Partial<V>>>;
}

function build(target: string, s: Scenario, link: "same" | "different"): AiVerdict {
  return {
    criterion_id: "A1",
    verdicts: IDS.map((id) => ({
      checkpoint_id: id,
      verdict: "satisfied" as const,
      evidence_span: SPANS[id],
      reason_code: null,
      layer1_agreement: true,
      frame_link: id === target ? link : ("same" as const),
      ...(s.verdicts[id] ?? {}),
    })) as AiVerdict["verdicts"],
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: s.role ?? "problem_exists",
    project_frame: { user_span: "a Grade 9 student", problem_span: SPANS.problem },
    priority_checkpoint_id: null,
    next_question_id: null,
  };
}

function run(target: string, s: Scenario, link: "same" | "different") {
  const text = s.text ?? TEXT;
  const p = s.pack ?? pack;
  const r = mergeVerdicts({ pack: p, rules: runRules(p.criterion, text), ai: build(target, s, link), studentText: text, knownStatuses: {}, ...(s.images ? { images: s.images } : {}) });
  return r.assessments.find((a) => a.pointId === target)!;
}

const allPresent = (id: string) => Object.fromEntries(SUBS[id].map((k) => [k, "present" as const]));
const labelOnContext: ContentPack = {
  ...pack,
  criterion: {
    ...pack.criterion,
    judgment_rules: { ...pack.criterion.judgment_rules, label_domain: { checkpoint: "context" } },
  },
};

// A1 declares no section_gate (A2 fix round 2, JM); the same real merge is driven
// with one declared, on a draft whose headings put every quote outside the section.
const sectionGateOnA1: ContentPack = {
  ...pack,
  criterion: {
    ...pack.criterion,
    judgment_rules: { ...pack.criterion.judgment_rules, section_gate: { own_parts: ["a2"], other_parts: ["a4"], own_names: ["research plan"], other_names: ["design brief"] } },
  },
};
// The same for the question gate (A2 fix round 3, R49), declared on context here.
const QUESTION_ON_CONTEXT: ContentPack = {
  ...pack,
  criterion: {
    ...pack.criterion,
    judgment_rules: { ...pack.criterion.judgment_rules, question_span_gate: { checkpoints: ["context"], use_markers: ["so i can"] } },
  },
};
// F11: A1 takes no pictures; the same real merge is driven with pictures declared, and a
// verdict that names a picture this scan did not send.
const IMAGES_ON_A1: ContentPack = {
  ...pack,
  criterion: { ...pack.criterion, input_images: { enabled: true, max_images: 6, image_evidence_checkpoints: ["context"] } },
};
const ONE_IMAGE = [{ id: "img1", sha256: "0".repeat(64), origin: { kind: "pasted" as const, index: 1 } }];
// C photo addendum 1: the same, a multi-picture board whose context needs two pictures, and a verdict citing one.
const MULTI_ON_A1: ContentPack = {
  ...pack,
  criterion: {
    ...pack.criterion,
    input_images: { enabled: true, max_images: 10, image_evidence_checkpoints: ["context"], image_evidence: "multi", min_images: { context: 2 } },
  },
};
const QUESTION_TEXT = `${TEXT}\nWhere does my user do their homework?`;
const OUTSIDE_SECTION_TEXT = `Research plan
What I have to find out.

Design brief
${TEXT}`;

/**
 * One way to put each cause on a coherence-scope checkpoint before the
 * coherence section runs. Keyed by cause, so a cause added to the enum without
 * a scenario fails the coverage pin below instead of going untested.
 */
const SCENARIOS: Record<DowngradeCause, Array<{ target: string; s: Scenario }>> = {
  span_verification_failed: ["context", "justification", "evidence"].map((t) => ({
    target: t,
    s: { verdicts: { [t]: { evidence_span: "these words appear nowhere in the draft" } } },
  })),
  // section 7 close-out, item 15: satisfied with no quote at all
  quote_missing: ["context", "justification", "evidence"].map((t) => ({
    target: t,
    s: { verdicts: { [t]: { evidence_span: null } } },
  })),
  artifact_reference: [
    { target: "context", s: { verdicts: { context: { verdict: "uncertain", evidence_span: null, reason_code: "artifact_reference" } } } },
    { target: "evidence", s: { verdicts: { evidence: { verdict: "uncertain", evidence_span: null, reason_code: "artifact_reference" } } } },
  ],
  // A1 declares label_domain on problem, which the coherence scope excludes.
  // The pack's declaration is data (round 4), so the real merge is driven with
  // the same rule declared on context — the only way to reach this row.
  label_domain: [{ target: "context", s: { text: LABEL_TEXT, pack: labelOnContext, verdicts: {} } }],
  outside_own_section: [{ target: "context", s: { text: OUTSIDE_SECTION_TEXT, pack: sectionGateOnA1, verdicts: {} } }],
  image_ref_invalid: [
    { target: "context", s: { pack: IMAGES_ON_A1, images: ONE_IMAGE, verdicts: { context: { evidence_span: null, evidence_image_id: "img2" } as Partial<V> } } },
  ],
  image_count_short: [
    { target: "context", s: { pack: MULTI_ON_A1, images: ONE_IMAGE, verdicts: { context: { evidence_span: null, evidence_image_ids: [{ id: "img1", seen: "A photo of the joint." }] } as Partial<V> } } },
  ],
  question_without_use: [{ target: "context", s: { text: QUESTION_TEXT, pack: QUESTION_ON_CONTEXT, verdicts: { context: { evidence_span: "Where does my user do their homework?" } } } }],
  duplicate_span: [
    { target: "context", s: { verdicts: { context: { evidence_span: SPANS.persona } } } },
    { target: "justification", s: { verdicts: { justification: { evidence_span: SPANS.problem } } } },
  ],
  anchor_missing: [{ target: "justification", s: { verdicts: { problem: { verdict: "missing", evidence_span: null } } } }],
  anchor_unconfirmed: [{ target: "justification", s: { verdicts: { problem: { verdict: "uncertain", evidence_span: null } } } }],
  // The section's own cause cannot be present before it runs: its row is the
  // satisfied case, which the section itself resolves.
  coherence_mismatch: ["context", "justification", "evidence"].map((t) => ({ target: t, s: { verdicts: {} } })),
  benefit_source_only: [{ target: "evidence", s: { role: "supports_justification", verdicts: {} } }],
  elements_unlinked: ["context", "justification", "evidence"].map((t) => ({
    target: t,
    s: { verdicts: { [t]: { verdict: "uncertain", evidence_span: null, sub_elements: allPresent(t) } } },
  })),
  model_uncertain: ["context", "justification", "evidence"].map((t) => ({
    target: t,
    s: { verdicts: { [t]: { verdict: "uncertain", evidence_span: null } } },
  })),
};

describe("(b) every cause × frame_link different resolves as the priority table ranks it", () => {
  it("the table names every cause in the enum exactly once", () => {
    expect(DOWNGRADE_CAUSE_PRIORITY).toHaveLength(new Set(DOWNGRADE_CAUSE_PRIORITY).size);
    expect([...DOWNGRADE_CAUSE_PRIORITY].sort()).toEqual([...DowngradeCauseSchema.options].sort());
  });

  it("every cause in the enum has a scenario", () => {
    for (const c of DowngradeCauseSchema.options) {
      expect(SCENARIOS[c]?.length ?? 0, `no scenario for ${c} — add one`).toBeGreaterThan(0);
    }
  });

  it("layer 1 locks nothing in either text, so every gate has jurisdiction", () => {
    for (const t of [TEXT, LABEL_TEXT]) {
      for (const p of runRules(pack.criterion, t).points) expect(p.absent, p.pointId).toBe(false);
    }
  });

  for (const cause of DowngradeCauseSchema.options) {
    for (const { target, s } of SCENARIOS[cause]) {
      const pre = cause === "coherence_mismatch" ? null : cause;
      it(`${cause} on ${target}: precondition holds, then resolves ${afterCoherence(pre)}`, () => {
        // Precondition, measured: with the frame intact the scenario really
        // does put this cause on the target. A scenario that silently landed
        // on another cause would make the assertion below prove nothing.
        const same = run(target, s, "same");
        expect(same.cause, "precondition").toBe(pre);
        const diff = run(target, s, "different");
        expect(diff.cause).toBe(afterCoherence(pre));
        // the section never lifts a verdict, and never sinks one below uncertain
        expect(diff.status).toBe("uncertain");
      });
    }
  }
});
