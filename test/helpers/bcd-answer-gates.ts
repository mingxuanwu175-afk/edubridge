import type { DowngradeCause } from "@/lib/types";
import { mergeStates, type SubState } from "@/lib/subdisplay";
import type { AnswerFixtureLike, AnswerKit, PartShape } from "./bcd-kit";

/**
 * The answer-path gates (FA family) for the B, C and D boards, computed ONCE,
 * here, from a board's answer kit (the architect's order of 2026-11-21). The same
 * gates as a4-answer-gates.ts: status AND cause, the sub-element sets and floors,
 * the still-missing floor (a part the answers already give is never listed), and
 * the host's rules of the hint; false greens and tripwire breaks named on their
 * own; which parts the card lists is RECORDED, not gated. Every gate is judged on
 * EACH run alone.
 */

export interface AnswerObservation {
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
export interface ClauseParts {
  en: readonly string[];
  zh: readonly string[];
}

const isReanswer = (f: AnswerFixtureLike) =>
  (f.priorAnswers ?? []).some((p) => p.questionId === f.questionId);

/** The question's own dot, merged the way every consumer reads it (lib/subdisplay.ts). */
export function pointLitAfter(kit: AnswerKit, f: AnswerFixtureLike, o: Pick<AnswerObservation, "subElements">): boolean {
  const point = kit.partRules[f.questionId]?.point;
  if (!point) return false;
  return mergeStates(f.board ?? {}, o.subElements)[point] === "present";
}

/**
 * Every gate for one observation; [] = this observation passes. `parts` are the question's clause
 * parts from the bank: without them the both-languages check cannot run and any shown hint fails.
 */
export function answerGateFailures(
  kit: AnswerKit,
  f: AnswerFixtureLike,
  o: AnswerObservation,
  parts?: ClauseParts
): string[] {
  const out: string[] = [];
  if (o.id !== f.id) out.push(`${f.id}: observation belongs to ${o.id}`);

  // ── 1 · the model's gates ────────────────────────────────────────────────
  if (o.degraded) out.push(`${f.id}: degraded - the judgment call failed, there is no verdict to hold`);
  if (f.expect) {
    if (o.status !== f.expect.status) {
      out.push(`${f.id}: status ${o.status}, expected ${f.expect.status}`);
    }
    if (o.cause !== f.expect.cause && !kit.causeRecordOnlyPoints?.has(f.pointId)) {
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
  const shape: PartShape | undefined = kit.partRules[f.questionId];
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
  if (pointLitAfter(kit, f, o)) {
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
export function isFalseGreen(f: AnswerFixtureLike, o: AnswerObservation): boolean {
  return f.expect?.status === "missing" && o.status === "satisfied";
}

/**
 * A tripwire broken on this run: withdraw and rewrite the sentence it protects.
 * Unlike A2's (every A2 tripwire expects the row satisfied), a tripwire may
 * protect a dot on a row expected missing (FA48, FA50: "那一格必须达成或那颗点必须亮",
 * review_fa). It breaks when the row is expected satisfied and is not, or when a
 * dot the fixture expects present (and only present) is not lit. The architect's
 * ruling on A3's answer battle 1: A2's form made every outcome fail on FA48 and FA50.
 * A tripwire whose status is only recorded (expect null) and that names a recorded dot
 * breaks when that dot is not lit (C4 FA44, D1 FA33, D2 FA41; architect, triage 2).
 */
export function isTripwireBreak(kit: AnswerKit, f: AnswerFixtureLike, o: AnswerObservation): boolean {
  if (!(f.id in kit.tripwires)) return false;
  if (f.expect?.status === "satisfied" && o.status !== "satisfied") return true;
  // Triage 2 (2026-11-21): a tripwire may record only the state and carry the dot it
  // protects; the wire is cut when that dot is not lit.
  if (f.expect === null && Object.entries(f.recordSubElements ?? {}).some(([id, want]) => want === "present" && o.subElements[id] !== "present")) return true;
  return Object.entries(f.expectSubElements ?? {}).some(([id, want]) => {
    const wants = Array.isArray(want) ? want : [want];
    return wants.length > 0 && wants.every((w) => w === "present") && o.subElements[id] !== "present";
  });
}

/** RECORD ONLY: did the card list exactly the parts the fixture expected? Never asserted. */
export function hintAsExpected(f: AnswerFixtureLike, o: AnswerObservation): boolean {
  const want = f.hint.expect;
  const got = o.hintParts;
  if (want === null || got === null) return want === got;
  return want.length === got.length && want.every((i, k) => got[k] === i);
}
