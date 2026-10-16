import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { finishAnswerTurn, fuseNewlyLitOnly, planAnswerTurn, type AnswerTurnInput } from "@/lib/answer-continuation";
import { selectPriority } from "@/lib/priority";
import type { GenerationAttempt } from "@/lib/orchestration";
import type { PointStatus } from "@/lib/types";

/**
 * A2 code order, item 10: the pure module the answer route calls after the
 * judgment (lib/answer-continuation.ts), and selectPriority's fourth argument.
 * The route-level walk through the client and the reducer is
 * test/fuse-newly-lit.test.ts; A1's byte-for-byte sameness is the recording.
 */

const a1 = getContentPack("A1")!;
const on = (() => {
  const p = structuredClone(a1);
  p.criterion.orchestration = { fuse_newly_lit_only: true };
  return p;
})();
const IDS = a1.criterion.checkpoints.map((c) => c.id);
const NAMED = "sub:persona.named_user";
const ATTR = "sub:persona.distinguishing_attribute";
const dead = (checkpointId: string): GenerationAttempt => ({ checkpointId, targetSubId: null, satisfied: false, litUp: false });
const allMissing = Object.fromEntries(IDS.map((id) => [id, "missing" as PointStatus]));

function input(pack: typeof a1, over: Partial<AnswerTurnInput>): AnswerTurnInput {
  return {
    criterion: pack.criterion,
    questions: pack.questions,
    pointId: "persona",
    questionId: "A1.persona.q01",
    status: "missing",
    subElements: {},
    knownStatuses: allMissing,
    ...over,
  };
}

describe("the switch", () => {
  it("is read off the pack: A1 does not set it", () => {
    expect(a1.criterion.orchestration).toBeUndefined();
    expect(fuseNewlyLitOnly(a1.criterion)).toBe(false);
    expect(fuseNewlyLitOnly(on.criterion)).toBe(true);
  });
});

describe("litUp", () => {
  const board = { persona: { [NAMED]: "present" as const } };
  it("switch on: only a dot the board did not already show counts", () => {
    expect(planAnswerTurn(input(on, { boardSubElements: board, subElements: { [NAMED]: "present" } })).litUp).toBe(false);
    expect(planAnswerTurn(input(on, { boardSubElements: board, subElements: { [NAMED]: "present", [ATTR]: "present" } })).litUp).toBe(true);
    expect(planAnswerTurn(input(on, { subElements: { [NAMED]: "present" } })).litUp).toBe(true);
  });
  it("switch off: any dot reported present counts, as before", () => {
    expect(planAnswerTurn(input(a1, { boardSubElements: board, subElements: { [NAMED]: "present" } })).litUp).toBe(true);
    expect(planAnswerTurn(input(a1, { subElements: {} })).litUp).toBe(false);
  });
  it("the attempt joins the log with that litUp", () => {
    const plan = planAnswerTurn(input(on, { boardSubElements: board, subElements: { [NAMED]: "present" }, generationAttempts: [dead("problem")] }));
    expect(plan.attempts).toEqual([dead("problem"), { checkpointId: "persona", targetSubId: null, satisfied: false, litUp: false }]);
  });
});

describe("fusedCells and stopped", () => {
  it("switch off: always empty, even with three dead answers", () => {
    const plan = planAnswerTurn(input(a1, { generationAttempts: [dead("persona"), dead("persona")] }));
    expect([...plan.fusedCells]).toEqual([]);
    expect(plan.stopped).toBe(true); // today's rule: start here is this checkpoint, nothing left to ask
  });

  it("switch on: every open checkpoint whose fuse is spent, not only the one answered", () => {
    const plan = planAnswerTurn(input(on, { generationAttempts: [dead("problem"), dead("problem"), dead("problem"), dead("persona")] }));
    expect([...plan.fusedCells]).toEqual(["problem"]);
    expect(plan.stopped).toBe(false);
  });

  it("a satisfied or skipped checkpoint is never in fusedCells", () => {
    const plan = planAnswerTurn(
      input(on, {
        knownStatuses: { ...allMissing, problem: "satisfied", context: "skipped" },
        generationAttempts: [dead("problem"), dead("problem"), dead("problem"), dead("context"), dead("context"), dead("context")],
      })
    );
    expect([...plan.fusedCells]).toEqual([]);
  });

  it("switch on: stopped is this checkpoint's own state, even when start here has moved on", () => {
    const plan = planAnswerTurn(input(on, { pointId: "context", questionId: "A1.context.q01", generationAttempts: [dead("context"), dead("context")] }));
    expect(plan.nextPriorityId).toBe("persona");
    expect(plan.stopped).toBe(true);
    // the same on A1: today's rule only looked when start here was this checkpoint
    const today = planAnswerTurn(input(a1, { pointId: "context", questionId: "A1.context.q01", generationAttempts: [dead("context"), dead("context")] }));
    expect(today.nextPriorityId).toBe("persona");
    expect(today.stopped).toBe(false);
  });

  it("switch on: the root stops → start here is the weighted phase's top checkpoint", () => {
    const plan = planAnswerTurn(input(on, { generationAttempts: [dead("persona"), dead("persona")] }));
    expect([...plan.fusedCells]).toEqual(["persona"]);
    expect(plan.stopped).toBe(true);
    expect(plan.nextPriorityId).toBe("problem");
  });

  it("switch on: every open checkpoint stopped → today's choice, and the stopped card shows", () => {
    const statuses: Record<string, PointStatus> = { persona: "missing", problem: "satisfied", context: "satisfied", justification: "satisfied", evidence: "satisfied" };
    const plan = planAnswerTurn(input(on, { knownStatuses: statuses, generationAttempts: [dead("persona"), dead("persona")] }));
    expect([...plan.fusedCells]).toEqual(["persona"]);
    expect(plan.nextPriorityId).toBe(selectPriority(on.criterion, statuses));
    expect(plan.nextPriorityId).toBe("persona");
    expect(plan.stopped).toBe(true);
    expect(finishAnswerTurn(input(on, { knownStatuses: statuses }), plan).nextQuestion).toBeNull();
  });
});

describe("finishAnswerTurn", () => {
  it("the next question and every open checkpoint's refreshed question, none for a satisfied one", () => {
    const inp = input(a1, { knownStatuses: { ...allMissing, evidence: "satisfied" } });
    const plan = planAnswerTurn(inp);
    const done = finishAnswerTurn(inp, plan);
    expect(done.nextQuestion?.pointId).toBe("persona");
    expect(done.nextTargetSubId).toBe(NAMED);
    expect(Object.keys(done.refreshed).sort()).toEqual(["context", "justification", "persona", "problem"]);
    expect(done.refreshed.persona.id).not.toBe("A1.persona.q01"); // just asked
  });
});

// selectPriority's fourth argument, over every combination of the four
// statuses on A1's five checkpoints (4^5 = 1024).
describe("selectPriority: stopped checkpoints step aside", () => {
  const STATES: PointStatus[] = ["satisfied", "uncertain", "missing", "skipped"];
  const combos: Record<string, PointStatus>[] = [];
  const walk = (i: number, acc: Record<string, PointStatus>) => {
    if (i === IDS.length) return void combos.push({ ...acc });
    for (const s of STATES) walk(i + 1, { ...acc, [IDS[i]]: s });
  };
  walk(0, {});
  const open = (st: Record<string, PointStatus>) => IDS.filter((id) => st[id] !== "satisfied" && st[id] !== "skipped");

  it("an empty set is today's choice", () => {
    for (const st of combos) expect(selectPriority(a1.criterion, st, null, new Set())).toBe(selectPriority(a1.criterion, st));
  });

  it("every open checkpoint stopped: today's choice", () => {
    for (const st of combos) expect(selectPriority(a1.criterion, st, null, new Set(open(st)))).toBe(selectPriority(a1.criterion, st));
  });

  it("while some open checkpoint is not stopped, the choice is never a stopped one", () => {
    let checked = 0;
    for (const st of combos) {
      const o = open(st);
      for (const f of o) {
        if (o.length < 2) continue;
        const got = selectPriority(a1.criterion, st, null, new Set([f]));
        expect(got, JSON.stringify({ st, f })).not.toBe(f);
        expect(got).not.toBeNull();
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(1000);
  });

  it("the cold start with the root stopped goes to the weighted phase", () => {
    expect(selectPriority(a1.criterion, allMissing)).toBe("persona");
    expect(selectPriority(a1.criterion, allMissing, null, new Set(["persona"]))).toBe("problem");
  });

  it("the priority exception stopped: the root, not the exception", () => {
    const st: Record<string, PointStatus> = { ...allMissing, persona: "uncertain" };
    expect(selectPriority(a1.criterion, st)).toBe("problem");
    expect(selectPriority(a1.criterion, st, null, new Set(["problem"]))).toBe("persona");
  });

  it("an anchor that stopped is not offered for its blocked dependents; the dependent is", () => {
    const st: Record<string, PointStatus> = { persona: "satisfied", problem: "missing", context: "satisfied", justification: "missing", evidence: "missing" };
    expect(selectPriority(a1.criterion, st)).toBe("problem");
    expect(selectPriority(a1.criterion, st, null, new Set(["problem"]))).toBe("justification");
  });
});
