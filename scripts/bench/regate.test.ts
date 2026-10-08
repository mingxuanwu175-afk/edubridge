import { describe, expect, it } from "vitest";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { FIXTURES } from "../../test/fixtures/student-samples";
import { fpSatisfiedFailures, globalCopyKeyFailures, hardGateFailures, type FixtureRun } from "../../test/helpers/gates";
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

/**
 * 2026-09 bench: the production scan battle's own files (test/results/
 * regression-<stamp>.json), re-read through the production gates. Unlike the
 * stores above they carry rationaleKeys, so the copy-key gate is evaluable too.
 * The persisted verdict (gates.perRun) is the record; this only checks that
 * re-reading it through the same code gives the same answer. A missing file,
 * a missing fixture or a different model label is a failure, never a skip, and
 * a DIFFERS is an instrument defect to report, not a verdict to replace.
 * Columns are listed in scripts/bench/battle-columns-2609.json as
 * [model, file].
 */
interface BattleFile {
  model: string;
  runs: FixtureRun[][];
  gates: { perRun: Array<{ run: number; hardGateFails: string[]; falsePositiveSatisfied: string[] }> };
}

export function rereadBattle(j: BattleFile): Array<{ run: number; match: boolean; hard: string[]; fp: string[] }> {
  const byId = new Map(FIXTURES.map((f) => [f.id, f]));
  return j.runs.map((run, i) => {
    const seen = new Set(run.map((r) => r.fixtureId));
    for (const f of FIXTURES) if (!seen.has(f.id)) throw new Error(`run ${i + 1}: no record for ${f.id}`);
    const hard = run.flatMap((r) => [...hardGateFailures(byId.get(r.fixtureId)!, r), ...globalCopyKeyFailures(r)]);
    const fp = run.flatMap((r) => fpSatisfiedFailures(byId.get(r.fixtureId)!, r));
    const persisted = j.gates.perRun[i];
    const same = (a: string[], b: string[]) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
    return { run: i + 1, match: same(hard, persisted.hardGateFails) && same(fp, persisted.falsePositiveSatisfied), hard, fp };
  });
}

const readBattle = (file: string) => JSON.parse(readFileSync(`test/results/${file}`, "utf8")) as BattleFile;

describe("re-read the 2026-09 production battle columns", () => {
  it("the bridge bites: two September Sonnet 5 files match, and one flipped cell differs", () => {
    // one clean column, and one whose persisted verdict is a real hard-gate failure (F10.evidence)
    for (const file of ["regression-2026-09-25T01-14-40-246Z.json", "regression-2026-09-22T07-25-32-147Z.json"]) {
      expect(rereadBattle(readBattle(file)).map((r) => r.match), file).toEqual([true, true, true]);
    }
    const flipped = readBattle("regression-2026-09-25T01-14-40-246Z.json");
    const f10 = flipped.runs[0].find((r) => r.fixtureId.startsWith("F10"))!;
    f10.statuses.evidence = f10.statuses.evidence === "satisfied" ? "missing" : "satisfied";
    expect(rereadBattle(flipped).map((r) => r.match)).toEqual([false, true, true]);
    const dropped = readBattle("regression-2026-09-25T01-14-40-246Z.json");
    dropped.runs[1] = dropped.runs[1].slice(1);
    expect(() => rereadBattle(dropped)).toThrow(/no record/);
  });

  it("every listed 2026-09 column re-reads to its persisted gates", () => {
    const list = JSON.parse(readFileSync("scripts/bench/battle-columns-2609.json", "utf8")) as Array<[string, string]>;
    const out: string[] = ["# 2026-09 bench — scan columns re-read through the production gates", ""];
    const bad: string[] = [];
    for (const [label, file] of list) {
      if (!existsSync(`test/results/${file}`)) { bad.push(`${label}: ${file} missing`); continue; }
      const j = readBattle(file);
      if (j.model !== label) bad.push(`${file}: model ${j.model}, listed as ${label}`);
      out.push(`## ${label} · ${file}`);
      for (const r of rereadBattle(j)) {
        out.push(`run ${r.run}: ${r.match ? "MATCH" : "DIFFERS"} · hard+copy-key ${r.hard.length} · FP ${r.fp.length}`);
        for (const h of [...r.hard, ...r.fp]) out.push(`   !! ${h}`);
        if (!r.match) bad.push(`${label} run ${r.run} DIFFERS`);
      }
      out.push("");
    }
    if (list.length === 0) out.push("(no column listed yet)");
    mkdirSync("test/results/bench-2609", { recursive: true });
    writeFileSync("test/results/bench-2609/regate.txt", out.join("\n"), "utf8");
    console.log(out.join("\n"));
    expect(bad).toEqual([]);
  });
});

/**
 * 2026-10 entrance check (claude-haiku-5-5): re-read every judged shot of
 * test/results/bench-2610/cell.jsonl through the production gate code and
 * compare with the gate verdicts the runner persisted with each shot. The
 * shots carry statuses, causes and rationale keys, so every gate the runner
 * evaluated (hard, copy-key, FP) is evaluable here. No model calls.
 */
interface CellShot {
  key: string;
  fixture: string;
  degraded: boolean;
  statuses: Record<string, Verdict>;
  causes: Record<string, DowngradeCause | null>;
  rationaleKeys: Record<string, string | null>;
  hardGateFails: string[];
  fpSatisfied: string[];
}
const CELL_2610 = "test/results/bench-2610/cell.jsonl";
const readShots = (): CellShot[] =>
  readFileSync(CELL_2610, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as CellShot);
function rereadShot(s: CellShot): boolean {
  const f = FIXTURES.find((x) => x.id === s.fixture);
  if (!f) throw new Error(`no fixture ${s.fixture}`);
  const run: FixtureRun = {
    fixtureId: s.fixture, statuses: s.statuses, causes: s.causes, rationaleKeys: s.rationaleKeys,
    reasonCodes: {}, subElements: {}, rationales: {}, priority: null, degraded: false, mode: "full",
  };
  const hard = [...hardGateFailures(f, run), ...globalCopyKeyFailures(run)];
  const fp = fpSatisfiedFailures(f, run);
  return JSON.stringify(hard) === JSON.stringify(s.hardGateFails) && JSON.stringify(fp) === JSON.stringify(s.fpSatisfied);
}

describe.skipIf(!existsSync(CELL_2610))("re-read the 2026-10 entrance shots", () => {
  it("the read-back bites: a planted F9 justification satisfied differs", () => {
    const shot = readShots().find((s) => !s.degraded && s.fixture.startsWith("F9"))!;
    expect(rereadShot(shot)).toBe(true);
    expect(rereadShot({ ...shot, statuses: { ...shot.statuses, justification: "satisfied" } })).toBe(false);
  });

  it("every judged shot re-reads to its persisted gates", () => {
    const shots = readShots();
    const judged = shots.filter((s) => !s.degraded);
    const out = ["# bench-2610 entrance shots — re-read through the production gates", ""];
    const bad = judged.filter((s) => !rereadShot(s)).map((s) => s.key);
    for (const s of judged) out.push(`${s.key}: ${bad.includes(s.key) ? "DIFFERS" : "MATCH"} · hard+copy-key ${s.hardGateFails.length} · FP ${s.fpSatisfied.length}`);
    out.push("", `${judged.length} judged shot(s), ${shots.length - judged.length} not judged (no verdict to re-read)`);
    writeFileSync("test/results/bench-2610/regate.txt", out.join("\n"), "utf8");
    expect(judged.length).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });
});
