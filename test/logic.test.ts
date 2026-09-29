import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy } from "@/content/registry";
import { selectPriority } from "@/lib/priority";
import { selectQuestion } from "@/lib/questions";
import {
  rationaleTextForKey,
  resolveRationale,
  selectRationale,
} from "@/lib/copy";
import { runMockScan } from "@/lib/mock";
import { buildScanViewModel } from "@/lib/viewmodel";
import {
  parkedPointIds,
  reducer,
  initialState,
  type QuickCheckState,
} from "@/hooks/useQuickCheck";
import type { AnalyzeResponse, PointStatus, Verdict } from "@/lib/types";
import { FIXTURES } from "./fixtures/student-samples";

const pack = getContentPack("A1")!;
const criterion = pack.criterion;

// ---------------------------------------------------------------------------
// priority — must reproduce the F1-F10 fixture priorities from EXPECTED
// statuses. Scope is deliberate (spec J7): the priority gate holds 10/10 for
// F1-F10 ONLY; newer fixtures record expected_priority without gating it,
// because the weight heuristic is uncalibrated for them.
// ---------------------------------------------------------------------------

const PRIORITY_GATED = FIXTURES.filter((f) => /^F(10|[1-9])_/.test(f.id));

describe("selectPriority vs golden set (F1-F10 scope)", () => {
  it("the gated scope is exactly ten fixtures", () => {
    expect(PRIORITY_GATED).toHaveLength(10);
  });

  for (const f of PRIORITY_GATED) {
    it(`${f.id} → ${f.expectedPriority ?? "null"}`, () => {
      // Use the canonical single expectation; for set expectations both
      // members must yield the same priority (that is what makes the widened
      // expectation harmless).
      const variants: Record<string, Verdict>[] = [{}];
      for (const [pointId, exp] of Object.entries(f.expected)) {
        const options = Array.isArray(exp) ? exp : [exp];
        const next: Record<string, Verdict>[] = [];
        for (const v of variants) {
          for (const o of options) next.push({ ...v, [pointId]: o });
        }
        variants.length = 0;
        variants.push(...next);
      }
      for (const statuses of variants) {
        expect(
          selectPriority(criterion, statuses as Record<string, PointStatus>),
          `statuses ${JSON.stringify(statuses)}`
        ).toBe(f.expectedPriority);
      }
    });
  }

  it("anti-nag steps aside when stuck, if another gap is open", () => {
    const statuses: Record<string, PointStatus> = {
      persona: "satisfied",
      problem: "satisfied",
      context: "missing",
      justification: "missing",
      evidence: "missing",
    };
    expect(selectPriority(criterion, statuses)).toBe("justification");
    expect(selectPriority(criterion, statuses, "justification")).toBe("evidence");
  });

  it("skipped checkpoints are never auto-targeted", () => {
    const statuses: Record<string, PointStatus> = {
      persona: "satisfied",
      problem: "satisfied",
      context: "missing",
      justification: "skipped",
      evidence: "skipped",
    };
    expect(selectPriority(criterion, statuses)).toBe("context");
  });
});

// ---------------------------------------------------------------------------
// questions — deterministic n-th selection, no repeats
// ---------------------------------------------------------------------------

describe("selectQuestion", () => {
  const bank = pack.questions;

  it("serves the pool in order, one angle at a time", () => {
    const pool = bank.sets.persona.map((q) => q.id);
    expect(selectQuestion(bank, "persona", [])!.question.id).toBe(pool[0]);
    expect(selectQuestion(bank, "persona", [pool[0]])!.question.id).toBe(pool[1]);
  });

  it("never repeats an asked question", () => {
    const pool = bank.sets.persona.map((q) => q.id);
    expect(selectQuestion(bank, "persona", [pool[0]])!.question.id).toBe(pool[1]);
  });

  it("reuse starts at the top of the pool rather than leaving the student unasked", () => {
    // S2-J2 cross-generation freshness: exhaustion is not null. Every angle
    // having been tried once is not a reason to show nothing. Ruling 3 decides
    // WHICH one comes back: with no ladder there is no "sharpest", so pool
    // order rules here as everywhere else.
    const all = bank.sets.persona.map((q) => q.id);
    expect(selectQuestion(bank, "persona", all)!.question.id).toBe(all[0]);
  });

  // J5: targeted selection — labels steer, the ladder still floors the depth.
  describe("targeted selection (J5)", () => {
    // Every question is two parts now, and carries the one point it tests.
    const tq = (id: string, en: string, zh: string, targets: string[] = []) => ({
      id, en, zh,
      in_answer_en: "x", in_answer_zh: "x",
      primary_target: targets[0] ?? id,
      targets: targets.length ? targets : [id],
    });
    const tBank = {
      criterion_id: "A1",
      version: "test",
      selection: "test",
      sets: {
        j: [
          tq("q1", "one?", "一？"),
          tq("q2", "two?", "二？", ["restates_cause"]),
          tq("q3", "three?", "三？", ["no_stakes"]),
          tq("q4", "four?", "四？", ["restates_cause"]),
        ],
      },
    };

    it("takes the first unasked question in pool order for the target", () => {
      expect(selectQuestion(tBank, "j", [], "restates_cause")!.question.id).toBe("q2");
    });

    it("a target reaches its question anywhere in the pool (ruling 3)", () => {
      // Before v1.3.0 a rung index floored this search and q3 could be ruled
      // out for sitting "too shallow". There is no depth any more: q3 is the
      // one question tagged for this label, so it is the one served.
      expect(selectQuestion(tBank, "j", [], "no_stakes")!.question.id).toBe("q3");
    });

    it("skips asked targeted questions to the next targeted one", () => {
      expect(selectQuestion(tBank, "j", ["q2"], "restates_cause")!.question.id).toBe("q4");
    });

    it("unknown label falls back to the next unasked angle", () => {
      expect(selectQuestion(tBank, "j", [], "solution_as_problem")!.question.id).toBe("q1");
      expect(selectQuestion(tBank, "j", [], null)!.question.id).toBe("q1");
    });

    it("three asks on one point are three different angles, in order", () => {
      // The property ruling 3 is actually for: never the same question twice
      // while the pool still has an angle nobody has tried.
      const asked: string[] = [];
      for (const want of ["q1", "q2", "q3"]) {
        const q = selectQuestion(tBank, "j", asked, null)!.question.id;
        expect(q).toBe(want);
        asked.push(q);
      }
    });
  });
});

// ---------------------------------------------------------------------------
// copy — cold start variants, reason-code overrides, anchor branches
// ---------------------------------------------------------------------------

describe("selectRationale", () => {
  const base = {
    anchorStatus: null as PointStatus | null,
    reasonCode: null as string | null,
    coldStart: false,
    coldStartReasonCode: null as string | null,
    textHasQuantifiedClaim: false,
  };

  it("cold start persona uses the neutral default without build intent", () => {
    const text = selectRationale(pack.feedback, "en", {
      ...base,
      pointId: "persona",
      status: "missing",
      coldStart: true,
    });
    // the branch, not the words (copy batch 4 rewrote the words)
    const cs = pack.feedback.rationale.en.cold_start.persona as Record<string, string>;
    expect(text).toBe(cs.default);
    expect(text).not.toBe(cs.if_solution_as_problem);
  });

  it("cold start persona switches to the build-intent variant on solution_as_problem", () => {
    const text = selectRationale(pack.feedback, "en", {
      ...base,
      pointId: "persona",
      status: "missing",
      coldStart: true,
      coldStartReasonCode: "solution_as_problem",
    });
    const cs = pack.feedback.rationale.en.cold_start.persona as Record<string, string>;
    expect(text).toBe(cs.if_solution_as_problem);
    expect(text).not.toBe(cs.default);
  });

  it("unsourced_claim branches on whether the text carries a statistic (addendum §4; fix round §四)", () => {
    const quantified = selectRationale(pack.feedback, "en", {
      ...base,
      pointId: "evidence",
      status: "uncertain",
      anchorStatus: "satisfied",
      reasonCode: "unsourced_claim",
      textHasQuantifiedClaim: true,
    });
    const uc = pack.feedback.rationale.en.evidence.reason_codes!.unsourced_claim as { default: string; quantified: string };
    expect(quantified).toBe(uc.quantified);
    const plain = selectRationale(pack.feedback, "en", {
      ...base,
      pointId: "evidence",
      status: "uncertain",
      anchorStatus: "satisfied",
      reasonCode: "unsourced_claim",
    });
    expect(plain).toBe(uc.default);
    expect(uc.default).not.toBe(uc.quantified);
  });

  it("anchor branch picks the right string", () => {
    const sat = selectRationale(pack.feedback, "en", {
      ...base,
      pointId: "justification",
      status: "missing",
      anchorStatus: "satisfied",
    });
    const jm = pack.feedback.rationale.en.justification.missing;
    expect(sat).toBe(jm.anchor_satisfied);
    const unsat = selectRationale(pack.feedback, "en", {
      ...base,
      pointId: "justification",
      status: "missing",
      anchorStatus: "missing",
    });
    expect(unsat).toBe(jm.anchor_unsatisfied);
    expect(jm.anchor_satisfied).not.toBe(jm.anchor_unsatisfied);
  });

  it("every resolvable rationale key resolves in BOTH languages (W1)", () => {
    // The pipeline bakes one language into PointAssessment.rationale; the view
    // model re-resolves the SAME key for the other language. If a key ever
    // resolved in EN but not ZH, the ZH reader would silently get English.
    const keys = new Set<string>();
    for (const status of ["missing", "uncertain"] as const) {
      for (const cp of pack.criterion.checkpoints) {
        for (const anchorStatus of [
          null,
          "satisfied",
          "missing",
        ] as (PointStatus | null)[]) {
          for (const coldStart of [false, true]) {
            const r = resolveRationale(pack.feedback, "en", {
              ...base,
              pointId: cp.id,
              status,
              anchorStatus,
              coldStart,
            });
            // An empty text means this ctx is unreachable for this checkpoint
            // (e.g. an anchored key for the anchorless persona row) — nothing
            // renders in EITHER language, so it is not a translation gap.
            if (r.key && r.text) keys.add(r.key);
          }
        }
      }
    }
    // plus every cause-keyed string actually shipped. Keys whose segments
    // start with "_" are in-file annotations (_when / _status), not copy.
    for (const k of Object.keys(pack.feedback.rationale.en.by_cause ?? {})) {
      if (!k.split(".").some((s) => s.startsWith("_"))) keys.add(`by_cause.${k}`);
    }
    expect(keys.size).toBeGreaterThan(20);

    for (const key of keys) {
      const en = rationaleTextForKey(pack.feedback, "en", key);
      const zh = rationaleTextForKey(pack.feedback, "zh", key);
      expect(en, `EN missing for ${key}`).toBeTruthy();
      expect(zh, `ZH missing for ${key}`).toBeTruthy();
      // A ZH string that is byte-identical to EN means the row was never
      // translated — the exact defect this pin exists to catch.
      expect(/[一-鿿]/.test(zh!), `${key} has no Chinese`).toBe(true);
    }
  });

  it("satisfied and skipped rows carry no rationale", () => {
    for (const status of ["satisfied", "skipped"] as const) {
      expect(
        selectRationale(pack.feedback, "en", {
          ...base,
          pointId: "persona",
          status,
        })
      ).toBe("");
    }
  });
});

// ---------------------------------------------------------------------------
// reducer — the two iron laws
// ---------------------------------------------------------------------------

function scanResponse(
  text: string,
  previousAssessments?: Parameters<typeof runMockScan>[4]
): AnalyzeResponse {
  const result = runMockScan(pack, text, {}, "en", previousAssessments);
  return {
    result,
    views: {
      en: buildScanViewModel(pack, getUiCopy("en"), result, "en"),
      zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh"),
    },
  };
}

describe("useQuickCheck reducer", () => {
  const longDraft =
    "Many students are experiencing struggles to find a suitable desk lamp to do tasks on their desks like studying, drawing and using screens because most lamps are designed differently.";

  it("drops stale scan responses (iron law 1)", () => {
    let s: QuickCheckState = { ...initialState, draft: longDraft };
    s = reducer(s, { type: "SCAN_START", seq: 2 });
    const stale = reducer(s, {
      type: "SCAN_OK",
      seq: 1,
      response: scanResponse(longDraft),
    });
    expect(stale.phase).toBe("scanning");
    expect(stale.views).toBeNull();
  });

  it("a satisfied carries through a re-scan via its sentence anchor (J3②)", () => {
    // The anchor sentence lives in the draft → the server-side carry keeps
    // the row satisfied, and the reducer trusts the server's statuses.
    const anchorSentence =
      "Many students are experiencing struggles to find a suitable desk lamp to do tasks on their desks like studying, drawing and using screens because most lamps are designed differently.";
    let s: QuickCheckState = { ...initialState, draft: longDraft };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, {
      type: "SCAN_OK",
      seq: 1,
      response: scanResponse(longDraft, [
        {
          pointId: "justification",
          status: "satisfied",
          evidenceQuote: "struggles to find a suitable desk lamp",
          evidenceSentence: anchorSentence,
          contentVersion: pack.criterion.content_version,
        },
      ]),
    });
    expect(s.statuses.justification).toBe("satisfied");
    expect(
      s.views!.en.rows.find((r) => r.pointId === "justification")!.status
    ).toBe("satisfied");
    // and the anchor is rebuilt from the scan for the next round-trip
    expect(s.carryAnchors.justification?.evidenceSentence).toBe(anchorSentence);
  });

  it("an answer-earned mark whose sentence is not in the draft drops VISIBLY on re-scan (J3②)", () => {
    let s: QuickCheckState = { ...initialState, draft: longDraft };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: scanResponse(longDraft) });
    // answer confirmed justification; its sentence lives in the ANSWER only
    s = {
      ...s,
      confirmedByAnswer: ["justification"],
      statuses: { ...s.statuses, justification: "satisfied" },
      carryAnchors: {
        ...s.carryAnchors,
        justification: {
          evidenceQuote: "her eyes get tired sooner every evening",
          evidenceSentence: "Her eyes get tired sooner every evening.",
          contentVersion: pack.criterion.content_version,
        },
      },
    };
    // the server, seeing the sentence absent from the draft, does not carry
    s = reducer(s, { type: "SCAN_START", seq: 2 });
    s = reducer(s, {
      type: "SCAN_OK",
      seq: 2,
      response: scanResponse(longDraft, [
        {
          pointId: "justification",
          status: "satisfied",
          evidenceQuote: "her eyes get tired sooner every evening",
          evidenceSentence: "Her eyes get tired sooner every evening.",
          contentVersion: pack.criterion.content_version,
        },
      ]),
    });
    expect(s.statuses.justification).not.toBe("satisfied");
    expect(s.delta).not.toBeNull();
    expect(s.delta!.downgraded).toContain("justification");
  });

  it("only the server parks a checkpoint; three failed answers alone do not (fix round 2, item 9)", () => {
    let s: QuickCheckState = { ...initialState, draft: longDraft };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: scanResponse(longDraft) });
    const failResponse = {
      pointId: "justification",
      status: "missing" as const,
      cause: null,
      subElements: {},
      subElementRows: { en: [], zh: [] },
      refreshedQuestions: { en: {}, zh: {} },
      nextTargetSubId: null,
      stopped: false,
      confirmation: null,
      revisePrompt: { en: "not yet", zh: "还没有" },
      degraded: false,
      updatedRow: null,
      carryAnchor: null,
      next: {
        en: { priority: null, question: null },
        zh: { priority: null, question: null },
      },
    };
    for (let i = 0; i < 3; i++) {
      s = { ...s, activePointId: "justification" };
      s = reducer(s, { type: "ANSWER_START", seq: 10 + i });
      s = reducer(s, {
        type: "ANSWER_OK",
        seq: 10 + i,
        response: failResponse,
        answerText: `attempt ${i}`,
      });
    }
    // three misses the server did not stop: still asking, nothing parked
    expect(parkedPointIds(s).has("justification")).toBe(false);
    expect(s.stopRevise).toEqual({});
    // the server stops it: parked, and the stopping attempt's reason is kept
    s = { ...s, activePointId: "justification" };
    s = reducer(s, { type: "ANSWER_START", seq: 13 });
    s = reducer(s, {
      type: "ANSWER_OK",
      seq: 13,
      response: { ...failResponse, stopped: true, revisePrompt: { en: "the reason", zh: "原因" } },
      answerText: "attempt 3",
    });
    expect(parkedPointIds(s).has("justification")).toBe(true);
    expect(s.stopRevise.justification).toEqual({ en: "the reason", zh: "原因" });
    // a fresh scan opens a new generation: nothing parked, no stop reason kept
    s = reducer(s, { type: "SCAN_START", seq: 20 });
    s = reducer(s, { type: "SCAN_OK", seq: 20, response: scanResponse(longDraft) });
    expect(parkedPointIds(s).size).toBe(0);
    expect(s.stopRevise).toEqual({});
  });

  it("re-scan of edited text may downgrade scan-derived marks, visibly", () => {
    let s: QuickCheckState = { ...initialState, draft: longDraft };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: scanResponse(longDraft) });
    expect(s.statuses.persona).toBe("satisfied");
    // Edited down to a vague one-liner: scan-derived persona mark may fall.
    s = reducer(s, { type: "SCAN_START", seq: 2 });
    s = reducer(s, {
      type: "SCAN_OK",
      seq: 2,
      response: scanResponse("I want to make an eco-friendly desk lamp"),
    });
    expect(s.statuses.persona).toBe("missing");
    expect(s.delta).not.toBeNull();
    expect(s.delta!.downgraded).toContain("persona");
  });

  it("answer-earned ✅ survives a language switch with statuses unchanged (W1)", () => {
    let s: QuickCheckState = { ...initialState, draft: longDraft };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: scanResponse(longDraft) });

    // an answer confirms justification and earns its span
    s = { ...s, activePointId: "justification" };
    s = reducer(s, { type: "ANSWER_START", seq: 2 });
    s = reducer(s, {
      type: "ANSWER_OK",
      seq: 2,
      answerText: "If nothing changes their shoulders keep hurting.",
      response: {
        pointId: "justification",
        status: "satisfied",
        cause: null,
        subElements: {},
        subElementRows: { en: [], zh: [] },
        refreshedQuestions: { en: {}, zh: {} },
        nextTargetSubId: null,
        stopped: false,
        confirmation: { en: "confirmed", zh: "已确认" },
        revisePrompt: null,
        degraded: false,
        updatedRow: {
          en: {
            pointId: "justification",
            order: 4,
            name: "Justification",
            description: "",
            status: "satisfied",
            subElements: [],
            typeLabels: [],
            statusLabel: "Complete",
            rationale: "",
            rationaleAllLit: null,
            subElementsDefined: [],
            rationaleDenies: [],
            rationalePartial: null,
            evidenceQuote: "their shoulders keep hurting",
            evidenceSource: "answer",
            why: "",
            estimatedMinutes: 2,
            question: null,
          },
          zh: {
            pointId: "justification",
            order: 4,
            name: "必要性论证",
            description: "",
            status: "satisfied",
            subElements: [],
            typeLabels: [],
            statusLabel: "已完成",
            rationale: "",
            rationaleAllLit: null,
            subElementsDefined: [],
            rationaleDenies: [],
            rationalePartial: null,
            evidenceQuote: "their shoulders keep hurting",
            evidenceSource: "answer",
            why: "",
            estimatedMinutes: 2,
            question: null,
          },
        },
        carryAnchor: {
          evidenceQuote: "their shoulders keep hurting",
          evidenceSentence: "If nothing changes their shoulders keep hurting.",
          contentVersion: pack.criterion.content_version,
        },
        next: {
          en: { priority: null, question: null },
          zh: { priority: null, question: null },
        },
      },
    });

    const before = { ...s.statuses };
    const anchorsBefore = JSON.stringify(s.carryAnchors);
    expect(s.statuses.justification).toBe("satisfied");
    expect(s.views!.en.rows.find((r) => r.pointId === "justification")!.name).toBe(
      "Justification"
    );

    // the toggle: a rendering changes, nothing else may
    s = reducer(s, { type: "SET_LANG", lang: "zh" });

    expect(s.statuses).toEqual(before);
    expect(JSON.stringify(s.carryAnchors)).toBe(anchorsBefore);
    expect(s.statuses.justification).toBe("satisfied");
    expect(s.delta).toBeNull(); // a re-render is not a re-scan
    expect(s.confirmedByAnswer).toContain("justification");
    // and the same row now reads in Chinese, still satisfied, still answer-sourced
    const zhRow = s.views!.zh.rows.find((r) => r.pointId === "justification")!;
    expect(zhRow.name).toBe("必要性论证");
    expect(zhRow.status).toBe("satisfied");
    expect(zhRow.evidenceSource).toBe("answer");
    expect(zhRow.evidenceQuote).toBe("their shoulders keep hurting");
  });

  it("skip marks the point and moves the spotlight", () => {
    let s: QuickCheckState = { ...initialState, draft: longDraft };
    s = reducer(s, { type: "SCAN_START", seq: 1 });
    s = reducer(s, { type: "SCAN_OK", seq: 1, response: scanResponse(longDraft) });
    const target = s.activePointId!;
    s = reducer(s, { type: "SKIP_POINT", pointId: target });
    expect(s.statuses[target]).toBe("skipped");
    expect(s.activePointId).not.toBe(target);
  });
});

// ---------------------------------------------------------------------------
// architecture boundary — client components never import content
// ---------------------------------------------------------------------------

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

describe("criterion-blind client (architecture invariant 1)", () => {
  // Round 4: the old check read components/ and hooks/ one level deep (a
  // subfolder threw EISDIR) and only their own import lines — a lib module they
  // import could pull content/ into the browser bundle unseen. The teacher packs'
  // judge blocks raise the stakes: they must never ship to a client. So the
  // guard now follows the import CHAIN from every client file, recursively, and
  // fails on any runtime import that resolves into content/. `import type` (and
  // named imports that are all `type`) are erased at compile time and ignored.
  it("nothing reachable from components/ or hooks/ imports content/ at runtime", () => {
    expect(clientContentImports(["components", "hooks"])).toEqual([]);
  });

  it("the chain guard bites: a lib module that imports content, reached from a client file", () => {
    const hits = clientContentImports(["components", "hooks"], {
      // a synthetic client file importing a real lib module, plus that lib
      // module rewritten to import the registry at runtime
      extra: {
        "components/__probe.tsx": 'import { mergeStates } from "@/lib/subdisplay";\n',
        "lib/subdisplay.ts": 'import { getContentPack } from "@/content/registry";\nexport const x = getContentPack;\n',
      },
    });
    // the real hooks/useQuickCheck.ts reaches lib/subdisplay.ts first, so the
    // reported chain may start there — what matters is that the planted import
    // is caught through the lib module a client file really uses
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.endsWith("lib/subdisplay.ts -> content/registry.ts"))).toBe(true);
    // and a type-only import on the same path is not a runtime dependency
    const typeOnly = clientContentImports(["components", "hooks"], {
      extra: {
        "components/__probe.tsx": 'import { mergeStates } from "@/lib/subdisplay";\n',
        "lib/subdisplay.ts": 'import type { ContentPack } from "@/content/registry";\nimport { type ContentPack as P } from "@/content/registry";\n',
      },
    });
    expect(typeOnly).toEqual([]);
  });

  it("no component renders confidence (architecture invariant 6)", () => {
    for (const file of readdirSync(join(process.cwd(), "components"))) {
      const src = readFileSync(join(process.cwd(), "components", file), "utf8");
      expect(/confidence/i.test(src), `${file} touches confidence`).toBe(false);
    }
  });
});


/**
 * Every client-reachable runtime import of content/, as "a -> b -> content/x"
 * chains. Starts from every .ts/.tsx under the given dirs (recursively), and
 * follows @/ and relative imports through lib/, components/ and hooks/.
 * `extra` overlays synthetic file contents (used to prove the guard bites).
 */
function clientContentImports(
  roots: string[],
  opts: { extra?: Record<string, string> } = {}
): string[] {
  const cwd = process.cwd();
  const extra = opts.extra ?? {};
  const read = (rel: string): string | null => {
    if (rel in extra) return extra[rel];
    try {
      return readFileSync(join(cwd, rel), "utf8");
    } catch {
      return null;
    }
  };
  const walk = (dir: string): string[] =>
    readdirSync(join(cwd, dir), { withFileTypes: true }).flatMap((d) =>
      d.isDirectory()
        ? walk(`${dir}/${d.name}`)
        : /\.(ts|tsx)$/.test(d.name)
          ? [`${dir}/${d.name}`]
          : []
    );
  const starts = [...new Set([...roots.flatMap(walk), ...Object.keys(extra).filter((f) => roots.some((r) => f.startsWith(r + "/")))])];

  const resolve = (from: string, spec: string): string | null => {
    let base: string;
    if (spec.startsWith("@/")) base = spec.slice(2);
    else if (spec.startsWith(".")) {
      const parts = from.split("/").slice(0, -1);
      for (const seg of spec.split("/")) {
        if (seg === "..") parts.pop();
        else if (seg !== ".") parts.push(seg);
      }
      base = parts.join("/");
    } else return null; // a package
    for (const cand of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`]) {
      if (read(cand) !== null && /\.(ts|tsx|json)$/.test(cand)) return cand;
    }
    return base.startsWith("content/") ? base : null;
  };

  // runtime import specifiers of one source (type-only imports dropped)
  const runtimeImports = (src: string): string[] => {
    const out: string[] = [];
    const re = /(?:^|\n)\s*(import|export)\s+(type\s+)?([^;'"]*?)\s*from\s*["']([^"']+)["']|(?:^|\n)\s*import\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(src)) !== null) {
      if (m[5] || m[6]) {
        out.push((m[5] ?? m[6])!);
        continue;
      }
      if (m[2]) continue; // import type … / export type …
      const clause = m[3] ?? "";
      const named = /\{([^}]*)\}/.exec(clause);
      const defaultOrNs = clause.replace(/\{[^}]*\}/, "").replace(/,/g, "").trim();
      const allNamedAreTypes =
        named !== null &&
        named[1]
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
          .every((x) => x.startsWith("type "));
      if (named && allNamedAreTypes && defaultOrNs === "") continue;
      out.push(m[4]);
    }
    return out;
  };

  const hits = new Set<string>();
  const seen = new Set<string>();
  const queue: Array<{ file: string; chain: string[] }> = starts.map((f) => ({ file: f, chain: [f] }));
  while (queue.length) {
    const { file, chain } = queue.shift()!;
    if (seen.has(file)) continue;
    seen.add(file);
    const src = read(file);
    if (src === null) continue;
    for (const spec of runtimeImports(src)) {
      const target = resolve(file, spec);
      if (!target) continue;
      if (target.startsWith("content/")) {
        hits.add([...chain, target].join(" -> "));
        continue;
      }
      if (/^(lib|components|hooks)\//.test(target) && /\.(ts|tsx)$/.test(target)) {
        queue.push({ file: target, chain: [...chain, target] });
      }
    }
  }
  return [...hits].sort();
}
