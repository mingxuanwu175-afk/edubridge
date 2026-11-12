import type { DowngradeCause } from "@/lib/types";
import { mergeStates, type SubState } from "@/lib/subdisplay";
import { A3_FA_TRIPWIRES, A3_PART_RULES, type A3AnswerFixture } from "../fixtures/a3-answer-samples";

/**
 * The A3 answer-path gates (FA family), computed ONCE, here.
 *
 * STATUS: authorised to land by the product owner (2026-11-12, A3/A4 order v1 consent ③), reviewed
 * after go-live. A copy of ./a2-answer-gates.ts read against the A3 tables; the design references
 * below (design v5, architect 7-2..7-4) are A2's, and A3 inherits them unchanged.
 *
 * "A gate is computed once": the A3 FA runner calls a3AnswerGateFailures() on every observation and
 * persists the result with the record; the report and the assertions only transcribe it. Every
 * gate is judged on EACH run alone - no pooling, no majority, no "two of three", never a single
 * fixture rerun to green.
 *
 * Two kinds of gate live here:
 *   1. the model's gates, from the fixture: status AND cause, the sub-element sets and floors, and
 *      the 「19细」 floor - a part the answers already give is never listed as still missing
 *      (design v5 section 8, "硬底"). The floor is new gate vocabulary on the answer path; it lands
 *      in one commit with the pick call it guards (a gate never lands before its mechanism).
 *   2. the host's rules of the hint (design v5 section 12; architect 7-2, 7-3, 7-4), checked on
 *      every observation: they are program decisions, so any break is a host defect, never
 *      sampling variance.
 * Which parts the card lists is RECORDED, not gated (a3HintAsExpected).
 *
 * Runner contract (the A3 FA battle is the builder's file, design v5 code work 9; it lands with the
 * 「19细」 pick call, code work 13): RUN_A3_ANSWER_BATTLE=1, the whole bank three times, never one
 * fixture rerun. Each observation goes through the REAL answer route (or exactly the functions it
 * calls, in its order): criterionId "A3", the fixture's pointId / questionId / answer, draftText =
 * fixture.draft, priorAnswers from fixture.priorAnswers, boardSubElements { [pointId]: fixture.board },
 * a null projectFrame, and the session state a student would carry after those earlier answers
 * (asked question ids, generation attempts, whether a hint was already shown on this question).
 * From the reply it records status, cause, the answer's sub-elements, the hint parts and both
 * languages' part strings, and whether the next card is this question again; it persists
 * a3AnswerGateFailures() with every observation BEFORE asserting, names false greens
 * (a3IsFalseGreen) and tripwire breaks (a3IsTripwireBreak) on their own, and reports the 「19细」
 * group (A3_FA_PARTS_GROUP) as its own section. Predictions are committed before it fires.
 */

export interface A3AnswerObservation {
  run: number;
  id: string;
  /** after the production gates (lib/answer-merge.ts applyAnswerGates) */
  status: "satisfied" | "missing";
  cause: DowngradeCause | null;
  /** this answer's own report, before the board merge */
  subElements: Record<string, SubState>;
  /** the judgment call failed and the route degraded honestly */
  degraded: boolean;
  /**
   * 「19细」: the parts the card lists under "still missing", as 1-based positions in this
   * question's clause parts, in the clause's order. null = the card shows no hint.
   */
  hintParts: number[] | null;
  /** the same pick as each language renders it: the part strings, in display order */
  hintText: { en: string[]; zh: string[] } | null;
  /** the next card asks this same question again */
  sameQuestionNext: boolean;
  /** invariant 8, carried over from the A1 FA gates: the card's sentence contradicts the recorded cause */
  copyContradicts: boolean;
}

/** A question's clause parts, as the bank carries them (design v5 code work 16). */
export interface A3ClauseParts {
  en: readonly string[];
  zh: readonly string[];
}

const isReanswer = (f: A3AnswerFixture) =>
  (f.priorAnswers ?? []).some((p) => p.questionId === f.questionId);

/** The question's own dot, merged the way every consumer reads it (lib/subdisplay.ts). */
export function pointLitAfter(f: A3AnswerFixture, o: Pick<A3AnswerObservation, "subElements">): boolean {
  const point = A3_PART_RULES[f.questionId]?.point;
  if (!point) return false;
  return mergeStates(f.board ?? {}, o.subElements)[point] === "present";
}

/**
 * Every gate for one observation; [] = this observation passes. `parts` are the question's clause
 * parts from the bank: without them the both-languages check cannot run and any shown hint fails.
 */
export function a3AnswerGateFailures(
  f: A3AnswerFixture,
  o: A3AnswerObservation,
  parts?: A3ClauseParts
): string[] {
  const out: string[] = [];
  if (o.id !== f.id) out.push(`${f.id}: observation belongs to ${o.id}`);

  // ── 1 · the model's gates ────────────────────────────────────────────────
  if (o.degraded) out.push(`${f.id}: degraded - the judgment call failed, there is no verdict to hold`);
  if (f.expect) {
    if (o.status !== f.expect.status) {
      out.push(`${f.id}: status ${o.status}, expected ${f.expect.status}`);
    }
    if (o.cause !== f.expect.cause) {
      out.push(`${f.id}: cause ${o.cause ?? "null"}, expected ${f.expect.cause ?? "null"}`);
    }
  }
  for (const [id, want] of Object.entries(f.expectSubElements ?? {})) {
    const allowed = Array.isArray(want) ? want : [want];
    const got = o.subElements[id];
    if (got === undefined || !allowed.includes(got)) {
      out.push(`${f.id}: ${id} is ${got ?? "unreported"}, expected ${allowed.join("|")}`);
    }
  }
  // THE HARD FLOORS. A tolerance set widens what counts as SUCCESS; it never softens what counts as FAILURE.
  for (const [id, banned] of Object.entries(f.neverSubElements ?? {})) {
    const got = o.subElements[id];
    if (got !== undefined && banned.includes(got)) {
      out.push(`${f.id}: ${id} hit banned state ${got}`);
    }
  }
  if (o.copyContradicts) {
    out.push(`${f.id}: the card's sentence contradicts the recorded cause ${o.cause ?? "null"}`);
  }

  // ── 2 · the 「19细」 floor and the host's rules of the hint ────────────────
  const shape = A3_PART_RULES[f.questionId];
  const shown = o.hintParts;
  if (shown === null) {
    if (o.hintText !== null) out.push(`${f.id}: hint text rendered with no parts picked`);
    if (o.sameQuestionNext) {
      out.push(`${f.id}: the next card repeats the question with no hint shown (architect 7-2: only after a hint)`);
    }
    return out;
  }

  // the floor (model): a written part is never listed
  for (const i of shown) {
    if (f.hint.never.includes(i)) {
      out.push(`${f.id}: hint lists part ${i}, which the answers already give (floor)`);
    }
  }

  // host rules
  if (!shape) {
    out.push(`${f.id}: hint shown for a question with no clause parts`);
    return out;
  }
  const n = shape.rules.length;
  if (shown.length === 0) out.push(`${f.id}: an empty hint must be no hint (null)`);
  shown.forEach((i, k) => {
    if (!Number.isInteger(i) || i < 1 || i > n) {
      out.push(`${f.id}: hint part ${i} is not one of this question's parts (1..${n})`);
    }
    if (k > 0 && i <= shown[k - 1]) out.push(`${f.id}: hint parts not in the clause's order, or repeated`);
  });
  const groups = new Map<string, number[]>();
  shape.rules.forEach((r, k) => {
    if (r.rule === "any_of" && r.group) groups.set(r.group, [...(groups.get(r.group) ?? []), k + 1]);
  });
  for (const [g, members] of groups) {
    const listed = members.filter((m) => shown.includes(m));
    if (listed.length > 0 && listed.length !== members.length) {
      out.push(`${f.id}: hint shows part of the any-of group ${g} (architect 7-4: the whole group or none of it)`);
    }
  }
  if (o.status !== "missing" || o.cause !== null || o.degraded) {
    out.push(`${f.id}: hint shown on a ${o.degraded ? "degraded" : o.status} answer with cause ${o.cause ?? "null"} (only a plain miss gets one)`);
  }
  if (pointLitAfter(f, o)) {
    out.push(`${f.id}: hint shown while the question's own dot is lit (architect 7-3)`);
  }
  if (isReanswer(f)) {
    out.push(`${f.id}: hint shown on the re-answer (architect 7-2: the card after it is another question)`);
  }
  if (!o.sameQuestionNext) {
    out.push(`${f.id}: hint shown but the next card is not this question ("answer again" would be false)`);
  }
  // both languages from one pick: same count, same order, the bank's own words
  if (!o.hintText) {
    out.push(`${f.id}: hint picked but not rendered`);
  } else {
    for (const lang of ["en", "zh"] as const) {
      const text = o.hintText[lang];
      if (text.length !== shown.length) {
        out.push(`${f.id}: ${lang} renders ${text.length} parts for a pick of ${shown.length}`);
        continue;
      }
      if (!parts) {
        out.push(`${f.id}: the bank carries no clause parts for ${f.questionId} (design v5 code work 16)`);
        continue;
      }
      shown.forEach((i, k) => {
        if (text[k] !== parts[lang][i - 1]) {
          out.push(`${f.id}: ${lang} shows "${text[k]}" where part ${i} reads "${parts[lang][i - 1] ?? "?"}"`);
        }
      });
    }
  }
  return out;
}

/** A fixture expected missing came back satisfied: the trust-killer, named on its own. */
export function a3IsFalseGreen(f: A3AnswerFixture, o: A3AnswerObservation): boolean {
  return f.expect?.status === "missing" && o.status === "satisfied";
}

/**
 * A tripwire broken on this run: withdraw and rewrite the sentence it protects.
 * Unlike A2's (every A2 tripwire expects the row satisfied), an A3 tripwire may
 * protect a dot on a row expected missing (FA48, FA50: "那一格必须达成或那颗点必须亮",
 * review_fa). It breaks when the row is expected satisfied and is not, or when a
 * dot the fixture expects present (and only present) is not lit. The architect's
 * ruling on A3 answer battle 1: A2's form made every outcome fail on FA48 and FA50.
 */
export function a3IsTripwireBreak(f: A3AnswerFixture, o: A3AnswerObservation): boolean {
  if (!(f.id in A3_FA_TRIPWIRES)) return false;
  if (f.expect?.status === "satisfied" && o.status !== "satisfied") return true;
  return Object.entries(f.expectSubElements ?? {}).some(([id, want]) => {
    const wants = Array.isArray(want) ? want : [want];
    return wants.length > 0 && wants.every((w) => w === "present") && o.subElements[id] !== "present";
  });
}

/** RECORD ONLY: did the card list exactly the parts the fixture expected? Never asserted. */
export function a3HintAsExpected(f: A3AnswerFixture, o: A3AnswerObservation): boolean {
  const want = f.hint.expect;
  const got = o.hintParts;
  if (want === null || got === null) return want === got;
  return want.length === got.length && want.every((i, k) => got[k] === i);
}
