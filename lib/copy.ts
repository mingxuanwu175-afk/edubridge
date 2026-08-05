import type { Criterion, FeedbackPack, PointStatus } from "./types";

/**
 * Layer 3 — the copy layer. Deterministic: (checkpoint, verdict, anchor state,
 * reason code) → one preset human-written string. Nothing here is generated.
 *
 * Selection order (A1_judgment_design §3):
 *   cold start (all five missing)  >  reason-code override  >  anchor-keyed rationale
 */

export type Lang = "en" | "zh";

export interface RationaleContext {
  pointId: string;
  status: PointStatus;
  /** status of this checkpoint's anchor, or null when the point has no anchor */
  anchorStatus: PointStatus | null;
  reasonCode: string | null;
  /** true when every checkpoint in the scan came back missing */
  coldStart: boolean;
  /** reason code carried by the problem checkpoint (cold-start persona variant) */
  problemReasonCode: string | null;
  /** whether the student text contains numerals (quantified-unsourced variant) */
  textHasNumerals: boolean;
}

export function selectRationale(
  feedback: FeedbackPack,
  lang: Lang,
  ctx: RationaleContext
): string {
  // satisfied and skipped rows carry no rationale — satisfied shows the
  // student's own quoted words instead; skipped is a user choice, not a verdict.
  if (ctx.status === "satisfied" || ctx.status === "skipped") return "";

  const pack = feedback.rationale[lang];

  if (ctx.coldStart) {
    const coldStart = pack.cold_start as Record<
      string,
      string | { default: string; if_solution_as_problem: string } | undefined
    >;
    const entry = coldStart[ctx.pointId];
    if (typeof entry === "string") return entry;
    if (entry && typeof entry === "object") {
      return ctx.problemReasonCode === "solution_as_problem"
        ? entry.if_solution_as_problem
        : entry.default;
    }
  }

  const point = pack[ctx.pointId as "persona"];
  if (!point) return "";

  if (ctx.reasonCode && point.reason_codes) {
    const rc = point.reason_codes[ctx.reasonCode];
    if (typeof rc === "string") return rc;
    if (rc && typeof rc === "object") {
      return ctx.textHasNumerals ? rc.quantified : rc.default;
    }
  }

  const byStatus = ctx.status === "missing" ? point.missing : point.uncertain;
  if (ctx.anchorStatus === null) {
    return byStatus.anchor_na ?? "";
  }
  return (
    (ctx.anchorStatus === "satisfied"
      ? byStatus.anchor_satisfied
      : byStatus.anchor_unsatisfied) ?? ""
  );
}

export function selectConfirmation(
  feedback: FeedbackPack,
  lang: Lang,
  pointId: string
): string {
  return feedback.confirmation[lang][pointId] ?? "";
}

/** Anchor status lookup used by both the pipeline and the mock. */
export function anchorStatusFor(
  criterion: Criterion,
  pointId: string,
  statuses: Record<string, PointStatus>
): PointStatus | null {
  const cp = criterion.checkpoints.find((c) => c.id === pointId);
  if (!cp || cp.anchor === null) return null;
  return statuses[cp.anchor] ?? "missing";
}

export function hasNumerals(text: string): boolean {
  return /\d/.test(text);
}
