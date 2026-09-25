import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { fpSatisfiedFailures, hardGateFailures, type FixtureRun } from "../../test/helpers/gates";
import type { DowngradeCause, Verdict } from "../../lib/types";

/**
 * Re-gate every persisted scan store with the PRODUCTION gate code. No model
 * calls; reads statuses and causes the runners persisted per cell.
 *
 * Why: the seventh column's runner persisted production-gate verdicts and they
 * disagree with scanstats.mjs — the reducer's hand-rolled hard-gate check has
 * no `mustBeSatisfied` clause (F10.evidence), so it printed 0 where the
 * production code says 1. Third instance of the same defect (dedup, FP gate,
 * now this). Every earlier column's "硬门失败" row was produced by that
 * reducer, so every earlier column is re-read here through the real gate.
 *
 * Limits, stated: cells carry status and cause but not rationaleKey, so the
 * copy-key gates (forbiddenKeysFor, global) cannot be evaluated from stores
 * and are reported as "not evaluable" rather than as 0.
 */

const STORES: [string, string][] = [
  ["gemini-3.6-flash (B)", "bench-scan-gemini-b"],
  ["gemini-3.6 adapted", "bench-scan-g36-adapted"],
  ["gemini-3.5-flash", "bench-scan-g35"],
  ["gemini-3.7-flash", "bench-scan-gemini37"],
  ["gemini-3.1-pro-preview", "bench-scan-g31pro"],
  ["glm-5.2", "bench-scan-glm"],
  ["gpt-5.6-terra", "bench-scan-terra"],
  ["gpt-5.6-luna", "bench-scan-luna"],
  ["qwen3.8-max-0902 nothink", "bench-scan-qwen38max0902-nothink"],
];
const POINTS = ["persona", "problem", "context", "justification", "evidence"];

/** One line of a scan store, as the bench runners persist it. */
interface StoreRecord {
  key: string;
  settled?: boolean;
  call: { run: number; fixture: string };
  cells?: Array<{ point: string; status: Verdict; cause: DowngradeCause | null }>;
}

describe("re-gate persisted stores with production gate code", () => {
  it("prints per-run hard-gate and FP failures", () => {
    const out: string[] = [];
    for (const [label, tag] of STORES) {
      const p = `test/results/${tag}.jsonl`;
      if (!existsSync(p)) { out.push(`${label}: no store`); continue; }
      const lines = readFileSync(p, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as StoreRecord).filter((r) => r.settled !== false);
      // keep-last per key; contamination is disclosed separately in the report
      const byKey = new Map<string, StoreRecord>();
      for (const r of lines) byKey.set(r.key, r);
      const recs = [...byKey.values()];
      out.push(`\n## ${label}  (${recs.length} keys)`);
      for (const run of [1, 2, 3]) {
        const hard: string[] = [];
        const fp: string[] = [];
        for (const f of FIXTURES) {
          const rec = recs.find((r) => r.call.run === run && r.call.fixture === f.id);
          if (!rec || !rec.cells?.length) continue;
          const statuses: Record<string, Verdict> = {};
          const causes: Record<string, DowngradeCause | null> = {};
          for (const p of POINTS) {
            const c = rec.cells.find((x) => x.point === p);
            statuses[p] = c?.status ?? "missing";
            causes[p] = c?.cause ?? null;
          }
          const fr: FixtureRun = {
            fixtureId: f.id, statuses, causes, reasonCodes: {}, rationaleKeys: {}, rationales: {}, subElements: {},
            priority: null, degraded: false, mode: "full",
          };
          hard.push(...hardGateFailures(f, fr).filter((h) => !/forbidden copy key/.test(h)));
          fp.push(...fpSatisfiedFailures(f, fr));
        }
        out.push(`run ${run}: hard-gate ${hard.length} | FP ${fp.length} | copy-key: not evaluable from stores`);
        for (const h of [...hard, ...fp]) out.push(`   !! ${h}`);
      }
    }
    writeFileSync("test/results/bench-regate.txt", out.join("\n"), "utf8");
    console.log(out.join("\n"));
    expect(true).toBe(true);
  });
});
