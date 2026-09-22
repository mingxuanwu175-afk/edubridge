import { createHash } from "crypto";
import type { Criterion } from "@/lib/types";
import type { AiVerdict } from "./schema";
import { buildSystemPrompt } from "./prompt";
import { SCHEMA_VERSION } from "./schema";
import { analysisModel } from "./client";
import { analysisEffort } from "./effort";

/**
 * J3① — same-text short-circuit, server layer.
 *
 * Caches the RAW L2 AiVerdict, never the merged result: merge is a cheap pure
 * function of (verdict × current session state) and is recomputed per request,
 * so identity of judgment never collides with monotonic carryover or language
 * switching. The L2 call itself is a pure function of the key below — J3
 * removed turn_history from the L2 prompt precisely so this holds (ruling B).
 *
 * promptRev is the hash of the BUILT system prompt (self-maintaining: any
 * prompt edit changes the key; nobody has to remember to bump a constant).
 *
 * Serverless honesty: this Map lives per warm instance and is best-effort —
 * the durable same-text guarantee for a user's repeat scan is the client
 * layer's response cache; this layer saves tokens whenever an instance stays
 * warm.
 */

const MAX_ENTRIES = 200;
const store = new Map<string, AiVerdict>();

const promptRevByCriterion = new Map<string, string>();

function sha256(s: string): string {
  return createHash("sha256").update(s, "utf8").digest("hex");
}

function promptRev(criterion: Criterion): string {
  const cached = promptRevByCriterion.get(criterion.criterion_id);
  if (cached) return cached;
  const rev = sha256(buildSystemPrompt(criterion));
  promptRevByCriterion.set(criterion.criterion_id, rev);
  return rev;
}

/** Light key normalization: newline style + outer whitespace only. */
function keyNormalize(text: string): string {
  return text.replace(/\r\n?/g, "\n").trim();
}

export function verdictCacheKey(criterion: Criterion, studentText: string): string {
  const evidenceStrictness =
    criterion.checkpoints.find(
      (c) => c.id === criterion.judgment_rules.evidence_strictness_key?.checkpoint
    )?.evidence_strictness?.v1_setting ?? "none";
  const rolePolicy =
    (criterion.task_layer?.["evidence_role_policy"] as string | undefined) ?? "none";
  return sha256(
    [
      keyNormalize(studentText),
      criterion.criterion_id,
      criterion.content_version,
      SCHEMA_VERSION,
      promptRev(criterion),
      analysisModel(),
      // Effort changes the judgment distribution, so a verdict produced at one
      // effort must never replay for a request made at another.
      analysisEffort(),
      evidenceStrictness,
      rolePolicy,
    ].join("\0")
  );
}

export function getCachedVerdict(key: string): AiVerdict | undefined {
  const hit = store.get(key);
  if (hit) {
    // LRU refresh
    store.delete(key);
    store.set(key, hit);
  }
  return hit;
}

export function setCachedVerdict(key: string, verdict: AiVerdict): void {
  if (store.has(key)) store.delete(key);
  store.set(key, verdict);
  if (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
}

/** Test seam. */
export function clearVerdictCache(): void {
  store.clear();
  promptRevByCriterion.clear();
}
