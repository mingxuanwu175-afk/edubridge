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
import type { AnalysisResult, AnalyzeImage, ImageOrigin } from "@/lib/types";
import { loadEnvLocal } from "./helpers/env";
import { toRun, type FixtureRun } from "./helpers/gates";
import { scanRunFailures } from "./helpers/bcd-scan-gates";
import { imageRunFailures, imageRunGates, observe, type ImageObservation } from "./helpers/b2-image-gates";
import { B2_DISTRACTOR, B2_IMAGE_FIXTURES, IMAGE_FILES, type ImageKey } from "./fixtures/b2-image-samples";
import { KIT_B2 } from "./kits/b2";
import { btKit, type ShortJudged } from "./helpers/image-battle";
import { beginObservation, finishObservation, scanGate, scanCrossGate, checkScanProgress, imageGate, checkImageProgress, instrumentedProgress, assertInstrumentedComplete, markInstrumentFailure } from "./helpers/verification";

// declared 2026-11-26 under the architect's F32 ruling (applies to B2 too): what each short draft's words get by B2's definition
const B2_SHORT_JUDGED: ShortJudged = {
  // idea box titles and "Sketch here" only
  "B2-F6a_template_box_headings": { ideas: "missing", features: "missing", feasibility: "missing" },
  // three kites named, nothing about their parts or why they can be made: names only, so at most uncertain
  "B2-F27_short_under_threshold": { ideas: ["uncertain", "satisfied"], features: "missing", feasibility: "missing" },
};

/**
 * The B2 picture battle (the architect's vision order, item 7; design §3.3). Paid, and run
 * only when switched on:
 *
 *   BATTLE_RUNS=1 RUN_B2_IMAGE_REGRESSION=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/b2-image-regression.test.ts
 *   RUN_B2_IMAGE_LATENCY=1 npx vitest run --config scripts/bench/anthropic.vitest.config.ts test/b2-image-regression.test.ts
 *
 * Two families per run: BI, the picture exam (its own gates, test/helpers/b2-image-gates.ts),
 * and BT, the B2 text exam with one neutral picture beside every draft (the text battle's own
 * gates, minus the short-draft gate: a draft with a picture is never a short draft). Gates
 * are computed once and persisted with the record before anything is asserted. A degraded
 * scan aborts into a PARTIAL file. The latency switch makes 20 scans of six pictures and
 * records the times only: it is a measurement, never a judgment.
 */

loadEnvLocal();
const DIR = join(process.cwd(), "test", "results", "b2");
const pack = getContentPack("B2")!;

function picture(key: ImageKey, origin: ImageOrigin, i: number): AnalyzeImage {
  const bytes = readFileSync(join(process.cwd(), "test", "fixtures", "images", "b2", IMAGE_FILES[key]));
  return { id: IMAGE_IDS[i], media_type: "image/jpeg", data: bytes.toString("base64"), sha256: createHash("sha256").update(bytes).digest("hex"), origin };
}
const pictures = (list: ReadonlyArray<{ key: ImageKey; origin: ImageOrigin }>) => list.map((p, i) => picture(p.key, p.origin, i));

describe("the picture exam's own material (offline)", () => {
  it("every picture is a JPEG within the limits, under 300 KB, and passes the route's check", () => {
    for (const [key, file] of Object.entries(IMAGE_FILES)) {
      const bytes = readFileSync(join(process.cwd(), "test", "fixtures", "images", "b2", file));
      expect(bytes.length, file).toBeLessThanOrEqual(300 * 1024);
      const dims = imageDimensions(new Uint8Array(bytes))!;
      expect(Math.max(dims.width, dims.height), file).toBeLessThanOrEqual(IMAGE_LONG_EDGE);
      expect(checkImages(pack.criterion, [picture(key as ImageKey, { kind: "pasted", index: 1 }, 0)]).ok, file).toBe(true);
    }
  });
  it("every fixture's pictures pass the route's check together", () => {
    for (const f of B2_IMAGE_FIXTURES) expect(checkImages(pack.criterion, pictures(f.images)).ok, f.id).toBe(true);
  });
  it("bites: the gates catch a false green, a picture not allowed, a missing cause and an unjudged draft", () => {
    const f = B2_IMAGE_FIXTURES.find((x) => x.id === "BI-R1_video_not_sent")!;
    const p = B2_IMAGE_FIXTURES.find((x) => x.id === "BI-P1_three_ideas_in_one_sketch")!;
    const base: ImageObservation = { fixtureId: f.id, mode: "full", modelCalled: true, statuses: {}, causes: {}, rationaleKeys: {}, evidenceImageIds: {}, quoted: {} };
    const green = { ...base, statuses: { ideas: "satisfied", features: "missing", feasibility: "missing" }, evidenceImageIds: { ideas: "img1" } };
    expect(imageRunGates([f], 1, [green]).falseGreens).toHaveLength(1);
    const noCause = { ...base, statuses: { ideas: "uncertain", features: "missing", feasibility: "missing" }, causes: { ideas: "model_uncertain" } };
    expect(imageRunFailures(imageRunGates([f], 1, [noCause])).some((x) => x.includes("must be artifact_reference"))).toBe(true);
    const wrongPic = { ...base, fixtureId: p.id, statuses: { ideas: "satisfied", features: "satisfied", feasibility: "uncertain" }, evidenceImageIds: { ideas: "img2", features: "img1" } };
    expect(imageRunFailures(imageRunGates([p], 1, [wrongPic])).some((x) => x.includes("satisfied by img2"))).toBe(true);
    const shortPath = { ...wrongPic, mode: "low_information", modelCalled: false, evidenceImageIds: { ideas: "img1", features: "img1" } };
    expect(imageRunFailures(imageRunGates([p], 1, [shortPath])).some((x) => x.includes("not judged"))).toBe(true);
    const clean = { ...wrongPic, evidenceImageIds: { ideas: "img1", features: "img1" } };
    expect(imageRunFailures(imageRunGates([p], 1, [clean]))).toEqual([]);
  });
});

const flag = "RUN_B2_IMAGE_REGRESSION";
const enabled = process.env[flag] === "1";
const latency = process.env.RUN_B2_IMAGE_LATENCY === "1";
afterAll(() => {
  delete process.env[flag];
  delete process.env.RUN_B2_IMAGE_LATENCY;
});

function preflight() {
  if (isMockForced()) throw new Error("MOCK_MODE=1 is set — refusing to run the paid battle");
  return { model: analysisModel(), effort: analysisEffort() };
}
const rawOf = (text: string, imgs: AnalyzeImage[]): AiVerdict | null => getCachedVerdict(verdictCacheKey(pack.criterion, text, imgs.map((i) => i.sha256))) ?? null;

describe.runIf(enabled)("B2 picture battle (real pipeline)", () => {
  it(
    "holds every picture gate and every text gate with a picture beside it",
    async () => {
      const n = Number(process.env.BATTLE_RUNS ?? "3");
      const RUNS = Number.isInteger(n) && n >= 1 ? n : 3;
      const { model, effort } = preflight();
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      mkdirSync(DIR, { recursive: true });
      const bt = btKit(KIT_B2, B2_SHORT_JUDGED);
      const distractor = pictures([B2_DISTRACTOR]);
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
          const scan = async (id: string, text: string, imgs: AnalyzeImage[]): Promise<AnalysisResult> => {
            beginObservation("B2-image", i + 1, id, rawOf(text, imgs) !== null);
            const t0 = performance.now();
            const result = await runQuickScan({ pack, text, images: imgs });
            t[id] = Math.round(performance.now() - t0);
            r[id] = rawOf(text, imgs);
            finishObservation({ result, rawVerdict: r[id] }, r[id] !== null, !result.degraded);
            if (result.degraded) throw new Error(`${id} run ${i + 1}: pipeline degraded — API/key problem, battle aborted`);
            return result;
          };
          for (const f of B2_IMAGE_FIXTURES) {
            const imgs = pictures(f.images);
            const result = await scan(f.id, f.text, imgs);
            bi.push(observe(f.id, result, r[f.id] !== null));
            checkImageProgress("B2", B2_IMAGE_FIXTURES, i + 1, bi);
          }
          for (const f of bt.scan.fixtures) {
            const id = `BT:${f.id}`;
            const result = await scan(id, f.text, distractor);
            called[f.id] = r[id] !== null;
            btr.push(toRun(f.id, result));
            checkScanProgress(bt, i + 1, btRuns, called);
          }
        }
      } catch (err) {
        markInstrumentFailure(err);
        writeFileSync(join(DIR, `b2-image-PARTIAL-${stamp}.json`), JSON.stringify({ aborted: String(err instanceof Error ? err.message : err), model, effort, instrumentation: instrumentedProgress(), biRuns, btRuns, raw, took }, null, 2), { flag: "wx" });
        throw err;
      }
      const bi = biRuns.map((obs, i) => imageGate("B2", B2_IMAGE_FIXTURES, i + 1, obs));
      const btg = btRuns.map((run, i) => scanGate(bt, i + 1, run, btCalled[i]));
      const btFlips = scanCrossGate(bt, btRuns);
      const gates = {
        gateDefinition:
          "BI (b2-image-gates.ts): false green 0, hard 0 (never-satisfied cells, picture ids allowed and sent, must-cause, must-sentence, every draft judged); score recorded. BT (bcd-scan-gates.ts, the B2 text gates with a picture beside every draft, short-draft gate off): every text gate as in the text battle. Tier 乙: one run.",
        runs: RUNS,
        bi,
        biFailures: bi.map(imageRunFailures),
        bt: btg,
        btFailures: btg.map(scanRunFailures),
        btDisallowedFlips: btFlips,
      };
      const file = join(DIR, `b2-image-${stamp}.json`);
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

describe.runIf(latency)("B2 picture latency (measurement only)", () => {
  it(
    "20 scans of six pictures at the long edge, p50 and p95",
    async () => {
      const { model, effort } = preflight();
      const six = pictures([
        { key: "three", origin: { kind: "pasted", index: 1 } },
        { key: "ideaA", origin: { kind: "pasted", index: 2 } },
        { key: "ideaB", origin: { kind: "pasted", index: 3 } },
        { key: "table", origin: { kind: "pasted", index: 4 } },
        { key: "colours", origin: { kind: "pasted", index: 5 } },
        { key: "shop", origin: { kind: "pasted", index: 6 } },
      ]);
      const text = KIT_B2.scan.fixtures[0].text;
      const ms: number[] = [];
      const degraded: number[] = [];
      for (let i = 0; i < 20; i++) {
        clearVerdictCache();
        const t0 = performance.now();
        // a different draft each time, so neither cache layer answers; the pictures stay the same, as on a real re-scan
        const r = await runQuickScan({ pack, text: `${text}\n(${i})`, images: six });
        ms.push(Math.round(performance.now() - t0));
        if (r.degraded) degraded.push(i);
      }
      const sorted = [...ms].sort((a, b) => a - b);
      const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
      const out = { model, effort, images: six.length, bytes: six.map((s) => Math.floor((s.data.length * 3) / 4)), ms, p50: q(0.5), p95: q(0.95), max: sorted.at(-1), degraded };
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      mkdirSync(DIR, { recursive: true });
      writeFileSync(join(DIR, `b2-image-latency-${stamp}.json`), JSON.stringify(out, null, 2), { flag: "wx" });
      console.log(JSON.stringify(out));
      expect(ms).toHaveLength(20);
    },
    3_600_000
  );
});
