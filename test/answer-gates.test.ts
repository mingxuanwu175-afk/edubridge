import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import {
  applyAnswerGates,
  ANSWER_CAUSE_PRIORITY,
  reachableAnswerCauses,
} from "@/lib/answer-merge";
import { ANSWER_COPY_TABLE, resolveAnswerRevise } from "@/lib/answer-copy";
import { draftHash, frameIsUsable } from "@/lib/frame";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { FA_DRAFT, FA_FRAME } from "./fixtures/answer-samples";

/**
 * The answer path's deterministic layer, tested without the model — every veto
 * and the cause priority are host decisions, so they must be provable on their
 * own. The FA battle then checks that the model feeds them the right signals.
 */

const pack = getContentPack("A1")!;

const ANSWER = "here is a photo of her messy desk";

function ai(over: Partial<AnswerVerdict> = {}): AnswerVerdict {
  return {
    verdict: "missing",
    reason_code: null,
    frame_link: "unclear",
    evidence_role: "unclear",
    evidence_span: null,
    ...over,
  };
}

function gate(over: Partial<AnswerVerdict>, opts: Partial<{ pointId: string; answer: string; frame: typeof FA_FRAME | null; draft: string }> = {}) {
  return applyAnswerGates({
    checkpointId: opts.pointId ?? "evidence",
    ai: ai(over),
    answer: opts.answer ?? ANSWER,
    draftText: opts.draft ?? FA_DRAFT,
    frame: opts.frame === undefined ? FA_FRAME : opts.frame,
  });
}

describe("frameIsUsable (增补 B limit 2 / 增补 C)", () => {
  it("accepts a verified, current frame", () => {
    expect(frameIsUsable(FA_FRAME, FA_DRAFT)).toBe(true);
  });

  it("rejects a null frame — a degraded scan produces none", () => {
    expect(frameIsUsable(null, FA_DRAFT)).toBe(false);
  });

  it("rejects a frame with no problem span — nothing to be different FROM", () => {
    expect(
      frameIsUsable({ ...FA_FRAME, problemSpan: null }, FA_DRAFT)
    ).toBe(false);
  });

  it("rejects spans that are not verbatim in the draft", () => {
    expect(
      frameIsUsable(
        { ...FA_FRAME, problemSpan: "the desk becomes untidy", draftHash: draftHash(FA_DRAFT) },
        FA_DRAFT
      )
    ).toBe(false);
  });

  it("rejects a STALE frame after the draft was edited (增补 C)", () => {
    const edited = FA_DRAFT + " I want to build a shelf.";
    // The spans are still present verbatim — only the hash catches this.
    expect(edited).toContain(FA_FRAME.problemSpan!);
    expect(frameIsUsable(FA_FRAME, edited)).toBe(false);
  });
});

describe("applyAnswerGates", () => {
  it("grants satisfied only with a verbatim span from the ANSWER", () => {
    const ok = gate({ verdict: "satisfied", evidence_span: "photo of her messy desk" });
    expect(ok.status).toBe("satisfied");
    expect(ok.cause).toBeNull();
  });

  it("a span not found in the answer downgrades, with the honest cause", () => {
    const bad = gate({ verdict: "satisfied", evidence_span: "a span she never wrote" });
    expect(bad.status).toBe("missing");
    expect(bad.cause).toBe("span_verification_failed");
    expect(bad.span).toBeNull();
  });

  it("a span from the DRAFT does not count as one from the answer", () => {
    const bad = gate({ verdict: "satisfied", evidence_span: "one small desk" });
    expect(bad.status).toBe("missing");
    expect(bad.cause).toBe("span_verification_failed");
  });

  it("artifact_reference vetoes satisfied (unlike the scan path, where it only explains)", () => {
    const r = gate({
      verdict: "satisfied",
      reason_code: "artifact_reference",
      evidence_span: "photo of her messy desk",
    });
    expect(r.status).toBe("missing");
    expect(r.cause).toBe("artifact_reference");
  });

  it("coherence outranks artifact when BOTH apply — the ruling, in one assertion", () => {
    const r = gate({ reason_code: "artifact_reference", frame_link: "different" });
    expect(r.applied).toEqual(
      expect.arrayContaining(["coherence_mismatch", "artifact_reference"])
    );
    expect(r.cause).toBe("coherence_mismatch");
  });

  it("span verification outranks coherence", () => {
    const r = gate({
      verdict: "satisfied",
      evidence_span: "never written",
      frame_link: "different",
    });
    expect(r.cause).toBe("span_verification_failed");
  });

  it("coherence is scoped to context/evidence/justification (增补 B limit 1)", () => {
    for (const pointId of ["context", "evidence", "justification"]) {
      expect(gate({ frame_link: "different" }, { pointId }).cause).toBe(
        "coherence_mismatch"
      );
    }
    // persona and problem answers may legitimately REDEFINE the frame; capping
    // the frame's own anchors against themselves is circular.
    for (const pointId of ["persona", "problem"]) {
      expect(gate({ frame_link: "different" }, { pointId }).cause).toBeNull();
    }
  });

  it("no frame → no coherence claim, and no veto (增补 B limit 3)", () => {
    const r = gate(
      { verdict: "satisfied", evidence_span: "photo of her messy desk", frame_link: "different" },
      { frame: null }
    );
    expect(r.status).toBe("satisfied");
    expect(r.cause).toBeNull();
  });

  it("a stale frame is treated as no frame", () => {
    const edited = FA_DRAFT + " I want to build a shelf.";
    const r = gate({ frame_link: "different" }, { draft: edited });
    expect(r.cause).toBeNull();
  });

  it("evidence_role supports_justification vetoes evidence (role1_required)", () => {
    const r = gate({
      verdict: "satisfied",
      evidence_span: "photo of her messy desk",
      evidence_role: "supports_justification",
    });
    expect(r.status).toBe("missing");
    expect(r.cause).toBe("benefit_source_only");
  });

  it("the role policy does not touch other checkpoints", () => {
    const r = gate(
      {
        verdict: "satisfied",
        evidence_span: "photo of her messy desk",
        evidence_role: "supports_justification",
      },
      { pointId: "context" }
    );
    expect(r.status).toBe("satisfied");
  });

  it("a reason code outside the checkpoint's list is discarded, not trusted", () => {
    // artifact_reference is not in persona's list
    const r = gate(
      { verdict: "satisfied", reason_code: "artifact_reference", evidence_span: "photo of her messy desk" },
      { pointId: "persona" }
    );
    expect(r.status).toBe("satisfied");
    expect(r.applied).toEqual([]);
  });

  it("label_domain is not a code this path accepts at all", () => {
    // It names where a difficulty sits inside a DRAFT's persona list — a claim
    // about a structure one answer does not have. Discarded like any other
    // out-of-list code, which is what makes the copy table's "unreachable"
    // declaration true rather than merely asserted.
    const r = gate(
      {
        verdict: "satisfied",
        reason_code: "label_domain",
        evidence_span: "photo of her messy desk",
      },
      { pointId: "problem" }
    );
    expect(r.status).toBe("satisfied");
    expect(r.applied).toEqual([]);
  });

  it("a plain miss carries NO cause — an ordinary absence is not a model failure", () => {
    const r = gate({ verdict: "missing" });
    expect(r.status).toBe("missing");
    expect(r.cause).toBeNull();
  });

  it("the answer-path priority is not the scan-path priority", async () => {
    const { DOWNGRADE_CAUSE_PRIORITY } = await import("@/lib/types");
    expect(ANSWER_CAUSE_PRIORITY).not.toEqual(DOWNGRADE_CAUSE_PRIORITY);
    // the whole point: coherence sits ABOVE artifact here, below it there
    const a = ANSWER_CAUSE_PRIORITY;
    const s = DOWNGRADE_CAUSE_PRIORITY;
    expect(a.indexOf("coherence_mismatch")).toBeLessThan(a.indexOf("artifact_reference"));
    expect(s.indexOf("coherence_mismatch")).toBeGreaterThan(s.indexOf("artifact_reference"));
  });
});

describe("answer copy table completeness (build gate)", () => {
  const ids = pack.criterion.checkpoints.map((c) => c.id);
  const reachable = reachableAnswerCauses(ids);

  it("covers every reachable (checkpoint, cause) pair with an explicit key", () => {
    const missing = reachable
      .filter(({ pointId, cause }) => {
        const e = ANSWER_COPY_TABLE[pointId]?.[cause];
        return !e || "unreachable" in e;
      })
      .map(({ pointId, cause }) => `${pointId}.${cause}`);
    expect(
      missing,
      "a reachable cause with no entry renders the generic absence claim, which contradicts it"
    ).toEqual([]);
  });

  it("every declared key resolves to real copy in BOTH languages", () => {
    const broken: string[] = [];
    for (const [pointId, byCause] of Object.entries(ANSWER_COPY_TABLE)) {
      for (const [cause, entry] of Object.entries(byCause)) {
        if (!entry || "unreachable" in entry) continue;
        for (const lang of ["en", "zh"] as const) {
          const text = pack.feedback.rationale[lang].by_cause?.[entry.key];
          if (typeof text !== "string" || text.length === 0) {
            broken.push(`${lang} ${pointId}.${cause} → ${entry.key}`);
          }
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("every 'unreachable' declaration is TRUE, not just asserted", () => {
    const reachableSet = new Set(
      reachable.map(({ pointId, cause }) => `${pointId}.${cause}`)
    );
    const lying: string[] = [];
    for (const [pointId, byCause] of Object.entries(ANSWER_COPY_TABLE)) {
      for (const [cause, entry] of Object.entries(byCause)) {
        if (entry && "unreachable" in entry && reachableSet.has(`${pointId}.${cause}`)) {
          lying.push(`${pointId}.${cause}`);
        }
      }
    }
    expect(
      lying,
      "declared unreachable but the gate layer can produce it"
    ).toEqual([]);
  });

  it("the table claims nothing about pairs the gates cannot produce", () => {
    // Guards the other direction: a stale entry for a removed gate would look
    // like coverage while covering nothing.
    const reachableSet = new Set(
      reachable.map(({ pointId, cause }) => `${pointId}.${cause}`)
    );
    const stale: string[] = [];
    for (const [pointId, byCause] of Object.entries(ANSWER_COPY_TABLE)) {
      for (const [cause, entry] of Object.entries(byCause)) {
        if (entry && !("unreachable" in entry) && !reachableSet.has(`${pointId}.${cause}`)) {
          stale.push(`${pointId}.${cause}`);
        }
      }
    }
    expect(stale).toEqual([]);
  });

  it("no scan-path row is inherited without being named", () => {
    // The rejected design in one assertion: resolution reads ONLY the table.
    const r = resolveAnswerRevise(pack.feedback, "en", "persona", "model_uncertain");
    expect(r.key).toBeNull();
    expect(r.contradicts).toBe(true);
    // ...even though persona.model_uncertain exists on the scan path.
    expect(pack.feedback.rationale.en.by_cause?.["persona.model_uncertain"]).toBeTruthy();
  });
});

describe("resolveAnswerRevise (invariant 8 on the answer path)", () => {
  it("no cause → the per-checkpoint copy, which is honest for a plain miss", () => {
    const r = resolveAnswerRevise(pack.feedback, "en", "evidence", null);
    expect(r.key).toBeNull();
    expect(r.contradicts).toBe(false);
    expect(r.text).toContain("no checkable source was detected");
  });

  it("coherence names the scan row explicitly (reuse, written down)", () => {
    for (const lang of ["en", "zh"] as const) {
      const r = resolveAnswerRevise(pack.feedback, lang, "evidence", "coherence_mismatch");
      expect(r.key).toBe("by_cause.evidence.coherence_mismatch");
      expect(r.contradicts).toBe(false);
      expect(r.text.length).toBeGreaterThan(0);
    }
  });

  it("benefit_source_only likewise", () => {
    const r = resolveAnswerRevise(pack.feedback, "en", "evidence", "benefit_source_only");
    expect(r.key).toBe("by_cause.evidence.benefit_source_only");
    expect(r.contradicts).toBe(false);
  });

  it("span_verification_failed uses the authored answer-path variant", () => {
    const r = resolveAnswerRevise(
      pack.feedback,
      "en",
      "evidence",
      "span_verification_failed"
    );
    expect(r.key).toBe("by_cause.answer.shared.span_verification_failed");
    expect(r.contradicts).toBe(false);
  });

  it("artifact uses the authored answer-path variant, not the scan row", () => {
    const r = resolveAnswerRevise(pack.feedback, "en", "evidence", "artifact_reference");
    expect(r.key).toBe("by_cause.answer.evidence.artifact_reference");
    // The scan row exists and says "the scanned text" — nothing was scanned.
    expect(r.text).not.toContain("scanned text");
  });
});
