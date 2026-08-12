import { describe, expect, it } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { getContentPack } from "@/content/registry";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { buildVerdictSchema } from "@/lib/ai/schema";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { loadEnvLocal } from "../../test/helpers/env";
import { callDeepSeek, extractJson } from "./client";

loadEnvLocal();
const enabled = process.env.RUN_BENCH === "1";

describe.skipIf(!enabled)("smoke", () => {
  it("one fixture, both candidates", { timeout: 10 * 60 * 1000 }, async () => {
    const pack = getContentPack("A1")!;
    const system = buildSystemPrompt(pack.criterion);
    const zod = buildVerdictSchema(pack.criterion);
    const f = FIXTURES.find((x) => x.id.startsWith("F4")) ?? FIXTURES[0];
    const user = buildUserPrompt(f.text, []);
    const out: string[] = [`fixture: ${f.id}`, `system prompt chars: ${system.length}`, ""];
    for (const model of ["deepseek-v4-pro"]) {
      const r = await callDeepSeek(model, system, user);
      out.push(`### ${model}`);
      out.push(`http=${r.status} ok=${r.ok} latency=${r.latencyMs}ms finish=${r.finishReason} reasoningChars=${r.reasoningChars} failure=${r.failure ?? "-"}`);
      out.push(`usage=${JSON.stringify(r.usage)}`);
      const p = extractJson(r.text);
      out.push(`parseError=${p.error ?? "-"}`);
      if (!p.error) {
        const z = zod.safeParse(p.value);
        out.push(`zodOk=${z.success}`);
        if (!z.success) out.push(`zodIssues=${z.error.issues.slice(0,3).map(i=>i.path.join(".")+": "+i.message).join(" | ")}`);
        out.push(`raw=${JSON.stringify(p.value).slice(0, 900)}`);
      } else {
        out.push(`text=${r.text.slice(0, 500)}`);
      }
      out.push("");
    }
    mkdirSync("test/results", { recursive: true });
    writeFileSync("test/results/bench-smoke.txt", out.join("\n"), "utf8");
    expect(true).toBe(true);
  });
});
