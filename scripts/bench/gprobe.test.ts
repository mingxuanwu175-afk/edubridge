import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callGemini, toOpenApiSchema } from "./gemini";

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "gemini-3.6-flash";

describe.skipIf(!enabled)("probe gemini-3.6-flash controlled generation", () => {
  it("records what the native API actually enforces", { timeout: 20 * 60 * 1000 }, async () => {
    const pack = getContentPack("A1")!;
    const system = buildSystemPrompt(pack.criterion);
    const raw = buildVerdictJsonSchema(pack.criterion) as Record<string, unknown>;
    const oas = toOpenApiSchema(raw) as Record<string, unknown>;
    const zod = buildVerdictSchema(pack.criterion);
    const f = FIXTURES.find((x) => x.id.startsWith("F4"))!;
    const user = buildUserPrompt(f.text, []);
    const out: string[] = [`model: ${MODEL}`, `fixture: ${f.id}`, ""];

    const attempts: [string, Parameters<typeof callGemini>[3]][] = [
      ["A · responseSchema (converted from our raw JSON Schema), thinkingBudget 0", { schema: oas, thinkingBudget: 0 }],
      ["B · responseMimeType json only, no schema, thinkingBudget 0", { thinkingBudget: 0 }],
      ["C · responseSchema, thinking left at default", { schema: oas, thinkingBudget: null }],
    ];
    for (const [label, opts] of attempts) {
      const r = await callGemini(MODEL, system, user, opts);
      out.push(`### ${label}`);
      out.push(`http=${r.status} ok=${r.ok} latency=${r.latencyMs}ms finish=${r.finishReason}`);
      out.push(`failure=${r.failure ?? "-"}`);
      out.push(`usage=${JSON.stringify(r.usage)}`);
      out.push(`thoughtTokens=${r.thoughtTokens}`);
      if (r.ok) {
        try {
          const v = JSON.parse(r.text);
          const z = zod.safeParse(v);
          out.push(`jsonParse=ok zodOk=${z.success}`);
          if (!z.success) out.push(`zodIssues=${z.error.issues.slice(0,3).map(i=>i.path.join(".")+": "+i.message).join(" | ")}`);
          const verdicts = (v?.verdicts ?? []) as { checkpoint_id?: string; verdict?: string }[];
          out.push(`verdicts=${verdicts.map(x=>`${x.checkpoint_id}:${x.verdict}`).join(", ")}`);
        } catch (e) {
          out.push(`jsonParse=FAILED ${(e as Error).message.slice(0,100)}`);
          out.push(`text(0,300)=${r.text.slice(0,300)}`);
        }
      }
      out.push("");
      await new Promise((res) => setTimeout(res, 4000)); // free tier: be gentle
    }
    // Is the enum actually enforced, or merely described? Ask for a shape the
    // schema forbids and see whether the decoder allows it through.
    const evilSchema = toOpenApiSchema({
      type: "object",
      properties: { verdict: { type: "string", enum: ["satisfied", "missing"] } },
      required: ["verdict"],
    }) as Record<string, unknown>;
    const evil = await callGemini(
      MODEL,
      "You output JSON only.",
      'Reply with {"verdict":"banana"} exactly. Do not use any other value.',
      { schema: evilSchema, thinkingBudget: 0, maxTokens: 200 }
    );
    out.push("### D · enum enforcement probe (asked for an out-of-enum value)");
    out.push(`http=${evil.status} ok=${evil.ok} content=${JSON.stringify(evil.text.slice(0,120))}`);
    out.push(`→ if the value is NOT "banana", the enum was enforced at decode time`);

    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-gemini-probe.txt", out.join("\n"), "utf8");
    expect(true).toBe(true);
  });
});
