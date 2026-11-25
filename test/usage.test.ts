import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UsageEventSchema, type StoredUsageEvent } from "@/lib/types";
import { computeStats } from "@/lib/stats";
import { rateLimiter } from "@/lib/rate-limit";
import { ANON_KEY, USAGE_SESSION_KEY, track } from "@/lib/track";

/**
 * Anonymous usage statistics: behaviour only. These pin that an event has no place for
 * anything the student wrote, that nothing is written without a store, that the numbers
 * come out as defined, and that the numbers route is invisible without the key.
 */

const saved: unknown[] = [];
let store: object | null = null;
let listed: StoredUsageEvent[] = [];
vi.mock("@/lib/usage-store", () => ({
  usageRedis: () => store,
  saveUsageEvent: async (_redis: unknown, event: unknown) => void saved.push(event),
  readUsageEvents: async () => listed,
}));

const ID_A = "11111111-aaaa-bbbb-cccc-000000000001";
const ID_B = "22222222-aaaa-bbbb-cccc-000000000002";
const good = { anon: ID_A, session: ID_B, event: "scan_done", board: "A1", n: 0 };

beforeEach(() => {
  saved.length = 0;
  store = {};
  listed = [];
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the event schema is a white list", () => {
  it("accepts the five fields", () => {
    expect(UsageEventSchema.safeParse(good).success).toBe(true);
    expect(UsageEventSchema.safeParse({ ...good, event: "portfolio_run", board: null, n: 13 }).success).toBe(true);
  });
  it.each(["draft", "answer", "text", "fileName", "ip", "userAgent", "ts"])("an event carrying %s is refused whole", (field) => {
    expect(UsageEventSchema.safeParse({ ...good, [field]: "x" }).success).toBe(false);
  });
  it("refuses an unknown event, a long or free-text id, a board that is not an id, and wrong types", () => {
    for (const bad of [
      { ...good, event: "typed" },
      { ...good, anon: "a".repeat(65) },
      { ...good, anon: "my user is a student" },
      { ...good, session: "" },
      { ...good, board: "the lamp" },
      { ...good, n: "1" },
      { ...good, n: 1.5 },
      { ...good, n: 101 },
      { anon: ID_A, session: ID_B, event: "visit" },
    ]) {
      expect(UsageEventSchema.safeParse(bad).success).toBe(false);
    }
  });
});

describe("the browser side", () => {
  const memory = () => {
    const m = new Map<string, string>();
    return { m, api: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } };
  };
  const send = async (): Promise<{ url: string; body: Record<string, unknown> }[]> => {
    const sent: { url: string; blob: Blob }[] = [];
    vi.stubGlobal("window", {});
    vi.stubGlobal("navigator", { sendBeacon: (url: string, blob: Blob) => (sent.push({ url, blob }), true) });
    track("answer_sent", "B1");
    return Promise.all(sent.map(async (s) => ({ url: s.url, body: JSON.parse(await s.blob.text()) })));
  };
  it("sends exactly the schema's fields, one id kept in localStorage and one per session", async () => {
    const local = memory();
    const session = memory();
    vi.stubGlobal("localStorage", local.api);
    vi.stubGlobal("sessionStorage", session.api);
    const [first] = await send();
    expect(first.url).toBe("/api/event");
    expect(Object.keys(first.body).sort()).toEqual(["anon", "board", "event", "n", "session"]);
    expect(UsageEventSchema.safeParse(first.body).success).toBe(true);
    expect([...local.m.keys()]).toEqual([ANON_KEY]);
    expect([...session.m.keys()]).toEqual([USAGE_SESSION_KEY]);
    const [again] = await send();
    expect(again.body.anon).toBe(first.body.anon);
  });
  it("without localStorage the session id stands for both", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
    });
    vi.stubGlobal("sessionStorage", memory().api);
    const [e] = await send();
    expect(e.body.anon).toBe(e.body.session);
  });
  it("outside a browser it does nothing and never throws", () => {
    expect(() => track("visit")).not.toThrow();
  });
});

describe("the store connects with the restricted pair only", () => {
  it("ignores the integration's full-access variables", async () => {
    const real = await vi.importActual<typeof import("@/lib/usage-store")>("@/lib/usage-store");
    for (const name of ["KV_REST_API_URL", "UPSTASH_REDIS_REST_URL"]) vi.stubEnv(name, "https://example.invalid");
    for (const name of ["KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN"]) vi.stubEnv(name, "full-access");
    vi.stubEnv("EDUBRIDGE_REDIS_REST_URL", "");
    vi.stubEnv("EDUBRIDGE_REDIS_REST_TOKEN", "");
    expect(real.usageRedis()).toBeNull();
    vi.stubEnv("EDUBRIDGE_REDIS_REST_URL", "https://example.invalid");
    vi.stubEnv("EDUBRIDGE_REDIS_REST_TOKEN", "restricted");
    expect(real.usageRedis()).not.toBeNull();
  });
});

describe("POST /api/event", () => {
  const post = async (body: string, address = "10.0.0.1") => {
    const { POST } = await import("@/app/api/event/route");
    return POST(new Request("http://x/api/event", { method: "POST", body, headers: { "x-forwarded-for": address } }));
  };
  it("no store: 204 and nothing written", async () => {
    store = null;
    expect((await post(JSON.stringify(good))).status).toBe(204);
    expect(saved).toEqual([]);
  });
  it("a good event is stored with a server time and nothing else", async () => {
    expect((await post(JSON.stringify(good))).status).toBe(204);
    expect(saved).toHaveLength(1);
    expect(Object.keys(saved[0] as object).sort()).toEqual(["anon", "board", "event", "n", "session", "ts"]);
  });
  it("an extra field, broken JSON or an oversized body: 204, nothing written", async () => {
    for (const body of [JSON.stringify({ ...good, draft: "my draft" }), "{", JSON.stringify(good) + " ".repeat(700)]) {
      expect((await post(body)).status).toBe(204);
    }
    expect(saved).toEqual([]);
  });
  it("over 120 a minute from one address is dropped", async () => {
    for (let i = 0; i < 125; i++) await post(JSON.stringify(good), "10.9.9.9");
    expect(saved).toHaveLength(120);
  });
  it("the limiter starts again in the next window", () => {
    const allow = rateLimiter(2, 1000);
    expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 3), allow("a", 1000)]).toEqual([true, true, false, true, true]);
  });
});

describe("GET /api/stats", () => {
  const get = async (header?: string, query = "") => {
    const { GET } = await import("@/app/api/stats/route");
    return GET(new Request(`http://x/api/stats${query}`, header ? { headers: { authorization: header } } : undefined));
  };
  it("404 with no key set, no header, a wrong key, or the key in the address", async () => {
    vi.stubEnv("STATS_KEY", "");
    expect((await get("Bearer ")).status).toBe(404);
    vi.stubEnv("STATS_KEY", "test-key");
    expect((await get()).status).toBe(404);
    expect((await get("Bearer nope")).status).toBe(404);
    expect((await get("test-key")).status).toBe(404);
    expect((await get(undefined, "?key=test-key")).status).toBe(404);
  });
  it("the right key: the numbers", async () => {
    vi.stubEnv("STATS_KEY", "test-key");
    const res = await get("Bearer test-key");
    expect(res.status).toBe(200);
    expect((await res.json()).browsers).toBe(0);
  });
  it("a byte-order mark or whitespace around the stored key does not lock the owner out", async () => {
    vi.stubEnv("STATS_KEY", "﻿test-key\r\n");
    expect((await get("Bearer test-key")).status).toBe(200);
    expect((await get("Bearer test-key2")).status).toBe(404);
  });
  it("the right key and no store: 503", async () => {
    vi.stubEnv("STATS_KEY", "test-key");
    store = null;
    expect((await get("Bearer test-key")).status).toBe(503);
  });
});

describe("computeStats", () => {
  const DAY = 86_400_000;
  const now = Date.UTC(2026, 10, 30, 12);
  let clock = 0;
  const ev = (anon: string, session: string, event: StoredUsageEvent["event"], board: string | null = null, daysAgo = 0): StoredUsageEvent => ({
    anon,
    session,
    event,
    board,
    n: null,
    ts: now - daysAgo * DAY + clock++,
  });

  it("empty", () => {
    expect(computeStats([], now)).toEqual({
      browsers: 0,
      active7d: 0,
      active14d: 0,
      actedAfterFirstScan: { num: 0, den: 0, ratio: null },
      sessions3min: { num: 0, den: 0, ratio: null },
      threeDaysIn14: 0,
      boards: {},
    });
  });

  it("counts browsers by window", () => {
    const s = computeStats([ev("a", "s1", "visit", null, 1), ev("b", "s2", "visit", null, 10), ev("c", "s3", "visit", null, 40)], now);
    expect(s).toMatchObject({ browsers: 3, active7d: 1, active14d: 2 });
  });

  it("acted after the first scan: an answer, the summary or another board, later in that session", () => {
    const events = [
      // answered
      ev("a", "s1", "scan_done", "A1"),
      ev("a", "s1", "answer_sent", "A1"),
      // opened the summary
      ev("b", "s2", "scan_done", "A1"),
      ev("b", "s2", "summary_open", "A1"),
      // opened another board
      ev("c", "s3", "scan_done", "A1"),
      ev("c", "s3", "visit", "B1"),
      // reloaded the same board and went home: not acted
      ev("d", "s4", "scan_done", "A1"),
      ev("d", "s4", "visit", "A1"),
      ev("d", "s4", "visit", null),
      // acted only in a later session
      ev("e", "s5", "scan_done", "A1"),
      ev("e", "s6", "answer_sent", "A1"),
      // a portfolio run scans many boards: that alone is not an action
      ev("f", "s7", "scan_done", "A1"),
      ev("f", "s7", "scan_done", "B1"),
    ];
    expect(computeStats(events, now).actedAfterFirstScan).toEqual({ num: 3, den: 6, ratio: 0.5 });
  });

  it("three minutes: sessions with at least three active events", () => {
    const events = [
      ev("a", "s1", "visit"),
      ev("a", "s1", "active"),
      ev("a", "s1", "active"),
      ev("a", "s1", "active"),
      ev("a", "s2", "active"),
      ev("a", "s2", "active"),
    ];
    expect(computeStats(events, now).sessions3min).toEqual({ num: 1, den: 2, ratio: 0.5 });
  });

  it("three separate days inside the last 14", () => {
    const events = [
      ...[0, 3, 9].map((d) => ev("a", "s", "visit", null, d)),
      ...[0, 0, 3].map((d) => ev("b", "s", "visit", null, d)),
      ...[0, 3, 20].map((d) => ev("c", "s", "visit", null, d)),
    ];
    expect(computeStats(events, now).threeDaysIn14).toBe(1);
  });

  it("scans and answers per board", () => {
    const events = [ev("a", "s", "scan_done", "A1"), ev("a", "s", "scan_done", "A1"), ev("a", "s", "answer_sent", "A1"), ev("a", "s", "scan_done", "D4"), ev("a", "s", "visit", "B1")];
    expect(computeStats(events, now).boards).toEqual({ A1: { scan_done: 2, answer_sent: 1 }, D4: { scan_done: 1, answer_sent: 0 } });
  });
});
