import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ANSWER_CLIENT_TIMEOUT_MS,
  ANSWER_HINT_MIN_LEFT_MS,
  ANSWER_HINT_TIMEOUT_MS,
  CLIENT_MARGIN_MS,
  MIN_ANSWER_ATTEMPT_MS,
  MODEL_ATTEMPT_TIMEOUT_MS,
  ROUTE_MAX_DURATION_S,
  SCAN_CLIENT_TIMEOUT_MS,
  SERVER_DEADLINE_MS,
  TEACHER_CHECK_CLIENT_TIMEOUT_MS,
  PORTFOLIO_SORT_CLIENT_TIMEOUT_MS,
  PORTFOLIO_CONCURRENCY,
  answerHintBudgetMs,
} from "@/lib/request-timing";

// A2 code order, item 11: the official hint inside the answer route's deadline,
// through the real route on a fake clock. The Anthropic client is the only
// mock: the judge "takes" judgeTakes ms of clock and misses; the hint names p1.
const modelCalls: Array<{ hint: boolean; timeout: number | undefined; at: number }> = [];
let judgeTakes = 0;
vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  const { isHintCall } = await import("./helpers/pack-guards");
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>, opts?: { timeout?: number }) => {
          const hint = isHintCall(params);
          modelCalls.push({ hint, timeout: opts?.timeout, at: Date.now() });
          if (!hint) vi.setSystemTime(Date.now() + judgeTakes);
          const reply = hint
            ? { missing: ["p1"] }
            : { verdict: "missing", evidence_span: null, reason_code: null, frame_link: "unclear", evidence_role: "unclear", sub_elements: {} };
          return { content: [{ type: "text", text: JSON.stringify(reply) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});
vi.mock("@/content/registry", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/content/registry")>();
  const { makeHintBoard, HINT_BOARD } = await import("./helpers/hint-board");
  const board = makeHintBoard(orig.getContentPack("A1")!);
  return { ...orig, getContentPack: (id: string) => (id === HINT_BOARD ? board : orig.getContentPack(id)) };
});
import { POST as answerRoute } from "@/app/api/answer/route";
import { clearOfficialHintCache } from "@/lib/ai/answer-hint";
import { HINT_BOARD, HQ } from "./helpers/hint-board";

/**
 * The browser never gives up before the server can answer (2026-09-29; the same
 * shape as T1 addendum 3's pins in test/teacher-deadline.test.ts). Before this,
 * the scan and the official answer waited 20 s while their routes may run 30 s:
 * a scan the server returned at 22 s reached the student as "the scan did not
 * come back". Every number here is read from the constants or from the source
 * that uses it — never copied — so changing one side without the other goes red.
 */

const read = (path: string) => readFileSync(path, "utf8");

/** A route's `maxDuration` literal, in seconds (the platform reads it at build time, so it cannot import the constant). */
function routeMaxDurationS(routeSrc: string): number {
  return Number(routeSrc.match(/^export const maxDuration = (\d+);$/m)?.[1] ?? NaN);
}

/** The relation itself: the browser waits at least the server's longest run plus the margin. */
function waitsLongEnough(clientMs: number, serverLongestMs: number): boolean {
  return clientMs >= serverLongestMs + CLIENT_MARGIN_MS;
}

/** What the abort timer set up just before `anchor` reads — a constant's name or a bare number. */
function timerBefore(hookSrc: string, anchor: string): string | null {
  const at = hookSrc.indexOf(anchor);
  if (at < 0 || hookSrc.indexOf(anchor, at + 1) >= 0) return null; // the anchor must name one place
  const before = hookSrc.slice(Math.max(0, at - 400), at);
  const timers = [...before.matchAll(/setTimeout\(\(\) => controller\.abort\(\), ([A-Z_]+|[\d_]+)\);/g)];
  return timers.length > 0 ? timers[timers.length - 1][1] : null;
}

/** The timer the teacher's check of the draft sets: the first one after its TEACHER_START. */
function teacherCheckTimer(hookSrc: string): string | null {
  const at = hookSrc.indexOf('dispatch({ type: "TEACHER_START", seq });');
  if (at < 0) return null;
  const m = hookSrc.slice(at, at + 800).match(/setTimeout\(\(\) => controller\.abort\(\), ([A-Z_]+|[\d_]+)\);/);
  return m ? m[1] : null;
}

/** The teacher judge's own per-call timeout (lib/ai/teacher.ts), in ms. */
function teacherJudgeTimeoutMs(teacherSrc: string): number {
  return Number((teacherSrc.match(/const TIMEOUT_MS = ([\d_]+);/)?.[1] ?? "NaN").replace(/_/g, ""));
}

const HOOK = read("hooks/useQuickCheck.ts");
const ANALYZE = read("app/api/analyze/route.ts");
const ANSWER = read("app/api/answer/route.ts");
const TEACHER = read("lib/ai/teacher.ts");

describe("the scan and the official answer: the browser waits out the route", () => {
  it("both routes' cap is the one the constants are built from", () => {
    expect(routeMaxDurationS(ANALYZE)).toBe(ROUTE_MAX_DURATION_S);
    expect(routeMaxDurationS(ANSWER)).toBe(ROUTE_MAX_DURATION_S);
  });

  it("the browser's wait is at least the route's cap plus the margin, read from the route files", () => {
    expect(waitsLongEnough(SCAN_CLIENT_TIMEOUT_MS, routeMaxDurationS(ANALYZE) * 1_000)).toBe(true);
    expect(waitsLongEnough(ANSWER_CLIENT_TIMEOUT_MS, routeMaxDurationS(ANSWER) * 1_000)).toBe(true);
  });

  it("the margin is a real one: at least a second, so the wait is strictly past the cap", () => {
    // the relation above is built from the margin, so the margin needs its own floor:
    // at 0 the browser would give up at the same instant the platform answers
    expect(CLIENT_MARGIN_MS).toBeGreaterThanOrEqual(1_000);
    expect(SCAN_CLIENT_TIMEOUT_MS).toBeGreaterThan(routeMaxDurationS(ANALYZE) * 1_000);
    expect(ANSWER_CLIENT_TIMEOUT_MS).toBeGreaterThan(routeMaxDurationS(ANSWER) * 1_000);
  });

  it("the browser's timers really read those constants", () => {
    expect(timerBefore(HOOK, 'fetch("/api/analyze"')).toBe("SCAN_CLIENT_TIMEOUT_MS");
    expect(timerBefore(HOOK, 'fetch("/api/answer"')).toBe("ANSWER_CLIENT_TIMEOUT_MS");
  });
});

describe("the teacher's check of the draft: one call, inside the browser's wait", () => {
  it("its own timeout plus the margin fits, and it makes no retry that could double it", () => {
    expect(waitsLongEnough(TEACHER_CHECK_CLIENT_TIMEOUT_MS, teacherJudgeTimeoutMs(TEACHER))).toBe(true);
    // both teacher judge calls pass the timeout and forbid the SDK's retry
    expect(TEACHER.split("timeout: TIMEOUT_MS, maxRetries: 0 }").length - 1).toBe(2);
    expect(teacherCheckTimer(HOOK)).toBe("TEACHER_CHECK_CLIENT_TIMEOUT_MS");
  });
});

describe("no abort timer in the hook is a bare number", () => {
  it("every one reads a named constant", () => {
    const timers = [...HOOK.matchAll(/setTimeout\(\(\) => controller\.abort\(\), ([^)]+)\)/g)].map((m) => m[1]);
    expect(timers.length).toBe(4);
    for (const t of timers) expect(t, t).toMatch(/^[A-Z_]+$/);
  });
});

describe("the pins bite", () => {
  it("the old 20 s against a 30 s route fails the relation; so does a route raised past the wait", () => {
    expect(waitsLongEnough(20_000, 30_000)).toBe(false);
    expect(waitsLongEnough(SCAN_CLIENT_TIMEOUT_MS, 90_000)).toBe(false);
    expect(waitsLongEnough(TEACHER_CHECK_CLIENT_TIMEOUT_MS, 18_000)).toBe(false);
  });

  it("a timer put back to a bare number, or a route cap edited on one side, is caught", () => {
    const oldScan = HOOK.replace(
      "setTimeout(() => controller.abort(), SCAN_CLIENT_TIMEOUT_MS);",
      "setTimeout(() => controller.abort(), 20000);"
    );
    expect(oldScan).not.toBe(HOOK);
    expect(timerBefore(oldScan, 'fetch("/api/analyze"')).toBe("20000");
    const oldTeacher = HOOK.replace(
      "setTimeout(() => controller.abort(), TEACHER_CHECK_CLIENT_TIMEOUT_MS);",
      "setTimeout(() => controller.abort(), 20000);"
    );
    expect(teacherCheckTimer(oldTeacher)).toBe("20000");
    expect(routeMaxDurationS(ANALYZE.replace("export const maxDuration = 60;", "export const maxDuration = 30;"))).not.toBe(ROUTE_MAX_DURATION_S);
    // and a missing anchor names nothing rather than passing
    expect(timerBefore(HOOK, 'fetch("/api/nowhere"')).toBeNull();
  });
});

describe("the official hint: inside the answer route's deadline (A2 code order, item 11)", () => {
  it("its floor is at least an answer attempt's floor", () => {
    expect(ANSWER_HINT_MIN_LEFT_MS).toBeGreaterThanOrEqual(MIN_ANSWER_ATTEMPT_MS);
  });

  it("its budget is never more than what is left, nor its ceiling; too little left is no call", () => {
    for (let left = -1_000; left <= SERVER_DEADLINE_MS + 1_000; left += 250) {
      const budget = answerHintBudgetMs(left);
      if (left < ANSWER_HINT_MIN_LEFT_MS) expect(budget, `${left}`).toBeNull();
      else {
        expect(budget!, `${left}`).toBeLessThanOrEqual(left);
        expect(budget!, `${left}`).toBeLessThanOrEqual(ANSWER_HINT_TIMEOUT_MS);
      }
    }
  });

  describe("through the route, on a fake clock", () => {
    /** A request whose body takes `ms` to arrive (as in test/server-deadline.test.ts). */
    function slowRequest(body: unknown, ms: number): Request {
      const req = new Request("http://localhost/api/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const json = req.json.bind(req);
      req.json = async () => {
        vi.setSystemTime(Date.now() + ms);
        return json();
      };
      return req;
    }
    async function answer(uploadMs: number) {
      const started = Date.now();
      const res = await answerRoute(
        slowRequest({ criterionId: HINT_BOARD, pointId: "persona", questionId: HQ.musts.id, answer: `a student ${started}`, draftText: "A draft." }, uploadMs)
      );
      return { started, json: (await res.json()) as { status: string; degraded: boolean; sameQuestionNext?: boolean } };
    }
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-10-16T00:00:00Z"));
      modelCalls.length = 0;
      clearOfficialHintCache();
      delete process.env.MOCK_MODE;
      process.env.ANALYSIS_MODEL = "claude-sonnet-5";
      vi.spyOn(console, "info").mockImplementation(() => {});
    });
    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    it("the hint call's timeout ends no later than the route's deadline", async () => {
      // the judgment leaves less than the hint's own ceiling
      const judged = SERVER_DEADLINE_MS - ANSWER_HINT_TIMEOUT_MS + 2_000;
      judgeTakes = judged;
      const { started, json } = await answer(0);
      const hint = modelCalls.find((c) => c.hint)!;
      expect(hint.timeout).toBe(SERVER_DEADLINE_MS - judged);
      expect(hint.at + hint.timeout!).toBeLessThanOrEqual(started + SERVER_DEADLINE_MS);
      expect(json.sameQuestionNext).toBe(true);
    });

    it("with time to spare it gets its own ceiling", async () => {
      judgeTakes = 1_000;
      await answer(0);
      expect(modelCalls.find((c) => c.hint)!.timeout).toBe(ANSWER_HINT_TIMEOUT_MS);
    });

    it("too little left: no hint call at all, and the verdict as judged", async () => {
      // an upload, then a judgment that leaves 0.5 s
      judgeTakes = MODEL_ATTEMPT_TIMEOUT_MS - 500;
      const { json } = await answer(SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS);
      expect(modelCalls.map((c) => c.hint)).toEqual([false]);
      expect(json.status).toBe("missing");
      expect(json.degraded).toBe(false);
      expect(json.sameQuestionNext).toBe(false);
    });
  });
});

describe("the whole-portfolio page's sort call: one call, inside the browser's wait", () => {
  const SORT = read("lib/ai/portfolio-sort.ts");
  const ROUTE = read("app/api/portfolio-sort/route.ts");
  it("its own timeout plus the margin fits, no retry, and the route's cap is above it", () => {
    const own = Number((SORT.match(/PORTFOLIO_SORT_TIMEOUT_MS = ([\d_]+);/)?.[1] ?? "NaN").replace(/_/g, ""));
    expect(waitsLongEnough(PORTFOLIO_SORT_CLIENT_TIMEOUT_MS, own)).toBe(true);
    expect(SORT).toMatch(/timeout: PORTFOLIO_SORT_TIMEOUT_MS, maxRetries: 0/);
    const cap = Number(ROUTE.match(/export const maxDuration = (\d+);/)?.[1] ?? "NaN");
    expect(cap * 1_000).toBeGreaterThan(own);
  });
  it("at most four part scans at once", () => {
    expect(PORTFOLIO_CONCURRENCY).toBe(4);
  });
});

describe("the expression check (F14): one call, inside the browser's wait and the route's cap", () => {
  it("call + margins fit the client wait and the route's maxDuration, read from the route file", async () => {
    const t = await import("@/lib/request-timing");
    expect(t.EXPRESSION_TIMEOUT_MS + t.CLIENT_MARGIN_MS).toBeLessThanOrEqual(t.EXPRESSION_CLIENT_TIMEOUT_MS);
    const route = routeMaxDurationS(read("app/api/expression/route.ts"));
    expect(route).toBe(t.EXPRESSION_ROUTE_MAX_DURATION_S);
    expect(t.EXPRESSION_TIMEOUT_MS + t.SERVER_MARGIN_MS).toBeLessThanOrEqual(route * 1000);
    // the call itself uses that timeout and never retries
    const src = read("lib/ai/expression.ts");
    expect(src).toMatch(/timeout: EXPRESSION_TIMEOUT_MS, maxRetries: 0/);
  });
});
