import type { DowngradeCause, Criterion, FeedbackPack, PointStatus } from "./types";

/**
 * Layer 3 — the copy layer. Deterministic: (checkpoint, verdict, cause, anchor
 * state, reason code) → one preset human-written string. Nothing here is
 * generated.
 *
 * Selection order (A1_judgment_design §3 + V1_SPRINT1_SPEC J1):
 *   cold start (all five missing)  >  cause-keyed (the truth of WHY)
 *   >  reason-code override  >  anchor-keyed rationale
 *
 * Every resolution also returns its canonical, language-independent KEY — the
 * observable that lets tests assert WHICH sentence was chosen (invariant 8:
 * a correct status with a false explanation is a defect).
 */

export type Lang = "en" | "zh";

export interface RationaleContext {
  pointId: string;
  status: PointStatus;
  /** status of this checkpoint's anchor, or null when the point has no anchor */
  anchorStatus: PointStatus | null;
  reasonCode: string | null;
  /** the true downgrade cause recorded by merge, if any (J1) */
  cause?: DowngradeCause | null;
  /** true when every checkpoint in the scan came back missing */
  coldStart: boolean;
  /** reason code carried by the problem checkpoint (cold-start persona variant) */
  /** reason code of the pack's cold_start_variant source checkpoint, if any */
  coldStartReasonCode: string | null;
  /** whether the student text carries a statistic (quantified-unsourced variant) */
  textHasQuantifiedClaim: boolean;
  /**
   * Fix round 4, item 3: the draft is under the word threshold, so this row
   * was set to missing without any check. It says exactly that — never a
   * cold-start or missing line, which would claim a detection that never ran
   * (and deny what the page shows, e.g. a user the draft names).
   */
  lowInformation?: boolean;
}

export interface ResolvedRationale {
  /** canonical lang-independent key of the chosen string; null when no copy renders */
  key: string | null;
  text: string;
}

export function resolveRationale(
  feedback: FeedbackPack,
  lang: Lang,
  ctx: RationaleContext
): ResolvedRationale {
  // satisfied and skipped rows carry no rationale — satisfied shows the
  // student's own quoted words instead; skipped is a user choice, not a verdict.
  if (ctx.status === "satisfied" || ctx.status === "skipped") {
    return { key: null, text: "" };
  }

  const pack = feedback.rationale[lang];

  if (ctx.lowInformation) {
    return { key: "low_information_row", text: pack.low_information_row };
  }

  if (ctx.coldStart) {
    const entry = pack.cold_start[ctx.pointId] as
      | string
      | ({ default: string } & Record<string, string>)
      | undefined;
    if (typeof entry === "string") {
      return { key: `cold_start.${ctx.pointId}`, text: entry };
    }
    if (entry && typeof entry === "object") {
      // The variant is the pack's own key, if_<reason code carried by the
      // cold_start_variant's source checkpoint> (A1: if_solution_as_problem,
      // read from problem). No such key → the default sentence.
      const variantKey = ctx.coldStartReasonCode ? `if_${ctx.coldStartReasonCode}` : null;
      const variantText = variantKey ? entry[variantKey] : undefined;
      return typeof variantText === "string"
        ? { key: `cold_start.${ctx.pointId}.${variantKey}`, text: variantText }
        : { key: `cold_start.${ctx.pointId}.default`, text: entry.default };
    }
  }

  // Cause hit outranks everything below cold start: what the pipeline actually
  // detected beats any inference about what the student wrote.
  if (ctx.cause && pack.by_cause) {
    const exact = `${ctx.pointId}.${ctx.cause}`;
    if (typeof pack.by_cause[exact] === "string") {
      return { key: `by_cause.${exact}`, text: pack.by_cause[exact] };
    }
    const wildcard = `*.${ctx.cause}`;
    if (typeof pack.by_cause[wildcard] === "string") {
      return { key: `by_cause.${wildcard}`, text: pack.by_cause[wildcard] };
    }
  }

  const point = pack[ctx.pointId] as
    | { missing: Record<string, string>; uncertain: Record<string, string>; reason_codes?: Record<string, string | { default: string; quantified: string }> }
    | undefined;
  if (!point) return { key: null, text: "" };

  if (ctx.reasonCode && point.reason_codes) {
    const rc = point.reason_codes[ctx.reasonCode];
    const base = `${ctx.pointId}.reason_codes.${ctx.reasonCode}`;
    if (typeof rc === "string") return { key: base, text: rc };
    if (rc && typeof rc === "object") {
      return ctx.textHasQuantifiedClaim
        ? { key: `${base}.quantified`, text: rc.quantified }
        : { key: `${base}.default`, text: rc.default };
    }
  }

  const statusKey = ctx.status === "missing" ? "missing" : "uncertain";
  const byStatus = ctx.status === "missing" ? point.missing : point.uncertain;
  if (ctx.anchorStatus === null) {
    return {
      key: `${ctx.pointId}.${statusKey}.anchor_na`,
      text: byStatus.anchor_na ?? "",
    };
  }
  const anchorKey =
    ctx.anchorStatus === "satisfied" ? "anchor_satisfied" : "anchor_unsatisfied";
  return {
    key: `${ctx.pointId}.${statusKey}.${anchorKey}`,
    text:
      (ctx.anchorStatus === "satisfied"
        ? byStatus.anchor_satisfied
        : byStatus.anchor_unsatisfied) ?? "",
  };
}

export function selectRationale(
  feedback: FeedbackPack,
  lang: Lang,
  ctx: RationaleContext
): string {
  return resolveRationale(feedback, lang, ctx).text;
}

/**
 * W1: re-resolve a rationale in another language from its canonical key.
 *
 * The pipeline bakes ONE language into `PointAssessment.rationale`, but the key
 * beside it is language-independent — so both view models can render the same
 * chosen sentence without re-running any judgment. Returns null when the key
 * does not resolve; callers fall back to the baked string rather than blanking
 * a row (a missing explanation reads as a bug; a wrong-language one is only a
 * cosmetic miss).
 */
export function rationaleTextForKey(
  feedback: FeedbackPack,
  lang: Lang,
  key: string
): string | null {
  const pack = feedback.rationale[lang] as unknown as Record<string, unknown>;

  // by_cause is a FLAT map whose own keys contain dots ("persona.model_uncertain"),
  // so it cannot be walked segment by segment.
  if (key.startsWith("by_cause.")) {
    const byCause = pack.by_cause as Record<string, string> | undefined;
    const hit = byCause?.[key.slice("by_cause.".length)];
    return typeof hit === "string" ? hit : null;
  }

  let node: unknown = pack;
  for (const seg of key.split(".")) {
    if (typeof node !== "object" || node === null) return null;
    node = (node as Record<string, unknown>)[seg];
  }
  return typeof node === "string" ? node : null;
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

/**
 * Does the text carry a STATISTICAL claim — a percentage, an N of M, or a
 * fraction? (fix round §四.)
 *
 * It used to be "does the text contain a digit". A persona tester whose only
 * numbers were "Age: 14" and "grade 9" was told a quantified claim had been
 * found with nothing behind it — about a claim they never made. An age is not
 * a statistic. The flag feeds the same copy variant as before; only what
 * counts as quantified has changed.
 */
export function hasQuantifiedClaim(text: string): boolean {
  const percentage = /\d+(?:\.\d+)?\s*%/;
  const nOfM = /\b\d+\s*(?:out\s+of|of)\s*\d+\b/i;
  const fraction = /\b\d+\s*\/\s*\d+\b/;
  return percentage.test(text) || nOfM.test(text) || fraction.test(text);
}
