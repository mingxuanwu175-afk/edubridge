import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { getAnthropicClient } from "@/lib/ai/client";
import { clearVerdictCache } from "@/lib/ai/cache";
import { runQuickScan } from "@/lib/pipeline";
import { FIXTURES } from "../../test/fixtures/student-samples";

/**
 * The meter's own proof, before any paid column trusts it ("a guard that fires
 * on nothing is not a guard"). Free: every request names a model that does not
 * exist, which the API refuses with 404 before any token is spent.
 *
 *   BENCH_COLUMN=selftest BENCH_METER_OUT=test/results/bench-2609/selftest.meter.jsonl \
 *   RUN_BENCH_SELFTEST=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts scripts/bench/ameter.test.ts
 *
 * It shows: (1) for a claude-haiku-4-5* id, effort is absent from the body that
 * went on the wire, and present for any other id — Haiku 5.5 included; (2) a call made by the
 * PRODUCTION scan path is recorded, so the setup file and the runner share one
 * client; (3) every HTTP attempt is recorded with its status; (4) the column
 * header names the key's source and the API host.
 */

const enabled = process.env.RUN_BENCH_SELFTEST === "1";
const OUT = process.env.BENCH_METER_OUT ?? "";

type Line = {
  meta?: boolean;
  requestedModel?: string;
  effortSent?: boolean;
  ok?: boolean;
  status?: number | null;
  kind?: string;
  attempts?: Array<{ status: number | null; modelOnWire: string | null; effortOnWire: boolean | null }>;
  keySource?: string;
  baseHost?: string;
};
const lines = (): Line[] => (existsSync(OUT) ? readFileSync(OUT, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as Line) : []);

describe.skipIf(!enabled)("the bench meter, proved on free calls", () => {
  it("strips effort on the wire for Haiku 4.5 only, records every attempt, and sees production calls", { timeout: 120_000 }, async () => {
    expect(process.env.BENCH_COLUMN, "run with BENCH_COLUMN set, so the meter is on").toBe("selftest");
    const client = getAnthropicClient();
    const tiny = { type: "object", required: ["verdict"], additionalProperties: false, properties: { verdict: { type: "string", enum: ["satisfied", "missing"] } } };
    const ask = (model: string) =>
      client.messages.create(
        {
          model,
          max_tokens: 8000,
          system: "You output JSON only.",
          output_config: { effort: "low", format: { type: "json_schema", schema: tiny } },
          messages: [{ role: "user", content: 'Reply {"verdict":"satisfied"}' }],
        } as never,
        { maxRetries: 0 }
      );
    await expect(ask("claude-haiku-4-5-bench-selftest")).rejects.toMatchObject({ status: 404 });
    await expect(ask("claude-haiku-5-5-bench-selftest")).rejects.toMatchObject({ status: 404 });
    await expect(ask("claude-sonnet-0-bench-selftest")).rejects.toMatchObject({ status: 404 });

    // the production scan path, on a model that does not exist: it degrades, and the meter saw its calls
    process.env.ANALYSIS_MODEL = "claude-sonnet-0-bench-selftest-scan";
    clearVerdictCache();
    const pack = getContentPack("A1")!;
    const result = await runQuickScan({ pack, text: FIXTURES.find((f) => f.id.startsWith("F2"))!.text });
    delete process.env.ANALYSIS_MODEL;
    expect(result.degraded).toBe(true);

    const all = lines();
    const meta = all.filter((l) => l.meta);
    expect(meta.length).toBeGreaterThan(0);
    expect(meta[meta.length - 1].keySource).toBe(".env.local");
    expect(meta[meta.length - 1].baseHost).toBe("api.anthropic.com");

    const haiku = all.find((l) => l.requestedModel === "claude-haiku-4-5-bench-selftest")!;
    expect(haiku.effortSent).toBe(false);
    expect(haiku.attempts).toEqual([expect.objectContaining({ status: 404, modelOnWire: "claude-haiku-4-5-bench-selftest", effortOnWire: false })]);
    // any other Haiku is sent effort exactly as production sends it
    const haiku55 = all.find((l) => l.requestedModel === "claude-haiku-5-5-bench-selftest")!;
    expect(haiku55.effortSent).toBe(true);
    expect(haiku55.attempts).toEqual([
      expect.objectContaining({ status: 404, modelOnWire: "claude-haiku-5-5-bench-selftest", effortOnWire: true, effortValueOnWire: "low", thinkingOnWire: false }),
    ]);
    const sonnet = all.find((l) => l.requestedModel === "claude-sonnet-0-bench-selftest")!;
    expect(sonnet.effortSent).toBe(true);
    expect(sonnet.attempts).toEqual([expect.objectContaining({ status: 404, effortOnWire: true })]);

    // production: the repair attempt makes two create() calls, each one HTTP attempt (404 is not retried by the SDK)
    const scan = all.filter((l) => l.requestedModel === "claude-sonnet-0-bench-selftest-scan");
    expect(scan.map((l) => [l.kind, l.ok, l.status, l.attempts?.length])).toEqual([
      ["scan", false, 404, 1],
      ["scan", false, 404, 1],
    ]);
  });
});
