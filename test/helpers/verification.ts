import { verificationSession } from "../../scripts/verification/session";
import { VerificationHalt } from "../../scripts/verification/session";
import type { FixtureRun } from "./gates";
import type { BoardKit } from "./bcd-kit";
import { scanRunGates, scanRunFailures, disallowedFlips } from "./bcd-scan-gates";
import { imageRunGates, imageRunFailures, type ImageObservation } from "./b2-image-gates";
import type { ImageFixtureLike } from "../fixtures/image-exam";

/** The old boolean means a model judgment is available, including legitimate cache reuse. */
export function beginObservation(family: string, run: number, fixtureId: string, cacheBefore: boolean): void {
  verificationSession()?.begin({ family, run, fixtureId }, cacheBefore);
}
export function finishObservation(value: unknown, modelJudgmentAvailable: boolean, completed = true): void {
  verificationSession()?.finish(value, modelJudgmentAvailable, completed);
}
export function assertRecordedFailures(key: string, value: string[], run: number, fixtureId: string): void {
  verificationSession()?.evaluate(key, { value, run, fixtureId }, () => value, v => v, {
    run, members: [fixtureId], complete: true, finalRunGate: true,
  });
}
export function scanGate(kit: BoardKit, runNo: number, rows: FixtureRun[], called: Record<string, boolean>) {
  const session = verificationSession();
  const compute = () => scanRunGates(kit, runNo, rows, called);
  if (!session) return compute();
  const members = rows.map(r => r.fixtureId);
  const complete = members.length === kit.scan.fixtures.length &&
    kit.scan.fixtures.every(f => members.includes(f.id));
  return session.evaluate(kit.id + "-scan-per-run:" + runNo, { rows, called }, compute,
    g => scanRunFailures(complete ? g : { ...g, scoreLine: [] }),
    { run: runNo, members, complete, finalRunGate: complete });
}
export function scanCrossGate(kit: BoardKit, runs: FixtureRun[][]) {
  const session = verificationSession();
  const compute = () => disallowedFlips(kit, runs);
  if (!session) return compute();
  const members = runs.flatMap((rows,i) => rows.map(r => (i+1) + ":" + r.fixtureId));
  const complete = runs.length === 3 && runs.every(rows => rows.length === kit.scan.fixtures.length);
  return session.evaluate(kit.id + "-scan-cross", { runs }, compute, v => v, { members, complete });
}
export function instrumentedProgress() { return verificationSession()?.progress(); }
export function checkScanProgress(kit: BoardKit, runNo: number, runs: FixtureRun[][], called: Record<string, boolean>): void {
  if (!verificationSession()) return;
  scanGate(kit, runNo, runs[runNo-1], called);
  scanCrossGate(kit, runs);
}
export function assertInstrumentedComplete(): void { verificationSession()?.assertComplete(); }
export function markInstrumentFailure(error: unknown): void {
  verificationSession()?.block(error instanceof VerificationHalt ? error.category : "runner_not_finished", { error: error instanceof Error ? error.name : "Error" });
}
export function imageGate(board: string, fixtures: readonly ImageFixtureLike[], runNo: number, obs: readonly ImageObservation[], falseOnPictures: readonly string[] = []) {
  const session = verificationSession();
  if (!session) return imageRunGates(fixtures, runNo, obs, falseOnPictures);
  const members = obs.map(o => o.fixtureId);
  const selected = fixtures.filter(f => members.includes(f.id));
  const complete = selected.length === fixtures.length && obs.length === fixtures.length;
  return session.evaluate(board + "-BI-per-run:" + runNo, { fixtures: selected, obs, falseOnPictures },
    () => imageRunGates(selected, runNo, obs, falseOnPictures), imageRunFailures,
    { run: runNo, members, complete, finalRunGate: complete });
}
export function checkImageProgress(board: string, fixtures: readonly ImageFixtureLike[], runNo: number, obs: readonly ImageObservation[], falseOnPictures: readonly string[] = []): void {
  if (verificationSession()) imageGate(board, fixtures, runNo, obs, falseOnPictures);
}
export function observedScanGate<G extends { scoreLine: string[] }>(board: string, roster: readonly {id:string}[], runNo: number, rows: FixtureRun[], called: Record<string, boolean>, compute: () => G, failures: (g:G) => string[]): G {
  const session = verificationSession();
  if (!session) return compute();
  const members = rows.map(r => r.fixtureId);
  const complete = members.length === roster.length && roster.every(f => members.includes(f.id));
  return session.evaluate(board + "-scan-per-run:" + runNo, { rows, called }, compute,
    g => failures(complete ? g : { ...g, scoreLine: [] }),
    { run: runNo, members, complete, finalRunGate: complete });
}
export function observedCrossGate(board: string, rosterSize: number, runs: FixtureRun[][], compute: () => string[]): string[] {
  const session = verificationSession();
  if (!session) return compute();
  return session.evaluate(board + "-scan-cross", { runs }, compute, v => v, {
    members: runs.flatMap((rows,i) => rows.map(r => (i+1) + ":" + r.fixtureId)),
    complete: runs.length === 3 && runs.every(r => r.length === rosterSize),
  });
}
export function instrumentationEnabled(): boolean { return verificationSession() !== null; }
export function observedAggregateGate<G extends Record<string,string[]>>(key: string, inputs: unknown, compute: () => G, run: number, members: string[], complete: boolean): G {
  const session = verificationSession();
  if (!session) return compute();
  return session.evaluate(key, inputs, compute, g => Object.values(g).flat(), { run, members, complete, finalRunGate: complete });
}
export function observedValueGate<T>(key: string, inputs: unknown, compute: () => T, failures: (v:T) => string[], meta: {run?:number;members:string[];complete:boolean;finalRunGate?:boolean}): T {
  const session = verificationSession();
  return session ? session.evaluate(key, inputs, compute, failures, meta) : compute();
}

