import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { sentenceContaining, sentenceSurvives, carriedPointIds } from "@/lib/carry";
import { verdictCacheKey } from "@/lib/ai/cache";
import { runRules } from "@/lib/rules/engine";
import { mergeVerdicts } from "@/lib/merge";
import type { AiVerdict } from "@/lib/ai/schema";

/**
 * J3 — stability pins. The carry condition is the FULL SENTENCE, unique,
 * version-matched; the bare quote is forgeable by context and never suffices.
 */

const pack = getContentPack("A1")!;
const criterion = pack.criterion;
const CV = criterion.content_version;

const DRAFT =
  "Chen Hao is a Grade 9 student who walks fifteen minutes to the bus every morning. His schoolbag weighs about nine kilograms on the science-room scale. Because the bag is so heavy, his shoulder hurts in PE and the doctor found a strain.";

describe("sentenceContaining", () => {
  it("returns the complete sentence around a span", () => {
    expect(sentenceContaining(DRAFT, "nine kilograms on the science-room scale")).toBe(
      "His schoolbag weighs about nine kilograms on the science-room scale."
    );
  });

  it("returns null when the span crosses a sentence boundary", () => {
    expect(
      sentenceContaining(DRAFT, "every morning. His schoolbag")
    ).toBeNull();
  });
});

describe("sentenceSurvives", () => {
  const sentence = "His schoolbag weighs about nine kilograms on the science-room scale.";

  it("survives verbatim presence", () => {
    expect(sentenceSurvives(sentence, DRAFT)).toBe(true);
  });

  it("dies when the sentence was rewritten around the same quote words", () => {
    const rewritten = DRAFT.replace(
      "His schoolbag weighs about nine kilograms on the science-room scale.",
      "Last term his schoolbag weighed about nine kilograms on the science-room scale, but the new bag fixed it."
    );
    expect(sentenceSurvives(sentence, rewritten)).toBe(false);
  });

  it("dies on ambiguity (the sentence appears twice)", () => {
    expect(sentenceSurvives(sentence, `${DRAFT} ${sentence}`)).toBe(false);
  });
});

describe("carriedPointIds", () => {
  const prev = (over: Partial<Parameters<typeof carriedPointIds>[1] extends (infer T)[] | undefined ? T : never> = {}) => ({
    pointId: "problem",
    status: "satisfied" as const,
    evidenceQuote: "his shoulder hurts in PE",
    evidenceSentence:
      "Because the bag is so heavy, his shoulder hurts in PE and the doctor found a strain.",
    contentVersion: CV,
    ...over,
  });

  it("carries a surviving, version-matched sentence", () => {
    expect(carriedPointIds(criterion, [prev()], DRAFT).has("problem")).toBe(true);
  });

  it("abandons carry on content version mismatch", () => {
    expect(
      carriedPointIds(criterion, [prev({ contentVersion: "1999-01-01" })], DRAFT).has("problem")
    ).toBe(false);
  });

  it("abandons carry with no sentence anchor", () => {
    expect(
      carriedPointIds(criterion, [prev({ evidenceSentence: null })], DRAFT).has("problem")
    ).toBe(false);
  });

  it("never carries a non-satisfied previous status", () => {
    expect(
      carriedPointIds(criterion, [prev({ status: "uncertain" as const })], DRAFT).has("problem")
    ).toBe(false);
  });
});

describe("verdict cache key (J3①)", () => {
  it("same text → same key; different text → different key", () => {
    expect(verdictCacheKey(criterion, DRAFT)).toBe(verdictCacheKey(criterion, DRAFT));
    expect(verdictCacheKey(criterion, DRAFT)).not.toBe(
      verdictCacheKey(criterion, DRAFT + " More.")
    );
  });

  it("newline style and outer whitespace do not change identity", () => {
    expect(verdictCacheKey(criterion, `  ${DRAFT.replace(/\. /g, ".\r\n")}  `)).toBe(
      verdictCacheKey(criterion, DRAFT.replace(/\. /g, ".\n"))
    );
  });
});

describe("merge honors sentence-anchored carry (J3②)", () => {
  function aiAllMissing(): AiVerdict {
    return {
      criterion_id: "A1",
      verdicts: ["persona", "problem", "context", "justification", "evidence"].map(
        (id) => ({
          checkpoint_id: id,
          verdict: "missing" as const,
          evidence_span: null,
          reason_code: null,
          layer1_agreement: true,
          frame_link: "unclear" as const,
        })
      ) as AiVerdict["verdicts"],
      satisfied: [],
      uncertain: [],
      missing: [],
      evidence_role: "unclear",
      project_frame: { user_span: null, problem_span: null },
      priority_checkpoint_id: null,
      next_question_id: null,
      confidence: "high",
    };
  }

  it("a carried point stays satisfied WITH its earned quote, against a fully-missing model", () => {
    const result = mergeVerdicts({
      pack,
      rules: runRules(criterion, DRAFT),
      ai: aiAllMissing(),
      studentText: DRAFT,
      knownStatuses: {},
      previousAssessments: [
        {
          pointId: "problem",
          status: "satisfied",
          evidenceQuote: "his shoulder hurts in PE",
          evidenceSentence:
            "Because the bag is so heavy, his shoulder hurts in PE and the doctor found a strain.",
          contentVersion: CV,
        },
      ],
    });
    const p = result.assessments.find((a) => a.pointId === "problem")!;
    expect(p.status).toBe("satisfied");
    expect(p.source).toBe("carryover");
    expect(p.evidenceQuote).toBe("his shoulder hurts in PE");
    expect(p.cause).toBeNull();
    expect(result.contentVersion).toBe(CV);
  });

  it("an answer-sentence anchor that is not in the draft does NOT carry", () => {
    const result = mergeVerdicts({
      pack,
      rules: runRules(criterion, DRAFT),
      ai: aiAllMissing(),
      studentText: DRAFT,
      knownStatuses: {},
      previousAssessments: [
        {
          pointId: "justification",
          status: "satisfied",
          evidenceQuote: "he could lose his basketball season",
          evidenceSentence: "If nothing changes he could lose his basketball season.",
          contentVersion: CV,
        },
      ],
    });
    const j = result.assessments.find((a) => a.pointId === "justification")!;
    expect(j.status).not.toBe("satisfied");
  });
});
