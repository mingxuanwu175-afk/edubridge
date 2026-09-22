import { describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * X1 — adding a board is content JSON + registration, at the JUDGMENT layer
 * (round 4, step 3g). X1 lives only in test/fixtures/x1-board.ts; it is put
 * into the registry here with a mock, so the REAL /api/answer route serves it.
 */

let answerVerdict: unknown = null;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async () => ({ content: [{ type: "text", text: JSON.stringify(answerVerdict) }], stop_reason: "end_turn", usage: {} }),
      },
    }),
  };
});
vi.mock("@/content/registry", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/content/registry")>();
  const { CriterionSchema, QuestionBankSchema, FeedbackPackSchema } = await import("@/lib/types");
  const fx = await import("./fixtures/x1-board");
  const x1 = {
    criterion: CriterionSchema.parse(fx.X1_CRITERION),
    questions: QuestionBankSchema.parse(fx.X1_QUESTIONS),
    feedback: FeedbackPackSchema.parse(fx.X1_FEEDBACK),
  };
  return { ...orig, getContentPack: (id: string) => (id === "X1" ? x1 : orig.getContentPack(id)) };
});

import { getContentPack, getUiCopy } from "@/content/registry";
import { priorFromScore, runRules } from "@/lib/rules/engine";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildAnswerSystemPrompt, buildAnswerUserPrompt } from "@/lib/ai/answer";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { buildAnswerJsonSchema } from "@/lib/ai/answer-schema";
import { mergeVerdicts } from "@/lib/merge";
import { applyAnswerGates } from "@/lib/answer-merge";
import { buildScanViewModel } from "@/lib/viewmodel";
import { draftHash } from "@/lib/frame";
import { POST } from "@/app/api/answer/route";
import type { AiVerdict } from "@/lib/ai/schema";
import type { DowngradeCause } from "@/lib/types";

const X1 = getContentPack("X1")!;
const A1 = getContentPack("A1")!;
const IDS = ["orbit", "tide", "ember"];
const TEXT =
  "Frustrations: the harbour light fails every evening. The harbour light fails every evening. " +
  "Our keeper counted eleven dark nights in March and wrote them down in the logbook by the stairs.";

// Causes only a judgment_rules rule can produce. X1 declares none, so none may appear.
const RULE_CAUSES: DowngradeCause[] = [
  "duplicate_span", "label_domain", "anchor_missing", "anchor_unconfirmed",
  "coherence_mismatch", "benefit_source_only", "artifact_reference",
];

describe("X1: layer 1 with no families", () => {
  it("every checkpoint is never locked and 'unknown' — the no-family short-circuit bites", () => {
    const r = runRules(X1.criterion, TEXT);
    expect(r.points.map((p) => [p.pointId, p.absent, p.prior, p.reasonCode])).toEqual(
      IDS.map((id) => [id, false, "unknown", null])
    );
    // the trap: the same map WOULD have said likely_absent at score 0
    expect(priorFromScore(0, X1.criterion.checkpoints[0].layer1.presence_prior.map)).toBe("likely_absent");
  });
});

describe("X1: both prompts assemble from its own fragments", () => {
  const A1_SUBS = A1.criterion.checkpoints.flatMap((c) => (c.sub_elements ?? []).map((s) => s.id));
  const scan = buildSystemPrompt(X1.criterion) + "\n" + buildUserPrompt(TEXT, runRules(X1.criterion, TEXT).points.map((p) => ({ pointId: p.pointId, prior: p.prior })));
  const answer =
    buildAnswerSystemPrompt(X1.criterion) + "\n" +
    buildAnswerUserPrompt(X1.criterion.checkpoints[1], [{ id: "current", question: "What is the tide?", text: "the tide" }], TEXT, null);

  it.each([["scan", scan], ["answer", answer]])("%s: no A1 checkpoint id, sub id or example word", (_n, p) => {
    // No A1 id quoted, used as a label, or left as a bare word. Word-bounded,
    // so wire field names (evidence_span, problem_span) are not ids. The one
    // generic English use in the shared skeleton is named, not waved through.
    const GENERIC = ["(with the draft as context)"];
    const stripped = GENERIC.reduce((t, g) => t.split(g).join(""), p);
    expect(p.match(/["'`](persona|problem|context|justification|evidence)["'`]/g)).toBeNull();
    expect(p.match(/(^|\n)\s*(persona|problem|context|justification|evidence)\s*(:|—)/g)).toBeNull();
    expect(stripped.match(/\b(persona|problem|context|justification|evidence)\b/g)).toBeNull();
    for (const s of A1_SUBS) expect(p.includes(s), s).toBe(false);
    expect(p.match(/\b(desk|lamp|bed|mom|bedroom|shadow|grandmother)\b/gi)).toBeNull();
    expect(p).toContain("board X1");
  });

  it("the id union and the entries line are X1's", () => {
    expect(scan).toContain('"checkpoint_id": "orbit" | "tide" | "ember",');
    expect(scan).toContain("exactly three entries");
    expect(scan).toContain('"criterion_id": "X1"');
  });

  it("with no dual-role policy, evidence_role is neither asked for nor in the schema", () => {
    expect(scan).not.toContain('"evidence_role"');
    expect(answer).not.toContain('"evidence_role"');
    expect(JSON.stringify(buildVerdictJsonSchema(X1.criterion))).not.toContain("evidence_role");
    expect(JSON.stringify(buildAnswerJsonSchema(["sub:tide.a"], { evidenceRole: false }))).not.toContain("evidence_role");
    // and A1, which declares one, still is
    expect(JSON.stringify(buildVerdictJsonSchema(A1.criterion))).toContain("evidence_role");
  });
});

describe("X1: schemas build and the packs parse", () => {
  it("scan schema, answer schema, feedback and questions", () => {
    const js = buildVerdictJsonSchema(X1.criterion) as { properties: { verdicts: { items: { properties: { checkpoint_id: { enum: string[] } } } } } };
    expect(js.properties.verdicts.items.properties.checkpoint_id.enum).toEqual(IDS);
    expect(buildVerdictSchema(X1.criterion)).toBeTruthy();
    expect(buildAnswerJsonSchema(["sub:tide.a", "sub:tide.b", "sub:tide.c"])).toBeTruthy();
    expect(X1.feedback.rationale.en.cold_start.orbit).toBe("Orbit is empty.");
    expect(Object.keys(X1.questions.sets)).toEqual(["orbit_set", "tide_set", "ember_set"]);
  });
});

function x1Verdict(): AiVerdict {
  // Built to trip every judgment_rules rule IF it applied: identical spans
  // everywhere (distinct span), a span from a "Frustrations:" field (label
  // domain), a verified frame with frame_link "different" (coherence),
  // artifact_reference codes (artifact), a benefit-only source (dual role),
  // and anchored checkpoints satisfied over an unsatisfied anchor (anchor gate).
  const span = "the harbour light fails every evening";
  const sub = (id: string, n: number) =>
    Object.fromEntries(Array.from({ length: n }, (_, i) => [X1.criterion.checkpoints.find((c) => c.id === id)!.sub_elements![i].id, "present" as const]));
  return {
    criterion_id: "X1",
    verdicts: [
      { checkpoint_id: "orbit", verdict: "uncertain", evidence_span: null, reason_code: "artifact_reference", layer1_agreement: true, frame_link: "different", sub_elements: sub("orbit", 1) },
      { checkpoint_id: "tide", verdict: "satisfied", evidence_span: span, reason_code: "artifact_reference", layer1_agreement: true, frame_link: "different", sub_elements: {} },
      { checkpoint_id: "ember", verdict: "satisfied", evidence_span: span, reason_code: null, layer1_agreement: true, frame_link: "different", sub_elements: {} },
    ],
    project_frame: { user_span: "Our keeper", problem_span: span },
    satisfied: [], uncertain: [], missing: [],
    evidence_role: "supports_justification",
    priority_checkpoint_id: null,
    next_question_id: null,
  } as AiVerdict;
}

describe("X1: merge and the answer gates run, and no judgment rule fires", () => {
  it("scan merge: no rule-produced cause or reason code on any X1 checkpoint", () => {
    const r = mergeVerdicts({ pack: X1, rules: runRules(X1.criterion, TEXT), ai: x1Verdict(), studentText: TEXT, knownStatuses: {} });
    for (const a of r.assessments) {
      expect(RULE_CAUSES, `${a.pointId}: ${a.cause}`).not.toContain(a.cause);
      expect(a.reasonCode, a.pointId).toBeNull();
    }
    expect(r.assessments.find((a) => a.pointId === "tide")!.status).toBe("satisfied");
    expect(r.assessments.find((a) => a.pointId === "ember")!.status).toBe("satisfied");
  });

  it("answer gates: coherence, artifact and dual role stay off; the code is dropped", () => {
    const frame = { userSpan: "Our keeper", problemSpan: "the harbour light fails every evening", draftHash: draftHash(TEXT) };
    const r = applyAnswerGates({
      checkpointId: "tide",
      ai: { verdict: "satisfied", reason_code: "artifact_reference", frame_link: "different", evidence_role: "supports_justification", sub_elements: {}, evidence_span: "eleven dark nights" },
      answers: [{ id: "current", text: "eleven dark nights" }],
      draftText: TEXT,
      frame,
      rules: X1.criterion.judgment_rules,
    });
    expect(r.status).toBe("satisfied");
    expect(r.applied).toEqual([]);
  });
});

describe("X1: elements_unlinked needs at least two halves", () => {
  it("merge: the one-half checkpoint falls to model_uncertain; the three-half one is unlinked", () => {
    const v = x1Verdict();
    v.verdicts[0] = { ...v.verdicts[0], reason_code: null };
    v.verdicts[1] = { ...v.verdicts[1], verdict: "uncertain", evidence_span: null, reason_code: null, sub_elements: { "sub:tide.a": "present", "sub:tide.b": "present", "sub:tide.c": "present" } };
    const r = mergeVerdicts({ pack: X1, rules: runRules(X1.criterion, TEXT), ai: v, studentText: TEXT, knownStatuses: {} });
    expect(r.assessments.find((a) => a.pointId === "orbit")!.cause).toBe("model_uncertain");
    expect(r.assessments.find((a) => a.pointId === "tide")!.cause).toBe("elements_unlinked");

    // view model: no all-lit sentence for one half; three dots render for tide
    const vm = buildScanViewModel(X1, getUiCopy("en"), r, "en");
    const row = (id: string) => vm.rows.find((x) => x.pointId === id)!;
    expect(row("orbit").rationaleAllLit).toBeNull();
    expect(row("tide").rationaleAllLit).toBe("Tide all parts, unjoined.");
    expect(row("tide").subElements).toHaveLength(3);
  });

  it("the real answer route: all lit on a one-half board says nothing about a join; two halves do", async () => {
    const send = async (pointId: string, subs: Record<string, "present">) => {
      answerVerdict = { verdict: "missing", reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: subs, evidence_span: null };
      const q = X1.questions.sets[`${pointId}_set`][0].id;
      const res = await POST(new Request("http://localhost/api/answer", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ criterionId: "X1", pointId, questionId: q, answer: "an answer", draftText: TEXT, boardSubElements: { [pointId]: subs } }),
      }));
      expect(res.status).toBe(200);
      return (await res.json()) as { revisePrompt: { en: string } | null };
    };
    const one = await send("orbit", { "sub:orbit.one": "present" });
    expect(one.revisePrompt!.en).not.toBe("Orbit all parts, unjoined.");
    const two = await send("ember", { "sub:ember.x": "present", "sub:ember.y": "present" });
    expect(two.revisePrompt!.en).toBe("Ember all parts, unjoined.");
  });
});

describe("no A1 checkpoint name is a literal in lib/ or app/ (comments excepted)", () => {
  function files(dir: string): string[] {
    return readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
    });
  }
  it("grep -a equivalent: read as bytes, strip comments, search quoted ids", () => {
    const hits: string[] = [];
    for (const f of [...files("lib"), ...files("app")]) {
      // latin1 = byte-for-byte, the grep -a of this check (cache.ts once held a NUL)
      const src = readFileSync(f, "latin1")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split("\n")
        .map((l) => l.replace(/(^|[^:"'`])\/\/.*$/, "$1"))
        .join("\n");
      const m = src.match(/["'`](persona|problem|context|justification|evidence)["'`]/g);
      if (m) hits.push(`${f}: ${m.join(", ")}`);
    }
    expect(hits).toEqual([]);
  });
});
