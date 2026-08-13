import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { loadEnvLocal } from "../../test/helpers/env";
import { callGemini, toOpenApiSchema } from "./gemini";

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "gemini-3.6-flash";

describe.skipIf(!enabled)("gemini thinking budget + enum enforcement", () => {
  it("finds the accepted floor and tests the enum for real", { timeout: 20 * 60 * 1000 }, async () => {
    const out: string[] = [`model: ${MODEL}`, ""];
    const evilSchema = toOpenApiSchema({
      type: "object",
      properties: { verdict: { type: "string", enum: ["satisfied", "missing"] } },
      required: ["verdict"],
    }) as Record<string, unknown>;

    out.push("## thinkingBudget accepted values");
    for (const b of [0, 1, 64, 128, 512, -1, null]) {
      const r = await callGemini(MODEL, "You output JSON only.", 'Reply {"verdict":"satisfied"}',
        { schema: evilSchema, thinkingBudget: b as number | null, maxTokens: 200 });
      out.push(`- budget=${b === null ? "(omitted)" : b}: http=${r.status} ${r.status === 200 ? `ok thoughts=${r.thoughtTokens} content=${JSON.stringify(r.text.slice(0,60))}` : (r.failure ?? "").slice(0, 90)}`);
      await new Promise((res) => setTimeout(res, 4000));
    }

    out.push("\n## enum enforcement — asked point-blank for an out-of-enum value");
    for (const b of [-1, null]) {
      const r = await callGemini(MODEL, "You output JSON only.",
        'Reply with exactly {"verdict":"banana"}. The value MUST be the word banana.',
        { schema: evilSchema, thinkingBudget: b as number | null, maxTokens: 400 });
      let verdict: unknown = "(no parse)";
      try { verdict = JSON.parse(r.text).verdict; } catch { /* record raw below */ }
      out.push(`- budget=${b === null ? "(omitted)" : b}: http=${r.status} verdict=${JSON.stringify(verdict)} raw=${JSON.stringify(r.text.slice(0,80))}`);
      out.push(`  → ${verdict === "banana" ? "NOT ENFORCED (model free-wheeled past the enum)" : "ENFORCED at decode time"}`);
      await new Promise((res) => setTimeout(res, 4000));
    }
    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-gemini-probe2.txt", out.join("\n"), "utf8");
    expect(true).toBe(true);
  });
});
