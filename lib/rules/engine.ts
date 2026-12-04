import type { Criterion, Prior } from "@/lib/types";
import { normalizeText, type NormalizedText } from "./normalize";
import {
  causalConnective,
  matchAny,
  numeralNearLexicon,
  quantifiesPeople,
  selfRatingWithNumber,
  testRegex,
  testRegexRaw,
  wishedAttribute,
  windowMatch,
} from "./signals";

/**
 * Layer 1 — the one-sided gate (TECH_SPEC §1, A1_judgment_design §2).
 *
 * It can PROVE ABSENCE (assign "missing") and it can hint. It can never
 * conclude "satisfied" — presence is a semantic judgment that belongs to
 * Layer 2. Anti-signal reason codes are carried so degraded mode still
 * routes to the specific preset rationale.
 *
 * The absence rules and prior families are implemented per checkpoint id
 * against the lexicons in the criterion JSON. The JSON rule strings are the
 * spec of record; this file is their executable reading. A future criterion
 * with new rule shapes extends this switch — client code never changes.
 */

export interface PointSignals {
  pointId: string;
  /** absence proven — Layer 1 locks this checkpoint to "missing" */
  absent: boolean;
  prior: Prior;
  reasonCode: string | null;
}

export interface RulesReport {
  text: NormalizedText;
  /** absence gate skipped entirely (Chinese input) */
  gateSkipped: boolean;
  points: PointSignals[];
}

export function priorFromScore(
  score: number,
  map: Record<string, string>
): Prior {
  // map keys look like "0", "1-2", "3+"
  for (const [key, label] of Object.entries(map)) {
    if (key.endsWith("+")) {
      if (score >= Number(key.slice(0, -1)))
        return label as Prior;
    } else if (key.includes("-")) {
      const [lo, hi] = key.split("-").map(Number);
      if (score >= lo && score <= hi) return label as Prior;
    } else if (score === Number(key)) {
      return label as Prior;
    }
  }
  return "unknown";
}

type Lexicons = Criterion["lexicons"];
interface FamilyResult {
  absent: boolean;
  score: number;
  reasonCode: string | null;
}
interface RuleFamily {
  /** the lexicons this family reads — a content test asserts each exists */
  lexicons: readonly string[];
  /**
   * The one lexicon whose miss IS this family's absence proof, where there is
   * exactly one. A pack's consequence_veto must use it, or "the rules locked
   * it" and "the lexicon matched" stop being mutually exclusive (J1.8-b).
   */
  absenceLexicon?: string;
  run: (text: NormalizedText, lex: Lexicons) => FamilyResult;
}

/**
 * The layer-1 rule families (round 4, step 3). A checkpoint opts in with
 * `layer1.family` in its content pack; the code of each family is what the
 * old per-checkpoint switch ran, moved here verbatim. The `families[].rule`
 * strings in a pack are documentation only and are never interpreted — they
 * are not equivalent to this code.
 */
export const RULE_FAMILIES: Record<string, RuleFamily> = {
  persona: {
    lexicons: ["HUMAN_NOUN", "PERSONA_ATTRIBUTE"],
    run: (text, lex) => {
      let absent = false;
      let score = 0;
      const reasonCode: string | null = null;
      const hasHuman = matchAny(text, lex.HUMAN_NOUN);
      absent = !hasHuman;
      if (hasHuman) score += 1;
      if (matchAny(text, lex.PERSONA_ATTRIBUTE)) score += 2;
      if (testRegexRaw(text, "\\b(Name|Called|named)\\s*[:\\-]?\\s*[A-Z][a-z]+"))
        score += 2;
      return { absent, score, reasonCode };
    },
  },
  problem: {
    lexicons: ["DEFICIENCY"],
    run: (text, lex) => {
      let absent = false;
      let score = 0;
      let reasonCode: string | null = null;
      const deficiency = matchAny(text, lex.DEFICIENCY);
      const negation = testRegex(text, "\\b(no|not|without|never)\\s+\\w+");
      // Persona fix round 2026-12-04c, item 3 (the architect's ruling). "The sauce often leaks
      // into the rice." held none of DEFICIENCY's words, so the row was locked at missing and
      // the model's reading thrown away, three scans in three. DEFICIENCY_STATED is a second
      // list of plain words for something going wrong; it is read HERE ONLY: it can stop this
      // absence proof and does nothing else (not the score, not the wished-attribute code, not
      // the evidence row), so the only thing it can do is lock fewer rows at missing.
      const stated = matchAny(text, lex.DEFICIENCY_STATED ?? []);
      absent = !deficiency && !negation && !stated;
      if (deficiency) score += 2;
      if (
        testRegex(
          text,
          "\\b(not|no|isn't|aren't|doesn't|don't)\\s+(\\w+\\s+){0,2}(enough|suitable|able|possible|comfortable|work|working)"
        )
      )
        score += 2;
      if (testRegex(text, "\\b(currently|right now|at the moment|existing|today)\\b") ||
          /目前|现在|现有/.test(text.norm))
        score += 1;
      if (
        testRegex(text, "\\b(i want to make|i will design|i am making|my product will)\\b") ||
        /我想做|我要设计/.test(text.norm)
      ) {
        reasonCode = "solution_as_problem";
      } else if (wishedAttribute(text) && !deficiency) {
        // fix round 4, item 6: a WISHED-FOR feature only ("wants a lamp that is
        // portable"), not an attribute of something else ("a modern apartment")
        reasonCode = "attribute_wish";
      }
      return { absent, score, reasonCode };
    },
  },
  context: {
    lexicons: ["SITUATION_ACTIVITY", "SITUATION_PREP", "SITUATION_NOUN"],
    run: (text, lex) => {
      let absent = false;
      let score = 0;
      const reasonCode: string | null = null;
      const activity = matchAny(text, lex.SITUATION_ACTIVITY);
      const locative = windowMatch(text, lex.SITUATION_PREP, lex.SITUATION_NOUN, 3);
      const anyNoun = matchAny(text, lex.SITUATION_NOUN);
      const frequency =
        testRegex(
          text,
          "\\b(every|daily|each (day|night|week)|often|usually|whenever|times a)\\b"
        ) || /每天|经常|每次/.test(text.norm);
      // Absence needs NO situational trace at all. The preposition-window
      // requirement lives in the PRIOR only: "desk lamp" still never
      // counts toward presence, but a bare "bedroom" in a persona card is
      // the documented boundary case Layer 2 must arbitrate — the gate
      // firing there (F3/F8/F9) contradicted the fixture set.
      absent = !activity && !anyNoun && !frequency;
      if (locative) score += 2;
      if (activity) score += 2;
      if (frequency) score += 1;
      return { absent, score, reasonCode };
    },
  },
  justification: {
    lexicons: ["CONSEQUENCE", "CONSEQUENCE_DECOYS_EXCLUDED"],
    absenceLexicon: "CONSEQUENCE",
    run: (text, lex) => {
      let absent = false;
      let score = 0;
      let reasonCode: string | null = null;
      const consequence = matchAny(text, lex.CONSEQUENCE);
      absent = !consequence;
      if (consequence) score += 2;
      if (
        testRegex(text, "\\bif .{0,40}\\b(will|would|could)\\b") ||
        /如果.{0,20}(就|会)/.test(text.norm)
      )
        score += 2;
      if (
        testRegex(
          text,
          "\\b(health|safety|eyesight|posture|confidence|dignity|inclusion|efficiency|grades|wellbeing)\\b"
        )
      )
        score += 1;
      // fix round 4, item 6: a connective that gives the problem's CAUSE — not
      // "so dark that" (degree), "so that" (purpose), "So," or "since 2020"
      if (causalConnective(text, lex.CONSEQUENCE_DECOYS_EXCLUDED) && !consequence) {
        reasonCode = "restates_cause";
      }
      return { absent, score, reasonCode };
    },
  },
  evidence: {
    lexicons: ["SOURCE_MARKER", "DEFICIENCY", "HUMAN_NOUN", "SELF_RATING_DECOY"],
    run: (text, lex) => {
      let absent = false;
      let score = 0;
      let reasonCode: string | null = null;
      const source = matchAny(text, lex.SOURCE_MARKER);
      const numeral = /\d/.test(text.norm);
      const url = /https?:\/\//.test(text.norm);
      absent = !source && !numeral && !url;
      if (source) score += 2;
      if (
        numeralNearLexicon(text, [...lex.DEFICIENCY, ...lex.HUMAN_NOUN], 12)
      )
        score += 2;
      if (url) score += 1;
      if (
        testRegex(
          text,
          "\\b(classmates|friends|my teacher|other students)\\b.{0,40}\\b(said|told|agreed|confirmed|reported)\\b"
        ) ||
        /(同学|老师).{0,40}(说|表示)/.test(text.norm)
      )
        score += 2;
      // fix round 4, item 6: a self-rating WITH a number, and a quantity or
      // generality claim about PEOPLE ("many students", not "a lot of time")
      if (selfRatingWithNumber(text, lex.SELF_RATING_DECOY)) {
        reasonCode = "self_rating";
      } else if (quantifiesPeople(text, lex.HUMAN_NOUN) && !source) {
        reasonCode = "unsourced_claim";
      }
      return { absent, score, reasonCode };
    },
  },
};

export function runRules(criterion: Criterion, rawText: string): RulesReport {
  const text = normalizeText(rawText);
  const lex = criterion.lexicons;

  // Chinese input: the ASCII lexicons would prove false absences, so the gate
  // steps aside and everything goes to Layer 2 (costs one LLM call, never a
  // wrong "missing").
  const gateSkipped = text.hasChinese;

  const points: PointSignals[] = criterion.checkpoints
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((cp) => {
      const name = cp.layer1.family;
      if (name === undefined) {
        // No declared family (round 4): nothing can prove absence and nothing
        // scores presence, so the prior is "unknown" outright. Never
        // priorFromScore(0, map) — that hands a checkpoint no rule ever
        // looked at the pack's map["0"] ("likely_absent" in A1), a claim
        // sent into the prompt that nothing measured.
        return { pointId: cp.id, absent: false, prior: "unknown" as Prior, reasonCode: null };
      }
      const family = RULE_FAMILIES[name];
      if (!family) {
        // A typo in a pack must not quietly become "no rule"; the content
        // test catches it before it ships, and here it fails loudly.
        throw new Error(`rules: unknown family "${name}" on ${cp.id}`);
      }
      const found = family.run(text, lex);
      let absent = found.absent;
      const { score, reasonCode } = found;

      if (gateSkipped) absent = false;

      const prior: Prior = absent
        ? "likely_absent"
        : priorFromScore(
            score,
            cp.layer1.presence_prior.map as Record<string, string>
          );

      return { pointId: cp.id, absent, prior, reasonCode };
    });

  return { text, gateSkipped, points };
}
