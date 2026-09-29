import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

/**
 * T1 addendum 3 — the hint may not push the answer request past the browser's
 * wait. Offline, on a fake clock: the Anthropic client is the only mock, and
 * each mocked call moves the clock by how long it "takes". The hint call
 * honours the timeout it is given the way the SDK does: past it, the call
 * fails. The real route, judge and hint (with its parts and frame) run.
 */

type Opts = { timeout?: number } | undefined;
const calls: Array<{ kind: "judge" | "hint"; timeout: number | undefined }> = [];
let judgeTakes = 0;
let judgeSays: "met" | "not_met" = "not_met";
let hintTakes = 0;
const isHint = (params: Record<string, unknown>) =>
  JSON.stringify((params.output_config as { format?: { schema?: unknown } })?.format?.schema ?? {}).includes('"missing"');

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>, opts?: Opts) => {
          const hint = isHint(params);
          calls.push({ kind: hint ? "hint" : "judge", timeout: opts?.timeout });
          if (!hint) {
            vi.setSystemTime(Date.now() + judgeTakes);
            const v = judgeSays === "met" ? { status: "met", evidence_span: "She is 16" } : { status: "not_met", evidence_span: null };
            return { content: [{ type: "text", text: JSON.stringify(v) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
          }
          const limit = opts?.timeout ?? Infinity;
          if (hintTakes > limit) {
            vi.setSystemTime(Date.now() + limit);
            throw new Error("Request timed out.");
          }
          vi.setSystemTime(Date.now() + hintTakes);
          return { content: [{ type: "text", text: JSON.stringify({ missing: ["p2"] }) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { POST } from "@/app/api/teacher/route";
import { HINT_TIMEOUT_MS, clearTeacherCache } from "@/lib/ai/teacher";
import { renderHint } from "@/lib/teacher-hint-parts";
import { getUiCopy } from "@/content/registry";
import { getTeacherPack } from "@/content/tasks/loader";
import {
  HINT_MIN_BUDGET_MS,
  TEACHER_ANSWER_CLIENT_TIMEOUT_MS,
  TEACHER_ANSWER_DEADLINE_MS,
  TEACHER_ANSWER_MARGIN_MS,
  hintBudgetMs,
} from "@/lib/teacher-timing";

const SCANNED =
  "Many lamps are hard to adjust, so the light often ends up in the wrong place. " +
  "This project looks at why that happens and what a better lamp would need to change.";

async function answer() {
  const started = Date.now();
  const res = await POST(
    new Request("http://localhost/api/teacher", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "answer", criterionId: "A1", teacherTaskId: "xcl-g9-lighting", itemId: "task:xcl-g9-lighting.age", answer: "She is 16.", scannedText: SCANNED, lang: "en" }),
    })
  );
  const json = (await res.json()) as { state: string; items: Array<{ status: string }>; hint: string | null };
  return { json, elapsed: Date.now() - started };
}
const hintCalls = () => calls.filter((c) => c.kind === "hint");
// what the mocked hint names (p2) looks like on screen: the frame and the pack's own part
const SHOWN = renderHint(getUiCopy("en").teacher, [getTeacherPack("xcl-g9-lighting", "A1")!.display.items.find((i) => i.id === "task:xcl-g9-lighting.age")!.question!.in_answer_parts_en[1]]).text;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-09-25T00:00:00Z"));
  calls.length = 0;
  judgeTakes = 0;
  judgeSays = "not_met";
  hintTakes = 0;
  clearTeacherCache();
  delete process.env.MOCK_MODE;
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the answer request replies before the browser gives up", () => {
  it("1 · a 14 s judgment of not met: the hint gets only what is left, and the reply lands by 17 s", async () => {
    judgeTakes = 14_000;
    hintTakes = 6_000; // would have run to 20 s — the browser's limit
    const { json, elapsed } = await answer();
    expect(json.state).toBe("judged");
    expect(json.items[0].status).toBe("not_met"); // the real verdict, not "could not be checked"
    expect(hintCalls()).toHaveLength(1);
    expect(hintCalls()[0].timeout).toBe(TEACHER_ANSWER_DEADLINE_MS - 14_000);
    expect(json.hint).toBeNull(); // it ran out of its budget: the fixed sentence shows
    expect(elapsed).toBeLessThanOrEqual(TEACHER_ANSWER_DEADLINE_MS);
  });

  it("1b · the same 14 s judgment, with a hint that fits in what is left: the hint is kept", async () => {
    judgeTakes = 14_000;
    hintTakes = 1_000;
    const { json, elapsed } = await answer();
    expect(json.hint).toBe(SHOWN);
    expect(elapsed).toBe(15_000);
  });

  it("2 · a 2 s judgment: the hint keeps its full 8 s", async () => {
    judgeTakes = 2_000;
    hintTakes = 1_000;
    const { json } = await answer();
    expect(hintCalls()[0].timeout).toBe(HINT_TIMEOUT_MS);
    expect(json.hint).toBe(SHOWN);
  });

  it("3 · a 16 s judgment: no hint call at all, hint null, the verdict intact", async () => {
    judgeTakes = 16_000;
    hintTakes = 1_000;
    const { json, elapsed } = await answer();
    expect(calls.map((c) => c.kind)).toEqual(["judge"]);
    expect(json.hint).toBeNull();
    expect(json.items[0].status).toBe("not_met");
    expect(elapsed).toBe(16_000);
  });

  it("a met verdict makes no hint call whatever the time", async () => {
    judgeTakes = 3_000;
    judgeSays = "met";
    const { json } = await answer();
    expect(calls.map((c) => c.kind)).toEqual(["judge"]);
    expect(json.hint).toBeNull();
  });
});

describe("the budget, as a pure function", () => {
  it("the hint's own ceiling, or what is left, or nothing below the floor", () => {
    const deadline = 17_000;
    expect(hintBudgetMs(deadline, 2_000, 8_000)).toBe(8_000);
    expect(hintBudgetMs(deadline, 14_000, 8_000)).toBe(3_000);
    expect(hintBudgetMs(deadline, deadline - HINT_MIN_BUDGET_MS, 8_000)).toBe(HINT_MIN_BUDGET_MS);
    expect(hintBudgetMs(deadline, deadline - HINT_MIN_BUDGET_MS + 1, 8_000)).toBeNull();
    expect(hintBudgetMs(deadline, 20_000, 8_000)).toBeNull();
  });
});

describe("5 · the pin: the server's deadline plus the margin fits inside the browser's wait", () => {
  it("read from the constants, never copied numbers", () => {
    expect(TEACHER_ANSWER_DEADLINE_MS + TEACHER_ANSWER_MARGIN_MS).toBeLessThanOrEqual(TEACHER_ANSWER_CLIENT_TIMEOUT_MS);
    // the judge alone must also fit: otherwise a slow verdict still misses the browser
    const teacherSrc = readFileSync("lib/ai/teacher.ts", "utf8");
    const judgeTimeout = Number((teacherSrc.match(/const TIMEOUT_MS = ([\d_]+);/)?.[1] ?? "NaN").replace(/_/g, ""));
    expect(judgeTimeout).toBeLessThanOrEqual(TEACHER_ANSWER_DEADLINE_MS);
  });

  it("the browser's teacher-answer timer really reads the constant", () => {
    const hook = readFileSync("hooks/useQuickCheck.ts", "utf8");
    expect(hook.split("setTimeout(() => controller.abort(), TEACHER_ANSWER_CLIENT_TIMEOUT_MS)").length - 1).toBe(1);
    // and it is the teacher answer's timer: the one right after TEACHER_ANSWER_START
    const i = hook.indexOf('dispatch({ type: "TEACHER_ANSWER_START", seq, itemId });');
    const j = hook.indexOf("TEACHER_ANSWER_CLIENT_TIMEOUT_MS)", i);
    expect(i).toBeGreaterThan(0);
    expect(j - i).toBeLessThan(200);
  });
});
