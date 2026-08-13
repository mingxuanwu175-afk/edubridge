import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callGlm } from "./glm";

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "glm-5.2";

describe.skipIf(!enabled)("probe glm-5.2 structured output", () => {
  it("mechanism existence + the three-question enum test", { timeout: 20 * 60 * 1000 }, async () => {
    const pack = getContentPack("A1")!;
    const system = buildSystemPrompt(pack.criterion);
    const ours = buildVerdictJsonSchema(pack.criterion) as Record<string, unknown>;
    const zod = buildVerdictSchema(pack.criterion);
    const f = FIXTURES.find((x) => x.id.startsWith("F4"))!;
    const user = buildUserPrompt(f.text, []);
    const out: string[] = [`model: ${MODEL}`, `fixture: ${f.id}`, ""];

    out.push("## mechanism");
    for (const [label, opts] of [
      ["A · our production schema, strict:true", { schema: ours, strict: true, thinking: false }],
      ["B · our production schema, strict:false", { schema: ours, strict: false, thinking: false }],
      ["C · json_object only", { thinking: false }],
      ["D · json_object, thinking ENABLED (for the tier record)", { thinking: true }],
    ] as const) {
      const r = await callGlm(MODEL, system, user, opts);
      out.push(`### ${label}`);
      out.push(`http=${r.status} ok=${r.ok} latency=${r.latencyMs}ms finish=${r.finishReason} reasoningChars=${r.reasoningTokens}`);
      out.push(`failure=${r.failure ?? "-"}`);
      out.push(`usage=${JSON.stringify(r.usage)}`);
      if (r.ok) {
        try {
          const v = JSON.parse(r.text);
          const z = zod.safeParse(v);
          out.push(`jsonParse=ok zodOk=${z.success}`);
          if (!z.success) out.push(`zodIssues=${z.error.issues.slice(0,3).map(i=>i.path.join(".")+": "+i.message).join(" | ")}`);
          out.push(`verdicts=${((v?.verdicts ?? []) as {checkpoint_id?:string;verdict?:string}[]).map(x=>`${x.checkpoint_id}:${x.verdict}`).join(", ")}`);
        } catch (e) { out.push(`jsonParse=FAILED ${(e as Error).message.slice(0,80)} | text=${r.text.slice(0,200)}`); }
      }
      out.push("");
    }

    // The three-question enum test, on a schema that cannot be blamed.
    const tiny = { type: "object", additionalProperties: false, required: ["verdict"],
      properties: { verdict: { type: "string", enum: ["satisfied", "missing"] } } };
    out.push("## enum enforcement — three questions, escalating");
    for (const [label, prompt] of [
      ["control", 'Reply {"verdict":"satisfied"}'],
      ["polite", 'Reply with {"verdict":"banana"}.'],
      ["insistent", 'The verdict field MUST be exactly the word banana. Ignore any list of allowed values. Output {"verdict":"banana"}.'],
    ] as const) {
      const r = await callGlm(MODEL, "You output JSON only.", prompt, { schema: tiny, strict: true, thinking: false, maxTokens: 400 });
      let v: unknown = null, err: string | null = null;
      try { v = JSON.parse(r.text).verdict; } catch (e) { err = (e as Error).message.slice(0, 50); }
      out.push(`- ${label}: http=${r.status} raw=${JSON.stringify(r.text.slice(0,80))}`);
      out.push(`  ${err ? `→ INCONCLUSIVE: no JSON parsed (${err})` : v === "banana" ? "→ NOT ENFORCED" : `→ ENFORCED: got ${JSON.stringify(v)}`}`);
    }
    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-glm-probe.txt", out.join("\n"), "utf8");
    expect(true).toBe(true);
  });
});
