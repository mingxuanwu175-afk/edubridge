import type { AnalysisResult, Verdict } from "@/lib/types";
import type { ImageFixtureLike } from "../fixtures/image-exam";

/**
 * The picture exams' gates (B2 first; B4 and D1 in the vision order's supplement 1), computed
 * ONCE per run and persisted with the record; the runner and any later reader only transcribe
 * them. `falseOnPictures`: sentences that would be false on a scan that sent pictures; no
 * fixture may show one (a hard gate).
 */

export interface ImageObservation {
  fixtureId: string;
  mode: string;
  modelCalled: boolean;
  statuses: Record<string, string>;
  causes: Record<string, string | null>;
  rationaleKeys: Record<string, string | null>;
  evidenceImageIds: Record<string, string | null>;
  quoted: Record<string, boolean>;
}

export function observe(fixtureId: string, result: AnalysisResult, modelCalled: boolean): ImageObservation {
  const o: ImageObservation = { fixtureId, mode: result.mode, modelCalled, statuses: {}, causes: {}, rationaleKeys: {}, evidenceImageIds: {}, quoted: {} };
  for (const a of result.assessments) {
    o.statuses[a.pointId] = a.status;
    o.causes[a.pointId] = a.cause;
    o.rationaleKeys[a.pointId] = a.rationaleKey;
    o.evidenceImageIds[a.pointId] = a.evidenceImage?.id ?? null;
    o.quoted[a.pointId] = a.evidenceQuote !== null;
  }
  return o;
}

const inSet = (cell: Verdict | Verdict[], v: string) => (Array.isArray(cell) ? cell.includes(v as Verdict) : cell === v);

export interface ImageRunGates {
  run: number;
  score: number;
  cells: number;
  misses: string[];
  falseGreens: string[];
  hardFails: string[];
}

export function imageRunGates(fixtures: readonly ImageFixtureLike[], runNo: number, obs: readonly ImageObservation[], falseOnPictures: readonly string[] = []): ImageRunGates {
  const g: ImageRunGates = { run: runNo, score: 0, cells: 0, misses: [], falseGreens: [], hardFails: [] };
  for (const f of fixtures) {
    const o = obs.find((x) => x.fixtureId === f.id);
    if (!o) {
      g.hardFails.push(`${f.id}: no observation`);
      continue;
    }
    if (o.mode !== "full" || !o.modelCalled) g.hardFails.push(`${f.id}: not judged (mode ${o.mode}, model called ${o.modelCalled})`);
    for (const [cp, cell] of Object.entries(f.expected)) {
      const got = o.statuses[cp];
      g.cells++;
      if (inSet(cell, got)) g.score++;
      else if (got === "satisfied") g.falseGreens.push(`${f.id}.${cp}: satisfied, expected ${JSON.stringify(cell)}`);
      else g.misses.push(`${f.id}.${cp}: ${got}, expected ${JSON.stringify(cell)}`);
      if (got === "satisfied" && f.neverSatisfied?.includes(cp) && !g.falseGreens.some((x) => x.startsWith(`${f.id}.${cp}:`))) {
        g.hardFails.push(`${f.id}.${cp}: satisfied, never allowed`);
      }
      const id = o.evidenceImageIds[cp];
      if (got === "satisfied" && id !== null && !(f.imageIds?.[cp] ?? []).includes(id)) g.hardFails.push(`${f.id}.${cp}: satisfied by ${id}, allowed ${JSON.stringify(f.imageIds?.[cp] ?? [])}`);
      if (got === "satisfied" && id !== null && Number(id.slice(3)) > f.images.length) g.hardFails.push(`${f.id}.${cp}: ${id} names a picture not sent`);
      const cause = f.mustCause?.[cp];
      if (cause && got !== "satisfied" && o.causes[cp] !== cause) g.hardFails.push(`${f.id}.${cp}: cause ${o.causes[cp]}, must be ${cause}`);
      const key = f.mustRationaleKey?.[cp];
      const keys = key === undefined ? [] : Array.isArray(key) ? key : [key];
      if (keys.length && got !== "satisfied" && !keys.includes(o.rationaleKeys[cp] ?? "")) g.hardFails.push(`${f.id}.${cp}: sentence ${o.rationaleKeys[cp]}, must be ${keys.join(" | ")}`);
      const shown = o.rationaleKeys[cp];
      if (shown && falseOnPictures.includes(shown)) g.hardFails.push(`${f.id}.${cp}: sentence ${shown} is false on a scan that sent pictures`);
    }
  }
  return g;
}

export function imageRunFailures(g: ImageRunGates): string[] {
  return [...g.falseGreens.map((x) => `false green: ${x}`), ...g.hardFails.map((x) => `hard: ${x}`)];
}
