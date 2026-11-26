import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * F13 wrap-up (teacher_g10_answer_only_order.md v1): C1 and D1 judge the teacher layer from
 * answers only. A draft makes no model call there and lights no blue tick; every item stays
 * "not confirmed yet" (the blue ring), and its teacher question is what lights it. A3 and G9
 * still judge drafts as before. The client is the only mock, and it answers "met" for every
 * item, so a draft check that called it would come back with blue ticks.
 */

let calls = 0;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: { output_config: { format: { schema: { properties: Record<string, unknown> } } } }) => {
          calls++;
          const keys = Object.keys(params.output_config.format.schema.properties ?? {});
          // a whole-draft schema names items; a single-item schema has status at the top
          const body = keys.includes("status")
            ? { status: "met", evidence_span: "the", evidence_spans: ["the"] }
            : Object.fromEntries(keys.map((k) => [k, { status: "met", evidence_span: "the", evidence_spans: ["the"] }]));
          return { content: [{ type: "text", text: JSON.stringify(body) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack } from "@/content/registry";
import { getStagedTeacherPack, getTeacherPack } from "@/content/tasks/loader";
import { clearTeacherCache, runTeacherCheck } from "@/lib/ai/teacher";
import { C1_TEACHER_CASES } from "./fixtures/g10-teacher-c1";
import { D1_TEACHER_CASES } from "./fixtures/g10-teacher-d1";

const TASK = "xcl-g10-reverse-engineering";
const pack = (b: string) => getTeacherPack(TASK, b) ?? getStagedTeacherPack(TASK, b)!;

beforeEach(() => {
  calls = 0;
  clearTeacherCache();
});

describe("C1 and D1: the teacher layer is judged from answers only", () => {
  for (const [board, cases] of [["C1", C1_TEACHER_CASES], ["D1", D1_TEACHER_CASES]] as const) {
    it(`${board}: a draft makes no model call and lights no blue tick, on every judged-length exam draft`, async () => {
      const criterion = getContentPack(board)!.criterion;
      for (const c of cases.filter((x) => x.state === "judged")) {
        const r = await runTeacherCheck({ criterion, pack: pack(board), text: c.text });
        expect(r.items.filter((i) => i.status === "met"), c.id).toEqual([]);
        expect(r.items.length, c.id).toBeGreaterThan(0);
      }
      expect(calls).toBe(0);
    });
    it(`${board}: the pack is listed (no longer staged), with draft_call off`, () => {
      expect(getTeacherPack(TASK, board)).not.toBeNull();
      expect(getTeacherPack(TASK, board)!.judge.draft_call).toBe("off");
    });
  }
  it("A3 still judges a draft (the switch is per pack)", async () => {
    const criterion = getContentPack("A3")!.criterion;
    const text = "My product analysis covers the original desk lamp in detail. ".repeat(10);
    await runTeacherCheck({ criterion, pack: getTeacherPack(TASK, "A3")!, text });
    expect(calls).toBeGreaterThan(0);
  });
});
