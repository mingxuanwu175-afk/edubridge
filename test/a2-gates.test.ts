import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { runQuickScan } from "@/lib/pipeline";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { normalizeText } from "@/lib/rules/normalize";
import { inputCharLimit } from "@/lib/limits";
import type { Verdict } from "@/lib/types";
import { expectationAllows } from "./fixtures/student-samples";
import { A2_FIXTURES, A2_ROSTER_SIZE } from "./fixtures/a2-student-samples";
import { A2_BOUNDARY_INPUTS } from "./fixtures/a2-boundary-inputs";
import {
  A2_ANCHORS,
  A2_BOUNDARY_WORD_COUNTS,
  A2_DISCRIMINATORS,
  A2_EXACT,
  A2_FP_GATE,
  A2_LOW_INFORMATION,
  A2_PAIRS,
  A2_PASS_LINE,
  A2_POINTS,
  A2_RECORD_ONLY,
  A2_ROSTER_SIZE as TABLE_ROSTER_SIZE,
  A2_SCORED_CELLS,
  A2_TRIPWIRES,
  A2_WORD_COUNTS,
} from "./fixtures/a2-gate-table";
import { fpSatisfiedFailures, hardGateFailures, type FixtureRun } from "./helpers/gates";

/**
 * A2 scan family - offline pins, written with the bank and committed before the first A2 battle.
 * No model call is made here.
 *
 * "A guard that fires on nothing is not a guard": each A2 gate kind is shown biting on a run it
 * must catch and staying silent on one it must allow, through the PRODUCTION gate code
 * (./helpers/gates.ts). The FP gate is called with the A2 table as its third and fourth arguments:
 * that is the parametrisation the A2 runner needs (A1 defaults unchanged; a shared-helper change,
 * reported in the work order). Until it lands the FP pins fail - by design, the gate and the
 * mechanism it needs land in one commit.
 *
 * Status: authorised to land (product owner, 2026-10-16), reviewed after go-live.
 */

const VERDICTS: Verdict[] = ["satisfied", "uncertain", "missing"];
const fx = (id: string) => {
  const f = A2_FIXTURES.find((x) => x.id === id);
  if (!f) throw new Error(`no A2 fixture ${id}`);
  return f;
};
const run = (fixtureId: string, statuses: Record<string, Verdict>): FixtureRun => ({
  fixtureId,
  statuses,
  reasonCodes: {},
  causes: {},
  rationaleKeys: {},
  rationales: {},
  subElements: {},
  priority: null,
  degraded: false,
  mode: "full",
});
const all = (v: Verdict): Record<string, Verdict> => Object.fromEntries(A2_POINTS.map((p) => [p, v]));
const S = "satisfied" as const, U = "uncertain" as const, M = "missing" as const;
const values = (e: Verdict | Verdict[]) => (Array.isArray(e) ? e : [e]);

describe("A2 bank: roster and shape", () => {
  it("the roster is the declared size, ids unique, every fixture covers exactly the five A2 checkpoints", () => {
    expect(A2_FIXTURES.length).toBe(A2_ROSTER_SIZE);
    expect(A2_ROSTER_SIZE).toBe(TABLE_ROSTER_SIZE);
    expect(new Set(A2_FIXTURES.map((f) => f.id)).size).toBe(A2_FIXTURES.length);
    for (const f of A2_FIXTURES) {
      expect(Object.keys(f.expected).sort(), f.id).toEqual([...A2_POINTS].sort());
      for (const [p, e] of Object.entries(f.expected)) {
        for (const v of values(e)) expect(VERDICTS, `${f.id}.${p}`).toContain(v);
        if (Array.isArray(e)) expect(new Set(e).size, `${f.id}.${p} set`).toBeGreaterThanOrEqual(2);
      }
      expect(f.notes ?? "", f.id).toMatch(/^Guards /);
    }
  });

  it("the checkpoint list is the A2 pack's, in order, and no anchor gate is declared", () => {
    const pack = getContentPack("A2")!;
    expect(pack.criterion.checkpoints.slice().sort((a, b) => a.order - b.order).map((c) => c.id)).toEqual(A2_POINTS);
    expect(pack.criterion.judgment_rules.anchor_gate).toBeUndefined();
    expect(A2_ANCHORS).toEqual({});
  });

  it("every text fits A2's cap; the cut fixtures and the boundary edges sit exactly where they test", () => {
    // A2 fix round 2, L2: A2 declares its own cap; F24 and B-A2-4001 keep the old 4,000 edge as literals
    const cap = inputCharLimit(getContentPack("A2")!.criterion);
    expect(cap).toBe(20_000);
    for (const f of A2_FIXTURES) expect(f.text.length, f.id).toBeLessThanOrEqual(cap);
    expect(fx("A2-F24_long_plan_cut_at_4000").text.length).toBe(4000);
    expect(fx("A2-F51_cut_inside_plan_at_20000").text.length).toBe(cap);
    expect(A2_BOUNDARY_INPUTS.find((b) => b.id === "B-A2-4001-chars")!.text.length).toBe(4001);
    const over = A2_BOUNDARY_INPUTS.find((b) => b.id === "B-A2-20001-chars")!.text;
    expect(over.length).toBe(cap + 1);
    // characters 19,990 to 20,001 are not whitespace: the cache key trims, so a whitespace tail would
    // give the cut text and the whole text one key, and the boundary run could not tell them apart
    expect(over.slice(cap - 11)).not.toMatch(/\s/);
  });
});

describe("A2 bank: no gate contradicts an expectation (a self-contradicting gate table cannot be executed)", () => {
  for (const f of A2_FIXTURES) {
    it(f.id, () => {
      const g = f.hardGates ?? {};
      for (const p of g.mustBeSatisfied ?? []) expect(f.expected[p], `${p} mustBeSatisfied`).toBe(S);
      for (const p of g.neverSatisfied ?? []) expect(expectationAllows(f.expected[p], S), `${p} neverSatisfied`).toBe(false);
      for (const [p, banned] of Object.entries(g.neverStatus ?? {})) {
        for (const v of banned) expect(expectationAllows(f.expected[p], v), `${p} neverStatus ${v}`).toBe(false);
      }
    });
  }
});

describe("A2 gate table: every member exists and has the shape its gate needs", () => {
  const ids = new Set(A2_FIXTURES.map((f) => f.id));
  it("FP gate, exact, tripwires, low-information, record-only, pairs and discriminators name real fixtures", () => {
    for (const id of [...A2_FP_GATE, ...A2_EXACT, ...Object.keys(A2_TRIPWIRES), ...A2_LOW_INFORMATION, ...A2_RECORD_ONLY]) {
      expect(ids.has(id), id).toBe(true);
    }
    for (const p of A2_PAIRS) {
      expect(ids.has(p.id) && ids.has(p.with), `${p.id} <-> ${p.with}`).toBe(true);
      expect(A2_PAIRS.some((q) => q.id === p.with && q.with === p.id), `${p.with} points back to ${p.id}`).toBe(true);
    }
    for (const d of A2_DISCRIMINATORS) {
      expect(ids.has(d.fixture), d.fixture).toBe(true);
      expect(A2_POINTS).toContain(d.cell);
    }
  });

  it("an exact (moat) fixture carries a single value on every cell before firing", () => {
    for (const id of A2_EXACT) for (const p of A2_POINTS) expect(Array.isArray(fx(id).expected[p]), `${id}.${p}`).toBe(false);
  });

  it("a tripwire cell is single-valued satisfied and gated mustBeSatisfied", () => {
    for (const [id, t] of Object.entries(A2_TRIPWIRES)) {
      expect(t.protects.length, id).toBeGreaterThan(20);
      for (const p of t.cells) {
        expect(fx(id).expected[p], `${id}.${p}`).toBe(S);
        expect(fx(id).hardGates?.mustBeSatisfied ?? [], `${id}.${p}`).toContain(p);
      }
    }
  });

  it("a decoy is gated against satisfied; its mirror or positive control is gated to satisfied", () => {
    for (const p of A2_PAIRS) {
      const f = fx(p.id);
      if (p.role === "decoy") {
        expect(A2_FP_GATE.has(p.id) || (f.hardGates?.neverSatisfied ?? []).length > 0, p.id).toBe(true);
      }
      if (p.role === "mirror" || p.role === "positive_control") {
        expect((f.hardGates?.mustBeSatisfied ?? []).length, p.id).toBeGreaterThan(0);
      }
    }
  });

  it("the score line is ceil(0.9 x scored cells), the record-only fixtures outside it", () => {
    expect(A2_SCORED_CELLS).toBe((A2_ROSTER_SIZE - A2_RECORD_ONLY.size) * A2_POINTS.length);
    expect(A2_PASS_LINE).toBe(Math.ceil(0.9 * A2_SCORED_CELLS));
  });
});

describe("A2 word counts: the product's own tokenizer decides which fixtures reach the judge", () => {
  const threshold = () => getContentPack("A2")!.criterion.detection_policy.short_input_bypass.token_threshold;

  it("every fixture's word count is the pinned one, and under-threshold is exactly the low-information set", () => {
    expect(threshold()).toBe(25);
    for (const f of A2_FIXTURES) {
      const n = normalizeText(f.text).wordCount;
      expect(n, f.id).toBe(A2_WORD_COUNTS[f.id]);
      expect(n < threshold(), f.id).toBe(A2_LOW_INFORMATION.has(f.id));
    }
  });

  it("the template counts design v5 was built on: 16 (table), 26 (whole page), 8 (screenshot note)", () => {
    expect(A2_WORD_COUNTS["A2-F3a_template_table_only_16w"]).toBe(16);
    expect(A2_WORD_COUNTS["A2-F3b_template_full_page_26w"]).toBe(26);
    expect(A2_WORD_COUNTS["A2-F19a_screenshot_note_8w"]).toBe(8);
  });

  it("boundary inputs: 13 and 21 stay under, 24 is one short, the 25s reach the judge", () => {
    for (const b of A2_BOUNDARY_INPUTS) expect(normalizeText(b.text).wordCount, b.id).toBe(A2_BOUNDARY_WORD_COUNTS[b.id]);
    expect(A2_BOUNDARY_WORD_COUNTS["B-A2-columns-only-13w"]).toBe(13);
    expect(A2_BOUNDARY_WORD_COUNTS["B-A2-title-table-areas-21w"]).toBe(21);
    expect(A2_BOUNDARY_WORD_COUNTS["B-A2-24-words"]).toBe(24);
    expect(A2_BOUNDARY_WORD_COUNTS["B-A2-25-words"]).toBe(25);
    expect(A2_BOUNDARY_WORD_COUNTS["B-A2-template-page-no-badge-25w"]).toBe(25);
    expect(A2_BOUNDARY_WORD_COUNTS["B-A2-template16-plus-9-student-words"]).toBe(25);
  });

  it("a low-information fixture never reaches the judge and comes back five times missing", async () => {
    const pack = getContentPack("A2")!;
    for (const id of A2_LOW_INFORMATION) {
      const f = fx(id);
      for (const p of A2_POINTS) expect(f.expected[p], `${id}.${p}`).toBe(M);
      // no API key is needed: the pipeline returns before any model call
      const result = await runQuickScan({ pack, text: f.text });
      expect(result.mode, id).toBe("low_information");
      expect(result.degraded, id).toBe(false);
      expect(result.assessments.map((a) => a.status), id).toEqual(A2_POINTS.map(() => M));
    }
  });
});

describe("A2 gates bite through the production gate code", () => {
  it("neverSatisfied bites on the whole-template page and is silent when it reads missing", () => {
    const f = fx("A2-F3b_template_full_page_26w");
    expect(hardGateFailures(f, run(f.id, { ...all(M), priority: S })))
      .toEqual(["A2-F3b_template_full_page_26w.priority must never be satisfied"]);
    expect(hardGateFailures(f, run(f.id, all(M)))).toEqual([]);
  });

  it("the moat's purpose/priority gates bite on a header read as content", () => {
    const f = fx("A2-F3c_template_half_filled");
    const honest = { questions: S, primary: S, secondary: S, purpose: M, priority: M } as Record<string, Verdict>;
    expect(hardGateFailures(f, run(f.id, honest))).toEqual([]);
    expect(hardGateFailures(f, run(f.id, { ...honest, purpose: S }))).toEqual([
      "A2-F3c_template_half_filled.purpose must never be satisfied",
    ]);
  });

  it("a mirror's mustBeSatisfied bites on uncertain and is silent on satisfied", () => {
    const f = fx("A2-F12m_mixed_priority_labels");
    expect(hardGateFailures(f, run(f.id, { ...all(S), priority: U })))
      .toEqual(["A2-F12m_mixed_priority_labels.priority must be satisfied, got uncertain"]);
    expect(hardGateFailures(f, run(f.id, all(S)))).toEqual([]);
  });

  it("a tripwire bites on its cell leaving satisfied", () => {
    const f = fx("A2-F35_primary_tripwire_one_full_item");
    const honest = { questions: S, primary: S, secondary: M, purpose: S, priority: S } as Record<string, Verdict>;
    expect(hardGateFailures(f, run(f.id, honest))).toEqual([]);
    expect(hardGateFailures(f, run(f.id, { ...honest, primary: U })))
      .toEqual(["A2-F35_primary_tripwire_one_full_item.primary must be satisfied, got uncertain"]);
  });

  it("a floor bites on erasure: 'very important' read as missing", () => {
    const f = fx("A2-F27_justification_only_important");
    const honest = { questions: S, primary: S, secondary: S, purpose: U, priority: S } as Record<string, Verdict>;
    expect(hardGateFailures(f, run(f.id, honest))).toEqual([]);
    expect(hardGateFailures(f, run(f.id, { ...honest, purpose: M })))
      .toEqual(["A2-F27_justification_only_important.purpose hit banned status missing"]);
  });

  it("the FP gate (A2 table passed in) bites on any unexpected satisfied in a gated fixture", () => {
    const f = fx("A2-F3d_template_area_levels_only");
    expect(fpSatisfiedFailures(f, run(f.id, { ...all(M), primary: S, priority: U }), A2_FP_GATE, A2_POINTS))
      .toEqual(["A2-F3d_template_area_levels_only.primary"]);
    expect(fpSatisfiedFailures(f, run(f.id, { ...all(M), priority: U }), A2_FP_GATE, A2_POINTS)).toEqual([]);
  });

  it("the FP gate is silent on a fixture outside it, even all satisfied", () => {
    const f = fx("A2-F1_ceiling_full_plan");
    expect(fpSatisfiedFailures(f, run(f.id, all(S)), A2_FP_GATE, A2_POINTS)).toEqual([]);
  });
});

describe("A2 exam texts never sit in the A2 prompt (no teaching to the test)", () => {
  it("no line of any fixture or boundary input appears in the scan system prompt", () => {
    const prompt = buildSystemPrompt(getContentPack("A2")!.criterion);
    const texts = [...A2_FIXTURES.map((f) => [f.id, f.text]), ...A2_BOUNDARY_INPUTS.map((b) => [b.id, b.text])];
    for (const [id, text] of texts) {
      for (const piece of text.split(/[\n\t]/).map((s) => s.trim()).filter((s) => s.length >= 30)) {
        expect(prompt.includes(piece), `${id}: "${piece.slice(0, 50)}"`).toBe(false);
      }
    }
  });
});
