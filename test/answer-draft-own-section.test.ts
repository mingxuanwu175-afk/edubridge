import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { getContentPack, getStagedContentPack, listCriterionIds, listStagedCriterionIds } from "@/content/registry";
import { answerJudgmentUserPrompt, buildAnswerSystemPrompt, buildAnswerUserPrompt, type AnswerExchange } from "@/lib/ai/answer";
import { answerHintUserPrompt, buildAnswerHintSystemPrompt } from "@/lib/ai/answer-hint";
import { draftForAnswerModel, headingPart } from "@/lib/section-gate";
import type { Question } from "@/lib/types";

type ContentPack = NonNullable<ReturnType<typeof getContentPack>>;

/**
 * A3 FA14 (the architect's ruling, 2026-12-04): on a board that declares
 * judgment_rules.answer_draft_own_section, the answer path's two model calls are given only
 * the board's own part of the draft, cut by the draft's own headings. Only A3 declares it.
 *
 * The baseline below was written from the code BEFORE the switch existed (the commit that
 * only routed both calls through draftForAnswerModel, which then returned the draft
 * unchanged): one hash per answer fixture of every board for the judgment request (system
 * and user message) and one for the hint request. It proves, byte for byte, that no request
 * of any other board moved, and that on A3 exactly one fixture's did.
 *
 * To write it again: WRITE_ANSWER_REQUEST_BASELINE=1 npx vitest run test/answer-draft-own-section.test.ts
 */

const BASELINE = "test/recording/answer-requests-baseline.json";
const mods = import.meta.glob("./fixtures/*-answer-samples.ts");
const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex").slice(0, 24);
const packOf = (id: string): ContentPack | null => getContentPack(id) ?? getStagedContentPack(id);
type Fx = { id: string; pointId: string; questionId: string; answer: string; draft: string; priorAnswers?: Array<{ questionId: string; text: string }> };

async function fixturesOf(board: string): Promise<Fx[]> {
  const load = mods[`./fixtures/${board.toLowerCase()}-answer-samples.ts`];
  if (!load) return [];
  const m = (await load()) as Record<string, unknown>;
  const seen = new Map<string, Fx>();
  for (const v of Object.values(m)) if (Array.isArray(v)) for (const f of v as Fx[]) if (f && typeof f.answer === "string" && typeof f.draft === "string" && f.questionId) seen.set(f.id, f);
  return [...seen.values()];
}

/** The two requests of one fixture, through the functions the calls themselves use. */
function requestsOf(pack: ContentPack, f: Fx): { judgment: string; hint: string } {
  const bank = Object.values(pack.questions.sets).flat() as Question[];
  const q = (id: string) => bank.find((x) => x.id === id)!;
  const cp = pack.criterion.checkpoints.find((c) => c.id === f.pointId)!;
  const exchanges: AnswerExchange[] = [
    ...(f.priorAnswers ?? []).map((a, i) => ({ id: `prior:${i}:${a.questionId}`, question: q(a.questionId).en, text: a.text })),
    { id: "current", question: q(f.questionId).en, text: f.answer },
  ];
  return {
    judgment: buildAnswerSystemPrompt(pack.criterion) + "\n\u0000\n" + answerJudgmentUserPrompt(pack.criterion, cp, exchanges, f.draft, null),
    hint: buildAnswerHintSystemPrompt() + "\n\u0000\n" + answerHintUserPrompt(pack.criterion, q(f.questionId), exchanges.map((e) => ({ question: e.question, text: e.text })), f.draft),
  };
}

const BOARDS = [...listCriterionIds(), ...listStagedCriterionIds()].sort();

/**
 * R60 (2026-12-04): one sentence of the judgment request changed on every board, the line over
 * the draft. The baseline was written with the old line, so the comparison puts the old line back
 * before hashing: everything else in every request is still held to the byte, and the pin below
 * holds the new line itself.
 */
const DRAFT_LABEL = "draft (counts together with the answers; spans must NOT come from here):";
const DRAFT_LABEL_AT_BASELINE = "draft_context (background only — spans must NOT come from here):";

async function current(): Promise<Record<string, Record<string, [string, string]>>> {
  const out: Record<string, Record<string, [string, string]>> = {};
  for (const b of BOARDS) {
    const pack = packOf(b)!;
    const row: Record<string, [string, string]> = {};
    for (const f of await fixturesOf(b)) {
      const r = requestsOf(pack, f);
      row[f.id] = [sha(r.judgment.replace(DRAFT_LABEL, DRAFT_LABEL_AT_BASELINE)), sha(r.hint)];
    }
    if (Object.keys(row).length) out[b] = row;
  }
  return out;
}

describe("the answer path's requests, against the baseline written before the switch", () => {
  it("writes the baseline when asked", async () => {
    if (process.env.WRITE_ANSWER_REQUEST_BASELINE !== "1") return;
    writeFileSync(BASELINE, JSON.stringify(await current(), null, 1) + "\n");
  });

  it("every board other than A3: every judgment request and every hint request is byte-identical", async () => {
    expect(existsSync(BASELINE)).toBe(true);
    const base = JSON.parse(readFileSync(BASELINE, "utf8")) as Record<string, Record<string, [string, string]>>;
    const now = await current();
    const boards = Object.keys(now).filter((b) => b !== "A3");
    // sixteen boards carry answer exams with drafts; A1's exam format holds no draft per fixture and is pinned below
    expect(boards.sort()).toEqual(["A2", "A4", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4", "C5", "D1", "D2", "D3", "D4"]);
    let n = 0;
    for (const b of boards) {
      for (const [id, hashes] of Object.entries(now[b])) {
        // fixtures added after the baseline have no row: they cannot have moved
        if (!base[b]?.[id]) continue;
        expect(hashes, `${b} ${id}`).toEqual(base[b][id]);
        n++;
      }
      expect(Object.keys(base[b] ?? {}).every((id) => id in now[b]), `${b}: a baseline fixture is gone`).toBe(true);
    }
    expect(n).toBeGreaterThan(800);
  });

  it("A3: exactly one fixture's requests moved, the one whose draft holds another part", async () => {
    const base = JSON.parse(readFileSync(BASELINE, "utf8")) as Record<string, Record<string, [string, string]>>;
    const now = await current();
    const moved = Object.entries(now.A3).filter(([id, h]) => base.A3[id] && (h[0] !== base.A3[id][0] || h[1] !== base.A3[id][1])).map(([id]) => id);
    expect(moved).toEqual(["A3-FA14_g1-2_draft_product_outside_section"]);
    expect(Object.keys(base.A3).length).toBe(98);
  });

  it("R60: every judgment request carries the new line over the draft once, and the old line nowhere", async () => {
    let n = 0;
    for (const b of BOARDS) {
      for (const f of await fixturesOf(b)) {
        const r = requestsOf(packOf(b)!, f);
        expect(r.judgment.split(DRAFT_LABEL).length - 1, `${b} ${f.id}`).toBe(1);
        expect(r.judgment.includes("draft_context"), `${b} ${f.id}`).toBe(false);
        expect(r.hint.includes(DRAFT_LABEL), `${b} ${f.id} hint`).toBe(false);
        n++;
      }
    }
    expect(n).toBeGreaterThan(900);
  });

  it("the check bites: a board given the switch in memory moves", async () => {
    const d4 = structuredClone(packOf("D4")!);
    d4.criterion.judgment_rules.answer_draft_own_section = true;
    const f = (await fixturesOf("D4"))[0];
    expect(sha(requestsOf(d4, f).judgment)).not.toBe(sha(requestsOf(packOf("D4")!, f).judgment));
  });
});

describe("draftForAnswerModel", () => {
  const A3 = packOf("A3")!;
  const gate = A3.criterion.judgment_rules.section_gate!;
  const draft = ["A1 Identifying the need", "He uses a Bentgo Kids Lunch Box now.", "A3 Analysis of existing products", "I have not written this part yet."].join("\n");

  it("only A3 declares the switch", () => {
    for (const b of BOARDS) expect(packOf(b)!.criterion.judgment_rules.answer_draft_own_section === true, b).toBe(b === "A3");
  });
  it("a board without the switch gets the very same string, A1 (no section gate at all) included", () => {
    for (const b of BOARDS.filter((x) => x !== "A3")) expect(draftForAnswerModel(packOf(b)!.criterion, draft), b).toBe(draft);
  });
  it("A3: the lines under another part's heading are cut, heading included; the own part stays whole", () => {
    expect(headingPart("A1 Identifying the need", gate)).toBe("other");
    expect(draftForAnswerModel(A3.criterion, draft)).toBe(["A3 Analysis of existing products", "I have not written this part yet."].join("\n"));
  });
  it("unsure means untouched: no heading of the board's own part, or no heading at all", () => {
    const noOwn = ["A1 Identifying the need", "He uses a Bentgo Kids Lunch Box now.", "The Yumbox has a one-piece tray."].join("\n");
    expect(draftForAnswerModel(A3.criterion, noOwn)).toBe(noOwn);
    const plain = "The Bentgo Kids Lunch Box has two latches.\nThe Yumbox Original has a one-piece tray.";
    expect(draftForAnswerModel(A3.criterion, plain)).toBe(plain);
  });
  it("text before any heading stays, and a part after the own one that is another's is cut", () => {
    const d = ["My lunch box project", "A3 Analysis of existing products", "Bentgo Kids: two latches.", "A4 Design brief", "I will make a lunch box."].join("\n");
    expect(draftForAnswerModel(A3.criterion, d)).toBe(["My lunch box project", "A3 Analysis of existing products", "Bentgo Kids: two latches."].join("\n"));
  });
  it("the judgment request is what the builder gives for the cut draft, and the gates still get the whole draft", () => {
    const cp = A3.criterion.checkpoints.find((c) => c.id === "products")!;
    const ex: AnswerExchange[] = [{ id: "current", question: "q", text: "Yumbox Original" }];
    expect(answerJudgmentUserPrompt(A3.criterion, cp, ex, draft, null)).toBe(buildAnswerUserPrompt(cp, ex, draftForAnswerModel(A3.criterion, draft), null));
    expect(answerJudgmentUserPrompt(A3.criterion, cp, ex, draft, null)).not.toContain("Bentgo");
  });
});
