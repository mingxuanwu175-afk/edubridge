import { describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictJsonSchema, buildVerdictSchema } from "@/lib/ai/schema";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callQwen } from "./qwen";
import { extractJson } from "./client";

/**
 * Does DashScope's `json_schema` + strict accept OUR production schema — the
 * real `buildVerdictJsonSchema` output, with the real prompt? OpenAI's strict
 * mode rejected it. A tiny hand-made schema passing (it did, item ①) says
 * nothing about this one. One call per model, real code path, recorded.
 */
loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";
const MODELS = ["qwen3.8-max-0902", "qwen3.8-flash"];

describe.skipIf(!enabled)("qwen: production schema on the wire", () => {
  it("json_schema strict with the real schema", { timeout: 10 * 60 * 1000 }, async () => {
    const pack = getContentPack("A1")!;
    const system = buildSystemPrompt(pack.criterion);
    const schema = buildVerdictJsonSchema(pack.criterion) as Record<string, unknown>;
    const zod = buildVerdictSchema(pack.criterion);
    const f = FIXTURES.find((x) => x.id === "F4_full_pass")!;
    const user = buildUserPrompt(f.text, []);
    const out: string[] = [];
    for (const m of MODELS) {
      const r = await callQwen(m, system, user, { schema, strict: true });
      let zodOk: boolean | null = null;
      if (r.ok) zodOk = zod.safeParse(extractJson(r.text).value).success;
      out.push(`${m}: http=${r.status} latency=${r.latencyMs}ms zod=${zodOk} reasoning=${r.reasoningTokens} ${r.failure ?? ""}`);
      if (r.ok) out.push(`  head: ${JSON.stringify(r.text.slice(0, 120))}`);
    }
    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-qwen-probe.txt", out.join("\n"), "utf8");
    console.log(out.join("\n"));
    expect(true).toBe(true);
  });
});
