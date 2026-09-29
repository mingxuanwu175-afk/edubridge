import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ANSWER_CLIENT_TIMEOUT_MS,
  CLIENT_MARGIN_MS,
  ROUTE_MAX_DURATION_S,
  SCAN_CLIENT_TIMEOUT_MS,
  TEACHER_CHECK_CLIENT_TIMEOUT_MS,
} from "@/lib/request-timing";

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
    expect(waitsLongEnough(SCAN_CLIENT_TIMEOUT_MS, 60_000)).toBe(false);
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
    expect(routeMaxDurationS(ANALYZE.replace("export const maxDuration = 30;", "export const maxDuration = 60;"))).not.toBe(ROUTE_MAX_DURATION_S);
    // and a missing anchor names nothing rather than passing
    expect(timerBefore(HOOK, 'fetch("/api/nowhere"')).toBeNull();
  });
});
