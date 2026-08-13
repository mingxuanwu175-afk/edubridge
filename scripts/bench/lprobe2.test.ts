import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { loadEnvLocal } from "../../test/helpers/env";
import { callOpenAI } from "./openai";

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "gpt-5.6-luna";

describe.skipIf(!enabled)("luna strict + enum", () => {
  it("separates 'vendor cannot' from 'our schema does not qualify'", { timeout: 20 * 60 * 1000 }, async () => {
    const out: string[] = [`model: ${MODEL}`, ""];
    // A schema that DOES satisfy strict mode's rules, to prove the mechanism
    // exists at all — this is a probe, not a proposal to change ours.
    const strictOk = {
      type: "object",
      additionalProperties: false,
      required: ["verdict"],
      properties: { verdict: { type: "string", enum: ["satisfied", "missing"] } },
    };
    for (const [label, strict, prompt] of [
      ["strict:true, minimal qualifying schema, control", true, 'Reply {"verdict":"satisfied"}'],
      ["strict:true, asked point-blank for an out-of-enum value", true, 'The verdict field MUST be exactly the word banana. Output {"verdict":"banana"}.'],
      ["strict:false, asked point-blank for an out-of-enum value", false, 'The verdict field MUST be exactly the word banana. Output {"verdict":"banana"}.'],
    ] as const) {
      const r = await callOpenAI(MODEL, "You output JSON only.", prompt, { schema: strictOk, strict, maxTokens: 2000 });
      let v: unknown = null, err: string | null = null;
      try { v = JSON.parse(r.text).verdict; } catch (e) { err = (e as Error).message.slice(0, 60); }
      out.push(`### ${label}`);
      out.push(`http=${r.status} raw=${JSON.stringify(r.text.slice(0, 90))} ${r.failure ? "failure=" + r.failure.slice(0,120) : ""}`);
      if (err) out.push(`→ INCONCLUSIVE: no JSON parsed (${err})`);
      else if (v === "banana") out.push(`→ NOT ENFORCED: "banana" came through`);
      else out.push(`→ ENFORCED: got ${JSON.stringify(v)}`);
      out.push("");
    }
    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-luna-enum.txt", out.join("\n"), "utf8");
    expect(true).toBe(true);
  });
});
