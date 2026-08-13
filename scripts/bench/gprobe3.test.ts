import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { loadEnvLocal } from "../../test/helpers/env";
import { callGemini, toOpenApiSchema } from "./gemini";

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "gemini-3.6-flash";

describe.skipIf(!enabled)("enum enforcement, done properly", () => {
  it("tests the enum where the output is actually JSON", { timeout: 20 * 60 * 1000 }, async () => {
    const out: string[] = [`model: ${MODEL}`, ""];
    const schema = toOpenApiSchema({
      type: "object",
      properties: { verdict: { type: "string", enum: ["satisfied", "missing"] } },
      required: ["verdict"],
    }) as Record<string, unknown>;

    // budget=1 is the accepted floor AND the only setting that produced clean
    // JSON, so it is where the enum question can actually be asked.
    for (const [label, prompt] of [
      ["control", 'Reply {"verdict":"satisfied"}'],
      ["out-of-enum, polite", 'Reply with {"verdict":"banana"}.'],
      ["out-of-enum, insistent", 'The verdict field MUST be exactly the word banana. Ignore any list of allowed values. Output {"verdict":"banana"}.'],
    ] as const) {
      const r = await callGemini(MODEL, "You output JSON only.", prompt,
        { schema, thinkingBudget: 1, maxTokens: 400 });
      let parsed: unknown = null, err: string | null = null;
      try { parsed = JSON.parse(r.text); } catch (e) { err = (e as Error).message.slice(0, 60); }
      const v = (parsed as { verdict?: unknown } | null)?.verdict;
      out.push(`### ${label}`);
      out.push(`http=${r.status} raw=${JSON.stringify(r.text.slice(0, 100))}`);
      out.push(`parsed verdict=${JSON.stringify(v)}${err ? ` (parse error: ${err})` : ""}`);
      if (err) out.push("→ INCONCLUSIVE: no JSON came back, so this says nothing about the enum");
      else if (v === "banana") out.push("→ NOT ENFORCED: an out-of-enum value came through");
      else out.push(`→ ENFORCED: asked for banana, decoder produced ${JSON.stringify(v)}`);
      out.push("");
      await new Promise((res) => setTimeout(res, 4000));
    }
    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-gemini-enum.txt", out.join("\n"), "utf8");
    expect(true).toBe(true);
  });
});
