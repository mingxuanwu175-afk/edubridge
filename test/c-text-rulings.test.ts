import { describe, expect, it } from "vitest";

/**
 * The architect's rulings of 2026-11-26 on the first C2, C3, C5 text exams (items 1-6 of the
 * reply to the diagnosis). Each pin was red on the code before its change and each has a
 * control that stands:
 *   ① a definition (what the judge reads) says the same as its satisfied_test_en, C packs
 *   ② C3 works_as_intended: missing with one of its own dots present is uncertain (existing rule)
 *   ③ C3 followed_plan: an answer whose quote is the draft's own text from another part is refused
 *   (④, the function list, was withdrawn after the second battle: architect, 2026-11-26)
 *   ⑥ C2 skills_used: missing with the reason non_technical_skill is uncertain, so its line shows
 */

import { getStagedContentPack, getContentPack, type ContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { runRules } from "@/lib/rules/engine";
import { applyAnswerGates, answerGateExtras } from "@/lib/answer-merge";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";

const pack = (id: string) => (getContentPack(id) ?? getStagedContentPack(id))!;
const C2 = pack("C2");
const C3 = pack("C3");
const C5 = pack("C5");
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

describe("① every C definition says what its satisfied_test_en says", () => {
  for (const p of [C2, C3, C5]) {
    for (const cp of p.criterion.checkpoints) {
      it(`${p.criterion.criterion_id}.${cp.id}`, () => {
        const body = cp.definition.replace(new RegExp(`^${cp.id} — `), "");
        expect(body).not.toBe(cp.definition); // the prefix was there and came off
        expect(norm(body)).toBe(norm(cp.satisfied_test_en));
      });
    }
  }
});

type Cell = { verdict: "satisfied" | "uncertain" | "missing"; reason?: string | null; dots?: Record<string, "present" | "absent" | "unclear"> };
function scan(p: ContentPack, text: string, cells: Record<string, Cell>) {
  const ai = {
    criterion_id: p.criterion.criterion_id,
    verdicts: p.criterion.checkpoints.map((c) => ({
      checkpoint_id: c.id,
      verdict: cells[c.id]?.verdict ?? "missing",
      evidence_span: null,
      reason_code: cells[c.id]?.reason ?? null,
      layer1_agreement: true,
      frame_link: "unclear" as const,
      sub_elements: cells[c.id]?.dots ?? Object.fromEntries((c.sub_elements ?? []).map((s) => [s.id, "absent" as const])),
    })),
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: "unclear",
    project_frame: { user_span: null, problem_span: null },
    priority_checkpoint_id: null,
    next_question_id: null,
  } as unknown as AiVerdict;
  const r = mergeVerdicts({ pack: p, rules: runRules(p.criterion, text), ai, studentText: text, knownStatuses: {} });
  return (id: string) => r.assessments.find((a) => a.pointId === id)!;
}

const C3_DRAFT =
  "Final product\nThe shoe rack is meant to hold six pairs of shoes and fold flat against the wall when it is not in use. It is painted blue and has two shelves.";

describe("② C3 works_as_intended: missing with a dot present is uncertain", () => {
  it("missing, intended present, shown_working absent → uncertain (model_uncertain)", () => {
    const row = scan(C3, C3_DRAFT, {
      works_as_intended: { verdict: "missing", dots: { "sub:works_as_intended.intended": "present", "sub:works_as_intended.shown_working": "absent" } },
    })("works_as_intended");
    expect(row.status).toBe("uncertain");
    expect(row.cause).toBe("model_uncertain");
  });
  it("control: missing with every dot absent stays missing", () => {
    expect(scan(C3, C3_DRAFT, { works_as_intended: { verdict: "missing" } })("works_as_intended").status).toBe("missing");
  });
  it("control: followed_plan is not declared and stays missing", () => {
    const row = scan(C3, C3_DRAFT, { followed_plan: { verdict: "missing", dots: { "sub:followed_plan.record": "present" } } })("followed_plan");
    expect(row.status).toBe("missing");
  });
});

const C2_DRAFT = "Technical skills\nI used teamwork and time management to finish on time, and I was creative when I chose the colours.";

describe("⑥ C2 skills_used: missing with non_technical_skill is uncertain and shows its line", () => {
  it("missing + non_technical_skill → uncertain, reason line shown, not the cold-start line", () => {
    const row = scan(C2, C2_DRAFT, { skills_used: { verdict: "missing", reason: "non_technical_skill" } })("skills_used");
    expect(row.status).toBe("uncertain");
    expect(row.reasonCode).toBe("non_technical_skill");
    expect(row.rationaleKey).toBe("skills_used.reason_codes.non_technical_skill");
  });
  it("control: a true missing (no technique, no reason) stays missing", () => {
    expect(scan(C2, "Technical skills\nI have not written this part yet, I will add it next lesson.", { skills_used: { verdict: "missing" } })("skills_used").status).toBe("missing");
  });
  it("control: missing with another reason (plan_not_making) stays missing", () => {
    expect(scan(C2, C2_DRAFT, { skills_used: { verdict: "missing", reason: "plan_not_making" } })("skills_used").status).toBe("missing");
  });
  it("control: making_evidence is not declared", () => {
    expect(scan(C2, C2_DRAFT, { making_evidence: { verdict: "missing", reason: "non_technical_skill" } })("making_evidence").status).toBe("missing");
  });
});

function answer(p: ContentPack, cp: string, span: string, answerText: string, draft: string) {
  const ai = {
    verdict: "satisfied",
    reason_code: null,
    frame_link: "unclear",
    evidence_role: "unclear",
    sub_elements: Object.fromEntries((p.criterion.checkpoints.find((c) => c.id === cp)!.sub_elements ?? []).map((s) => [s.id, "present"])),
    evidence_span: span,
  } as unknown as AnswerVerdict;
  return applyAnswerGates({
    checkpointId: cp,
    ai,
    answers: [{ id: "current", text: answerText }],
    draftText: draft,
    frame: null,
    rules: p.criterion.judgment_rules,
    ...answerGateExtras(p.criterion, cp),
  });
}

const PLAN = "1. Cut the two arms (Lesson 1). 2. Drill the bolt hole for the clamp (Lesson 2). 3. Glue on the felt pads (Lesson 3). 4. Varnish (Lesson 4).";
const HOLDER_DRAFT = `Project\nA wooden headphone holder that clamps onto the edge of a classroom desk.\nC i: Plan\n${PLAN}\nFinal product\nThe holder is meant to clamp onto a desk edge without tools and hold two pairs of headphones.\nProduction log\nI have not written this part yet.`;

describe("③ C3 followed_plan: the draft's own plan pasted again is refused", () => {
  it("the answer is the C i plan word for word → missing", () => {
    expect(answer(C3, "followed_plan", PLAN, PLAN, HOLDER_DRAFT).status).toBe("missing");
  });
  it("control: a record not in the draft stands", () => {
    const rec = "Lesson 1 I cut the two arms, lesson 2 I drilled the bolt hole, lesson 3 I glued the felt pads and lesson 4 I varnished it, and then it was finished.";
    expect(answer(C3, "followed_plan", rec, rec, HOLDER_DRAFT).status).toBe("satisfied");
  });
  it("control: a record already in the draft's own part (the production log) stands", () => {
    const rec = "Lesson 1 I cut the two arms and lesson 4 I varnished it, so it was finished.";
    const draft = HOLDER_DRAFT.replace("I have not written this part yet.", rec);
    expect(answer(C3, "followed_plan", rec, rec, draft).status).toBe("satisfied");
  });
  it("control: on works_as_intended the echo gate does not run", () => {
    expect(answer(C3, "works_as_intended", PLAN, PLAN, HOLDER_DRAFT).status).toBe("satisfied");
  });
});

describe("the extras are the pack's, for the route and the battle runner alike", () => {
  it("C3 followed_plan carries the echo gate; works_as_intended nothing", () => {
    expect(answerGateExtras(C3.criterion, "followed_plan")).toMatchObject({ draftEchoGate: true });
    expect(answerGateExtras(C3.criterion, "works_as_intended")).toEqual({});
  });
  it("C5 and C2 carry their image-only settings; B2 carries nothing", () => {
    expect(answerGateExtras(C5.criterion, "details")).toMatchObject({ imageOnly: true });
    expect(answerGateExtras(C2.criterion, "making_evidence").imageOnlyDots).toEqual(["sub:making_evidence.process_image"]);
    expect(answerGateExtras(getContentPack("B2")!.criterion, getContentPack("B2")!.criterion.checkpoints[0].id)).toEqual({});
  });
});
