import Anthropic from "@anthropic-ai/sdk";
import { MODEL_ATTEMPT_TIMEOUT_MS } from "@/lib/request-timing";

/**
 * One model request on the scan or the official answer path, inside the
 * server's deadline (fix round 3, item 2; the numbers and why they are what
 * they are live in lib/request-timing.ts).
 *
 * The SDK used to make the transport retry itself (maxRetries 1), and gave the
 * retry a fresh full attempt whatever time was left. Here the request is sent with
 * maxRetries 0 and the one retry is made in this loop, by the SDK's own rules —
 * connection errors and timeouts, 408, 409, 429 and 5xx; `x-should-retry`
 * obeyed; `retry-after-ms` / `retry-after` waited for, otherwise 0.5 s with the
 * same jitter — so each attempt can be given min(MODEL_ATTEMPT_TIMEOUT_MS, deadline − now) and none
 * is sent when less than the path's shortest attempt is left. What a request
 * contains is untouched: the caller's params go out byte for byte.
 */

/** Thrown instead of sending an attempt that could only be cut short. */
export class DeadlineExceededError extends Error {
  override name = "DeadlineExceededError";
}

export interface AttemptOptions {
  timeout: number;
  maxRetries: 0;
}

/** The SDK's own retry decision (client.js shouldRetry), for an error thrown with maxRetries 0. */
export function isRetryable(err: unknown): boolean {
  if (err instanceof Anthropic.APIUserAbortError) return false;
  if (err instanceof Anthropic.APIConnectionError) return true; // includes APIConnectionTimeoutError
  if (err instanceof Anthropic.APIError) {
    const should = err.headers?.get("x-should-retry");
    if (should === "true") return true;
    if (should === "false") return false;
    const s = err.status ?? 0;
    return s === 408 || s === 409 || s === 429 || s >= 500;
  }
  return false;
}

/** How long the SDK would wait before its retry (client.js retryRequest). */
export function retryDelayMs(err: unknown, random: () => number = Math.random): number {
  const headers = err instanceof Anthropic.APIError ? err.headers : undefined;
  const ms = headers?.get("retry-after-ms");
  if (ms) {
    const n = parseFloat(ms);
    if (!Number.isNaN(n)) return n;
  }
  const after = headers?.get("retry-after");
  if (after) {
    const s = parseFloat(after);
    return Number.isNaN(s) ? Date.parse(after) - Date.now() : s * 1000;
  }
  return 0.5 * (1 - random() * 0.25) * 1000;
}

/**
 * The wait before the transport retry. An object, so a test on a fake clock
 * can make the wait cost clock time too (vi.spyOn(retryClock, "sleep")) —
 * otherwise the test would pin a world production never produces.
 */
export const retryClock = {
  sleep: (ms: number) => new Promise<void>((r) => setTimeout(r, Math.max(0, ms))),
};

/**
 * Send `send` at most twice (the first attempt and one transport retry), each
 * with timeout min(MODEL_ATTEMPT_TIMEOUT_MS, deadline − now). With less than
 * `minAttemptMs` left no attempt is sent: DeadlineExceededError, which the
 * caller's existing failure path turns into the degraded result.
 */
export async function sendBeforeDeadline<T>(
  send: (options: AttemptOptions) => Promise<T>,
  deadline: number,
  minAttemptMs: number
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const left = deadline - Date.now();
    if (left < minAttemptMs) {
      throw new DeadlineExceededError(`${left}ms left before the deadline, under the ${minAttemptMs}ms an attempt needs`);
    }
    try {
      return await send({ timeout: Math.min(MODEL_ATTEMPT_TIMEOUT_MS, left), maxRetries: 0 });
    } catch (err) {
      if (attempt >= 1 || !isRetryable(err)) throw err;
      const wait = retryDelayMs(err);
      // the retry would start with too little left — a long retry-after included:
      // give up now rather than wait past the cap or send an attempt to be cut
      if (deadline - Date.now() - wait < minAttemptMs) throw err;
      await retryClock.sleep(wait);
    }
  }
}
