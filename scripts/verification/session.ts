import { appendFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";

export type ObservationId = { family: string; run: number; fixtureId: string };
type GateMeta = { run?: number; complete: boolean; members: string[]; finalRunGate?: boolean };
type GateRecord<T> = GateMeta & { key: string; inputSHA256: string; value: T; failures: string[] };
type Observation = ObservationId & { completed: boolean; cacheBefore: boolean; sdkCalls: number; httpAttempts: number; received: number; modelJudgmentAvailable?: boolean; value?: unknown };
type Sink = (event: Record<string, unknown>) => void;

export class VerificationHalt extends Error {
  constructor(public readonly category: string) { super(category); this.name = "VerificationHalt"; }
}

/** Engineering-only recorder. It never changes a production request, verdict or gate definition. */
export class VerificationSession {
  private blocked: string | null = null;
  private active: Observation | null = null;
  private observations: Observation[] = [];
  private gates = new Map<string, GateRecord<unknown>>();
  private started = new Set<number>();
  private callNo = 0;
  private firstTransportAnnounced = false;
  constructor(readonly family: string, readonly roster: readonly string[], private readonly sink: Sink) {
    if (new Set(roster).size !== roster.length || roster.length === 0) throw new Error("invalid_verification_roster");
  }
  private persist(event: Record<string, unknown>): void {
    try { this.sink(event); }
    catch (error) { this.blocked = error instanceof VerificationHalt ? error.category : "evidence_write_failed"; throw new VerificationHalt(this.blocked); }
  }
  ensureOpen(): void {
    if (this.blocked) throw new VerificationHalt(this.blocked);
  }
  block(category: string, detail?: unknown): void {
    if (!this.blocked) {
      this.blocked = category;
      this.persist({ type: "halt", category, detail, progress: this.progress() });
    }
  }
  stop(category: string, detail?: unknown): never {
    this.block(category, detail);
    throw new VerificationHalt(this.blocked ?? category);
  }
  seal(category: string): void {
    if (this.blocked) return;
    this.blocked = category;
    this.persist({ type: "sealed", category, progress: this.progress() });
  }
  begin(id: ObservationId, cacheBefore = false): void {
    this.ensureOpen();
    if (this.active || id.family !== this.family || !this.roster.includes(id.fixtureId) ||
        !Number.isInteger(id.run) || id.run < 1 || id.run > 3 ||
        this.observations.some(o => o.run === id.run && o.fixtureId === id.fixtureId)) {
      this.stop("invalid_observation_sequence", id);
    }
    const previous = this.progress();
    const expected = this.roster[this.observations.filter(o => o.run === id.run).length];
    if (id.fixtureId !== expected) this.stop("observation_order_changed", id);
    if (id.run > 1 && !previous.passedRuns.includes(id.run - 1)) this.stop("previous_run_not_passed", id);
    this.started.add(id.run);
    this.active = { ...id, completed: false, cacheBefore, sdkCalls: 0, httpAttempts: 0, received: 0 };
    this.persist({ type: "observation_begin", ...this.active });
  }
  sdkRequest(params: unknown): number {
    this.ensureOpen();
    if (!this.active) this.stop("sdk_without_observation");
    const call = ++this.callNo;
    this.active!.sdkCalls++;
    this.persist({ type: "sdk_request", observation: this.id(), call, params });
    return call;
  }
  httpAttempt(wire: unknown): number {
    this.ensureOpen();
    if (!this.active) this.stop("http_without_observation");
    this.active!.httpAttempts++;
    this.persist({ type: "http_attempt", t: new Date().toISOString(), observation: this.id(), attempt: this.active!.httpAttempts, wire });
    return this.active!.httpAttempts;
  }
  httpResponse(attempt: number, response: unknown): void {
    this.persist({ type: "http_response", observation: this.id(), attempt, response });
  }
  announceHTTPStarted(): void {
    if(this.firstTransportAnnounced||process.env.VERIFICATION_LIVE_PROGRESS!=="1")return;
    this.firstTransportAnnounced=true;
    console.log("EDUBRIDGE_SESSION_PROGRESS "+JSON.stringify({kind:"http_attempt_started",t:new Date().toISOString(),family:this.family,state:process.env.VERIFICATION_STATE,fixtureId:this.active?.fixtureId,run:this.active?.run,engineeringCommit:process.env.VERCEL_GIT_COMMIT_SHA??null}));
  }
  sdkResponse(call: number, response: unknown): void {
    if (!this.active) this.stop("response_without_observation");
    this.active!.received++;
    this.persist({ type: "sdk_response", observation: this.id(), call, response });
  }
  sdkError(call: number, error: { name: string; status: number | null }): void {
    this.persist({ type: "sdk_error", observation: this.id(), call, error });
  }
  private id(): ObservationId | null {
    return this.active ? { family: this.active.family, run: this.active.run, fixtureId: this.active.fixtureId } : null;
  }
  finish(value: unknown, modelJudgmentAvailable: boolean, completed = true): void {
    if (!this.active) this.stop("finish_without_observation");
    const observed = { ...this.active!, completed, modelJudgmentAvailable, value };
    if (this.blocked) {
      this.persist({ type: "late_observation", ...observed, completed: false, discarded: true, originalCompleted: completed });
      this.active = null;
      throw new VerificationHalt(this.blocked);
    }
    this.persist({ type: "observation_end", ...observed });
    this.observations.push(observed);
    this.active = null;
    if (!completed) this.stop("observation_not_finished");
  }
  /** Cache by the exact input version. Prefix versions remain explicitly incomplete. */
  evaluate<T>(key: string, inputs: unknown, compute: () => T, failuresOf: (v: T) => string[], meta: GateMeta): T {
    this.ensureOpen();
    const inputSHA256 = createHash("sha256").update(JSON.stringify(inputs)).digest("hex");
    const identity = key + ":" + inputSHA256;
    const existing = this.gates.get(identity);
    if (existing) {
      if (JSON.stringify(meta) !== JSON.stringify({run:existing.run,complete:existing.complete,members:existing.members,finalRunGate:existing.finalRunGate})) {
        // Optional keys are compared by their defined values, never by object insertion order.
        if (existing.run !== meta.run || existing.complete !== meta.complete || existing.finalRunGate !== meta.finalRunGate ||
            JSON.stringify(existing.members) !== JSON.stringify(meta.members)) this.stop("gate_metadata_changed", key);
      }
      return existing.value as T;
    }
    const value = compute();
    const failures = failuresOf(value);
    const record: GateRecord<T> = { ...meta, key, inputSHA256, value, failures };
    this.persist({ type: "gate", ...record });
    this.gates.set(identity, record);
    if (failures.length) this.stop("gate_failed", { key, inputSHA256, failures });
    return value;
  }
  progress() {
    const completedRuns: number[] = [], passedRuns: number[] = [];
    const failedRuns = new Set<number>();
    for (const gate of this.gates.values()) {
      if (!gate.failures.length) continue;
      if (gate.run !== undefined) failedRuns.add(gate.run);
      else {
        const referenced = gate.members.map(m => /^(\d+):/.exec(m)?.[1]).filter((m):m is string => Boolean(m));
        for (const run of referenced.length ? referenced.map(Number) : [...this.started]) failedRuns.add(run);
      }
    }
    for (const run of [1, 2, 3]) {
      const rows = this.observations.filter(o => o.run === run && o.completed);
      const members = new Set(rows.map(o => o.fixtureId));
      const fullGate = [...this.gates.values()].filter(g => g.run === run && g.complete && g.finalRunGate);
      if (members.size === this.roster.length && this.roster.every(id => members.has(id)) && fullGate.length) {
        completedRuns.push(run);
        if (!failedRuns.has(run) && fullGate.every(g => g.failures.length === 0)) passedRuns.push(run);
      }
    }
    return {
      startedRuns: [...this.started], completedRuns, passedRuns,
      membersByRun: [1,2,3].map(run=>({run,completed:this.observations.filter(o=>o.run===run&&o.completed).map(o=>o.fixtureId)})),
      inProgress: this.active, stopped: this.blocked,
    };
  }
  assertComplete(): void {
    this.ensureOpen();
    const p = this.progress();
    if (p.passedRuns.length !== 3) this.stop("three_complete_passed_runs_required", p);
    this.persist({ type: "complete", ...p });
  }
}

let current: VerificationSession | null = null;
let required = false;
export function setVerificationSession(session: VerificationSession | null): void { current = session; }
export function enableRequiredVerification(): void { required = true; }
export function verificationSession(): VerificationSession | null {
  if (!current && (required || process.env.VERIFICATION_REQUIRED === "1")) throw new VerificationHalt("missing_required_session");
  return current;
}
export function assertNoCredential(text: string, secrets: readonly (string|undefined)[] = [process.env.ANTHROPIC_API_KEY,process.env.GH_TOKEN,process.env.GITHUB_TOKEN]): void {
  for (const raw of secrets) {
    if (!raw) continue;
    const secret = raw.replace(/^\uFEFF/,"").trim();
    if (secret.length >= 8 && (text.includes(raw) || text.includes(secret))) throw new VerificationHalt("credential_in_evidence");
  }
}
export function jsonlSink(file: string): Sink {
  mkdirSync(dirname(file), { recursive: true });
  return event => { const line=JSON.stringify(event)+"\n";assertNoCredential(line);appendFileSync(file,line,{encoding:"utf8"}); };
}

