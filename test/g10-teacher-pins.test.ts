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

let reply: Record<string, unknown> = {};
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        // a per-item call (G10 fix round 2) names its one item in the last user block: answer with that item's verdict
        create: async (params: { messages: Array<{ content: unknown }> }) => {
          const content = params.messages[0].content;
          const last = Array.isArray(content) ? (content.at(-1) as { text: string }).text : "";
          const item = /## ITEM\n\n(task:[^\s:(]+)/.exec(last)?.[1];
          const body = item ? reply[item] : reply;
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
const record = JSON.parse(readFileSync(join(process.cwd(), "test", "results", "g10-teacher", "g10-teacher-2026-11-26T00-45-55-049Z.json"), "utf8"));
// F13 wrap-up: the live C1 and D1 packs judge answers only; these replays pin the host's draft
// checks, so they run on a copy that still judges drafts (as the packs did when the battles ran)
const pack = (b: string) => {
  const p = getTeacherPack(TASK, b) ?? getStagedTeacherPack(TASK, b)!;
  return { ...p, judge: { ...p.judge, draft_call: "per_item" as const } };
};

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

/**
 * G10 fix round 2 (the architect, 2026-11-26): the five hard-gate breaks of the SECOND battle
 * (test/results/g10-teacher/g10-teacher-2026-11-26T01-07-05-364Z.json, the record committed as
 * the "before"; each is met there). Model-side: the instances were the wrong kind (success
 * thresholds counted as amounts, steps with no material as step materials), a universal ("every
 * row") the host cannot count, and two the two-call split did not move. Replaying them would only
 * replay the same reply; the one-item-per-call battle is their test, and H1 gates every one.
 */
export const SECOND_BATTLE_H1 = [
  "C1-TF-5_material_outside_the_four / new_material",
  "C1-TF-7_translation_row_missing_function / translation",
  "C1-TF-11_identical_parts_no_test_first / quality_control",
  "C1-TF-14_materials_list_not_per_step / step_materials",
  "D1-TF-8_amounts_in_one_test_only / amounts",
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
  it("the second battle's five breaks are met in its record (the before) and forbidden in the exam (the gate)", () => {
    const second = JSON.parse(readFileSync(join(process.cwd(), "test", "results", "g10-teacher", "g10-teacher-2026-11-26T01-07-05-364Z.json"), "utf8"));
    for (const cell of SECOND_BATTLE_H1) {
      const [caseId, slug] = cell.split(" / ");
      const b = caseId.slice(0, 2);
      const item = second[b].draftRuns[0][caseId].items.find((i: { itemId: string }) => i.itemId.endsWith(`.${slug}`));
      expect(item.status, cell).toBe("met");
      const cases = b === "C1" ? C1_TEACHER_CASES : D1_TEACHER_CASES;
      expect((cases.find((c) => c.id === caseId)!.forbidden as string[]).includes(slug), cell).toBe(true);
    }
  });
});
