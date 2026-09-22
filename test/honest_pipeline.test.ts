import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import { resolveRationale } from "@/lib/copy";
import type { AiVerdict } from "@/lib/ai/schema";
import forbidden from "./forbidden_copy_keys.json";
import { PX_FIXTURES } from "./fixtures/px-samples";

/**
 * J1 — the honest-explanation pipeline (CLAUDE.md invariant 8).
 * Every downgrade gate must record its TRUE cause, and copy resolution must
 * route cause-first so no rationale asserts something the pipeline did not
 * detect. A correct status with a false explanation is a defect.
 */

const pack = getContentPack("A1")!;
const criterion = pack.criterion;

// F14-shaped base text: every checkpoint carries enough signal that no L1
// absence gate locks, so the merge gates under test get jurisdiction.
const BASE_TEXT =
  "Chen Hao is a Grade 9 student who walks fifteen minutes to the bus every morning. His schoolbag weighs about nine kilograms on the science-room scale. Because the bag is so heavy, his shoulder hurts in PE and the doctor found a strain. If nothing changes he will have to stop playing basketball this season. I surveyed twelve classmates and nine said their bags hurt their shoulders too.";

const SPANS = {
  persona: "Chen Hao is a Grade 9 student who walks fifteen minutes to the bus every morning",
  problem: "his shoulder hurts in PE and the doctor found a strain",
  context: "His schoolbag weighs about nine kilograms on the science-room scale",
  justification: "If nothing changes he will have to stop playing basketball this season",
  evidence: "I surveyed twelve classmates and nine said their bags hurt their shoulders too",
};

type V = AiVerdict["verdicts"][number];

function ai(
  overrides: Partial<Record<string, Partial<V>>>,
  evidenceRole: AiVerdict["evidence_role"] = "problem_exists",
  projectFrame?: AiVerdict["project_frame"]
): AiVerdict {
  const ids = ["persona", "problem", "context", "justification", "evidence"];
  const verdicts = ids.map((id) => ({
    checkpoint_id: id,
    verdict: "satisfied" as const,
    evidence_span: SPANS[id as keyof typeof SPANS],
    reason_code: null,
    layer1_agreement: true,
    frame_link: "same" as const,
    ...(overrides[id] ?? {}),
  }));
  return {
    criterion_id: "A1",
    verdicts: verdicts as AiVerdict["verdicts"],
    satisfied: [],
    uncertain: [],
    missing: [],
    evidence_role: evidenceRole,
    project_frame: projectFrame ?? {
      user_span: SPANS.persona,
      problem_span: SPANS.problem,
    },
    priority_checkpoint_id: null,
    next_question_id: null,
  };
}

function merge(aiVerdict: AiVerdict, text = BASE_TEXT) {
  return mergeVerdicts({
    pack,
    rules: runRules(criterion, text),
    ai: aiVerdict,
    studentText: text,
    knownStatuses: {},
  });
}

function point(result: ReturnType<typeof merge>, id: string) {
  return result.assessments.find((a) => a.pointId === id)!;
}

describe("merge writes the true downgrade cause", () => {
  it("span verification failure → span_verification_failed + wildcard copy key", () => {
    const r = merge(
      ai({ justification: { evidence_span: "this sentence exists nowhere in the text" } })
    );
    const j = point(r, "justification");
    expect(j.status).toBe("uncertain");
    expect(j.cause).toBe("span_verification_failed");
    expect(j.rationaleKey).toBe("by_cause.*.span_verification_failed");
  });

  it("anchor gate on an unconfirmed problem → anchor_unconfirmed", () => {
    const r = merge(ai({ problem: { verdict: "uncertain", evidence_span: null } }));
    const j = point(r, "justification");
    expect(j.status).toBe("uncertain");
    expect(j.cause).toBe("anchor_unconfirmed");
    expect(j.rationaleKey).toBe("by_cause.justification.anchor_unconfirmed");
  });

  it("anchor gate on a missing problem → anchor_missing", () => {
    const r = merge(ai({ problem: { verdict: "missing", evidence_span: null } }));
    const j = point(r, "justification");
    expect(j.status).toBe("uncertain");
    expect(j.cause).toBe("anchor_missing");
    expect(j.rationaleKey).toBe("by_cause.justification.anchor_missing");
  });

  it("context quoting the persona span → duplicate_span with its own copy row", () => {
    const r = merge(ai({ context: { evidence_span: SPANS.persona } }));
    const c = point(r, "context");
    expect(c.status).toBe("uncertain");
    expect(c.cause).toBe("duplicate_span");
    expect(c.rationaleKey).toBe("by_cause.context.duplicate_span");
  });

  it("justification quoting the problem span → duplicate_span, cause copy outranks the reason code", () => {
    const r = merge(ai({ justification: { evidence_span: SPANS.problem } }));
    const j = point(r, "justification");
    expect(j.status).toBe("uncertain");
    expect(j.cause).toBe("duplicate_span");
    expect(j.reasonCode).toBe("restates_problem");
    // The gate detected IDENTICAL SPANS, not a semantic restatement — so the
    // duplicate_span row (architect ruling, pause ③) must win over
    // restates_problem, whose copy asserts a reading the gate never made.
    expect(j.rationaleKey).toBe("by_cause.justification.duplicate_span");
  });

  it("a model-returned restates_problem can NEVER render its false no-consequence claim", () => {
    // Two exhaustive branches, both verified here:
    //  (a) the text HAS a consequence token → the J1.8 veto drops the code;
    //  (b) it has none → L1's absence gate already locked the point missing,
    //      so the model's code is never consulted at all.
    // The distinct-span path is the only remaining producer of the code, and
    // there cause-first copy renders duplicate_span instead. The string
    // justification.reason_codes.restates_problem is therefore unreachable
    // by construction — recorded for a content ruling, not deleted here
    // (content copy is product voice, ask-first).
    const withConsequence = merge(
      ai({
        justification: {
          verdict: "uncertain",
          evidence_span: null,
          reason_code: "restates_problem",
        },
      })
    );
    const a = point(withConsequence, "justification");
    expect(a.rationaleKey).not.toBe("justification.reason_codes.restates_problem");

    const noConsequence =
      "Grade 8 students in the art room share four sinks. At cleanup time the queue reaches the door and clay dries on the brushes.";
    const withoutConsequence = merge(
      ai({
        persona: { evidence_span: "Grade 8 students in the art room" },
        problem: { evidence_span: "the queue reaches the door and clay dries on the brushes" },
        context: { verdict: "uncertain", evidence_span: null },
        justification: {
          verdict: "uncertain",
          evidence_span: null,
          reason_code: "restates_problem",
        },
        evidence: { verdict: "missing", evidence_span: null },
      }),
      noConsequence
    );
    const b = point(withoutConsequence, "justification");
    expect(b.status).toBe("missing"); // L1 absence lock, model never consulted
    expect(b.rationaleKey).not.toBe("justification.reason_codes.restates_problem");
  });

  it("labelled-field problem span → label_domain honest copy", () => {
    const text =
      "Grade 9 students study at their desks every evening. Frustrations: cannot reach the shelf above the desk without standing up. If nothing changes their notes stay scattered. I asked five classmates and three said the same.";
    const span = "cannot reach the shelf above the desk without standing up";
    const r = merge(
      ai({
        persona: { evidence_span: "Grade 9 students study at their desks every evening" },
        problem: { evidence_span: span },
        context: { verdict: "uncertain", evidence_span: null },
        justification: { verdict: "missing", evidence_span: null },
        evidence: { verdict: "missing", evidence_span: null },
      }),
      text
    );
    const p = point(r, "problem");
    expect(p.status).toBe("uncertain");
    expect(p.cause).toBe("label_domain");
    expect(p.rationaleKey).toBe("by_cause.problem.label_domain");
  });

  it("native model uncertainty on justification → model_uncertain row, never an anchor assertion", () => {
    const r = merge(ai({ justification: { verdict: "uncertain", evidence_span: null } }));
    const j = point(r, "justification");
    expect(j.status).toBe("uncertain");
    expect(j.cause).toBe("model_uncertain");
    expect(j.rationaleKey).toBe("by_cause.justification.model_uncertain");
  });

  it("every checkpoint now has its own model_uncertain row (the 2026-08-07 spec gap)", () => {
    // Before the four rows landed, this resolved persona.uncertain.anchor_na,
    // whose copy asserts the writer described nothing distinguishing — a
    // specific absence the model_uncertain trigger never established.
    const r = merge(ai({ persona: { verdict: "uncertain", evidence_span: null } }));
    const p = point(r, "persona");
    expect(p.cause).toBe("model_uncertain");
    expect(p.rationaleKey).toBe("by_cause.persona.model_uncertain");

    for (const id of ["problem", "context", "evidence"] as const) {
      const one = merge(ai({ [id]: { verdict: "uncertain", evidence_span: null } }));
      expect(point(one, id).rationaleKey, `${id} model_uncertain row`).toBe(
        `by_cause.${id}.model_uncertain`
      );
    }
  });

  it("role1_required: a supports-justification source cannot hold evidence satisfied (J2)", () => {
    const r = merge(ai({}, "supports_justification"));
    const e = point(r, "evidence");
    expect(e.status).toBe("uncertain");
    expect(e.cause).toBe("benefit_source_only");
    expect(e.rationaleKey).toBe("by_cause.evidence.benefit_source_only");
    expect(e.evidenceQuote).toBeNull();
  });

  it("role supports_justification on a native-uncertain evidence → benefit_source_only (J2/FE-R2)", () => {
    const r = merge(
      ai({ evidence: { verdict: "uncertain", evidence_span: null } }, "supports_justification")
    );
    const e = point(r, "evidence");
    expect(e.status).toBe("uncertain");
    expect(e.cause).toBe("benefit_source_only");
    expect(e.rationaleKey).toBe("by_cause.evidence.benefit_source_only");
  });

  it("a role-2 claim plus a missing verdict is a self-contradiction, reconciled to uncertain", () => {
    const r = merge(
      ai(
        { evidence: { verdict: "missing", evidence_span: null } },
        "supports_justification"
      )
    );
    const e = point(r, "evidence");
    // "does not satisfy" must never masquerade as "does not exist"
    expect(e.status).toBe("uncertain");
    expect(e.cause).toBe("benefit_source_only");
    expect(e.rationaleKey).toBe("by_cause.evidence.benefit_source_only");
  });

  it("reconciliation never overrides the L1 absence lock", () => {
    // no digits, no SOURCE_MARKER, no URL → L1 proved no source exists, and a
    // model role claim cannot conjure one into being
    const text =
      "Students in my dorm sit at their desks in the evening and the fixed lamp angle blocks their writing, which hurts their eyes over time and makes reading harder.";
    const r = merge(
      ai(
        {
          persona: { evidence_span: "Students in my dorm sit at their desks in the evening" },
          problem: { evidence_span: "the fixed lamp angle blocks their writing" },
          context: { verdict: "uncertain", evidence_span: null },
          justification: { evidence_span: "hurts their eyes over time and makes reading harder" },
          evidence: { verdict: "missing", evidence_span: null },
        },
        "supports_justification"
      ),
      text
    );
    expect(point(r, "evidence").status).toBe("missing");
  });

  it("role classification never overrides a span verification failure", () => {
    const r = merge(
      ai(
        { evidence: { evidence_span: "sentence that does not exist in the text" } },
        "supports_justification"
      )
    );
    const e = point(r, "evidence");
    expect(e.cause).toBe("span_verification_failed");
  });

  it("problem_exists role leaves a satisfied evidence untouched", () => {
    const r = merge(ai({}));
    const e = point(r, "evidence");
    expect(e.status).toBe("satisfied");
    expect(e.cause).toBeNull();
  });

  it("L1-locked evidence ignores the model's role claim (no source markers exist)", () => {
    // no digits, no SOURCE_MARKER ("study" would match one!), no URL →
    // evidence absence locks at L1
    const text =
      "Students in my dorm sit at their desks in the evening and the fixed lamp angle blocks their writing, which hurts their eyes over time and makes reading harder.";
    const r = merge(
      ai(
        {
          persona: { evidence_span: "Students in my dorm sit at their desks in the evening" },
          problem: { evidence_span: "the fixed lamp angle blocks their writing" },
          context: { verdict: "uncertain", evidence_span: null },
          justification: { evidence_span: "hurts their eyes over time and makes reading harder" },
          evidence: { verdict: "missing", evidence_span: null },
        },
        "supports_justification"
      ),
      text
    );
    const e = point(r, "evidence");
    expect(e.status).toBe("missing");
    expect(e.cause).toBeNull();
  });

  it("L1 vetoes a restates_cause claim the CONSEQUENCE lexicon refutes (F11 class)", () => {
    // BASE_TEXT states a consequence ("his shoulder hurts", "found a strain").
    // The model claiming "you only gave the cause" would render copy asserting
    // no consequence was found — false, and exactly the invariant-8 defect.
    const r = merge(
      ai({
        justification: {
          verdict: "uncertain",
          evidence_span: null,
          reason_code: "restates_cause",
        },
      })
    );
    const j = point(r, "justification");
    expect(j.reasonCode).toBeNull();
    expect(j.cause).toBe("model_uncertain");
    expect(j.rationaleKey).toBe("by_cause.justification.model_uncertain");
  });

  it("the veto covers restates_problem too — its copy also claims no consequence was found", () => {
    const r = merge(
      ai({
        justification: {
          verdict: "uncertain",
          evidence_span: null,
          reason_code: "restates_problem",
        },
      })
    );
    const j = point(r, "justification");
    expect(j.reasonCode).toBeNull();
    expect(j.rationaleKey).toBe("by_cause.justification.model_uncertain");
  });

  // J1.8-b — the same defect through the bare-verdict form. Found by the S2-J
  // step-0 baseline (run 2), where F11's justification came back "missing"
  // with no reason code: nothing for the code-veto to veto, and the
  // model_uncertain fallback is gated on "uncertain", so copy fell through to
  // justification.missing.anchor_satisfied — a sentence denying the very
  // consequence the lexicon had matched.

  it("J1.8-b: a bare missing the CONSEQUENCE lexicon refutes resolves to uncertain", () => {
    const r = merge(
      ai({
        justification: {
          verdict: "missing",
          evidence_span: null,
          reason_code: null,
        },
      })
    );
    const j = point(r, "justification");
    expect(j.status).toBe("uncertain"); // capped — never upgraded to satisfied
    expect(j.cause).toBe("model_uncertain");
    expect(j.evidenceQuote).toBeNull();
    expect(j.rationaleKey).toBe("by_cause.justification.model_uncertain");
  });

  it("J1.8-b also catches the verdict the CODE veto leaves behind", () => {
    // The ordering hazard the architect flagged: run J1.8-b before the code
    // veto and "missing + restates_cause" has its code dropped, then the
    // residual bare missing walks past into the same lying path.
    const r = merge(
      ai({
        justification: {
          verdict: "missing",
          evidence_span: null,
          reason_code: "restates_cause",
        },
      })
    );
    const j = point(r, "justification");
    expect(j.reasonCode).toBeNull();
    expect(j.status).toBe("uncertain");
    expect(j.rationaleKey).toBe("by_cause.justification.model_uncertain");
  });

  it("J1.8-b is narrow: a bare missing with NO consequence token stays missing", () => {
    // The boundary pin. F1/F10-class texts must not be lifted off missing —
    // rules refute a contradicted absence claim, they never prove presence.
    const text =
      "Year 7 students at our school cannot reach the top shelf of the library returns trolley, so books pile up on the floor beside it. This is because the trolley was bought for the staff room and was never sized for children.";
    const r = merge(
      ai({
        persona: { evidence_span: "Year 7 students at our school" },
        problem: {
          evidence_span: "cannot reach the top shelf of the library returns trolley",
        },
        context: { verdict: "uncertain", evidence_span: null },
        justification: {
          verdict: "missing",
          evidence_span: null,
          reason_code: null,
        },
        evidence: { verdict: "missing", evidence_span: null },
      }),
      text
    );
    const j = point(r, "justification");
    expect(j.status).toBe("missing");
    expect(j.cause).toBeNull();
  });

  it("J1.8-b is scoped to justification — no other checkpoint is reconciled", () => {
    // BASE_TEXT has a consequence token, so a rule keyed on the text rather
    // than the checkpoint would lift these too.
    const r = merge(
      ai({
        context: { verdict: "missing", evidence_span: null },
        evidence: { verdict: "missing", evidence_span: null },
      })
    );
    expect(point(r, "context").status).toBe("missing");
    expect(point(r, "evidence").status).toBe("missing");
  });

  it("the veto is narrow: restates_cause stands where no consequence token exists", () => {
    const text =
      "Year 7 students at our school cannot reach the top shelf of the library returns trolley, so books pile up on the floor beside it. This is because the trolley was bought for the staff room and was never sized for children.";
    const r = merge(
      ai({
        persona: { evidence_span: "Year 7 students at our school" },
        problem: { evidence_span: "cannot reach the top shelf of the library returns trolley" },
        context: { verdict: "uncertain", evidence_span: null },
        justification: {
          verdict: "uncertain",
          evidence_span: null,
          reason_code: "restates_cause",
        },
        evidence: { verdict: "missing", evidence_span: null },
      }),
      text
    );
    const j = point(r, "justification");
    expect(j.reasonCode).toBe("restates_cause");
  });

  it("L1-locked missing is a primary verdict: no cause", () => {
    // F13-shaped: no CONSEQUENCE token → justification locks missing at L1.
    const text =
      "My mom's desk is covered with pens and tools she needs for paperwork, and her containers cannot hold them all. In the school library, students queue for seats at lunchtime. A survey of 20 students found 14 wait more than ten minutes for cafeteria food.";
    const r = merge(
      ai({ justification: { verdict: "satisfied", evidence_span: "her containers cannot hold them all" } }),
      text
    );
    const j = point(r, "justification");
    expect(j.status).toBe("missing");
    expect(j.cause).toBeNull();
  });
});

describe("coherence axis (J4)", () => {
  it("frame_link=different downgrades a satisfied context to coherence_mismatch", () => {
    const r = merge(ai({ context: { frame_link: "different" } }));
    const c = point(r, "context");
    expect(c.status).toBe("uncertain");
    expect(c.cause).toBe("coherence_mismatch");
    expect(c.rationaleKey).toBe("by_cause.context.coherence_mismatch");
  });

  it("frame_link=different on a native-uncertain evidence sets the cause without touching status", () => {
    const r = merge(
      ai({ evidence: { verdict: "uncertain", evidence_span: null, frame_link: "different" } })
    );
    const e = point(r, "evidence");
    expect(e.status).toBe("uncertain");
    expect(e.cause).toBe("coherence_mismatch");
  });

  it("persona and problem are never capped by frame_link (no circular capping)", () => {
    const r = merge(
      ai({ persona: { frame_link: "different" }, problem: { frame_link: "different" } })
    );
    expect(point(r, "persona").status).toBe("satisfied");
    expect(point(r, "problem").status).toBe("satisfied");
  });

  it("same and unclear never downgrade", () => {
    const r = merge(ai({ justification: { frame_link: "unclear" } }));
    expect(point(r, "justification").status).toBe("satisfied");
  });

  it("an unverifiable frame span disables all coherence caps", () => {
    const r = merge(
      ai({ context: { frame_link: "different" } }, "problem_exists", {
        user_span: SPANS.persona,
        problem_span: "a fabricated problem span not present in the text",
      })
    );
    expect(point(r, "context").status).toBe("satisfied");
  });

  it("anchor cause outranks coherence when both apply", () => {
    const r = merge(
      ai({
        problem: { verdict: "uncertain", evidence_span: null },
        justification: { frame_link: "different" },
      })
    );
    const j = point(r, "justification");
    expect(j.status).toBe("uncertain");
    expect(j.cause).toBe("anchor_unconfirmed");
  });

  it("a CARRIED point is locked against coherence downgrades (J3② exemption)", () => {
    const r = mergeVerdicts({
      pack,
      rules: runRules(criterion, BASE_TEXT),
      ai: ai({ justification: { frame_link: "different" } }),
      studentText: BASE_TEXT,
      knownStatuses: {},
      previousAssessments: [
        {
          pointId: "justification",
          status: "satisfied",
          evidenceQuote: SPANS.justification,
          evidenceSentence:
            "If nothing changes he will have to stop playing basketball this season.",
          contentVersion: criterion.content_version,
        },
      ],
    });
    const j = point(r, "justification");
    expect(j.status).toBe("satisfied");
    expect(j.source).toBe("carryover");
    expect(j.cause).toBeNull();
    expect(j.evidenceQuote).toBe(SPANS.justification);
  });
});

describe("cause-first copy resolution", () => {
  it("a cause hit outranks a reason code", () => {
    const resolved = resolveRationale(pack.feedback, "en", {
      pointId: "justification",
      status: "uncertain",
      anchorStatus: "satisfied",
      reasonCode: "restates_cause",
      cause: "anchor_unconfirmed",
      coldStart: false,
      coldStartReasonCode: null,
      textHasQuantifiedClaim: false,
    });
    expect(resolved.key).toBe("by_cause.justification.anchor_unconfirmed");
  });

  it("zh resolves the same key as en for every by_cause entry", () => {
    const en = pack.feedback.rationale.en.by_cause ?? {};
    const zh = pack.feedback.rationale.zh.by_cause ?? {};
    const enKeys = Object.keys(en).filter((k) => !k.startsWith("_"));
    const zhKeys = Object.keys(zh).filter((k) => !k.startsWith("_"));
    expect(zhKeys.sort()).toEqual(enKeys.sort());
  });
});

describe("uncertain-anchor copy is unreachable by construction", () => {
  // Every uncertain verdict now carries a cause: a named gate, or
  // model_uncertain as the floor. Cause-keyed copy resolves first and every
  // cause has a row, so the anchor-keyed uncertain branch — the family that
  // asserts a specific absence, including the sentence that told F8's writer
  // they had referred to nobody outside themselves — can no longer be
  // selected. If this test goes red, the topology changed and copy that
  // asserts what the pipeline did not detect is live again.
  const POINTS = ["persona", "problem", "context", "justification", "evidence"] as const;

  it("no checkpoint can resolve an uncertain.anchor_* string, whatever the model says", () => {
    const bad: string[] = [];
    // Sweep every checkpoint x every verdict the model can return x every
    // reason code the pack allows, over two texts: one carrying consequence
    // and source signal, one carrying none.
    const texts = [
      BASE_TEXT,
      "Grade 8 students in the art room share four sinks. At cleanup time the queue reaches the door and clay dries on the brushes.",
    ];
    const reasonCodes = [
      null,
      "solution_as_problem",
      "attribute_wish",
      "context_is_persona_attribute",
      "restates_cause",
      "restates_problem",
      "self_rating",
      "unsourced_claim",
      "artifact_reference",
    ];
    for (const text of texts) {
      for (const p of POINTS) {
        for (const verdict of ["uncertain", "missing"] as const) {
          for (const rc of reasonCodes) {
            for (const role of ["problem_exists", "supports_justification", "unclear"] as const) {
              const r = merge(
                ai({ [p]: { verdict, evidence_span: null, reason_code: rc } }, role),
                text
              );
              const key = point(r, p).rationaleKey;
              if (key && /\.uncertain\.anchor_/.test(key)) {
                bad.push(`${p}/${verdict}/${rc}/${role}: ${key}`);
              }
            }
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("forbidden copy keys (F11 gate plumbing)", () => {
  it("every forbidden key points at real copy (list cannot drift from the pack)", () => {
    for (const key of forbidden.keys) {
      const parts = key.split(".");
      let node: unknown = pack.feedback.rationale.en;
      for (const part of parts) {
        expect(
          node && typeof node === "object" && part in (node as Record<string, unknown>),
          `forbidden key ${key} no longer resolves at segment "${part}"`
        ).toBe(true);
        node = (node as Record<string, unknown>)[part];
      }
      const text = typeof node === "string" ? node : (node as { default: string }).default;
      expect(typeof text).toBe("string");
    }
  });
});

/**
 * Fix round §六 — the merge-layer counterpart of the rules-layer guard.
 *
 * The lexicon does not decide the verdict; it decides WHO decides. While
 * "tired" was absent from CONSEQUENCE, layer 1 proved the justification
 * missing on PX-1, and merge was obliged to keep that lock however the model
 * read the sentence. With the word in place the same model verdict survives —
 * and PX-3, which names no consequence at all, stays locked exactly as before.
 */
describe("§六: who rules on justification is decided by the lexicon", () => {
  const px = (id: string) => PX_FIXTURES.find((f) => f.id.startsWith(id))!.text;

  /**
   * Only the justification claim is under test, so the other three abstain —
   * but the PROBLEM must be satisfied, or the anchor gate caps justification at
   * uncertain before the lexicon ever matters and the guard would be measuring
   * the wrong mechanism.
   */
  function claimsJustification(span: string, frame: { user: string; problem: string }): AiVerdict {
    const ids = ["persona", "problem", "context", "justification", "evidence"];
    const claimed: Record<string, string> = { justification: span, problem: frame.problem };
    return {
      criterion_id: "A1",
      verdicts: ids.map((id) => ({
        checkpoint_id: id,
        verdict: claimed[id] ? ("satisfied" as const) : ("uncertain" as const),
        evidence_span: claimed[id] ?? null,
        reason_code: null,
        layer1_agreement: true,
        frame_link: "same" as const,
      })) as AiVerdict["verdicts"],
      satisfied: [],
      uncertain: [],
      missing: [],
      evidence_role: "problem_exists",
      project_frame: { user_span: frame.user, problem_span: frame.problem },
      priority_checkpoint_id: null,
      next_question_id: null,
    };
  }

  const PX1_SPAN = "their eyes get tired and they make more mistakes in their homework";
  const PX1_FRAME = {
    user: "Students who do homework at their bedroom desk in the evening",
    problem: "cannot see their work clearly",
  };
  const PX3_SPAN = "the light cannot be moved when they switch from writing to reading or drawing";
  const PX3_FRAME = {
    user: "Grade 9 students who study at a bedroom desk in the evening",
    problem: "do not have lighting that suits the way they work",
  };

  it("PX-1: the model's satisfied verdict survives merge — L1 no longer overrules it", () => {
    const text = px("PX-1");
    expect(text).toContain(PX1_SPAN); // the span is the student's own words
    const j = point(merge(claimsJustification(PX1_SPAN, PX1_FRAME), text), "justification");
    expect(j.status).toBe("satisfied");
  });

  it("PX-3: no consequence named, so L1 keeps the lock and the claim is overruled", () => {
    const text = px("PX-3");
    expect(text).toContain(PX3_SPAN);
    const j = point(merge(claimsJustification(PX3_SPAN, PX3_FRAME), text), "justification");
    expect(j.status).toBe("missing");
  });
});
