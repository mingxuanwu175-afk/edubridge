import { afterAll, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { clearVerdictCache, getCachedVerdict, verdictCacheKey } from "@/lib/ai/cache";
import { analysisModel } from "@/lib/ai/client";
import { analysisEffort } from "@/lib/ai/effort";
import { isMockForced } from "@/lib/env";
import { checkImages } from "@/lib/image-check";
import { imageDimensions } from "@/lib/images";
import { IMAGE_IDS, IMAGE_LONG_EDGE } from "@/lib/image-limits";
import type { AiVerdict } from "@/lib/ai/schema";
import type { AnalysisResult, AnalyzeImage, ImageOrigin, Verdict } from "@/lib/types";
import { loadEnvLocal } from "./env";
import { toRun, type FixtureRun } from "./gates";
import { expectationAllows } from "../fixtures/student-samples";
import { scanRunFailures } from "./bcd-scan-gates";
import { imageRunFailures, imageRunGates, observe, type ImageObservation } from "./b2-image-gates";
import type { BoardKit } from "./bcd-kit";
import type { ImageFixtureLike, PictureRef } from "../fixtures/image-exam";
import { beginObservation, finishObservation, scanGate, scanCrossGate, checkScanProgress, imageGate, checkImageProgress, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./verification";

/**
 * A board's picture battle (vision order supplement 1: B4 and D1, the same procedure as B2's
 * test/b2-image-regression.test.ts, which stays as it ran). Paid, run only when switched on:
 *
 *   BATTLE_RUNS=1 RUN_<ID>_IMAGE_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/<id>-image-regression.test.ts
 *   RUN_<ID>_IMAGE_LATENCY=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/<id>-image-regression.test.ts
 *
 * Two families per run: BI, the picture exam (b2-image-gates.ts, with the board's sentences
 * that are false on a picture scan), and BT, the board's text exam with one neutral picture
 * beside every draft (the text battle's own gates, minus the short-draft gate). Gates are
 * computed once and persisted with the record before anything is asserted; a degraded scan
 * aborts into a PARTIAL file. The latency switch makes 20 scans of six pictures and records
 * the times only.
 */

/**
 * The architect's ruling of 2026-11-26 on B4-F32 (an expectation built wrong, not a false
 * green): a short draft never reaches the model on the text path, so its text-exam
 * expectation records "not judged"; with a picture beside it the draft IS judged, by design.
 * In the BT family, therefore, every fixture of the kit's short-draft set takes as its
 * expectation the original one united with the verdict its own words get by the board's
 * definition, declared per board before any run (`shortJudged`). The FP gate reads that
 * united expectation: a cell whose definition verdict is satisfied stops counting for it, and
 * a cell whose definition verdict is not (an empty template) stays guarded. Integrity, the
 * verbatim quote and the hard gates are untouched.
 */
export type ShortJudged = Record<string, Record<string, Verdict | Verdict[]>>;

export function btKit(kit: BoardKit, shortJudged: ShortJudged): BoardKit {
  const asList = (c: Verdict | Verdict[]) => (Array.isArray(c) ? c : [c]);
  for (const id of kit.scan.lowInformation) if (!shortJudged[id]) throw new Error(`${kit.id}: short-draft fixture ${id} has no declared definition verdict`);
  const fixtures = kit.scan.fixtures.map((f) => {
    const judged = shortJudged[f.id];
    if (!kit.scan.lowInformation.has(f.id) || !judged) return f;
    const expected = { ...f.expected };
    for (const p of kit.points) {
      const united = [...new Set([...asList(f.expected[p] as Verdict | Verdict[]), ...asList(judged[p])])];
      expected[p] = united.length === 1 ? united[0] : united;
    }
    return { ...f, expected };
  });
  return { ...kit, scan: { ...kit.scan, fixtures, lowInformation: new Set<string>() } };
}

export interface ImageBattleConfig {
  kit: BoardKit;
  files: Record<string, string>;
  fixtures: ImageFixtureLike[];
  distractor: PictureRef;
  falseOnPictures: readonly string[];
  /** the by-definition verdicts of the kit's short-draft fixtures (btKit) */
  shortJudged: ShortJudged;
  /** six picture keys for the latency measurement */
  latencySix: string[];
}

export function registerImageBattle(cfg: ImageBattleConfig): void {
  loadEnvLocal();
  const id = cfg.kit.id;
  const low = id.toLowerCase();
  const DIR = join(process.cwd(), "test", "results", low);
  const pack = getContentPack(id)!;

  function picture(key: string, origin: ImageOrigin, i: number): AnalyzeImage {
    const bytes = readFileSync(join(process.cwd(), "test", "fixtures", "images", low, cfg.files[key]));
    return { id: IMAGE_IDS[i], media_type: "image/jpeg", data: bytes.toString("base64"), sha256: createHash("sha256").update(bytes).digest("hex"), origin };
  }
  const pictures = (list: readonly PictureRef[]) => list.map((p, i) => picture(p.key, p.origin, i));

  describe(`${id} picture exam material (offline)`, () => {
    it("the board takes pictures, and every picture is a JPEG within the limits, under 300 KB, passing the route's check", () => {
      expect(pack.criterion.input_images?.enabled).toBe(true);
      for (const [key, file] of Object.entries(cfg.files)) {
        const bytes = readFileSync(join(process.cwd(), "test", "fixtures", "images", low, file));
        expect(bytes.length, file).toBeLessThanOrEqual(300 * 1024);
        const dims = imageDimensions(new Uint8Array(bytes))!;
        expect(Math.max(dims.width, dims.height), file).toBeLessThanOrEqual(IMAGE_LONG_EDGE);
        expect(checkImages(pack.criterion, [picture(key, { kind: "pasted", index: 1 }, 0)]).ok, file).toBe(true);
      }
    });
    it("every fixture's pictures exist and pass the route's check together; every expectation names this board's checkpoints", () => {
      const ids = pack.criterion.checkpoints.map((c) => c.id).sort();
      for (const f of cfg.fixtures) {
        expect(checkImages(pack.criterion, pictures(f.images)).ok, f.id).toBe(true);
        expect(Object.keys(f.expected).sort(), f.id).toEqual(ids);
      }
    });
    it("every short-draft fixture declares its definition verdict; the united expectation lets a definition-satisfied cell stand and keeps the rest guarded", () => {
      const bt = btKit(cfg.kit, cfg.shortJudged);
      for (const id of cfg.kit.scan.lowInformation) {
        const f = bt.scan.fixtures.find((x) => x.id === id)!;
        for (const p of cfg.kit.points) {
          const allowsSat = expectationAllows(f.expected[p], "satisfied");
          const declared = cfg.shortJudged[id][p];
          expect(allowsSat, `${id}.${p}`).toBe((Array.isArray(declared) ? declared : [declared]).includes("satisfied") || expectationAllows(cfg.kit.scan.fixtures.find((x) => x.id === id)!.expected[p], "satisfied"));
        }
      }
      expect(() => btKit(cfg.kit, {})).toThrow(/no declared definition verdict/);
    });
    it("bites: a sentence false on pictures, and a sentence outside its declared set, are hard failures", () => {
      const f = cfg.fixtures[0];
      const o: ImageObservation = { fixtureId: f.id, mode: "full", modelCalled: true, statuses: {}, causes: {}, rationaleKeys: {}, evidenceImageIds: {}, quoted: {} };
      for (const cp of Object.keys(f.expected)) {
        o.statuses[cp] = "missing";
        o.rationaleKeys[cp] = cfg.falseOnPictures[0];
      }
      expect(imageRunFailures(imageRunGates([f], 1, [o], cfg.falseOnPictures)).some((x) => x.includes("false on a scan that sent pictures"))).toBe(true);
      const withSet = cfg.fixtures.find((x) => x.mustRationaleKey)!;
      const cp = Object.keys(withSet.mustRationaleKey!)[0];
      const o2: ImageObservation = { ...o, fixtureId: withSet.id, statuses: Object.fromEntries(Object.keys(withSet.expected).map((k) => [k, "uncertain"])), rationaleKeys: { [cp]: "by_cause.*.model_uncertain" } };
      expect(imageRunFailures(imageRunGates([withSet], 1, [o2])).some((x) => x.includes(`${cp}: sentence`))).toBe(true);
    });
  });

  const flag = `RUN_${id}_IMAGE_REGRESSION`;
  const latFlag = `RUN_${id}_IMAGE_LATENCY`;
  const enabled = process.env[flag] === "1";
  const latency = process.env[latFlag] === "1";
  afterAll(() => {
    delete process.env[flag];
    delete process.env[latFlag];
  });

  function preflight() {
    if (isMockForced()) throw new Error("MOCK_MODE=1 is set — refusing to run the paid battle");
    return { model: analysisModel(), effort: analysisEffort() };
  }
  const rawOf = (text: string, imgs: AnalyzeImage[]): AiVerdict | null => getCachedVerdict(verdictCacheKey(pack.criterion, text, imgs.map((i) => i.sha256))) ?? null;

  describe.runIf(enabled)(`${id} picture battle (real pipeline)`, () => {
    it(
      "holds every picture gate and every text gate with a picture beside it",
      async () => {
        const n = Number(process.env.BATTLE_RUNS ?? "3");
        const RUNS = Number.isInteger(n) && n >= 1 ? n : 3;
        const { model, effort } = preflight();
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        mkdirSync(DIR, { recursive: true });
        const bt = btKit(cfg.kit, cfg.shortJudged);
        // the architect's rerun of one family: RUN_<ID>_IMAGE_FAMILY=BT runs the text-with-a-picture family only
        const family = process.env[`RUN_${id}_IMAGE_FAMILY`] ?? "all";
        const runBI = family !== "BT";
        const distractor = pictures([cfg.distractor]);
        const biRuns: ImageObservation[][] = [];
        const btRuns: FixtureRun[][] = [];
        const btCalled: Array<Record<string, boolean>> = [];
        const raw: Array<Record<string, AiVerdict | null>> = [];
        const took: Array<Record<string, number>> = [];
        const startedAt = Date.now();
        try {
          for (let i = 0; i < RUNS; i++) {
            clearVerdictCache();
            const bi: ImageObservation[] = [];
            const btr: FixtureRun[] = [];
            const called: Record<string, boolean> = {};
            const r: Record<string, AiVerdict | null> = {};
            const t: Record<string, number> = {};
            biRuns.push(bi);
            btRuns.push(btr);
            btCalled.push(called);
            raw.push(r);
            took.push(t);
            const scan = async (fid: string, text: string, imgs: AnalyzeImage[]): Promise<AnalysisResult> => {
              beginObservation(id + "-image", i + 1, fid, rawOf(text, imgs) !== null);
              const t0 = performance.now();
              const result = await runQuickScan({ pack, text, images: imgs });
              t[fid] = Math.round(performance.now() - t0);
              r[fid] = rawOf(text, imgs);
              finishObservation({ result, rawVerdict: r[fid] }, r[fid] !== null, !result.degraded);
              if (result.degraded) throw new Error(`${fid} run ${i + 1}: pipeline degraded — API/key problem, battle aborted`);
              return result;
            };
            for (const f of runBI ? cfg.fixtures : []) {
              const result = await scan(f.id, f.text, pictures(f.images));
              bi.push(observe(f.id, result, r[f.id] !== null));
              checkImageProgress(id, cfg.fixtures, i + 1, bi, cfg.falseOnPictures);
            }
            for (const f of bt.scan.fixtures) {
              const fid = `BT:${f.id}`;
              const result = await scan(fid, f.text, distractor);
              called[f.id] = r[fid] !== null;
              btr.push(toRun(f.id, result));
              checkScanProgress(bt, i + 1, btRuns, called);
            }
          }
        } catch (err) {
          markInstrumentFailure(err);
          writeFileSync(join(DIR, `${low}-image-PARTIAL-${stamp}.json`), JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, instrumentation: instrumentedProgress(), biRuns, btRuns, raw, took }, null, 2), { flag: "wx" });
          throw err;
        }
        const bi = runBI ? biRuns.map((obs, i) => imageGate(id, cfg.fixtures, i + 1, obs, cfg.falseOnPictures)) : [];
        const btg = btRuns.map((run, i) => scanGate(bt, i + 1, run, btCalled[i]));
        const btFlips = scanCrossGate(bt, btRuns);
        const gates = {
          gateDefinition: `BI (b2-image-gates.ts): false green 0, hard 0 (never-satisfied cells, picture ids allowed and sent, must-cause, must-sentence sets, sentences false on pictures ${JSON.stringify(cfg.falseOnPictures)}, every draft judged); score recorded. BT (bcd-scan-gates.ts, the ${id} text gates with a picture beside every draft, short-draft gate off). Tier 乙: one run.`,
          runs: RUNS,
          family,
          bi,
          biFailures: bi.map(imageRunFailures),
          bt: btg,
          btFailures: btg.map(scanRunFailures),
          btDisallowedFlips: btFlips,
        };
        const file = join(DIR, `${low}-image-${stamp}.json`);
        writeFileSync(file, JSON.stringify({ model, effort, durationMs: Date.now() - startedAt, gates, biRuns, btRuns, raw, took }, null, 2), { flag: "wx" });
        console.log(file, JSON.stringify({ bi: bi.map((g) => `${g.score}/${g.cells}`), bt: btg.map((g) => `${g.score}/${g.scored}`), biFailures: gates.biFailures, btFailures: gates.btFailures }, null, 2));
        gates.biFailures.forEach((f, i) => expect(f, `BI run ${i + 1}`).toEqual([]));
        gates.btFailures.forEach((f, i) => expect(f, `BT run ${i + 1}`).toEqual([]));
        expect(gates.btDisallowedFlips, "BT original cross-run gate").toEqual([]);
        assertInstrumentedComplete();
      },
      3_600_000
    );
  });

  describe.runIf(latency)(`${id} picture latency (measurement only)`, () => {
    it(
      "20 scans of six pictures at the long edge, p50 and p95",
      async () => {
        const { model, effort } = preflight();
        const six = pictures(cfg.latencySix.map((key, i) => ({ key, origin: { kind: "pasted", index: i + 1 } as ImageOrigin })));
        const text = cfg.kit.scan.fixtures[0].text;
        const ms: number[] = [];
        const degraded: number[] = [];
        for (let i = 0; i < 20; i++) {
          clearVerdictCache();
          const t0 = performance.now();
          const r = await runQuickScan({ pack, text: `${text}\n(${i})`, images: six });
          ms.push(Math.round(performance.now() - t0));
          if (r.degraded) degraded.push(i);
        }
        const sorted = [...ms].sort((a, b) => a - b);
        const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
        const out = { model, effort, images: six.length, bytes: six.map((s) => Math.floor((s.data.length * 3) / 4)), ms, p50: q(0.5), p95: q(0.95), max: sorted.at(-1), degraded };
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        mkdirSync(DIR, { recursive: true });
        writeFileSync(join(DIR, `${low}-image-latency-${stamp}.json`), JSON.stringify(out, null, 2), { flag: "wx" });
        console.log(JSON.stringify(out));
        expect(ms).toHaveLength(20);
      },
      3_600_000
    );
  });
}
