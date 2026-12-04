import { answerImageRefsOf, type AnswerVerdict } from "./ai/answer-schema";
import { normalizeReasonCode } from "./reason-code";
import { frameIsUsable } from "./frame";
import { normalizeForSpan } from "./rules/normalize";
import type { Criterion, DowngradeCause, EvidenceImage, JudgmentRules, ProjectFrame } from "./types";
import { quoteOutsideOwnSection } from "./section-gate";

/**
 * Layer 2b for the ANSWER path (Sprint 2 Batch 0).
 *
 * Pure and deterministic, like the scan path's merge: the model reports what it
 * saw, the host decides what that means. Nothing here trusts the model to
 * discipline itself — every veto below is applied by this function, never
 * requested in the prompt.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * WHY THE CAUSE PRIORITY DIFFERS FROM THE SCAN PATH (architect ruling,
 * Sprint 2 增补 B — this comment is the substance of that ruling).
 *
 *   answer path:  span_verification_failed > coherence_mismatch >
 *                 artifact_reference > label_domain > benefit_source_only >
 *                 model_uncertain
 *   scan path:    coherence sits BELOW the factual gates (lib/types.ts
 *                 DOWNGRADE_CAUSE_PRIORITY) — unchanged.
 *
 * The two paths mean different things by "what should I fix". On the scan path
 * the student is reading a diagnosis of a whole draft, and "this cannot be
 * verified" is actionable: write the source into the text. On the answer path
 * the QUESTION HAS ALREADY ESTABLISHED THE CONTEXT, so an off-frame answer
 * means it does not belong to this project at all. Telling that student "the
 * photo cannot be verified" is true, and points them at a repair that will not
 * help. Invariant 8 requires the explanation to match the real fault, not
 * merely to avoid stating a falsehood.
 *
 * Measured consequence of NOT doing this: with the scan path's order ported
 * verbatim, artifact_reference is a factual-gate cause and coherence only
 * overwrites the causes ranked below it (lib/cause-priority.ts mayOverwrite),
 * so an off-frame photo answer resolves to artifact_reference every time. The
 * "different subject" reading is unreachable by construction, not by sampling.
 * ─────────────────────────────────────────────────────────────────────────
 */

/** Answer-path order. Deliberately NOT lib/types.ts DOWNGRADE_CAUSE_PRIORITY. */
export const ANSWER_CAUSE_PRIORITY = [
  "span_verification_failed",
  // C photo addendum 1: only on a board with answer_images, and only for a verdict citing pictures
  "image_ref_invalid",
  "image_count_short",
  "coherence_mismatch",
  "artifact_reference",
  "label_domain",
  "benefit_source_only",
  "model_uncertain",
] as const satisfies readonly DowngradeCause[];

/**
 * A cause this path can rank. A gate below can only record one of these: a
 * cause outside the table is a type error, not a runtime surprise.
 */
export type AnswerCause = (typeof ANSWER_CAUSE_PRIORITY)[number];

const ANSWER_RANK = new Map<DowngradeCause, number>(ANSWER_CAUSE_PRIORITY.map((c, i) => [c, i]));

/**
 * The one cause to report: the highest-ranked of those that applied, or null
 * when none did (a plain miss).
 *
 * Fix round 2, item 2: this replaced `ANSWER_CAUSE_PRIORITY.find(...) ?? null`,
 * under which a recorded cause the table did not name came out as null — and a
 * null cause is rendered by the null-cause sentences (all halves lit, partial
 * credit, the per-checkpoint absence claim), none of which names the cause
 * that actually applied: the false-explanation shape invariant 8 forbids. The
 * type above now refuses such a cause at compile time; if one still arrives at
 * run time, this throws, and the route degrades honestly instead.
 */
export function pickAnswerCause(applied: readonly AnswerCause[]): AnswerCause | null {
  let best: AnswerCause | null = null;
  for (const c of applied) {
    const r = ANSWER_RANK.get(c);
    if (r === undefined) throw new Error(`cause "${c}" is not in ANSWER_CAUSE_PRIORITY`);
    if (best === null || r < ANSWER_RANK.get(best)!) best = c;
  }
  return best;
}

/*
 * Which reason codes each checkpoint may carry, and which checkpoints the
 * coherence cap covers, are the pack's declarations since round 4
 * (judgment_rules.answer_reason_codes / coherence_scope_answer). A code outside
 * its checkpoint's list is discarded rather than trusted — structured output
 * cannot express per-item conditional enums, so this validation lives here.
 *
 * A1's problem list deliberately OMITS label_domain, unlike the scan path. It
 * means "the difficulty sits in a labelled field of the draft" — a claim about
 * the structure of a draft, which an answer to one question does not have. The
 * copy table declares it unreachable, and that omission is what makes the
 * declaration true rather than merely asserted.
 */

/**
 * Every (checkpoint, cause) pair this module can actually produce, DERIVED from
 * the constants the gates use rather than listed by hand.
 *
 * The copy layer's completeness test reads this. Deriving it is the point: add
 * a gate without adding copy and the build goes red, instead of a student
 * quietly receiving a sentence that contradicts the verdict.
 */
export function reachableAnswerCauses(
  checkpointIds: readonly string[],
  rules: JudgmentRules,
  /** C photo addendum 1: the board's picture policy; the picture causes are reachable only with answer_images */
  inputImages?: { answer_images?: boolean; image_evidence?: "multi"; image_evidence_checkpoints?: readonly string[] }
): Array<{ pointId: string; cause: DowngradeCause }> {
  const out: Array<{ pointId: string; cause: DowngradeCause }> = [];
  for (const pointId of checkpointIds) {
    if (inputImages?.answer_images === true && inputImages.image_evidence === "multi") {
      out.push({ pointId, cause: "image_ref_invalid" });
      // a checkpoint pictures may not confirm records image_ref_invalid before any count
      if (inputImages.image_evidence_checkpoints?.includes(pointId)) out.push({ pointId, cause: "image_count_short" });
    }
    // Gate 1 applies everywhere: any checkpoint can be claimed satisfied with
    // a span that is not in the answer.
    out.push({ pointId, cause: "span_verification_failed" });
    if ((rules.coherence_scope_answer ?? []).includes(pointId)) {
      out.push({ pointId, cause: "coherence_mismatch" });
    }
    if (rules.answer_reason_codes?.[pointId]?.includes("artifact_reference")) {
      out.push({ pointId, cause: "artifact_reference" });
    }
    if (rules.dual_role?.checkpoint === pointId) {
      out.push({ pointId, cause: "benefit_source_only" });
    }
  }
  return out;
}

/** One answer a span may legitimately have come from. */
export interface AnswerSource {
  id: string;
  text: string;
}

export interface AnswerGateInput {
  checkpointId: string;
  ai: AnswerVerdict;
  /**
   * S2-J3 增补 A: every answer accumulated for this checkpoint this
   * generation, oldest first. The span is checked against each ONE AT A TIME
   * and never against their concatenation — a span that only exists across the
   * join is a fabricated adjacency, which is the exact thing span verification
   * exists to prevent.
   */
  answers: AnswerSource[];
  /** the draft the frame must still match */
  draftText: string;
  /** frame from the scan this answer continues; null when degraded or absent */
  frame: ProjectFrame | null;
  /** the pack's judgment_rules: which checkpoints each gate below covers */
  rules: JudgmentRules;
  /**
   * This checkpoint's own dot ids, for satisfied_needs_present_dots: the answer
   * schema does not require every dot, so a dot the model left out counts as
   * not seen only if the caller says which dots there are. Without it, the
   * reported dots of this checkpoint are read.
   */
  subElementIds?: readonly string[];
  /** the request's statuses and board, for anchor_veto; without them that rule cannot fire */
  knownStatuses?: Record<string, string>;
  boardSubElements?: Record<string, Record<string, "present" | "absent" | "unclear">>;
  /**
   * C photo addendum 1: the pictures sent with this answer (the scan's still on the page,
   * then the attached ones), whether a picture may confirm this checkpoint, and how many it
   * needs. Absent on every board without answer_images: gate 1b then cannot run.
   */
  images?: { sent: readonly EvidenceImage[]; mayConfirm: boolean; min: number };
  /** Architect's ruling, 2026-11-26: this checkpoint only a picture can confirm (image_only_checkpoints) */
  imageOnly?: boolean;
  /** Architect's ruling, 2026-11-26 (C2, C5): the pack's image_only_dots; lit only by a valid picture citation */
  imageOnlyDots?: readonly string[];
  /** Architect's ruling, 2026-11-26 (C3 followed_plan): judgment_rules.answer_draft_echo_gate covers this checkpoint */
  draftEchoGate?: boolean;
}

export interface AnswerAssessment {
  /** C photo addendum 1: the pictures a satisfied stands on, when it stands on pictures */
  images?: EvidenceImage[];
  status: "satisfied" | "missing";
  /** verified verbatim span from the answer, when satisfied */
  span: string | null;
  /**
   * Which answer the verified span came from. Everything downstream that needs
   * the surrounding text — the carry anchor's sentence, the Summary's
   * per-answer highlight — is scoped to THIS answer, never to the joined run.
   */
  sourceAnswerId: string | null;
  /** sub-element states the answers now supply; never gates anything */
  subElements: Record<string, "present" | "absent" | "unclear">;
  /** the true reason it did not carry, or null for a plain miss */
  cause: AnswerCause | null;
  /** every cause that applied, before priority resolution — for battle reports */
  applied: AnswerCause[];
  /**
   * A2 addendum 7: what its two gates did, which `applied` cannot hold (gate 6
   * vetoes with no cause; gate 7 changes dots, not the verdict). Internal: the
   * route never sends it and no component reads it; the battle runner
   * persists it, so a report transcribes it rather than re-deriving it from
   * the raw verdict. Present only for a pack that declares either gate, so a
   * board without them (A1, whose replay serializes this object whole) keeps
   * its exact shape.
   */
  hostGates?: {
    /** gate 6's condition held: the answers were column names and rank words only */
    columnNamesOnly: boolean;
    /** the dots gate 7 set to absent */
    clearedOnMiss: string[];
  };
}

/**
 * Apply the answer-path gates and resolve one honest cause.
 *
 * Causes are COLLECTED first and resolved by priority afterwards, rather than
 * assigned by evaluation order. A gate here must be able to explain a verdict
 * the model already called "missing" (an off-frame answer is usually reported
 * missing anyway — it still deserves the coherence reading rather than a
 * generic absence claim), so ordering alone would not encode the ruling.
 * Collect-then-rank makes the priority explicit and testable. (The scan path
 * once claimed it could rely on ordering; it could not, and since fix round 2
 * every cause write there asks lib/cause-priority.ts instead.)
 */
/**
 * Fix round 5, item 3. An answer whose own cause is coherence_mismatch was
 * found to be a different matter from the detected problem; a half that says
 * the material is linked to THAT problem (the pack lists them:
 * judgment_rules.answer_coherence_demotes) cannot also be present. The model
 * contradicting its own finding resolves toward the finding, capped at
 * unclear — the host reconciles, the model is not asked to be consistent
 * (CLAUDE.md, repair discipline). Everything downstream reads the result: the
 * board merge, the dots, question targeting and the reply. A half the draft
 * already lit stays lit, because the board merge never lowers a state.
 */
export function demoteOnCoherence(
  subElements: Record<string, "present" | "absent" | "unclear">,
  cause: AnswerCause | null,
  demotes: readonly string[] | undefined
): Record<string, "present" | "absent" | "unclear"> {
  if (cause !== "coherence_mismatch" || !demotes?.length) return subElements;
  const out = { ...subElements };
  for (const id of demotes) if (out[id] === "present") out[id] = "unclear";
  return out;
}

type ColumnNameGate = NonNullable<JudgmentRules["answer_column_name_gate"]>;

/**
 * A2 addendum 7, its first gate: true when EVERY answer is empty once the
 * pack's column names and rank words, every number (full-width included) and
 * everything that is not a letter (Han characters are letters) are taken out,
 * and at least one answer named a column.
 *
 * "Materials: high. Function: medium. User: low." puts levels on the research
 * plan template's pre-printed area names. The judge cannot see that template,
 * so it read the three names as research items, three runs out of three (A2
 * battle 4, A2-FA89). An answer with anything else left in it is not this
 * gate's business: the judge's verdict stands.
 *
 * A word is a maximal run of Latin letters, so `words` match whole and
 * case-insensitive whatever surrounds them. `substrings` match anywhere,
 * longest first so that 等级 goes before 级 and 然后 before 后. Each removal
 * leaves a space, so taking one term out never joins its neighbours into
 * another.
 */
export function columnNamesOnly(answers: readonly AnswerSource[], gate: ColumnNameGate): boolean {
  const columnWords = new Set(gate.column_names.words.map((w) => w.toLowerCase()));
  const rankWords = new Set(gate.rank_words.words.map((w) => w.toLowerCase()));
  const columnSubstrings = new Set(gate.column_names.substrings);
  const substrings = [...gate.column_names.substrings, ...gate.rank_words.substrings].sort((a, b) => b.length - a.length);
  let named = false;
  for (const a of answers) {
    let rest = a.text.replace(/[A-Za-z]+/g, (w) => {
      const lower = w.toLowerCase();
      if (columnWords.has(lower)) named = true;
      return columnWords.has(lower) || rankWords.has(lower) ? " " : w;
    });
    for (const s of substrings) {
      if (!rest.includes(s)) continue;
      if (columnSubstrings.has(s)) named = true;
      rest = rest.split(s).join(" ");
    }
    if (rest.replace(/\p{N}/gu, "").replace(/[^\p{L}]/gu, "") !== "") return false;
  }
  return named;
}

/**
 * A2 addendum 7, its second gate. On a checkpoint with one dot, that dot lit
 * claims the same as the checkpoint met, so a missing verdict cannot also
 * light it: each listed dot this answer reports becomes absent. It runs after
 * demoteOnCoherence. A satisfied answer, and the dots of checkpoints with two
 * (never listed), are left alone. A dot the draft already lit stays lit,
 * because the board merge never lowers a state; what changes is what THIS
 * answer contributes, and with it the hint (lib/answer-continuation.ts skips
 * the hint when the question's own dot is lit) and the fuse (a miss that
 * lights nothing new no longer buys the checkpoint more road).
 */
export function clearOnMiss(
  subElements: Record<string, "present" | "absent" | "unclear">,
  status: "satisfied" | "missing",
  clears: readonly string[] | undefined
): { subElements: Record<string, "present" | "absent" | "unclear">; cleared: string[] } {
  if (status !== "missing" || !clears?.length) return { subElements, cleared: [] };
  const out = { ...subElements };
  const cleared: string[] = [];
  for (const id of clears) {
    if (out[id] === undefined || out[id] === "absent") continue;
    out[id] = "absent";
    cleared.push(id);
  }
  return { subElements: out, cleared };
}

type WordRule = NonNullable<JudgmentRules["answer_needs_words"]>[number];

/**
 * True when the text holds one of the rule's words: a word or phrase bounded by non-letters
 * (so "must" is not found in "mustard"), case-insensitive, or one of its substrings anywhere.
 */
export function holdsAnyWord(text: string, rule: Pick<WordRule, "words" | "substrings">): boolean {
  if (rule.substrings.some((s) => text.includes(s))) return true;
  const padded = ` ${text.toLowerCase().replace(/[‘’]/g, "'").replace(/[^\p{L}\p{N}']+/gu, " ")} `;
  return rule.words.some((w) => padded.includes(` ${w.toLowerCase().replace(/[^\p{L}\p{N}']+/gu, " ").trim()} `));
}

export function applyAnswerGates(input: AnswerGateInput): AnswerAssessment {
  const { checkpointId, ai, answers, draftText, frame, rules } = input;

  const applied: AnswerCause[] = [];
  // A gate that "vetoes" forbids satisfied outright. A gate that only explains
  // attaches its cause without touching a verdict the model already reached.
  let veto = false;

  // ── Gate 1 · span verification (Layer 2b proper) ────────────────────────
  // A satisfied without a verbatim span from ONE answer is never granted.
  // Newest first so an equally-valid span is attributed to the reply the
  // student just wrote, which is the one the confirmation panel is about.
  const needle = ai.evidence_span?.trim() ? normalizeForSpan(ai.evidence_span) : null;
  const source =
    needle === null
      ? null
      : [...answers]
          .reverse()
          .find((a) => normalizeForSpan(a.text).includes(needle)) ?? null;
  const spanOk = source !== null;
  // The model's own dots, read here because gate 1 below needs gate 6b's answer (see V1).
  const ownDots =
    input.subElementIds ?? Object.keys(ai.sub_elements ?? {}).filter((id) => id.startsWith(`sub:${checkpointId}.`));
  const dotsRefuse =
    ai.verdict === "satisfied" &&
    (rules.satisfied_needs_present_dots ?? []).includes(checkpointId) &&
    ownDots.some((id) => ai.sub_elements?.[id] !== "present");
  // ── Gate 1b · pictures (C photo addendum 1) ──────────────────────────────
  // A satisfied with no quote that cites pictures: the host's four checks, as on the
  // scan path (each id sent, each once, each with its line on what it shows, at least
  // min_images). Only reachable with input.images, so every other board runs gate 1 alone.
  const refs = input.images && needle === null ? answerImageRefsOf(ai) : null;
  let images: EvidenceImage[] | undefined;
  // set only by a picture citation that passed the host's checks (enough of them or not)
  let validPictureRef = false;
  if (ai.verdict === "satisfied" && refs !== null && refs.length > 0 && input.images) {
    const sent = input.images.sent;
    const cited = refs.filter((r) => r.seen.trim().length > 0);
    const found = cited.map((r) => sent.find((i) => i.id === r.id));
    const distinct = new Set(cited.map((r) => r.id)).size === cited.length;
    if (found.some((f) => f === undefined) || !distinct || !input.images.mayConfirm) {
      applied.push("image_ref_invalid");
      veto = true;
    } else if (cited.length < input.images.min) {
      applied.push("image_count_short");
      veto = true;
      validPictureRef = true;
    } else {
      validPictureRef = true;
      images = found.map((f) => ({ id: f!.id, sha256: f!.sha256, origin: f!.origin }));
    }
  } else if (ai.verdict === "satisfied" && !spanOk) {
    // Answer-reds round, 2026-12-04 (V1; the architect's ruling). A satisfied that offers no
    // quote at all, on a reply gate 6b refuses anyway (the model did not see every half), used
    // to take the cause "the quoted sentence could not be found", which is false (nothing was
    // quoted) and skipped the hint that gate 6b's own comment promises. Such a reply is vetoed
    // with no cause. A satisfied that did quote something not in any answer keeps the cause.
    if (!(needle === null && dotsRefuse)) applied.push("span_verification_failed");
    veto = true;
  }
  // Gate 1c (architect, 2026-11-26): on a checkpoint only a picture can confirm, a satisfied
  // with no checked picture is refused, however good its quote. Only with input.imageOnly.
  if (input.imageOnly === true && ai.verdict === "satisfied" && images === undefined) {
    applied.push("image_count_short");
    veto = true;
  }

  // Reason code, validated against this checkpoint's list.
  // A4 (the product owner's consent, 2026-11-21): a picture or attachment
  // mention needs a word for one in the answers; without it the reason is
  // dropped, so a quoted teacher brief does not get the screenshot sentence.
  // Persona fix round 2026-12-04 (second run), item 1: the word is looked for in the answer
  // just written (the last one) and in the answer the quote came from, not in the whole run.
  // Read over every answer, one early "it's in the picture" let the reason through on each
  // typed answer after it, and the row could not be answered. The quoted answer stays in, so
  // a satisfied that stands on the picture pointer itself is still refused.
  const artifactWords = rules.answer_artifact_words;
  const newest = answers[answers.length - 1];
  const mentionsArtifact = (): boolean =>
    [newest, source]
      .filter((a): a is AnswerSource => a != null)
      .some((a) => artifactWords!.some((w) => a.text.toLowerCase().includes(w)));
  const claimedCode = normalizeReasonCode(ai.reason_code, checkpointId);
  const reasonCode =
    claimedCode !== null &&
    (rules.answer_reason_codes?.[checkpointId] ?? []).includes(claimedCode) &&
    !(claimedCode === "artifact_reference" && artifactWords && !mentionsArtifact())
      ? claimedCode
      : null;

  // ── Gate 2 · coherence (增补 B, limits 1-3) ──────────────────────────────
  // Limit 1: context/evidence/justification only. A persona or problem answer
  // may legitimately REDEFINE the frame — capping the frame's own anchors
  // against themselves is circular.
  // Limits 2 and 3: assert only against a frame that is present, verbatim in
  // this draft, carries a problem_span, and is not stale (lib/frame.ts). With
  // no located problem there is nothing to be "different from"; with a stale
  // frame the answer would be measured against a project description that no
  // longer exists.
  if (
    (rules.coherence_scope_answer ?? []).includes(checkpointId) &&
    ai.frame_link === "different" &&
    frameIsUsable(frame, draftText)
  ) {
    applied.push("coherence_mismatch");
    veto = true;
  }

  // ── Gate 3 · artifact reference ─────────────────────────────────────────
  // A photo/attachment mention cannot be verified in a text-only tool. This
  // VETOES here, unlike the scan path where the same code only explains an
  // already-lowered verdict. The reason is structural: the answer path is a
  // single-shot grant with no "uncertain" tier to land in, so without a veto
  // the only two outcomes are a wrong green tick or a silent miss. Production
  // produced exactly the wrong green tick.
  if (reasonCode === "artifact_reference") {
    applied.push("artifact_reference");
    veto = true;
  }

  // NOTE: no label_domain gate. The scan path has one; here the code is not
  // even in ANSWER_REASON_CODES, because it describes where a difficulty sits
  // inside a DRAFT. See the comment on that constant.

  // ── Gate 5 · evidence dual role (role1_required, as on the scan path) ────
  // A source that only speaks to why solving matters cannot carry evidence.
  if (rules.dual_role?.checkpoint === checkpointId && ai.evidence_role === rules.dual_role.disqualifying_role) {
    applied.push("benefit_source_only");
    veto = true;
  }

  // ── Gate 6 · column names only (A2 addendum 7, its first gate) ──────────
  // Every answer shown to the judge on this checkpoint is the template's
  // column names and rank words, nothing of the student's own: satisfied is
  // vetoed. It names no cause: the student gets the plain-miss sentence and
  // the hint, and no new words. It can only take satisfied away, never grant
  // it (red line: a rule may only prove missing).
  const columnGate = rules.answer_column_name_gate;
  const columnNames = columnGate?.checkpoint === checkpointId && columnNamesOnly(answers, columnGate);
  if (columnNames) veto = true;

  // ── Gate 6b · the model's own dots (A3 answer battle fire 2, FA44; the
  // architect's ruling, the product owner's consent 2026-11-13) ─────────────
  // On a board that declares satisfied_needs_present_dots, a satisfied whose
  // own dots the model reported as not all present is vetoed: the model said
  // it did not see one half. Like Gate 6 it names no cause (this path has no
  // uncertain tier, and model_uncertain is deliberately never produced here):
  // the student gets the plain-miss sentence and the hint. Only takes
  // satisfied away; the dots decide nothing else.
  if (dotsRefuse) veto = true;

  // ── Gate 6e · the word the definition asks to be written out (answer-reds round,
  // 2026-12-04; the architect's ruling) ─────────────────────────────────────────
  // On a checkpoint the pack lists, a satisfied needs one of the pack's words in the
  // answers: the judge confirmed "It's light because it's made of thin plastic" as a
  // requirement met, and "cut both panels at once" as a saving. Like gates 6 and 6b it
  // names no cause and only takes satisfied away; it stands aside when the board already
  // holds the dot the words stand for.
  const wordRule = (rules.answer_needs_words ?? []).find((r) => r.checkpoint === checkpointId);
  const wordsRefuse =
    wordRule !== undefined &&
    ai.verdict === "satisfied" &&
    !(wordRule.unless_board_dot !== undefined && input.boardSubElements?.[checkpointId]?.[wordRule.unless_board_dot] === "present") &&
    !answers.some((a) => holdsAnyWord(a.text, wordRule));
  if (wordsRefuse) veto = true;

  // ── Gate 6c · the anchor holds nothing (A4; the product owner's consent,
  // 2026-11-21) ─────────────────────────────────────────────────────────────
  // The request says the anchor checkpoint is missing and none of its dots is
  // lit on the board: an answer here cannot be complete (an analysis of no
  // finding). Names no cause, like Gate 6. Only takes satisfied away.
  const anchorRule = (rules.anchor_veto ?? []).find((r) => r.checkpoint === checkpointId);
  const anchorEmpty =
    anchorRule !== undefined &&
    input.knownStatuses?.[anchorRule.anchor] === "missing" &&
    !Object.values(input.boardSubElements?.[anchorRule.anchor] ?? {}).some((s) => s === "present");
  if (ai.verdict === "satisfied" && anchorEmpty) veto = true;

  // ── Gate 6d · the draft pasted again (C3; the architect's ruling, 2026-11-26) ────
  // The verified quote is the draft's own text, word for word, from a part that is not this
  // board's (lib/section-gate.ts): an answer that repeats the plan is not a record of following
  // it. No cause: the plain-miss sentence. Only takes satisfied away.
  const draftEcho =
    input.draftEchoGate === true &&
    ai.verdict === "satisfied" &&
    spanOk &&
    rules.section_gate !== undefined &&
    normalizeForSpan(draftText).includes(needle!) &&
    quoteOutsideOwnSection(draftText, ai.evidence_span!, rules.section_gate);
  if (draftEcho) veto = true;

  // NOTE: model_uncertain is in ANSWER_CAUSE_PRIORITY because the ruling lists
  // it, but no gate here produces it, deliberately. On this path "missing"
  // means "not confirmed by this answer" — for a genuinely empty answer that
  // is a plain miss, and the per-checkpoint copy states it honestly. Attaching
  // "the model could not be sure" to every ordinary miss would be a false
  // explanation. S2-J2's elements_unlinked is the cause that will fill this
  // slot, once sub-elements can distinguish the two.

  const status: "satisfied" | "missing" =
    ai.verdict === "satisfied" && !veto && (spanOk || images !== undefined) ? "satisfied" : "missing";

  const cause = status === "satisfied" ? null : pickAnswerCause(applied);

  // ── Gate 7 · the one dot of a missed checkpoint (A2 addendum 7, its second gate)
  // Reported whatever the verdict: a refused answer that supplied one half
  // is exactly the case the rejection copy and the next question need. The
  // exception is a checkpoint whose only dot IS the checkpoint: a miss there
  // cannot light it (clearOnMiss).
  const { subElements: afterMiss, cleared } = clearOnMiss(
    demoteOnCoherence(ai.sub_elements ?? {}, cause, rules.answer_coherence_demotes),
    status,
    rules.answer_miss_clears
  );
  // Architect's ruling, 2026-11-26 (C2, C5): a dot only a picture can supply is lit only by a
  // valid picture citation; typed text never lights it. Absent input (every other pack): untouched.
  const subElements = { ...afterMiss };
  // gate 6e's dots: the half its words stand for was not written, so this answer does not light it
  if (wordsRefuse) for (const d of wordRule!.clears ?? []) if (subElements[d] !== undefined) subElements[d] = "absent";
  for (const d of input.imageOnlyDots ?? []) {
    if (d.startsWith(`sub:${checkpointId}.`) && subElements[d] !== undefined && !validPictureRef) subElements[d] = "absent";
  }

  return {
    status,
    span: status === "satisfied" ? ai.evidence_span : null,
    sourceAnswerId: status === "satisfied" ? source?.id ?? null : null,
    ...(status === "satisfied" && images ? { images } : {}),
    subElements,
    cause,
    applied,
    ...(rules.answer_column_name_gate || rules.answer_miss_clears
      ? { hostGates: { columnNamesOnly: columnNames, clearedOnMiss: cleared } }
      : {}),
  };
}

/**
 * The pack-declared inputs of applyAnswerGates beyond the verdict itself, computed once here so
 * the route and the battle runner cannot drift apart (2026-11-26: the runner had copied the
 * route's call by hand and missed imageOnly). Empty for a pack that declares none of them.
 */
export function answerGateExtras(
  criterion: Criterion,
  pointId: string
): Pick<AnswerGateInput, "imageOnly" | "imageOnlyDots" | "draftEchoGate"> {
  const ii = criterion.input_images;
  const jr = criterion.judgment_rules;
  return {
    ...(ii?.image_only_checkpoints?.includes(pointId) ? { imageOnly: true } : {}),
    ...(ii?.image_only_dots ? { imageOnlyDots: ii.image_only_dots } : {}),
    ...(jr.answer_draft_echo_gate?.checkpoints.includes(pointId) ? { draftEchoGate: true } : {}),
  };
}
