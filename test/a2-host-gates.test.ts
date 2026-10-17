import { beforeAll, describe, expect, it, vi } from "vitest";

/**
 * A2 addendum 7 (product owner, 2026-10-18: the two gates typed in the
 * builder chat): two host gates on the A2 answer path, after battle 4 broke.
 *
 *   gate 6 · column names only: on `priority`, answers that are nothing but
 *            the template's column names and rank words cannot be satisfied
 *            (A2-FA89, "Materials: high. Function: medium. User: low.",
 *            satisfied three runs out of three).
 *   gate 7 · the one dot of a missed checkpoint: a missing verdict cannot
 *            light the only dot of `questions`, `purpose` or `priority`
 *            (A2-FA05, A2-FA11, A2-FA04: missing, as expected, with the dot
 *            lit, so the hint never came).
 *
 * Every blocking case here carries its control: the same input with that
 * gate's rule taken out of the pack comes back the other way, so the case
 * proves the gate is what decides it, not some other gate.
 */

type Kind = "judge" | "hint";
const replies: Record<Kind, unknown[]> = { judge: [], hint: [] };
const calls: Kind[] = [];
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          const schema = ((params.output_config as { format?: { schema?: { properties?: Record<string, unknown> } } })?.format?.schema ?? {});
          const kind: Kind = "verdict" in (schema.properties ?? {}) ? "judge" : "hint";
          calls.push(kind);
          const v = replies[kind].shift();
          if (v === undefined) throw new Error(`a2-host-gates: no ${kind} reply queued`);
          return { content: [{ type: "text", text: JSON.stringify(v) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack } from "@/content/registry";
import { applyAnswerGates, clearOnMiss, columnNamesOnly } from "@/lib/answer-merge";
import { clearOfficialHintCache } from "@/lib/ai/answer-hint";
import { POST as answerPOST } from "@/app/api/answer/route";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import type { JudgmentRules } from "@/lib/types";
import { A2_ANSWER_FIXTURES, A2_FA_DRAFT } from "./fixtures/a2-answer-samples";
import { a2AnswerRequest } from "./helpers/a2-answer-request";

const A2 = getContentPack("A2")!.criterion;
const A1 = getContentPack("A1")!.criterion;
const RULES = A2.judgment_rules;
const WITHOUT_COLUMN_GATE: JudgmentRules = { ...RULES, answer_column_name_gate: undefined };
const WITHOUT_MISS_CLEARS: JudgmentRules = { ...RULES, answer_miss_clears: undefined };
const ORDER = "sub:priority.order";
const TWO_THINGS = "sub:questions.two_unknowns";
const USE = "sub:purpose.use_for_solution";
const METHOD = "sub:primary.method";
const WHAT_OR_WHO = "sub:primary.what_or_who";

const fx = (prefix: string) => A2_ANSWER_FIXTURES.find((f) => f.id.startsWith(`${prefix}_`))!;

const verdict = (p: Partial<AnswerVerdict>): AnswerVerdict => ({
  verdict: "missing",
  reason_code: null,
  frame_link: "unclear",
  evidence_role: "unclear",
  sub_elements: {},
  evidence_span: null,
  ...p,
});

/** The judge granting `priority`, quoting the newest answer whole, the order dot lit (A2-FA89's shape). */
function granted(answers: string[], rules: JudgmentRules = RULES, checkpointId = "priority", dot = ORDER) {
  return applyAnswerGates({
    checkpointId,
    ai: verdict({ verdict: "satisfied", evidence_span: answers[answers.length - 1], sub_elements: { [dot]: "present" } }),
    answers: answers.map((text, i) => ({ id: i === answers.length - 1 ? "current" : `prior:${i}`, text })),
    draftText: A2_FA_DRAFT,
    frame: null,
    rules,
  });
}

/** The judge refusing a checkpoint with the given dots reported. */
function refused(checkpointId: string, subs: Record<string, "present" | "absent" | "unclear">, rules: JudgmentRules = RULES) {
  return applyAnswerGates({
    checkpointId,
    ai: verdict({ sub_elements: subs }),
    answers: [{ id: "current", text: "I don't know how hot the lamp head gets after an hour." }],
    draftText: A2_FA_DRAFT,
    frame: null,
    rules,
  });
}

beforeAll(() => {
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.MOCK_MODE;
});

describe("A2 addendum 7, gate 6: column names only (priority)", () => {
  it("A2-FA89's answer is not satisfied: no cause, the order dot dark; without the gate it would be", () => {
    const answer = fx("A2-FA89").answer;
    expect(answer).toBe("Materials: high. Function: medium. User: low.");
    const a = granted([answer]);
    expect(a.status).toBe("missing");
    expect(a.cause).toBeNull();
    expect(a.applied).toEqual([]);
    expect(a.hostGates).toEqual({ columnNamesOnly: true, clearedOnMiss: [ORDER] });
    expect(a.subElements[ORDER]).toBe("absent");
    // control
    const c = granted([answer], WITHOUT_COLUMN_GATE);
    expect(c.status).toBe("satisfied");
    expect(c.hostGates?.columnNamesOnly).toBe(false);
  });

  it("the Chinese column names with levels are refused: 材料：高。功能：中。用户：低。", () => {
    const answer = "材料：高。功能：中。用户：低。";
    expect(granted([answer]).status).toBe("missing");
    expect(granted([answer], WITHOUT_COLUMN_GATE).status).toBe("satisfied");
  });

  it("an order put on column names is refused: \"Materials first, then Function.\", and with symbols or full-width numbers", () => {
    for (const answer of ["Materials first, then Function.", "Materials > Function > User", "１. Materials ２. Function ３. User", "使用者最重要，然后是材料"]) {
      expect(granted([answer]).status, answer).toBe("missing");
      expect(granted([answer], WITHOUT_COLUMN_GATE).status, answer).toBe("satisfied");
    }
  });

  it("two answers that are both column names only are refused", () => {
    const answers = ["Materials: high.", "Function is next, User is last."];
    expect(granted(answers).status).toBe("missing");
    expect(granted(answers, WITHOUT_COLUMN_GATE).status).toBe("satisfied");
  });

  it("a research item of the student's own is not this gate's business: \"Shadow test: high. Materials: low.\"", () => {
    const a = granted(["Shadow test: high. Materials: low."]);
    expect(a.status).toBe("satisfied");
    expect(a.hostGates).toEqual({ columnNamesOnly: false, clearedOnMiss: [] });
  });

  it("one answer with a real research item and one with column names only: not refused, in either order", () => {
    const real = "The shadow test comes before the survey.";
    const columns = "Materials: high. Function: medium. User: low.";
    expect(granted([columns, real]).status).toBe("satisfied");
    expect(granted([real, columns]).status).toBe("satisfied");
  });

  it("rank words with no column name are not refused (a column must be named)", () => {
    expect(granted(["High, then medium, then low."]).status).toBe("satisfied");
  });

  it("only priority: the same answer on purpose is the judge's to decide", () => {
    expect(granted(["Materials: high. Function: medium. User: low."], RULES, "purpose", USE).status).toBe("satisfied");
  });

  it("columnNamesOnly takes English words whole, never inside a longer word", () => {
    const gate = RULES.answer_column_name_gate!;
    expect(columnNamesOnly([{ id: "current", text: "Users first" }], gate)).toBe(true);
    expect(columnNamesOnly([{ id: "current", text: "Usership first" }], gate)).toBe(false);
    expect(columnNamesOnly([{ id: "current", text: "materials MOST" }], gate)).toBe(true);
  });
});

describe("A2 addendum 7, gate 7: a missed checkpoint's only dot", () => {
  it("missing, the only dot reported present: it becomes absent; without the rule it would stay", () => {
    const a = refused("questions", { [TWO_THINGS]: "present" });
    expect(a.status).toBe("missing");
    expect(a.subElements[TWO_THINGS]).toBe("absent");
    expect(a.hostGates).toEqual({ columnNamesOnly: false, clearedOnMiss: [TWO_THINGS] });
    expect(refused("questions", { [TWO_THINGS]: "present" }, WITHOUT_MISS_CLEARS).subElements[TWO_THINGS]).toBe("present");
    // unclear cannot stay either
    expect(refused("purpose", { [USE]: "unclear" }).subElements[USE]).toBe("absent");
  });

  it("satisfied is left alone", () => {
    const answer = "how bright the light on his page has to be, and how far from the page the lamp should sit";
    const a = applyAnswerGates({
      checkpointId: "questions",
      ai: verdict({ verdict: "satisfied", evidence_span: answer, sub_elements: { [TWO_THINGS]: "present" } }),
      answers: [{ id: "current", text: answer }],
      draftText: A2_FA_DRAFT,
      frame: null,
      rules: RULES,
    });
    expect(a.status).toBe("satisfied");
    expect(a.subElements[TWO_THINGS]).toBe("present");
    expect(a.hostGates?.clearedOnMiss).toEqual([]);
  });

  it("primary (two dots) judged missing with one dot lit is left alone", () => {
    const a = refused("primary", { [METHOD]: "present", [WHAT_OR_WHO]: "absent" });
    expect(a.status).toBe("missing");
    expect(a.subElements[METHOD]).toBe("present");
    expect(a.hostGates?.clearedOnMiss).toEqual([]);
  });

  it("clearOnMiss changes only listed dots this answer reports, and only on a miss", () => {
    const clears = RULES.answer_miss_clears!;
    expect(clearOnMiss({ [ORDER]: "present" }, "satisfied", clears)).toEqual({ subElements: { [ORDER]: "present" }, cleared: [] });
    expect(clearOnMiss({ [METHOD]: "present" }, "missing", clears)).toEqual({ subElements: { [METHOD]: "present" }, cleared: [] });
    expect(clearOnMiss({}, "missing", clears)).toEqual({ subElements: {}, cleared: [] });
    expect(clearOnMiss({ [ORDER]: "absent" }, "missing", clears).cleared).toEqual([]);
  });
});

describe("A2 addendum 7: the A1 pack declares neither gate", () => {
  it("A1's rules: column names stay the judge's call, a miss keeps its dot, and the assessment keeps its shape", () => {
    expect(A1.judgment_rules.answer_column_name_gate).toBeUndefined();
    expect(A1.judgment_rules.answer_miss_clears).toBeUndefined();
    // A2's own inputs under A1's rules: neither gate fires
    const g = granted(["Materials: high. Function: medium. User: low."], A1.judgment_rules);
    expect(g.status).toBe("satisfied");
    expect(g).not.toHaveProperty("hostGates");
    const r = refused("questions", { [TWO_THINGS]: "present" }, A1.judgment_rules);
    expect(r.subElements[TWO_THINGS]).toBe("present");
    expect(r).not.toHaveProperty("hostGates");
    // and an A1 checkpoint with its own dot
    const p = refused("persona", { "sub:persona.named_user": "present" }, A1.judgment_rules);
    expect(p.subElements["sub:persona.named_user"]).toBe("present");
    expect(p).not.toHaveProperty("hostGates");
  });
});

describe("A2 addendum 7 through the real /api/answer route", () => {
  it("A2-FA89 as battle 4 returned it: not satisfied, no cause, the order dot dark, and the hint is called", async () => {
    clearOfficialHintCache();
    calls.length = 0;
    const f = fx("A2-FA89");
    replies.judge.push(verdict({ verdict: "satisfied", evidence_span: f.answer, sub_elements: { [ORDER]: "present" } }));
    replies.hint.push({ missing: ["p1", "p2"] });
    const res = await answerPOST(
      new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(a2AnswerRequest(f)) })
    );
    expect(res.status).toBe(200);
    const reply = (await res.json()) as { status: string; cause: string | null; subElements: Record<string, string>; revisePrompt: { en: string } | null; hostGates?: unknown };
    expect(calls).toEqual(["judge", "hint"]);
    expect(reply.status).toBe("missing");
    expect(reply.cause).toBeNull();
    expect(reply.subElements[ORDER]).toBe("absent");
    expect(reply.revisePrompt).not.toBeNull();
    // internal: the route never sends it
    expect(reply).not.toHaveProperty("hostGates");
    expect(replies.judge.length + replies.hint.length).toBe(0);
  });
});
