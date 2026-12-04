import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { guardedPack } from "./helpers/all-packs";
import { answerGateExtras, applyAnswerGates, holdsAnyWord } from "@/lib/answer-merge";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import type { JudgmentRules } from "@/lib/types";
import { answerRequest } from "./helpers/bcd-answer-request";
import type { AnswerBoardKit, AnswerFixtureLike } from "./helpers/bcd-kit";
import { KIT_B1 } from "./kits/b1";
import { KIT_B2 } from "./kits/b2";
import { KIT_B3 } from "./kits/b3";
import { KIT_B4 } from "./kits/b4";
import { KIT_C1 } from "./kits/c1";
import { KIT_C4 } from "./kits/c4";
import { KIT_D1 } from "./kits/d1";
import { KIT_D2 } from "./kits/d2";
import { KIT_D3 } from "./kits/d3";
import { KIT_D4 } from "./kits/d4";

/**
 * Answer-reds round, 2026-12-04 (the architect's rulings on the diagnosis). Two host changes on
 * the answer path, both of which only ever take a satisfied away or leave it as it was:
 *   V1   a satisfied with no quote at all, on a reply gate 6b refuses, takes no cause
 *   6e   answer_needs_words: B3 selection (the requirement written out), C1 efficiency (a saving)
 * Pinned on the model's own recorded replies, then replayed over every archived answer record of
 * the ten B, C and D boards that have text answer families: the counts below were written, and
 * committed, before the round's fire.
 */

const KITS: AnswerBoardKit[] = [KIT_B1, KIT_B2, KIT_B3, KIT_B4, KIT_C1, KIT_C4, KIT_D1, KIT_D2, KIT_D3, KIT_D4] as AnswerBoardKit[];
type Rec = { id: string; run: number; status: string; cause: string | null; rawVerdict: AnswerVerdict };
/** every archived record made before this round's own fire */
const BEFORE = "2026-12-04T03";
const filesOf = (b: string) =>
  readdirSync(`test/results/${b}`)
    .filter((n) => new RegExp(`^${b}-answer-2026-.*\\.json$`).test(n) && n.slice(b.length + 8) < BEFORE)
    .sort();
const recordsOf = (b: string): Array<Rec & { file: string }> =>
  filesOf(b).flatMap((file) => (JSON.parse(readFileSync(`test/results/${b}/${file}`, "utf8")).records as Rec[]).filter((r) => r.rawVerdict).map((r) => ({ ...r, file })));

function gate(kit: AnswerBoardKit, f: AnswerFixtureLike, ai: AnswerVerdict, rules?: JudgmentRules) {
  const pack = guardedPack(kit.id);
  const req = answerRequest(kit, f);
  const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
  return applyAnswerGates({
    checkpointId: f.pointId,
    ai,
    answers: [...(f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}:${p.questionId}`, text: p.text })), { id: "current", text: f.answer }],
    draftText: req.draftText,
    frame: null,
    rules: rules ?? pack.criterion.judgment_rules,
    subElementIds: (cp.sub_elements ?? []).map((s) => s.id),
    knownStatuses: req.knownStatuses,
    boardSubElements: req.boardSubElements,
    ...answerGateExtras(pack.criterion, f.pointId),
  });
}
const fixture = (kit: AnswerBoardKit, prefix: string) => (kit.answer.fixtures as AnswerFixtureLike[]).find((f) => f.id.startsWith(`${prefix}_`))!;
const fire1204 = (kit: AnswerBoardKit, prefix: string) => recordsOf(kit.id.toLowerCase()).filter((r) => r.file.includes("2026-12-04") && r.id.startsWith(`${prefix}_`));
const withoutWords = (kit: AnswerBoardKit): JudgmentRules => {
  const r = structuredClone(guardedPack(kit.id).criterion.judgment_rules);
  delete r.answer_needs_words;
  return r;
};

describe("holdsAnyWord", () => {
  const rule = { words: ["must", "has to", "don't have to"], substrings: ["必须"] };
  it("whole words and phrases, case-insensitive, across punctuation and curly apostrophes", () => {
    expect(holdsAnyWord("It MUST hold 8.", rule)).toBe(true);
    expect(holdsAnyWord("The crate has to, er, fit.", rule)).toBe(true);
    expect(holdsAnyWord("so I don’t have to re-thread", rule)).toBe(true);
    expect(holdsAnyWord("箱子必须防雨", rule)).toBe(true);
  });
  it("not inside another word, and not when the phrase is broken", () => {
    expect(holdsAnyWord("mustard yellow", rule)).toBe(false);
    expect(holdsAnyWord("it has two handles to hold", rule)).toBe(false);
    expect(holdsAnyWord("", rule)).toBe(false);
  });
});

describe("V1: a satisfied with no quote, refused by the model's own dots, takes no cause", () => {
  const f = fixture(KIT_D4, "D4-FA28");
  const replies = fire1204(KIT_D4, "D4-FA28").filter((r) => r.rawVerdict.verdict === "satisfied");
  it("the two recorded replies (2026-12-04, runs 1 and 3): satisfied, no quote, the audience dot not present", () => {
    expect(replies.map((r) => r.run)).toEqual([1, 3]);
    for (const r of replies) {
      expect(r.rawVerdict.evidence_span ?? null).toBeNull();
      expect(r.cause).toBe("span_verification_failed"); // as recorded, before this round
      const now = gate(KIT_D4, f, r.rawVerdict);
      expect(now.status).toBe("missing");
      expect(now.cause).toBeNull();
      expect(now.applied).toEqual([]);
    }
  });
  it("controls that stand: a quote that is in no answer keeps the cause; so does no quote when every dot is present", () => {
    const base = replies[0].rawVerdict;
    const quoted = { ...base, evidence_span: "words that are in no answer at all" } as AnswerVerdict;
    expect(gate(KIT_D4, f, quoted).cause).toBe("span_verification_failed");
    const allLit = { ...base, sub_elements: Object.fromEntries(Object.keys(base.sub_elements ?? {}).map((k) => [k, "present"])) } as AnswerVerdict;
    const r = gate(KIT_D4, f, allLit);
    expect(r.status).toBe("missing");
    expect(r.cause).toBe("span_verification_failed");
  });
});

describe("gate 6e on B3 selection: the requirement has to be written out", () => {
  it("the recorded false greens of 2026-12-04 are refused, with no cause, and the requirement dot is not lit", () => {
    for (const [prefix, n] of [["B3-FA31", 3], ["B3-FA35", 2]] as const) {
      const greens = fire1204(KIT_B3, prefix).filter((r) => r.status === "satisfied");
      expect(greens, prefix).toHaveLength(n);
      for (const r of greens) {
        const now = gate(KIT_B3, fixture(KIT_B3, prefix), r.rawVerdict);
        expect(now.status, `${prefix} run ${r.run}`).toBe("missing");
        expect(now.cause).toBeNull();
        expect(now.subElements["sub:selection.against_spec"]).toBe("absent");
        expect(gate(KIT_B3, fixture(KIT_B3, prefix), r.rawVerdict, withoutWords(KIT_B3)).status).toBe("satisfied");
      }
    }
  });
  it("it stands aside when the board already holds the requirement dot, and lights nothing", () => {
    const f = fixture(KIT_B3, "B3-FA29"); // the draft names the requirement; the answer is a comparison
    const ai = { verdict: "satisfied", evidence_span: f.answer, reason_code: null, sub_elements: { "sub:selection.two_reasons": "present", "sub:selection.against_spec": "present" } } as unknown as AnswerVerdict;
    expect(gate(KIT_B3, f, ai).status).toBe("satisfied");
    const miss = { ...ai, verdict: "missing", evidence_span: null } as unknown as AnswerVerdict;
    expect(gate(KIT_B3, fixture(KIT_B3, "B3-FA30"), miss).status).toBe("missing");
  });
  it("the four new positive controls and the old ones hold a word; the two false greens do not", () => {
    const rule = guardedPack("B3").criterion.judgment_rules.answer_needs_words!.find((r) => r.checkpoint === "selection")!;
    for (const p of ["B3-FA18", "B3-FA23", "B3-FA26", "B3-FA30", "B3-FA34", "B3-FA37", "B3-FA40", "B3-FA47", "B3-FA52", "B3-FA53", "B3-FA54", "B3-FA55"]) expect(holdsAnyWord(fixture(KIT_B3, p).answer, rule), p).toBe(true);
    for (const p of ["B3-FA31", "B3-FA35"]) expect(holdsAnyWord(fixture(KIT_B3, p).answer, rule), p).toBe(false);
  });
});

describe("gate 6e on C1 efficiency: what is saved has to be said", () => {
  it("the recorded false greens of 2026-12-04 are refused, with no cause, and the dot is cleared", () => {
    for (const [prefix, n] of [["C1-FA35", 3], ["C1-FA60", 2], ["C1-FA39", 1]] as const) {
      const greens = fire1204(KIT_C1, prefix).filter((r) => r.status === "satisfied");
      expect(greens, prefix).toHaveLength(n);
      for (const r of greens) {
        const now = gate(KIT_C1, fixture(KIT_C1, prefix), r.rawVerdict);
        expect(now.status, `${prefix} run ${r.run}`).toBe("missing");
        expect(now.cause).toBeNull();
        expect(now.subElements["sub:efficiency.how_saved"]).toBe("absent");
      }
    }
  });
  it("the four new positive controls and the old ones hold a word; the arrangement-only answers do not", () => {
    const rule = guardedPack("C1").criterion.judgment_rules.answer_needs_words!.find((r) => r.checkpoint === "efficiency")!;
    for (const p of ["C1-FA34", "C1-FA38", "C1-FA41", "C1-FA51", "C1-FA63", "C1-FA64", "C1-FA65", "C1-FA66"]) expect(holdsAnyWord(fixture(KIT_C1, p).answer, rule), p).toBe(true);
    for (const p of ["C1-FA35", "C1-FA60", "C1-FA39", "C1-FA40"]) expect(holdsAnyWord(fixture(KIT_C1, p).answer, rule), p).toBe(false);
  });
});

describe("replay over every archived answer record of the ten boards (the predictions)", () => {
  type Move = { id: string; file: string; run: number; from: string; to: string; by: "V1" | "6e" };
  const moves: Move[] = [];
  let seen = 0;
  for (const kit of KITS) {
    const b = kit.id.toLowerCase();
    const pack = guardedPack(kit.id);
    const fx = new Map((kit.answer.fixtures as AnswerFixtureLike[]).map((f) => [f.id, f]));
    for (const r of recordsOf(b)) {
      const f = fx.get(r.id);
      if (!f) continue;
      seen++;
      const now = gate(kit, f, r.rawVerdict);
      // the gates as they were before this round, rebuilt: no word rule, and V1's case given its old cause
      const noWords = gate(kit, f, r.rawVerdict, withoutWords(kit));
      if (noWords.status !== now.status || JSON.stringify(noWords.subElements) !== JSON.stringify(now.subElements))
        moves.push({ id: r.id, file: r.file, run: r.run, from: `${noWords.status}/${noWords.cause}`, to: `${now.status}/${now.cause}`, by: "6e" });
      const ownDots = (pack.criterion.checkpoints.find((c) => c.id === f.pointId)?.sub_elements ?? []).map((s) => s.id);
      const v1 =
        r.rawVerdict.verdict === "satisfied" &&
        !(r.rawVerdict.evidence_span ?? "").trim() &&
        (pack.criterion.judgment_rules.satisfied_needs_present_dots ?? []).includes(f.pointId) &&
        ownDots.some((d) => r.rawVerdict.sub_elements?.[d] !== "present") &&
        !now.applied.includes("span_verification_failed") &&
        !now.images;
      if (v1) moves.push({ id: r.id, file: r.file, run: r.run, from: "missing/span_verification_failed (unless a higher cause)", to: `${now.status}/${now.cause}`, by: "V1" });
    }
  }
  const count = (by: Move["by"]) => {
    const m = new Map<string, number>();
    for (const x of moves.filter((y) => y.by === by)) m.set(x.id.split("_")[0], (m.get(x.id.split("_")[0]) ?? 0) + 1);
    return Object.fromEntries([...m.entries()].sort());
  };

  it("reads the archives", () => {
    expect(seen).toBeGreaterThan(3000);
  });
  it("gate 6e moves only the diagnosed cells, each from satisfied to missing", () => {
    expect(count("6e")).toEqual({ "B3-FA31": 4, "B3-FA35": 4, "C1-FA35": 5, "C1-FA39": 1, "C1-FA60": 5 });
    // 18 of the 19 go from satisfied to missing; one (B3-FA35 in the board's first fire, whose dot id was
    // later renamed, so gate 6b already refuses it on replay) only has its requirement dot lowered
    const m6 = moves.filter((x) => x.by === "6e");
    for (const m of m6) expect(m.to, `${m.id} ${m.from} -> ${m.to}`).toBe("missing/null");
    expect(m6.filter((m) => m.from.startsWith("satisfied"))).toHaveLength(18);
  });
  it("V1 takes the false cause off these records and changes no status", () => {
    expect(count("V1")).toEqual({ "B3-FA11": 2, "B3-FA12": 1, "B3-FA14": 6, "B3-FA16": 1, "B3-FA39": 1, "C4-FA19": 1, "C4-FA27": 4, "D4-FA28": 2 });
    for (const m of moves.filter((x) => x.by === "V1")) expect(m.to, m.id).toBe("missing/null");
  });
});
