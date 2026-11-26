import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The G10 fix round's pins (the architect's ruling, 2026-11-26): the eight hard-gate breaks of
 * the first G10 teacher battle (test/results/g10-teacher/g10-teacher-2026-11-26T00-45-55-049Z.json).
 *
 * Five the host can decide are REPLAYED: the model's archived reply goes back through the real
 * runTeacherCheck (the client is the only mock), and each must now come out not met. A counted
 * item's archived single quote is sent both ways (evidence_span, and evidence_spans with that
 * one quote), so the code before the fix reads the same reply as the code after it; before
 * the fix all five came out met (red), which is what this file pins against.
 *
 * Three the host cannot decide (the model credited a material outside the four, a joint with
 * no parts, a missing test-one-first): they are what the C1 split is for, and only the
 * battle can show them. Listed below so they are not forgotten; never replayed.
 */

let reply: unknown = null;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async () => ({ content: [{ type: "text", text: JSON.stringify(reply) }], stop_reason: "end_turn", usage: { output_tokens: 1 } }),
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
const record = JSON.parse(readFileSync(join(process.cwd(), "test", "results", "g10-teacher", "g10-teacher-2026-11-26T00-45-55-049Z.json"), "utf8"));
const pack = (b: string) => getTeacherPack(TASK, b) ?? getStagedTeacherPack(TASK, b)!;

/** the archived reply, each item's quote sent both ways */
function replayOf(board: string, caseId: string): Record<string, unknown> {
  const raw = record[board].draftRuns[0][caseId].raw as Record<string, { status: string; evidence_span: string | null }>;
  return Object.fromEntries(Object.entries(raw).map(([id, v]) => [id, { ...v, evidence_spans: v.evidence_span ? [v.evidence_span] : [] }]));
}

const REPLAYED: Array<{ board: "C1" | "D1"; caseId: string; slug: string; why: string }> = [
  { board: "C1", caseId: "C1-TF-9_reasons_with_nothing_behind_them", slug: "reasons", why: "count: one grounded reason quoted, two needed" },
  { board: "C1", caseId: "C1-TF-14_materials_list_not_per_step", slug: "step_materials", why: "count: one step quoted, at least two needed" },
  { board: "C1", caseId: "C1-TF-16_dimensions_without_units", slug: "step_materials", why: "count: one row quoted, at least two needed" },
  { board: "C1", caseId: "C1-TF-17_template_only", slug: "new_material", why: "template: the deck's own example lines (slide 40)" },
  { board: "D1", caseId: "D1-TF-8_amounts_in_one_test_only", slug: "amounts", why: "count: one test with a number, two needed" },
];
export const BATTLE_ONLY = [
  "C1-TF-5_material_outside_the_four / new_material",
  "C1-TF-8_joints_named_without_parts / joints",
  "C1-TF-11_identical_parts_no_test_first / quality_control",
];

beforeEach(() => clearTeacherCache());

describe("the first G10 battle's host-decidable breaks, replayed through runTeacherCheck", () => {
  for (const p of REPLAYED) {
    it(`${p.caseId}: ${p.slug} is not met (${p.why})`, async () => {
      const cases = p.board === "C1" ? C1_TEACHER_CASES : D1_TEACHER_CASES;
      const c = cases.find((x) => x.id === p.caseId)!;
      // the archive really has it met: the pin is about the host, not a different reply
      expect(record[p.board].draftRuns[0][p.caseId].items.find((i: { itemId: string }) => i.itemId.endsWith(`.${p.slug}`)).status).toBe("met");
      reply = replayOf(p.board, p.caseId);
      const check = await runTeacherCheck({ criterion: getContentPack(p.board)!.criterion, pack: pack(p.board), text: c.text });
      expect(check.state).toBe("judged");
      expect(check.items.find((i) => i.itemId === `task:${TASK}.${p.slug}`)!.status).toBe("not_met");
    });
  }
  it("the three the host cannot decide are listed for the battle", () => {
    expect(BATTLE_ONLY).toHaveLength(3);
  });
});
