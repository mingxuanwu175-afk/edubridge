import type { ContentPack } from "@/content/registry";
import { normalizeReasonCode } from "./reason-code";
import type { RulesReport } from "./rules/engine";
import { normalizeForSpan, normalizeText } from "./rules/normalize";
import { matchAny } from "./rules/signals";
import { evidenceImageIdOf, evidenceImageRefsOf, type AiVerdict } from "./ai/schema";
import {
  anchorStatusFor,
  hasQuantifiedClaim,
  resolveRationale,
  type Lang,
} from "./copy";
import { selectPriority } from "./priority";
import { carriedEvidenceImage, carriedEvidenceImages, carriedPointIds, sentenceContaining } from "./carry";
import { draftHash } from "./frame";
import { checkScanVerdictSet } from "./ai/verdict-integrity";
import { allSubElementsPresent } from "./subelements";
import { mayOverwrite } from "./cause-priority";
import { imageOutsideOwnSection, quoteOutsideOwnSection } from "./section-gate";
import { isBareQuestion } from "./question-span";
import {
  type AnalysisResult,
  type DowngradeCause,
  type EvidenceImage,
  type PointAssessment,
  type PointStatus,
  type PreviousAssessment,
  type Verdict,
} from "./types";

/**
 * Layer 2b + merge policy (TECH_SPEC §1, architecture invariants 2/3):
 *
 *  - L1 absence locks are final: the model's opinion on a locked checkpoint is
 *    ignored. Rules may only ever prove missing.
 *  - "satisfied" survives ONLY with a verbatim evidence span: normalized
 *    substring check against the student text; failure downgrades to
 *    uncertain. Hallucinated satisfaction is structurally impossible.
 *  - Distinct-span checks: justification's span must not equal problem's;
 *    context's must not equal persona's.
 *  - reason_code from the model is validated against the checkpoint's allowed
 *    list; L1's anti-signal code is the fallback when the model gave none.
 *  - knownStatuses (answer-confirmed / skipped) carry over monotonically.
 */

function allowedReasonCodes(pack: ContentPack, pointId: string): Set<string> {
  const cp = pack.criterion.checkpoints.find((c) => c.id === pointId);
  const fromAntiSignals =
    cp?.layer1.anti_signals
      .map((a) => a.reason_code)
      .filter((r): r is string => Boolean(r)) ?? [];
  const rules = pack.criterion.judgment_rules;
  // Codes the pack admits beyond its anti-signals. A1: restates_problem on
  // justification — produced by the L2b distinct-span gate and by the model
  // itself; it has copy but no L1 anti-signal on some checkpoints.
  fromAntiSignals.push(...(rules.scan_extra_reason_codes?.[pointId] ?? []));
  // J3③: the model may flag an unverifiable external-material mention on the
  // checkpoints the artifact policy covers; merge converts it to a cause.
  if (rules.artifact_policy?.includes(pointId)) {
    fromAntiSignals.push("artifact_reference");
  }
  return new Set(fromAntiSignals);
}

export interface MergeInput {
  pack: ContentPack;
  rules: RulesReport;
  ai: AiVerdict;
  studentText: string;
  knownStatuses: Record<string, PointStatus>;
  /** J3②: earlier satisfied judgments with sentence anchors */
  previousAssessments?: PreviousAssessment[];
  lang?: Lang;
  /**
   * F11: the pictures sent with this scan (id, sha256, where each came from). Absent on a
   * scan with no pictures, and then no line below that reads it can run.
   */
  images?: readonly EvidenceImage[];
}

export function mergeVerdicts(input: MergeInput): AnalysisResult {
  const { pack, rules, ai, studentText, knownStatuses } = input;
  const lang = input.lang ?? "en";
  const criterion = pack.criterion;
  if (!checkScanVerdictSet(criterion, ai)) throw new Error("scan_verdict_set_invalid");
  const normText = normalizeForSpan(studentText);

  const ordered = criterion.checkpoints.slice().sort((a, b) => a.order - b.order);

  // J3②: which earlier satisfied judgments carry into THIS text. Conditional
  // on sentence survival + uniqueness + version match — never unconditional.
  const imageShas = input.images?.map((i) => i.sha256);
  const carried = imageShas
    ? carriedPointIds(criterion, input.previousAssessments, studentText, imageShas)
    : carriedPointIds(criterion, input.previousAssessments, studentText);
  const prevById = new Map<string, PreviousAssessment>(
    (input.previousAssessments ?? []).map((p) => [p.pointId, p])
  );

  // Which checkpoints each rule below covers is the pack's declaration
  // (round 4); the rules, and the order they run in, are this file's.
  const jr = criterion.judgment_rules;
  const veto = jr.consequence_veto;

  // Deterministic fact used to veto contradicted explanations below.
  const consequencePresent = veto
    ? matchAny(normalizeText(studentText), criterion.lexicons[veto.lexicon] ?? [])
    : false;

  interface Working {
    status: Verdict;
    source: PointAssessment["source"];
    reasonCode: string | null;
    span: string | null;
    /** S2-J1: descriptive only — no gate below reads this */
    subElements: Record<string, "present" | "absent" | "unclear">;
    // J1: the true cause. Several gates can apply to one row, and some act on
    // rows that are not satisfied, so execution order alone does not rank
    // them: every write asks mayOverwrite() (lib/cause-priority.ts), which
    // lets a cause replace only what DOWNGRADE_CAUSE_PRIORITY ranks below it.
    cause: DowngradeCause | null;
    /**
     * Fix round R55-R61, R59: the section gate refused this checkpoint's quote. A flag,
     * not read off the cause, because a stronger cause written later can replace
     * outside_own_section (cause-priority) while the refusal still happened.
     */
    quoteOutsideSection?: boolean;
    /** F11: the picture that holds this satisfied row; read only while the row stays satisfied */
    image?: EvidenceImage;
    /** C photo addendum 1: the pictures that hold a satisfied row on a multi-picture board */
    images?: EvidenceImage[];
    /**
     * F11, vision supplement 1: how a picture offered as evidence was refused, so the copy layer
     * can pick the sentence that is true of it: "outside" (its slide names another part) or
     * "not_allowed" (a real picture sent, on a checkpoint pictures may not confirm).
     */
    imageRefused?: "outside" | "not_allowed" | "text_only_quote";
  }
  const working: Record<string, Working> = {};

  for (const cp of ordered) {
    const l1 = rules.points.find((p) => p.pointId === cp.id);
    const modelVerdict = ai.verdicts.find((v) => v.checkpoint_id === cp.id);
    if (!modelVerdict) throw new Error("scan_verdict_set_invalid");

    // L1 lock: proven absent stays missing regardless of the model. This is a
    // primary verdict, not a downgrade — no cause.
    if (l1?.absent) {
      working[cp.id] = {
        status: "missing",
        source: "rules",
        reasonCode: l1.reasonCode,
        span: null,
        // An L1 lock is a proof of absence; the model's description of a
        // checkpoint it never got to judge is not worth carrying.
        subElements: {},
        cause: null,
      };
      continue;
    }

    let status: Verdict = modelVerdict.verdict;
    let source: PointAssessment["source"] = "ai";
    let span = modelVerdict?.evidence_span ?? null;
    let cause: DowngradeCause | null = null;
    let image: EvidenceImage | undefined;
    let images: EvidenceImage[] | undefined;
    let imageOutsideSection = false;
    let imageNotAllowed = false;
    let textOnlyQuoteFailed = false;
    // Architect's ruling, 2026-11-26: set only by a picture citation that passed the host's checks
    // (enough of them or not); a picture-only dot stays lit only then (image_only_dots, below).
    let validPictureRef = false;

    // F11 (design §2.4): a satisfied with no quote and a picture number. Reachable only on
    // a scan that sent pictures: without them `imageId` is null and the quote gate below
    // runs exactly as before. A quote that is given but wrong never reaches here: a made-up
    // quote fails as one, and no picture is allowed to rescue it.
    const imageId = input.images ? evidenceImageIdOf(modelVerdict) : null;
    const quoted = span !== null && span.trim().length > 0;
    // C photo addendum 1: a multi-picture board. Only reachable when the board says
    // image_evidence "multi" and pictures were sent; every other board skips this branch.
    const multiRefs =
      input.images && criterion.input_images?.image_evidence === "multi" ? evidenceImageRefsOf(modelVerdict) : null;
    if (status === "satisfied" && !quoted && multiRefs !== null && multiRefs.length > 0 && input.images) {
      const sentImages = input.images;
      // a picture cited without its line on what it shows counts as not cited
      const cited = multiRefs.filter((r) => r.seen.trim().length > 0);
      const found = cited.map((r) => sentImages.find((i) => i.id === r.id));
      const mayConfirm = criterion.input_images?.image_evidence_checkpoints.includes(cp.id) === true;
      const distinct = new Set(cited.map((r) => r.id)).size === cited.length;
      const need = criterion.input_images?.min_images?.[cp.id] ?? 1;
      span = null;
      if (found.some((f) => f === undefined) || !distinct || !mayConfirm) {
        status = "uncertain";
        source = "ai_downgraded";
        imageNotAllowed = !mayConfirm && cited.length > 0 && found.every((f) => f !== undefined);
        if (mayOverwrite(cause, "image_ref_invalid")) cause = "image_ref_invalid";
      } else if (jr.section_gate !== undefined && found.some((f) => imageOutsideOwnSection(f!.origin, jr.section_gate!))) {
        status = "uncertain";
        source = "ai_downgraded";
        imageOutsideSection = true;
        if (mayOverwrite(cause, "outside_own_section")) cause = "outside_own_section";
      } else if (cited.length < need) {
        status = "uncertain";
        source = "ai_downgraded";
        validPictureRef = true;
        if (mayOverwrite(cause, "image_count_short")) cause = "image_count_short";
      } else {
        validPictureRef = true;
        images = found.map((f) => ({ id: f!.id, sha256: f!.sha256, origin: f!.origin }));
      }
    } else if (status === "satisfied" && !quoted && imageId !== null && input.images) {
      const sent = input.images.find((i) => i.id === imageId);
      const mayConfirm = criterion.input_images?.image_evidence_checkpoints.includes(cp.id) === true;
      span = null;
      if (!sent || !mayConfirm) {
        status = "uncertain";
        source = "ai_downgraded";
        imageNotAllowed = sent !== undefined;
        if (mayOverwrite(cause, "image_ref_invalid")) cause = "image_ref_invalid";
      } else if (jr.section_gate !== undefined && imageOutsideOwnSection(sent.origin, jr.section_gate)) {
        status = "uncertain";
        source = "ai_downgraded";
        imageOutsideSection = true;
        if (mayOverwrite(cause, "outside_own_section")) cause = "outside_own_section";
      } else {
        validPictureRef = true;
        image = { id: sent.id, sha256: sent.sha256, origin: sent.origin };
      }
    } else if (status === "satisfied") {
      // Span-grounding gate: satisfied requires a verbatim substring.
      const ok =
        span !== null &&
        span.trim().length > 0 &&
        normText.includes(normalizeForSpan(span));
      if (!ok) {
        status = "uncertain";
        source = "ai_downgraded";
        // Section 7 close-out, item 15 (R22): no quote at all is its own cause. The status is
        // the same; only the reason said is: nothing was looked for, so nothing "wasn't found".
        const noQuote = span === null || span.trim().length === 0;
        span = null;
        const why = noQuote ? "quote_missing" : "span_verification_failed";
        if (mayOverwrite(cause, why)) cause = why;
        // architect, 2026-11-26: pictures were sent, this checkpoint takes typed text only, and the
        // quote is not in that text. Said as exactly that: nothing claims the quote came from a picture.
        if (!noQuote && input.images && criterion.input_images?.image_evidence_checkpoints.includes(cp.id) !== true) textOnlyQuoteFailed = true;
      }
    } else {
      span = null;
    }

    // Architect's rulings, 2026-11-26 (C packs only): a checkpoint only a picture can confirm
    // does not stand on a typed quote. With no checked picture at all it is missing, as the
    // definition's last sentence says ("If no image ... is submitted, it is missing"); pictures
    // cited but too few stay uncertain (the multi branch above). "Fewer than N could be
    // counted" is true of zero. A board that declares no image_only_checkpoints never enters here.
    if (
      status === "satisfied" &&
      images === undefined &&
      criterion.input_images?.image_only_checkpoints?.includes(cp.id) === true
    ) {
      status = "missing";
      source = "ai_downgraded";
      span = null;
      if (mayOverwrite(cause, "image_count_short")) cause = "image_count_short";
    }

    // A2 fix round 2, JM (R34): the quote is real but the draft's own headings
    // put it outside the part this board judges. Carry runs later, so an answer
    // the student confirmed and inserted anywhere keeps its tick.
    const outsideSection =
      status === "satisfied" && span !== null && jr.section_gate !== undefined && quoteOutsideOwnSection(studentText, span, jr.section_gate);
    if (outsideSection) {
      status = "uncertain";
      source = "ai_downgraded";
      span = null;
      if (mayOverwrite(cause, "outside_own_section")) cause = "outside_own_section";
    }

    // A2 fix round 3, R49: the quote is real but only a question, with no use in it.
    const questionOnly =
      status === "satisfied" &&
      span !== null &&
      jr.question_span_gate?.checkpoints.includes(cp.id) === true &&
      isBareQuestion(span, jr.question_span_gate.use_markers);
    if (questionOnly) {
      status = "uncertain";
      source = "ai_downgraded";
      span = null;
      if (mayOverwrite(cause, "question_without_use")) cause = "question_without_use";
    }

    // S2-J1: keep only the ids that belong to THIS checkpoint. The schema is
    // one flat map for all five (structured output cannot key properties on a
    // sibling field), so filtering here is what stops one checkpoint's row
    // from rendering another's dots.
    const ownSubIds = new Set((cp.sub_elements ?? []).map((s) => s.id));
    const subElements: Record<string, "present" | "absent" | "unclear"> = {};
    for (const [k, v] of Object.entries(modelVerdict?.sub_elements ?? {})) {
      // a dot the model lit from a quote the host just refused isn't confirmed either
      if (ownSubIds.has(k)) subElements[k] = (outsideSection || questionOnly || imageOutsideSection) && v === "present" ? "unclear" : v;
    }
    // Architect's ruling, 2026-11-26 (C2, C5): a dot only a picture can supply is lit only by a
    // valid picture citation; typed text never lights it. A pack without image_only_dots skips this.
    for (const d of criterion.input_images?.image_only_dots ?? []) {
      if (ownSubIds.has(d) && subElements[d] !== undefined && !validPictureRef) subElements[d] = "absent";
    }

    // reason_code determinization (★2 ruling): when an L1 anti-signal fired,
    // its deterministic code outranks whatever the model returned — the same
    // input then always routes to the same rationale string. The model's code
    // fills in only where lexical rules see nothing.
    const allowed = allowedReasonCodes(pack, cp.id);
    let reasonCode: string | null = null;
    if (status !== "satisfied" && l1?.reasonCode) {
      reasonCode = l1.reasonCode;
    } else {
      const claimed = normalizeReasonCode(modelVerdict?.reason_code ?? null, cp.id);
      if (claimed && allowed.has(claimed)) reasonCode = claimed;
    }

    // L1 VETO on contradicted explanations (spec J1.8, invariant 8).
    // Rules may never prove presence — but they CAN refute a model claim that
    // asserts absence. BOTH justification reason codes end by asserting that
    // no consequence was found: restates_cause says "found the origin, did
    // not find its consequences", restates_problem says "nothing was detected
    // yet about what comes of it". On F11 each ran, in different rounds,
    // while the CONSEQUENCE lexicon plainly matched ("strain", "hurt"). A
    // correct status with a false explanation is a defect, so the
    // contradicted code is dropped and honest cause-based copy takes over.
    if (
      cp.id === veto?.checkpoint &&
      (reasonCode === "restates_cause" || reasonCode === "restates_problem") &&
      consequencePresent
    ) {
      reasonCode = null;
    }

    // J1.8-b — the SAME defect through the bare-verdict form (S2-J step-0
    // baseline, run 2). L2 returned justification "missing" with no reason
    // code at all: the veto above had nothing to veto, and the
    // model_uncertain fallback below is gated on "uncertain", so the cause
    // stayed null and copy fell through to justification.missing.
    // anchor_satisfied — a sentence asserting no consequence was detected, on
    // the one fixture whose CONSEQUENCE lexicon plainly matches. The pipeline
    // confirming a consequence while the copy layer denies it is invariant 8
    // exactly; J1.8 closed the contradicted-code form and left this one open.
    //
    // Runs AFTER the veto on purpose. Placed before it, a
    // "missing + restates_cause" verdict would have its code dropped and the
    // residual bare missing would walk past this rule into the same lying
    // path. One rule, both doors.
    //
    // Scope is deliberately narrow, as J1.8's was: justification only, the
    // CONSEQUENCE lexicon only. Rules still prove nothing present — they
    // refute a claim of absence, and the reconciliation is CAPPED at
    // uncertain, so invariant 2 holds (uncertain is not satisfied).
    //
    // Cannot weaken an L1 absence proof: the lock branch above `continue`s,
    // and for justification the gate IS `absent = !consequence`
    // (rules/engine.ts), so a lock and a lexicon hit are mutually exclusive
    // by construction. Downstream, the anchor gate only fires on satisfied,
    // and coherence overwriting model_uncertain is the established, correct
    // precedence — a sharper truth wins.
    if (cp.id === veto?.checkpoint && status === "missing" && consequencePresent) {
      status = "uncertain";
      source = "ai_downgraded";
      span = null;
      if (mayOverwrite(cause, "model_uncertain")) cause = "model_uncertain";
    }

    // J3③: an unverifiable photo/attachment mention flagged by the model
    // becomes the honest cause (never on satisfied — the prompt forbids
    // satisfying on a mention, and a satisfied here means a real span passed).
    if (
      status !== "satisfied" &&
      reasonCode === "artifact_reference" &&
      mayOverwrite(cause, "artifact_reference")
    ) {
      cause = "artifact_reference";
    }

    // A3 scan battle 1, F32: the model called the row satisfied while reporting
    // one of its own halves as not seen. Resolved toward the model's own claim
    // (repair order 2), capped at uncertain. model_uncertain, not
    // elements_unlinked: that sentence says every half was found, and here one
    // was not. Only boards that declare the rule; the dots gate nothing else.
    if (
      status === "satisfied" &&
      jr.satisfied_needs_present_dots?.includes(cp.id) === true &&
      (cp.sub_elements ?? []).some((se) => subElements[se.id] !== "present")
    ) {
      status = "uncertain";
      source = "ai_downgraded";
      span = null;
      if (mayOverwrite(cause, "model_uncertain")) cause = "model_uncertain";
    }

    // S2-J2 (增补 F): every half detected, none of them confirmed as joined
    // into one statement. Sharper than plain model uncertainty, so it is
    // checked first — but ONLY on strictly-all-present. One `unclear` and this
    // does not fire: the sentence says the elements were DETECTED, and unclear
    // is precisely what "detected" is not, so firing there would assert
    // something the trigger condition does not guarantee.
    // Round 4: needs at least two halves. With one, "every part was found,
    // not joined" describes nothing — a single element has no join.
    if (
      status === "uncertain" &&
      mayOverwrite(cause, "elements_unlinked") &&
      reasonCode === null &&
      (cp.sub_elements ?? []).length >= 2 &&
      allSubElementsPresent(cp, subElements)
    ) {
      cause = "elements_unlinked";
    }

    // C1 scan battle 2, F33 (the product owner's consent, 2026-11-21): the model
    // reported one of the row's own dots as present and still returned missing.
    // Resolved toward its own claim, capped at uncertain (the mirror of the rule
    // above). A rules-proven absence never reaches here (the L1 lock continues
    // earlier), and only boards that declare the rule are touched.
    if (
      status === "missing" &&
      source === "ai" &&
      jr.missing_needs_absent_dots?.includes(cp.id) === true &&
      (cp.sub_elements ?? []).some((se) => subElements[se.id] === "present")
    ) {
      status = "uncertain";
      source = "ai_downgraded";
      if (mayOverwrite(cause, "model_uncertain")) cause = "model_uncertain";
    }

    // C2 (the architect's ruling, 2026-11-26, item 6): the model returned missing and named a
    // reason the definition calls uncertain (C2: only non-making skills offered). Raised to
    // uncertain with no cause, so the reason code's own line shows instead of the cold-start
    // line. A rules-proven absence never reaches here; only boards that declare the rule.
    if (
      status === "missing" &&
      source === "ai" &&
      reasonCode !== null &&
      (jr.missing_reason_uncertain ?? []).some((r) => r.checkpoint === cp.id && r.reason_code === reasonCode)
    ) {
      status = "uncertain";
      source = "ai_downgraded";
    }

    // Native model uncertainty with no sharper explanation available: record
    // it as such rather than letting anchor-keyed copy assert un-detected
    // specifics. Lowest-priority cause; never set where a reason code exists.
    if (status === "uncertain" && mayOverwrite(cause, "model_uncertain") && reasonCode === null) {
      cause = "model_uncertain";
    }

    working[cp.id] = {
      status,
      source,
      reasonCode,
      span,
      subElements,
      cause,
      ...(outsideSection || imageOutsideSection ? { quoteOutsideSection: true } : {}),
      ...(image ? { image } : {}),
      ...(images ? { images } : {}),
      ...(imageOutsideSection
        ? { imageRefused: "outside" as const }
        : imageNotAllowed
          ? { imageRefused: "not_allowed" as const }
          : textOnlyQuoteFailed
            ? { imageRefused: "text_only_quote" as const }
            : {}),
    };
  }

  // A4 (the product owner's consent, 2026-11-21): a checkpoint cannot be
  // complete while the anchor it rests on came back missing in this scan (an
  // analysis of findings the draft does not state). Only takes satisfied away,
  // capped at uncertain; boards that declare no anchor_veto are untouched.
  // Fix round R55-R61, R59 (the product owner's consent, 2026-11-26): a rule that
  // declares when_anchor_outside_section also vetoes when the anchor's only quote
  // was refused by the section gate (the anchor confirmed nothing in this board's
  // own section). Either way the vetoed checkpoint's lit dots go to unclear, so its
  // row cannot say "confirmed from what you have written" of a half the veto just
  // took away (invariant 8; the precedent is the section gate's own dots above).
  for (const rule of jr.anchor_veto ?? []) {
    const w = working[rule.checkpoint];
    const anchor = working[rule.anchor];
    const anchorEmpty =
      anchor?.status === "missing" ||
      (rule.when_anchor_outside_section === true && anchor !== undefined && anchor.status !== "satisfied" && anchor.quoteOutsideSection === true);
    if (w && w.status === "satisfied" && anchorEmpty) {
      w.status = "uncertain";
      w.source = "ai_downgraded";
      w.span = null;
      if (mayOverwrite(w.cause, "model_uncertain")) w.cause = "model_uncertain";
      for (const [k, v] of Object.entries(w.subElements)) if (v === "present") w.subElements[k] = "unclear";
    }
  }

  // Evidence dual-role policy `role1_required` (J2): a source that only
  // supports why solving matters cannot satisfy evidence — it credits
  // justification via the prompt. The model's role classification never
  // upgrades anything; here it can only downgrade or explain.
  // L1-locked evidence stays untouched: the lock proved there are no source
  // markers at all, so a model role claim of "a source was detected" would be
  // asserting something the pipeline disproved.
  const dual = jr.dual_role;
  const ev = dual ? working[dual.checkpoint] : undefined;
  if (dual && ev && ev.source !== "rules" && ai.evidence_role === dual.disqualifying_role) {
    if (ev.status === "satisfied") {
      ev.status = "uncertain";
      ev.source = "ai_downgraded";
      ev.span = null;
      if (mayOverwrite(ev.cause, "benefit_source_only")) ev.cause = "benefit_source_only";
    } else if (ev.status === "missing") {
      // SELF-CONTRADICTION RECONCILIATION (J7 battle round 8). The model has
      // asserted two incompatible things about the same text: evidence_role
      // says a role-2 source is present, the verdict says nothing was found.
      // Resolve toward its own detection claim and cap at "uncertain" — this
      // is not a rule proving presence (the L1 lock above still wins
      // absolutely); it is refusing to let "does not satisfy" masquerade as
      // "does not exist". Telling a student "no source detected" while their
      // cited article sits on the page is the exact failure FE-R2 guards.
      // The status reconciles toward the detection claim either way; the cause
      // does not replace a stronger one — a missing row can already carry
      // artifact_reference, which the table ranks above (audit L289).
      ev.status = "uncertain";
      if (mayOverwrite(ev.cause, "benefit_source_only")) ev.cause = "benefit_source_only";
    } else if (mayOverwrite(ev.cause, "benefit_source_only")) {
      // The honest WHY for a role-2-only source, at any non-satisfied status.
      // Never over a stronger cause (span failure, artifact); over the weaker
      // elements_unlinked and model_uncertain, yes (audit L293).
      ev.cause = "benefit_source_only";
    }
  }

  // Distinct-span gates (verified_by_code): identical words cannot satisfy
  // two checkpoints. Cause `duplicate_span` (ruling D): justification keeps
  // its restates_problem reason copy (accurate for this gate); context has a
  // dedicated by_cause row — before J1 it downgraded with no explanation path.
  const distinctPairs: Array<[string, string, string | null]> = (jr.distinct_span ?? []).map(
    (d) => [d.dependent, d.base, d.reason_code]
  );
  for (const [dependent, base, code] of distinctPairs) {
    const d = working[dependent];
    const b = working[base];
    if (
      d?.status === "satisfied" &&
      b?.span &&
      d.span &&
      normalizeForSpan(d.span) === normalizeForSpan(b.span)
    ) {
      d.status = "uncertain";
      d.source = "ai_downgraded";
      d.span = null;
      if (mayOverwrite(d.cause, "duplicate_span")) d.cause = "duplicate_span";
      if (code) d.reasonCode = code;
    }
  }

  // Labelled-field gate (the F3 class): a difficulty quoted from inside a
  // persona-card field ("Common problems:", "Frustrations:") cannot carry a
  // satisfied problem verdict — the card notes it, a statement was not made.
  // Deliberately narrow: "Problem Statement:" is a template heading, never a
  // card field, and stays untouched (F4).
  const prob = jr.label_domain ? working[jr.label_domain.checkpoint] : undefined;
  if (prob?.status === "satisfied" && prob.span) {
    const labelRe = /\b(?:common\s+)?problems?\s*:|frustrations?\s*:/gi;
    const norm = normText;
    const spanIdx = norm.indexOf(normalizeForSpan(prob.span));
    let m: RegExpExecArray | null;
    while ((m = labelRe.exec(norm)) !== null) {
      if (/problem statement\s*:/.test(norm.slice(Math.max(0, m.index - 10), m.index + m[0].length))) {
        continue;
      }
      const fieldStart = m.index + m[0].length;
      const nextLabel = norm.slice(fieldStart).search(/[a-z][a-z ]{1,30}:/);
      const fieldEnd = nextLabel === -1 ? norm.length : fieldStart + nextLabel;
      if (spanIdx >= fieldStart && spanIdx < fieldEnd) {
        prob.status = "uncertain";
        prob.source = "ai_downgraded";
        prob.span = null;
        if (mayOverwrite(prob.cause, "label_domain")) prob.cause = "label_domain";
        break;
      }
    }
  }

  // Anchor-dependency gate (the F6 class): stakes cannot be satisfied for a
  // problem that is not itself satisfied. Deterministic, so this
  // trust-killing false positive stays dead even if the model drifts.
  // Justification ONLY — evidence and context may stand alone by design
  // (F7 requires evidence satisfied with persona missing; F10 requires
  // context satisfied with persona uncertain).
  const gate = jr.anchor_gate;
  const just = gate ? working[gate.checkpoint] : undefined;
  if (gate && just?.status === "satisfied") {
    const problemEffective = carried.has(gate.anchor)
      ? "satisfied"
      : working[gate.anchor]?.status;
    if (problemEffective !== "satisfied") {
      just.status = "uncertain";
      just.source = "ai_downgraded";
      just.span = null;
      // J1.3: the cause states the anchor's REAL status — the reasoning was
      // detected; what failed is the problem beneath it.
      if (problemEffective === "missing") {
        if (mayOverwrite(just.cause, "anchor_missing")) just.cause = "anchor_missing";
      } else if (mayOverwrite(just.cause, "anchor_unconfirmed")) {
        just.cause = "anchor_unconfirmed";
      }
    }
  }

  // Coherence axis (J4): material that belongs to a DIFFERENT matter than the
  // stated problem cannot hold context/evidence/justification. Caps apply to
  // those three only (persona/problem frame_links are recorded, never capped —
  // capping the frame's own anchors would be circular). The frame itself must
  // be server-verified: both provided spans verbatim substrings, and a
  // problem_span present — "different from the problem stated in your text"
  // may only be asserted when a problem span was actually located. Runs after
  // the factual and anchor gates so their higher-priority causes stand.
  // Carried points are exempt STRUCTURALLY: carry overrides working status in
  // the assembly below, so a frame shift can never pull down what a surviving
  // sentence anchor holds (J3② explicit decision — re-scanning after weaving
  // answers in must not punish previously earned marks).
  const frameSpansOk =
    (ai.project_frame.user_span === null ||
      normText.includes(normalizeForSpan(ai.project_frame.user_span))) &&
    ai.project_frame.problem_span !== null &&
    normText.includes(normalizeForSpan(ai.project_frame.problem_span));
  if (frameSpansOk) {
    for (const id of jr.coherence_scope_scan ?? []) {
      const w = working[id];
      const link = ai.verdicts.find((v) => v.checkpoint_id === id)?.frame_link;
      if (!w || link !== "different" || w.status === "missing") continue;
      if (w.status === "satisfied") {
        w.status = "uncertain";
        w.source = "ai_downgraded";
        w.span = null;
      }
      // coherence outranks everything the table puts below it, never the
      // factual gates above it. Its hand-written list once missed
      // elements_unlinked (battle B's F13, fixed in fix round 1); the rule now
      // derives from the table for every gate, not just this one.
      if (mayOverwrite(w.cause, "coherence_mismatch")) {
        w.cause = "coherence_mismatch";
      }
    }
  }

  // Carryover: skipped is a user choice and always survives; a satisfied
  // survives ONLY through its sentence anchor (J3②). A fresh satisfied from
  // this scan naturally also stands. Downgrades this produces are the
  // sanctioned, VISIBLE kind (delta strip) — never silent.
  const statuses: Record<string, PointStatus> = {};
  for (const cp of ordered) {
    if (knownStatuses[cp.id] === "skipped" && working[cp.id].status !== "satisfied") {
      statuses[cp.id] = "skipped";
    } else if (carried.has(cp.id) && working[cp.id].status !== "satisfied") {
      statuses[cp.id] = "satisfied";
    } else {
      statuses[cp.id] = working[cp.id].status;
    }
  }

  const coldStart = ordered.every((cp) => statuses[cp.id] === "missing");
  const numerals = hasQuantifiedClaim(studentText);
  const variant = jr.cold_start_variant;
  const coldStartReason = variant ? working[variant.source_checkpoint]?.reasonCode ?? null : null;

  const assessments: PointAssessment[] = ordered.map((cp) => {
    const w = working[cp.id];
    const status = statuses[cp.id];
    const isCarryOrSkip = status !== w.status;
    const carriedHere = isCarryOrSkip && status === "satisfied";
    const resolved = resolveRationale(pack.feedback, lang, {
      pointId: cp.id,
      status,
      anchorStatus: anchorStatusFor(criterion, cp.id, statuses),
      reasonCode: w.reasonCode,
      cause: isCarryOrSkip ? null : w.cause,
      coldStart,
      coldStartReasonCode: coldStartReason,
      textHasQuantifiedClaim: numerals,
      templateEchoAfterBase: jr.template_echo_after_base,
      ...(input.images ? { imagesSent: true } : {}),
      ...(!isCarryOrSkip && w.imageRefused ? { imageRefused: w.imageRefused } : {}),
    });
    // Carried points RETAIN their earned quote and sentence anchor (J3②) —
    // the judgment transports, not just the checkmark.
    const prev = carriedHere ? prevById.get(cp.id) : undefined;
    const span = carriedHere ? prev?.evidenceQuote ?? null : w.span;
    // F11: a picture holds the row only while the row is still satisfied from it
    const evidenceImage = carriedHere
      ? carriedEvidenceImage(prev, input.images)
      : status === "satisfied" && w.status === "satisfied"
        ? w.image
        : undefined;
    const evidenceImages = carriedHere
      ? carriedEvidenceImages(prev, input.images)
      : status === "satisfied" && w.status === "satisfied"
        ? w.images
        : undefined;
    return {
      pointId: cp.id,
      status,
      // The L2 schema no longer carries a confidence field (see schema.ts:
      // it was the trailing-field degeneration sink). The column stays in the
      // result shape as internal-only metadata, now always null.
      confidence: null,
      source: isCarryOrSkip ? "carryover" : w.source,
      rationale: resolved.text,
      evidenceQuote: status === "satisfied" ? span : null,
      evidenceSentence:
        status === "satisfied"
          ? carriedHere
            ? prev?.evidenceSentence ?? null
            : w.span
              ? sentenceContaining(studentText, w.span)
              : null
          : null,
      reasonCode: w.reasonCode,
      cause: isCarryOrSkip ? null : w.cause,
      rationaleKey: resolved.key,
      subElements: w.subElements,
      ...(evidenceImage ? { evidenceImage } : {}),
      ...(evidenceImages ? { evidenceImages } : {}),
    };
  });

  const satisfiedCount = assessments.filter((a) => a.status === "satisfied").length;

  return {
    resultVersion: 1,
    criterionId: criterion.criterion_id,
    contentVersion: criterion.content_version,
    mode: "full",
    degraded: false,
    assessments,
    satisfiedCount,
    totalCount: ordered.length,
    // Model priority/question ids are advisory only — recomputed here.
    priorityPointId: selectPriority(criterion, statuses),
    nextQuestionId: null,
    // 增补 C: the frame outlives this scan so the answer path can read the
    // same context. Published ONLY when it passed the verification above —
    // an unverified frame must not become a coherence claim one hop later.
    // The draft hash binds it to this exact text (staleness check in
    // lib/frame.ts): a later answer judged against an edited draft's old
    // frame is the same class of error as a stale response.
    projectFrame: frameSpansOk
      ? {
          userSpan: ai.project_frame.user_span,
          problemSpan: ai.project_frame.problem_span,
          draftHash: draftHash(studentText),
        }
      : null,
    analyzedAt: new Date().toISOString(),
  };
}
