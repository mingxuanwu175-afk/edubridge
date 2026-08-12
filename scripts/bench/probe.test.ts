import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema } from "@/lib/ai/schema";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callOpenAI } from "./openai";

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODEL = "gpt-5.6-luna";

describe.skipIf(!enabled)("probe gpt-5.6-luna structured output", () => {
  it("records what the API actually accepts", { timeout: 20 * 60 * 1000 }, async () => {
    const pack = getContentPack("A1")!;
    const system = buildSystemPrompt(pack.criterion);
    const schema = buildVerdictJsonSchema(pack.criterion) as Record<string, unknown>;
    const f = FIXTURES.find((x) => x.id.startsWith("F4"))!;
    const user = buildUserPrompt(f.text, []);
    const out: string[] = [`model: ${MODEL}`, `fixture: ${f.id}`, ""];

    const attempts: [string, Parameters<typeof callOpenAI>[3]][] = [
      ["A · our production schema, strict:true", { schema, strict: true }],
      ["B · our production schema, strict:false", { schema, strict: false }],
      ["C · json_object only", {}],
    ];
    for (const [label, opts] of attempts) {
      const r = await callOpenAI(MODEL, system, user, opts);
      out.push(`### ${label}`);
      out.push(`http=${r.status} ok=${r.ok} latency=${r.latencyMs}ms finish=${r.finishReason}`);
      out.push(`failure=${r.failure ?? "-"}`);
      out.push(`usage=${JSON.stringify(r.usage)}`);
      out.push(`reasoningTokens=${r.reasoningTokens}`);
      if (r.ok) out.push(`content(0,300)=${r.text.slice(0, 300)}`);
      out.push("");
    }
    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-luna-probe.txt", out.join("\n"), "utf8");
    expect(true).toBe(true);
  });
});
