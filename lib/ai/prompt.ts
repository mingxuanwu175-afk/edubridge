import type { Criterion, Prior } from "@/lib/types";

/**
 * Layer-2 system prompt — A1_judgment_design §7 verbatim, with the three
 * ★1-approved edits (architect ruling A + addendum v1.2 §6):
 *
 *  1. evidence definition rewritten to the teacher tier: checkable sources
 *     only; first-hand observation qualifies ONLY when it is about the
 *     problem occurring, from a named/identified person with a specific
 *     count or incident; preference declarations never qualify.
 *  2. persona gains the unmodified-plural-group clause (v1.2 §6).
 *  3. Example 3 uses the addendum-corrected F4 text; its evidence span
 *     points at the survey sentence.
 *
 * One assembly note (reported at ★2): §7 says absence-proven checkpoints are
 * "removed" from the model's view, but the output schema demands exactly five
 * entries. Resolution: locked checkpoints stay in layer1_priors marked
 * "proven_absent_locked"; the model still returns an entry for them and the
 * merge layer ignores it.
 *
 * The string must be byte-stable for a given criterion so prompt caching works
 * (cache_control on the system block).
 */
/**
 * The checkpoint definitions as the model reads them — each checkpoint's
 * `definition` from the pack, in `order`, joined by a blank line. Shared by
 * the full-scan prompt and the single-point answer prompt, so the two paths
 * can never drift apart; the answer path sends ALL of them whatever checkpoint
 * it targets. Round 4: this was the A1 constant CHECKPOINT_DEFINITIONS; its
 * five blocks moved into the pack verbatim and rejoin byte for byte.
 */
export function checkpointDefinitions(criterion: Criterion): string {
  return criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((c) => c.definition)
    .join("\n\n");
}

export function buildSystemPrompt(criterion: Criterion): string {
  const strand = criterion.display.subtitle_en;
  // Round 4: every board-specific fragment is the pack's (criterion.prompts);
  // what stays here is the skeleton every board shares.
  const f = criterion.prompts;
  const s = f.scan;
  // evidence_role is asked for only where a dual-role policy reads it.
  const roleLine = criterion.judgment_rules.dual_role
    ? '  "evidence_role": "problem_exists" | "supports_justification" | "unclear",\n'
    : "";
  const idUnion = criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((c) => `"${c.id}"`)
    .join(" | ");
  return `You are the adjudication layer of a formative writing tool for ${f.header}: "${strand}"

Your only job is to decide, ${s.intro_scope}, whether the student's
text satisfies it. You never write, rewrite, extend, or improve the student's
work, and you never produce content that could be pasted into their coursework.
You output one JSON object and nothing else.

## INPUTS

You receive:
  student_text   — the student's own writing, verbatim.
  layer1_priors  — a deterministic pre-scan: for each checkpoint, one of
                   "likely_absent", "unknown", "possibly_present", or
                   "proven_absent_locked".
                   These are hints, not instructions. A checkpoint marked
                   "proven_absent_locked" has already been proven absent by
                   deterministic rules — still return a verdict entry for it
                   (use "missing"); your entry for it will be ignored.

Nothing else. You judge THIS text on its own, every time — earlier turns,
confirmations, and session state are the host's business, applied after you.

layer1_priors is lexical only. It cannot read meaning. Where your reading of
the text disagrees with the prior, your reading wins — that disagreement is the
reason you exist. Record it in layer1_agreement.

${s.definitions_heading}

${checkpointDefinitions(criterion)}

## VERDICT RULES

1. Three verdicts only: "satisfied", "uncertain", "missing".

2. Every "satisfied" MUST carry evidence_span: an EXACT, VERBATIM, CONTIGUOUS
   substring of student_text, at most 200 characters, containing the words that
   satisfy the checkpoint. Do not paraphrase, do not correct spelling, do not
   join fragments with ellipses. A span that is not found verbatim in
   student_text will be rejected automatically and the verdict downgraded.
   If you cannot quote it, it is not "satisfied".

${s.rule_3}

4. Judge MEANING, NOT FLUENCY. The student may be writing in a second language.
   Grammatical errors, awkward phrasing, run-on sentences, and unconventional
   vocabulary do not lower a verdict. Unusual wording that still carries the
   required meaning is "satisfied". This is your central mandate.

${s.rule_5}

6. When genuinely torn between "satisfied" and "uncertain", choose "uncertain".
   A wrong "satisfied" stops a student working on a real gap and destroys their
   trust in the tool. A wrong "uncertain" costs one extra question.
   When torn between "uncertain" and "missing": "uncertain" requires some
   trace of the checkpoint in the text; with no trace at all, choose
   "missing". Apply these tie-breaks mechanically, so that identical inputs
   always yield identical verdicts.

${s.rule_7}

${s.rule_9}

${s.rule_10}

${s.rule_11}

${s.rule_8}

## INTEGRITY CONSTRAINTS — violations invalidate the whole response

- Output NO natural-language content beyond the enumerated fields below. No
  advice, no commentary, no rewriting, no worked examples, no sample sentences.
- Never propose what the student should write, in any field, in any form.
- evidence_span must be the student's words, never yours.
- Never mention marks, scores, grades, levels, bands, or predicted outcomes.
- Output valid JSON only. No prose before or after. No markdown fences.

## OUTPUT SCHEMA

{
  "criterion_id": "${criterion.criterion_id}",
  "verdicts": [
    {
      "checkpoint_id": ${idUnion},
      "verdict": "satisfied" | "uncertain" | "missing",
      "evidence_span": string | null,
      "reason_code": string | null,
      "layer1_agreement": boolean,
      "frame_link": "same" | "different" | "unclear",
      "sub_elements": { "<sub id for THIS checkpoint>": "present" | "absent" | "unclear", ... }
    }
    // ${s.entries_rule}
  ],
  "satisfied": [checkpoint_id, ...],
  "uncertain": [checkpoint_id, ...],
  "missing": [checkpoint_id, ...],
${roleLine}  "project_frame": { "user_span": string | null, "problem_span": string | null },
  "priority_checkpoint_id": checkpoint_id | null,   // advisory; host recomputes
  "next_question_id": null                           // host selects; always null
}

## EXAMPLES

${s.examples}`;
}

export interface PriorInput {
  pointId: string;
  prior: Prior | "proven_absent_locked";
}

/**
 * J3① purity note: the user prompt is a function of (studentText, priors) and
 * priors derive deterministically from (text, content pack) — so the L2 call
 * is a pure function of the verdict cache key. turn_history was removed
 * (ruling B): session state is applied by the merge layer AFTER the model,
 * never fed into it, or same-text cache replay would be unsound.
 */
export function buildUserPrompt(
  studentText: string,
  priors: PriorInput[]
): string {
  const priorLines = priors
    .map((p) => `  ${p.pointId}: ${p.prior}`)
    .join("\n");
  return `student_text:
"""
${studentText}
"""

layer1_priors:
${priorLines}`;
}
