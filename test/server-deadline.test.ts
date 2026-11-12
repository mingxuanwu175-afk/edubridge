import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";

/**
 * Fix round 3, item 2 (the architect's ruling): the scan and the official
 * answer answer before the platform's cap — degraded to rules-only when the
 * model is too slow — instead of being cut off by the platform with nothing.
 *
 * Offline, on a fake clock, through the REAL routes and pipeline: the Anthropic
 * client is the only mock, and each mocked call moves the clock by how long it
 * "takes"; a call longer than the timeout it was given fails the way the SDK
 * fails it (APIConnectionTimeoutError after exactly that timeout). The wait
 * before a transport retry moves the clock too, and the jitter is pinned, so
 * the timeline is the one production would have.
 */

type Opts = { timeout?: number; maxRetries?: number } | undefined;
type Script = { takes: number; reply?: string; error?: () => Error };
const calls: Array<{ timeout: number | undefined; maxRetries: number | undefined }> = [];
let script: Script[] = [];

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (_params: Record<string, unknown>, opts?: Opts) => {
          calls.push({ timeout: opts?.timeout, maxRetries: opts?.maxRetries });
          const step = script.shift() ?? { takes: 3_600_000 };
          const limit = opts?.timeout ?? Infinity;
          if (step.takes > limit) {
            vi.setSystemTime(Date.now() + limit);
            throw new Anthropic.APIConnectionTimeoutError();
          }
          vi.setSystemTime(Date.now() + step.takes);
          if (step.error) throw step.error();
          return { content: [{ type: "text", text: step.reply ?? "not json" }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { POST as analyze } from "@/app/api/analyze/route";
import { POST as answerRoute } from "@/app/api/answer/route";
import { runQuickScan } from "@/lib/pipeline";
import { callAnswerJudgment } from "@/lib/ai/answer";
import { clearVerdictCache } from "@/lib/ai/cache";
import { isRetryable, retryClock, retryDelayMs } from "@/lib/ai/attempts";
import { getContentPack } from "@/content/registry";
import { FIXTURES } from "./fixtures/student-samples";
import {
  MIN_ANSWER_ATTEMPT_MS,
  MIN_SCAN_ATTEMPT_MS,
  MODEL_ATTEMPT_TIMEOUT_MS,
  ROUTE_MAX_DURATION_S,
  SERVER_DEADLINE_MS,
  SERVER_MARGIN_MS,
} from "@/lib/request-timing";

const pack = getContentPack("A1")!;
const F2 = FIXTURES.find((f) => f.id === "F2_causal_trap")!;
// The 2026-09-29 control battle ran on the code before this change: its
// recorded replies are real model output, and its recorded results are what
// the OLD code made of them — the "unchanged" comparison is against those.
const CONTROL_SCAN = JSON.parse(readFileSync("test/results/regression-2026-09-29T07-50-48-851Z.json", "utf8"));
const SCAN_VERDICT = JSON.stringify(CONTROL_SCAN.rawVerdicts[0].F2_causal_trap);
const CONTROL_F2 = (CONTROL_SCAN.runs[0] as Array<{ fixtureId: string; statuses: Record<string, string>; causes: Record<string, string | null> }>).find(
  (r) => r.fixtureId === "F2_causal_trap"
)!;
const FA9 = (JSON.parse(readFileSync("test/results/fa-battle-2026-09-29T07-59-15-444Z.json", "utf8")).observations as Array<{ id: string; status: string; rawVerdict: unknown }>).find((o) =>
  o.id.startsWith("FA-9")
)!;
const PERSONA = pack.criterion.checkpoints.find((c) => c.id === "persona")!;
const PERSONA_Q = pack.questions.sets[PERSONA.question_set]![0].id;

/** A request whose body takes `ms` to arrive — time the route spends before any model call. */
function slowRequest(url: string, body: unknown, ms: number): Request {
  const req = new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const json = req.json.bind(req);
  req.json = async () => {
    vi.setSystemTime(Date.now() + ms);
    return json();
  };
  return req;
}
async function scan(uploadMs = 0) {
  const started = Date.now();
  const res = await analyze(slowRequest("http://localhost/api/analyze", { criterionId: "A1", text: F2.text }, uploadMs));
  const json = (await res.json()) as { result: { degraded: boolean; assessments: Array<{ pointId: string; status: string; cause: string | null }> } };
  return { json, elapsed: Date.now() - started };
}
async function answer(uploadMs = 0) {
  const started = Date.now();
  const res = await answerRoute(
    slowRequest(
      "http://localhost/api/answer",
      { criterionId: "A1", pointId: "persona", questionId: PERSONA_Q, answer: "my mom, she's 45 and works from home", draftText: F2.text },
      uploadMs
    )
  );
  const json = (await res.json()) as { status: string; degraded: boolean };
  return { json, elapsed: Date.now() - started };
}
const routeCap = (file: string) => Number(readFileSync(file, "utf8").match(/^export const maxDuration = (\d+);$/m)?.[1] ?? NaN);
const apiError = (status: number, headers: Record<string, string> = {}) =>
  Anthropic.APIError.generate(status, { type: "error", error: { type: "x", message: "x" } }, "x", new Headers(headers));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-09-29T00:00:00Z"));
  calls.length = 0;
  script = [];
  clearVerdictCache();
  delete process.env.MOCK_MODE;
  process.env.ANALYSIS_MODEL = "claude-sonnet-5";
  delete process.env.ANALYSIS_EFFORT;
  // the retry wait costs clock time, and the jitter is pinned (Math.random 0 → the SDK's full 0.5 s)
  vi.spyOn(retryClock, "sleep").mockImplementation(async (ms: number) => void vi.setSystemTime(Date.now() + ms));
  vi.spyOn(Math, "random").mockReturnValue(0);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the pins: read from the constants and the route files, never copied", () => {
  it("the deadline plus its margin fits inside both routes' cap", () => {
    for (const file of ["app/api/analyze/route.ts", "app/api/answer/route.ts"]) {
      expect(routeCap(file), file).toBe(ROUTE_MAX_DURATION_S);
      expect(SERVER_DEADLINE_MS + SERVER_MARGIN_MS, file).toBeLessThanOrEqual(routeCap(file) * 1_000);
    }
    expect(SERVER_MARGIN_MS).toBeGreaterThanOrEqual(1_000);
  });
  it("a shortest attempt is shorter than a full one and longer than nothing; the client's default is the same full attempt", () => {
    for (const m of [MIN_SCAN_ATTEMPT_MS, MIN_ANSWER_ATTEMPT_MS]) {
      expect(m).toBeGreaterThan(0);
      expect(m).toBeLessThan(MODEL_ATTEMPT_TIMEOUT_MS);
    }
    expect(readFileSync("lib/ai/client.ts", "utf8")).toContain("timeout: MODEL_ATTEMPT_TIMEOUT_MS,");
  });
});

describe("the scan: a slow model degrades it before the deadline", () => {
  // R48 (2026-11-12): a 40 s attempt inside a 57 s deadline, so a stuck first attempt leaves a real second one
  it("stuck: one full attempt, the 0.5 s retry wait, then the transport retry gets what is left — degraded at the deadline", async () => {
    const { json, elapsed } = await scan();
    expect(json.result.degraded).toBe(true);
    expect(elapsed).toBeLessThanOrEqual(SERVER_DEADLINE_MS);
    expect(calls).toEqual([
      { timeout: MODEL_ATTEMPT_TIMEOUT_MS, maxRetries: 0 },
      { timeout: SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS - 500, maxRetries: 0 },
    ]);
  });

  it("the deadline counts from the route's entry: a long upload leaves the model less than a full attempt", async () => {
    const upload = SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS + 3_000;
    const { json, elapsed } = await scan(upload);
    expect(json.result.degraded).toBe(true);
    expect(calls[0].timeout).toBe(SERVER_DEADLINE_MS - upload);
    expect(calls[0].timeout).toBeLessThan(MODEL_ATTEMPT_TIMEOUT_MS);
    expect(elapsed).toBeLessThanOrEqual(SERVER_DEADLINE_MS);
  });

  it("a bad reply late: the repair attempt gets only what is left, then the scan degrades at the deadline", async () => {
    const at = SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS + 8_000;
    script = [{ takes: at, reply: "not json" }];
    const { json, elapsed } = await scan();
    expect(json.result.degraded).toBe(true);
    expect(calls.map((c) => c.timeout)).toEqual([MODEL_ATTEMPT_TIMEOUT_MS, SERVER_DEADLINE_MS - at]);
    expect(elapsed).toBe(SERVER_DEADLINE_MS);
  });

  it("a bad reply with under 5 s left: the repair attempt is not sent at all", async () => {
    // an upload, then the full first attempt comes back unparseable with just under the floor left
    const upload = SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS - MIN_SCAN_ATTEMPT_MS + 1;
    script = [{ takes: MODEL_ATTEMPT_TIMEOUT_MS, reply: "not json" }];
    const { json, elapsed } = await scan(upload);
    expect(json.result.degraded).toBe(true);
    expect(calls).toHaveLength(1);
    expect(elapsed).toBeLessThan(SERVER_DEADLINE_MS);
  });

  it("overloaded twice, then a verdict: the transport retry AND the repair are made — judged after 3 calls", async () => {
    script = [
      { takes: 1_000, error: () => apiError(529) },
      { takes: 1_000, error: () => apiError(529) },
      { takes: 4_000, reply: SCAN_VERDICT },
    ];
    const { json } = await scan();
    expect(json.result.degraded).toBe(false);
    expect(calls).toHaveLength(3);
    expect(calls.every((c) => c.maxRetries === 0 && (c.timeout ?? Infinity) <= MODEL_ATTEMPT_TIMEOUT_MS)).toBe(true);
  });

  it("a 400 is never retried by the transport (the SDK's rule): two 400s and the scan degrades after 2 calls", async () => {
    script = [
      { takes: 500, error: () => apiError(400) },
      { takes: 500, error: () => apiError(400) },
      { takes: 4_000, reply: SCAN_VERDICT },
    ];
    const { json } = await scan();
    expect(json.result.degraded).toBe(true);
    expect(calls).toHaveLength(2);
  });

  it("a 429 asking to wait 60 s: that wait would pass the cap, so the transport retry is not made; the repair attempt answers", async () => {
    script = [
      { takes: 1_000, error: () => apiError(429, { "retry-after": "60" }) },
      { takes: 4_000, reply: SCAN_VERDICT },
    ];
    const { json, elapsed } = await scan();
    expect(json.result.degraded).toBe(false);
    expect(calls).toHaveLength(2);
    expect(elapsed).toBe(5_000);
  });

  it("normal: one attempt, and the old code's result for the same reply — the control battle's recorded F2 — exactly", async () => {
    script = [{ takes: 8_000, reply: SCAN_VERDICT }];
    const { json } = await scan();
    expect(json.result.degraded).toBe(false);
    expect(calls).toEqual([{ timeout: MODEL_ATTEMPT_TIMEOUT_MS, maxRetries: 0 }]);
    expect(json.result.assessments).toHaveLength(5);
    for (const a of json.result.assessments) {
      expect([a.pointId, a.status, a.cause]).toEqual([a.pointId, CONTROL_F2.statuses[a.pointId], CONTROL_F2.causes[a.pointId] ?? null]);
    }
  });

  it("the battle runners' path (no deadline passed) counts from the call's own start: stuck still degrades inside it", async () => {
    const started = Date.now();
    const result = await runQuickScan({ pack, text: F2.text });
    expect(result.degraded).toBe(true);
    expect(Date.now() - started).toBeLessThanOrEqual(SERVER_DEADLINE_MS);
  });
});

describe("the transport retry keeps the SDK's own rules (lib/ai/attempts.ts)", () => {
  it("retries connection errors, timeouts, 408, 409, 429 and 5xx; not other 4xx, not an abort; x-should-retry wins", () => {
    expect(isRetryable(new Anthropic.APIConnectionError({ message: "reset" }))).toBe(true);
    expect(isRetryable(new Anthropic.APIConnectionTimeoutError())).toBe(true);
    for (const s of [408, 409, 429, 500, 529]) expect(isRetryable(apiError(s)), String(s)).toBe(true);
    for (const s of [400, 401, 403, 404, 413]) expect(isRetryable(apiError(s)), String(s)).toBe(false);
    expect(isRetryable(new Anthropic.APIUserAbortError())).toBe(false);
    expect(isRetryable(apiError(400, { "x-should-retry": "true" }))).toBe(true);
    expect(isRetryable(apiError(529, { "x-should-retry": "false" }))).toBe(false);
    expect(isRetryable(new Error("anything else"))).toBe(false);
  });
  it("waits what the server asks (retry-after-ms, then retry-after), otherwise 0.375–0.5 s", () => {
    expect(retryDelayMs(apiError(429, { "retry-after-ms": "1234" }))).toBe(1234);
    expect(retryDelayMs(apiError(429, { "retry-after": "2" }))).toBe(2000);
    expect(retryDelayMs(apiError(529), () => 0)).toBe(500);
    expect(retryDelayMs(apiError(529), () => 1)).toBe(375);
    expect(retryDelayMs(new Anthropic.APIConnectionTimeoutError(), () => 0.5)).toBe(437.5);
  });
});

describe("the official answer: a slow model degrades it honestly before the deadline", () => {
  it("stuck: one full attempt, the 0.5 s retry wait, then the transport retry gets what is left, then degraded at the deadline — no verdict invented", async () => {
    const { json, elapsed } = await answer();
    expect(json.degraded).toBe(true);
    expect(json.status).toBe("missing");
    expect(elapsed).toBe(SERVER_DEADLINE_MS);
    expect(calls).toEqual([
      { timeout: MODEL_ATTEMPT_TIMEOUT_MS, maxRetries: 0 },
      { timeout: SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS - 500, maxRetries: 0 },
    ]);
  });

  it("the deadline counts from the route's entry: a long upload leaves the model less than a full attempt", async () => {
    const upload = SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS + 3_000;
    const { json, elapsed } = await answer(upload);
    expect(json.degraded).toBe(true);
    expect(calls[0].timeout).toBe(SERVER_DEADLINE_MS - upload);
    expect(elapsed).toBeLessThanOrEqual(SERVER_DEADLINE_MS);
  });

  it("a bad reply with 3 s left: the repair gets only those 3 s, and its own transport retry is not sent", async () => {
    script = [{ takes: MODEL_ATTEMPT_TIMEOUT_MS, reply: "not json" }];
    const { json, elapsed } = await answer(SERVER_DEADLINE_MS - MODEL_ATTEMPT_TIMEOUT_MS - 3_000);
    expect(json.degraded).toBe(true);
    expect(calls.map((c) => c.timeout)).toEqual([MODEL_ATTEMPT_TIMEOUT_MS, 3_000]);
    expect(elapsed).toBe(SERVER_DEADLINE_MS);
  });

  it("normal: one attempt, and the status the control battle recorded for the same reply", async () => {
    script = [{ takes: 2_000, reply: JSON.stringify(FA9.rawVerdict) }];
    const { json } = await answer();
    expect(json.degraded).toBe(false);
    expect(json.status).toBe(FA9.status);
    expect(calls).toEqual([{ timeout: MODEL_ATTEMPT_TIMEOUT_MS, maxRetries: 0 }]);
  });

  it("the FA battle runner's path (no deadline passed) counts from the call's own start: stuck gives up inside it", async () => {
    const started = Date.now();
    await expect(
      callAnswerJudgment(pack.criterion, PERSONA, [{ id: "current", question: "Who is it for?", text: "my mom" }], F2.text, null)
    ).rejects.toThrow();
    expect(Date.now() - started).toBeLessThanOrEqual(SERVER_DEADLINE_MS);
  });
});
