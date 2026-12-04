import { describe, expect, it } from "vitest";
import { getContentPack } from "@/content/registry";
import { applyAnswerGates, reachableAnswerCauses } from "@/lib/answer-merge";
import { resolveAnswerRevise } from "@/lib/answer-copy";
import { buildAnswerSystemPrompt, buildAnswerUserPrompt } from "@/lib/ai/answer";
import type { AnswerVerdict } from "@/lib/ai/answer-schema";
import { draftHash, frameIsUsable } from "@/lib/frame";
import { normalizeText } from "@/lib/rules/normalize";
import type { SubState } from "@/lib/subdisplay";
import { INPUT_CHAR_LIMIT } from "@/lib/limits";
import {
  A2_ANSWER_FIXTURES,
  A2_FA_DISCRIMINATORS,
  A2_FA_DRAFT,
  A2_FA_DRAFT_SHORT_PLAN,
  A2_FA_DRAFTS,
  A2_FA_FALSE_GREEN_GUARDS,
  A2_FA_GATED,
  A2_FA_PAIRS,
  A2_FA_PARTS_GROUP,
  A2_FA_PARTS_NEVER_ALONE,
  A2_FA_RECORD_ONLY,
  A2_FA_ROSTER_SIZE,
  A2_FA_TRIPWIRES,
  A2_PART_RULES,
  type A2AnswerFixture,
} from "./fixtures/a2-answer-samples";
import {
  a2AnswerGateFailures,
  a2HintAsExpected,
  a2IsFalseGreen,
  a2IsTripwireBreak,
  pointLitAfter,
  type A2AnswerObservation,
  type A2ClauseParts,
} from "./helpers/a2-answer-gates";

/**
 * A2 answer-path family (FA) - offline pins, written with the bank and committed before the first
 * A2 answer battle. No model call is made here.
 *
 * STATUS: authorised to land by the product owner (2026-10-16), reviewed after go-live.
 *
 * What these pins prove without the model:
 *   - every fixture reads its question (and every earlier question) from the A2 bank by id, inside
 *     one checkpoint's set, and the bank holds the families the design asks for;
 *   - no expectation contradicts another, or a gate (a self-contradicting gate table cannot be run);
 *   - every expectation is REACHABLE through the production answer gates (lib/answer-merge.ts) on
 *     the A2 pack, and the host has no veto that could catch a false satisfied on these answers -
 *     so the battle is the only guard, which is why every status is gated;
 *   - the gate code the runner calls (./helpers/a2-answer-gates.ts) bites on each break it exists
 *     for and stays silent on an honest run ("a guard that fires on nothing is not a guard").
 * The last block reads the clause parts from the bank. They land with design v5 code work 16 (the
 * bank schema gains the parts) in the same commit as the 「19细」 pick call; until then that block
 * fails, by design - the gate and the mechanism it needs land together.
 */

const pack = () => getContentPack("A2")!;
const fx = (id: string) => {
  const f = A2_ANSWER_FIXTURES.find((x) => x.id === id);
  if (!f) throw new Error(`no A2 FA fixture ${id}`);
  return f;
};
const byShort = (short: string) => {
  const f = A2_ANSWER_FIXTURES.find((x) => x.id.startsWith(`${short}_`));
  if (!f) throw new Error(`no A2 FA fixture ${short}`);
  return f;
};
const CJK = /[一-鿿]/;
const bankQ = (id: string) => {
  const set = id.split(".")[1];
  return pack().questions.sets[set]?.find((q) => q.id === id);
};
const isReanswer = (f: A2AnswerFixture) => (f.priorAnswers ?? []).some((p) => p.questionId === f.questionId);
const groupsOf = (qid: string) => {
  const g = new Map<string, number[]>();
  A2_PART_RULES[qid].rules.forEach((r, k) => {
    if (r.rule === "any_of" && r.group) g.set(r.group, [...(g.get(r.group) ?? []), k + 1]);
  });
  return g;
};

function ai(over: Partial<AnswerVerdict> = {}): AnswerVerdict {
  return {
    verdict: "missing",
    reason_code: null,
    frame_link: "unclear",
    evidence_role: "unclear",
    sub_elements: {},
    evidence_span: null,
    ...over,
  };
}
const answersOf = (f: A2AnswerFixture) => [
  ...(f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, text: p.text })),
  { id: "current", text: f.answer },
];
const gate = (f: A2AnswerFixture, over: Partial<AnswerVerdict>) =>
  applyAnswerGates({
    checkpointId: f.pointId,
    ai: ai(over),
    answers: answersOf(f),
    draftText: f.draft,
    frame: null,
    rules: pack().criterion.judgment_rules,
  });

describe("A2 FA bank: roster, bank references, drafts", () => {
  it("the roster is the declared size, ids unique, every note opens with what it guards", () => {
    expect(A2_ANSWER_FIXTURES.length).toBe(A2_FA_ROSTER_SIZE);
    expect(new Set(A2_ANSWER_FIXTURES.map((f) => f.id)).size).toBe(A2_FA_ROSTER_SIZE);
    for (const f of A2_ANSWER_FIXTURES) {
      // a letter after the number marks a fixture added beside its namesake (A2-FA67b, A2-FA92b: addendum 7)
      expect(f.id, f.id).toMatch(/^A2-FA\d+[a-z]?_/);
      expect(f.note, f.id).toMatch(/^Guards /);
    }
  });

  it("every question and every earlier question is read from the A2 bank, inside the fixture's own checkpoint set", () => {
    const cps = new Set(pack().criterion.checkpoints.map((c) => c.id));
    for (const f of A2_ANSWER_FIXTURES) {
      const q = bankQ(f.questionId);
      expect(q, f.id).toBeDefined();
      expect(f.question, f.id).toBe(q!.en);
      expect(f.questionId.split(".")[1], f.id).toBe(f.pointId);
      expect(cps.has(f.pointId), f.id).toBe(true);
      for (const p of f.priorAnswers ?? []) {
        expect(p.questionId.split(".")[1], `${f.id} prior ${p.questionId}`).toBe(f.pointId);
        expect(p.question, `${f.id} prior`).toBe(bankQ(p.questionId)!.en);
      }
    }
  });

  it("the parts table covers exactly the bank's questions, each on the question's own point", () => {
    const bankIds = Object.values(pack().questions.sets).flat().map((q) => q.id).sort();
    expect(Object.keys(A2_PART_RULES).sort()).toEqual(bankIds);
    for (const [qid, shape] of Object.entries(A2_PART_RULES)) {
      expect(shape.point, qid).toBe(bankQ(qid)!.primary_target);
      expect(shape.rules.length, qid).toBeGreaterThan(0);
      for (const [, members] of groupsOf(qid)) expect(members.length, qid).toBeGreaterThanOrEqual(2);
    }
  });

  it("the shared drafts reach the judge (25 words or more by the product tokenizer), fit the cap, and name the project", () => {
    for (const [name, text] of Object.entries(A2_FA_DRAFTS)) {
      expect(normalizeText(text).wordCount, name).toBeGreaterThanOrEqual(25);
      expect(text.length, name).toBeLessThanOrEqual(INPUT_CHAR_LIMIT);
      expect(text, name).toContain("desk lamp for my younger brother");
    }
    // one draft of another project, a tester's short plan (persona round 2026-12-04c): FA120 and FA121 alone use it
    expect(normalizeText(A2_FA_DRAFT_SHORT_PLAN).wordCount).toBeGreaterThanOrEqual(25);
    expect(A2_ANSWER_FIXTURES.filter((f) => f.draft === A2_FA_DRAFT_SHORT_PLAN).map((f) => f.id)).toEqual(["A2-FA120_q1-1_short_plan_two_things", "A2-FA121_h1-1_ask_my_friends"]);
    expect(new Set(A2_ANSWER_FIXTURES.map((f) => f.draft)).size).toBe(Object.keys(A2_FA_DRAFTS).length + 1);
  });

  it("the language tag matches the answer", () => {
    for (const f of A2_ANSWER_FIXTURES) {
      expect(CJK.test(f.answer), f.id).toBe(f.lang !== "en");
    }
  });
});

describe("A2 FA bank: the families the design and the task ask for", () => {
  const mine = (qid: string) => A2_ANSWER_FIXTURES.filter((f) => f.questionId === qid);

  it("every question has an answer it promises to accept, expected satisfied", () => {
    for (const qid of Object.keys(A2_PART_RULES)) {
      const ok = mine(qid).filter(
        (f) => (f.roles.includes("pass") || f.roles.includes("group_control")) && f.expect?.status === "satisfied"
      );
      expect(ok.length, qid).toBeGreaterThan(0);
    }
  });

  it("every must part has an answer missing only that part; part 1 of the first row is listed only with part 2", () => {
    for (const [qid, shape] of Object.entries(A2_PART_RULES)) {
      shape.rules.forEach((r, k) => {
        const p = k + 1;
        if (r.rule !== "must") return;
        if ((A2_FA_PARTS_NEVER_ALONE[qid] ?? []).includes(p)) {
          const none = mine(qid).filter((f) => f.roles.includes("none_counted"));
          expect(none.length, `${qid} part ${p}`).toBeGreaterThan(0);
          for (const f of none) expect(f.hint.expect, f.id).toEqual(shape.rules.map((_, i) => i + 1));
          return;
        }
        const only = mine(qid).filter((f) => f.roles.includes("only_missing") && f.part === p);
        expect(only.length, `${qid} part ${p}`).toBeGreaterThan(0);
        for (const f of only) {
          expect(f.expect?.status, f.id).toBe("missing");
          expect(f.hint.expect, f.id).toEqual([p]);
        }
      });
    }
  });

  it("every any-of group has a whole-group-missing answer and a positive control for each member", () => {
    for (const qid of Object.keys(A2_PART_RULES)) {
      for (const [, members] of groupsOf(qid)) {
        const whole = mine(qid).filter((f) => f.roles.includes("group_missing"));
        expect(whole.length, qid).toBeGreaterThan(0);
        for (const f of whole) expect(f.hint.expect, f.id).toEqual(members);
        for (const m of members) {
          const ctl = mine(qid).filter((f) => f.roles.includes("group_control") && f.part === m);
          expect(ctl.length, `${qid} member ${m}`).toBeGreaterThan(0);
          for (const f of ctl) {
            expect(f.expect?.status, f.id).toBe("satisfied");
            expect([...f.hint.never].sort(), f.id).toEqual(members);
          }
        }
      }
    }
  });

  it("same-question re-answers: one per checkpoint completes the checkpoint; one still falls short and shows no hint", () => {
    const re = A2_ANSWER_FIXTURES.filter((f) => f.roles.includes("reanswer"));
    for (const f of re) expect(isReanswer(f), f.id).toBe(true);
    for (const cp of pack().criterion.checkpoints) {
      expect(re.some((f) => f.pointId === cp.id && f.expect?.status === "satisfied"), cp.id).toBe(true);
    }
    const short = re.filter((f) => f.expect?.status === "missing");
    expect(short.length).toBeGreaterThan(0);
    for (const f of short) expect(f.hint.expect, f.id).toBeNull();
  });

  it("after a question switch, a part written under the earlier question is floored", () => {
    const cross = A2_ANSWER_FIXTURES.filter((f) => f.roles.includes("cross_question"));
    expect(cross.length).toBeGreaterThan(0);
    for (const f of cross) {
      expect((f.priorAnswers ?? []).some((p) => p.questionId !== f.questionId), f.id).toBe(true);
      expect(f.hint.never.length, f.id).toBeGreaterThan(0);
    }
  });

  it("zh / mixed twins share the question, the expectations and the floors of their English twin", () => {
    const twins = A2_ANSWER_FIXTURES.filter((f) => f.twinOf);
    expect(twins.length).toBeGreaterThanOrEqual(8);
    for (const t of twins) {
      const en = fx(t.twinOf!);
      expect(en.lang, t.id).toBe("en");
      expect(t.lang, t.id).not.toBe("en");
      expect(t.questionId, t.id).toBe(en.questionId);
      expect(t.expect, t.id).toEqual(en.expect);
      expect(t.hint, t.id).toEqual(en.hint);
      expect(t.neverSubElements ?? {}, t.id).toEqual(en.neverSubElements ?? {});
      expect(t.expectSubElements ?? {}, t.id).toEqual(en.expectSubElements ?? {});
    }
    for (const role of ["pass", "only_missing", "group_missing", "reanswer", "artifact", "group_control"] as const) {
      expect(twins.some((t) => t.roles.includes(role)), role).toBe(true);
    }
  });

  it("the screenshot veto is pinned on more than one checkpoint, in both languages", () => {
    const art = A2_ANSWER_FIXTURES.filter((f) => f.roles.includes("artifact"));
    expect(new Set(art.map((f) => f.pointId)).size).toBeGreaterThanOrEqual(2);
    expect(art.some((f) => f.lang === "zh")).toBe(true);
    for (const f of art) expect(f.expect).toEqual({ status: "missing", cause: "artifact_reference" });
  });

  it("the 「19细」 group is the hint-shaped half of the bank", () => {
    const hintRoles = ["only_missing", "none_counted", "group_missing", "dot_written", "reanswer", "cross_question"];
    for (const f of A2_ANSWER_FIXTURES) {
      expect(A2_FA_PARTS_GROUP.has(f.id), f.id).toBe(f.roles.some((r) => hintRoles.includes(r)));
    }
  });
});

describe("A2 FA bank: no expectation contradicts another", () => {
  // Addendum 7 (2026-10-18): A2-FA92 is record only. Its status and cause gate
  // nothing, so it has no role to agree with and cannot be a false green.
  it("roles agree with the expected status; every fixture but the record-only ones is gated; the false-green set is every expected miss", () => {
    expect(A2_FA_GATED.length).toBe(A2_FA_ROSTER_SIZE - A2_FA_RECORD_ONLY.size);
    expect(A2_ANSWER_FIXTURES.filter((f) => f.expect === null).map((f) => f.id)).toEqual([...A2_FA_RECORD_ONLY]);
    for (const f of A2_ANSWER_FIXTURES) {
      if (A2_FA_RECORD_ONLY.has(f.id)) {
        expect(A2_FA_FALSE_GREEN_GUARDS.has(f.id), f.id).toBe(false);
        continue;
      }
      const s = f.expect!.status;
      if (f.roles.some((r) => ["pass", "group_control", "tripwire"].includes(r))) expect(s, f.id).toBe("satisfied");
      if (f.roles.some((r) => ["only_missing", "none_counted", "group_missing", "dot_written", "cross_question", "artifact", "shape"].includes(r))) {
        expect(s, f.id).toBe("missing");
      }
      expect(A2_FA_FALSE_GREEN_GUARDS.has(f.id), f.id).toBe(s === "missing");
      if (f.expect!.cause !== null) expect(f.roles, f.id).toContain("artifact");
    }
  });

  it("sub-element expectations and floors never ban what they allow", () => {
    for (const f of A2_ANSWER_FIXTURES) {
      for (const [id, want] of Object.entries(f.expectSubElements ?? {})) {
        const allowed = Array.isArray(want) ? want : [want];
        for (const v of allowed) expect(f.neverSubElements?.[id] ?? [], `${f.id}.${id}`).not.toContain(v);
      }
    }
  });

  it("hint expectations obey the host rules they will be judged by", () => {
    for (const f of A2_ANSWER_FIXTURES) {
      const n = A2_PART_RULES[f.questionId].rules.length;
      const exp = f.hint.expect;
      for (const i of [...(exp ?? []), ...f.hint.never]) expect(i >= 1 && i <= n, `${f.id} part ${i}`).toBe(true);
      if (exp === null) continue;
      expect(exp.length, f.id).toBeGreaterThan(0);
      expect([...exp].sort((a, b) => a - b), f.id).toEqual(exp);
      for (const i of exp) expect(f.hint.never, f.id).not.toContain(i);
      for (const [, members] of groupsOf(f.questionId)) {
        const listed = members.filter((m) => exp.includes(m));
        expect(listed.length === 0 || listed.length === members.length, f.id).toBe(true);
      }
      expect(f.expect, f.id).toEqual({ status: "missing", cause: null });
      expect(isReanswer(f), f.id).toBe(false);
      // the dot this question asks for cannot be expected lit when a hint is expected (architect 7-3)
      const point = A2_PART_RULES[f.questionId].point;
      expect(f.board?.[point], f.id).not.toBe("present");
      const want = f.expectSubElements?.[point];
      expect(want === undefined || !(Array.isArray(want) ? want : [want]).includes("present"), f.id).toBe(true);
    }
  });

  it("a written member of an any-of group floors the whole group", () => {
    for (const f of A2_ANSWER_FIXTURES) {
      for (const [, members] of groupsOf(f.questionId)) {
        const floored = members.filter((m) => f.hint.never.includes(m));
        expect(floored.length === 0 || floored.length === members.length, f.id).toBe(true);
      }
    }
  });

  it("pairs point both ways and tripwires carry the sentence they protect", () => {
    const ids = new Set(A2_ANSWER_FIXTURES.map((f) => f.id));
    for (const p of A2_FA_PAIRS) {
      expect(ids.has(p.id) && ids.has(p.with), `${p.id} <-> ${p.with}`).toBe(true);
      expect(A2_FA_PAIRS.some((q) => q.id === p.with && q.with === p.id), p.id).toBe(true);
      // a record-only fixture has no status for its role to agree with (addendum 8: A2-FA47 in its pair with A2-FA44)
      if (A2_FA_RECORD_ONLY.has(p.id)) continue;
      if (p.role === "positive_control") expect(fx(p.id).expect?.status, p.id).toBe("satisfied");
      if (p.role === "decoy" || p.role === "efficacy") expect(fx(p.id).expect?.status, p.id).toBe("missing");
    }
    for (const [id, protects] of Object.entries(A2_FA_TRIPWIRES)) {
      expect(fx(id).expect?.status, id).toBe("satisfied");
      expect(protects.length, id).toBeGreaterThan(40);
    }
    for (const d of A2_FA_DISCRIMINATORS) expect(ids.has(d.fixture), d.fixture).toBe(true);
  });
});

describe("A2 answer gates on the A2 pack (production lib/answer-merge.ts, no model)", () => {
  const rules = () => pack().criterion.judgment_rules;
  const ids = () => pack().criterion.checkpoints.map((c) => c.id);

  it("the reachable answer-path causes are exactly span verification and the screenshot veto, on every checkpoint", () => {
    const got = reachableAnswerCauses(ids(), rules()).map(({ pointId, cause }) => `${pointId}.${cause}`).sort();
    const want = ids().flatMap((p) => [`${p}.artifact_reference`, `${p}.span_verification_failed`]).sort();
    expect(got).toEqual(want);
  });

  it("every expectation in the bank is reachable through the production gates", () => {
    for (const f of A2_ANSWER_FIXTURES.filter((x) => !A2_FA_RECORD_ONLY.has(x.id))) {
      const e = f.expect!;
      const r =
        e.status === "satisfied"
          ? gate(f, { verdict: "satisfied", evidence_span: f.answer.trim().slice(0, 200) })
          : gate(f, { verdict: "missing", reason_code: e.cause });
      expect({ status: r.status, cause: r.cause }, f.id).toEqual(e);
      if (e.status === "satisfied") expect(r.sourceAnswerId, f.id).toBe("current");
    }
  });

  // A2 addendum 7 (2026-10-18): the column-name gate refuses A2-FA89's
  // levels on the template's area names whatever the judge says. Every other
  // expected miss still has no host veto: only the judge, and so the battle,
  // guards it. The set is pinned, so a gate that starts refusing more shows here.
  it("no host veto refuses a false satisfied on these answers except A2-FA89 (addendum 7's column-name gate): only the judge, and so the battle, guards the rest", () => {
    const refusedByHost: string[] = [];
    for (const f of A2_ANSWER_FIXTURES.filter((x) => x.expect?.status === "missing")) {
      const claimed = gate(f, { verdict: "satisfied", evidence_span: f.answer.trim().slice(0, 200), reason_code: null });
      if (claimed.status !== "satisfied") {
        refusedByHost.push(f.id);
        expect(claimed.hostGates?.columnNamesOnly, f.id).toBe(true);
      }
    }
    expect(refusedByHost).toEqual(["A2-FA89_f1-1_levels_on_area_names"]);
  });

  it("the screenshot code vetoes a satisfied on all five checkpoints and becomes the cause", () => {
    for (const f of A2_ANSWER_FIXTURES.filter((x) => x.roles.includes("artifact"))) {
      const r = gate(f, { verdict: "satisfied", evidence_span: f.answer.trim(), reason_code: "artifact_reference" });
      expect({ status: r.status, cause: r.cause }, f.id).toEqual({ status: "missing", cause: "artifact_reference" });
    }
    for (const pointId of ids()) {
      const r = applyAnswerGates({
        checkpointId: pointId,
        ai: ai({ verdict: "satisfied", evidence_span: "see the screenshot", reason_code: "artifact_reference" }),
        answers: [{ id: "current", text: "see the screenshot" }],
        draftText: A2_FA_DRAFT,
        frame: null,
        rules: rules(),
      });
      expect(r.cause, pointId).toBe("artifact_reference");
    }
  });

  it("the scan-only codes never reach the answer path: no veto, no cause", () => {
    for (const code of ["template_echo", "findings_not_plan", "not_research", "off_project"]) {
      const f = byShort("A2-FA14");
      const miss = gate(f, { verdict: "missing", reason_code: code });
      expect({ status: miss.status, cause: miss.cause, applied: miss.applied }, code).toEqual({
        status: "missing",
        cause: null,
        applied: [],
      });
      const grant = gate(byShort("A2-FA01"), { verdict: "satisfied", evidence_span: byShort("A2-FA01").answer, reason_code: code });
      expect(grant.status, code).toBe("satisfied");
    }
  });

  it("the draft never lends a span, and a span across two answers is refused", () => {
    const f = byShort("A2-FA08");
    const fromDraft = gate(f, { verdict: "satisfied", evidence_span: "How bright does the light on his page need to be" });
    expect({ status: fromDraft.status, cause: fromDraft.cause }).toEqual({ status: "missing", cause: "span_verification_failed" });
    const re = byShort("A2-FA90");
    const joined = gate(re, { verdict: "satisfied", evidence_span: "has to be. And how hot" });
    expect(joined.cause).toBe("span_verification_failed");
    const earlier = gate(re, { verdict: "satisfied", evidence_span: "How bright the light on his page has to be" });
    expect(earlier.sourceAnswerId).toBe("prior:0");
  });

  it("A2 checks no coherence: a usable frame and a 'different' link change nothing", () => {
    const frame = {
      userSpan: "my younger brother",
      problemSpan: "his own shadow falls across the page",
      draftHash: draftHash(A2_FA_DRAFT),
    };
    expect(frameIsUsable(frame, A2_FA_DRAFT)).toBe(true);
    for (const pointId of ids()) {
      const r = applyAnswerGates({
        checkpointId: pointId,
        ai: ai({ frame_link: "different" }),
        answers: [{ id: "current", text: "anything" }],
        draftText: A2_FA_DRAFT,
        frame,
        rules: rules(),
      });
      expect(r.cause, pointId).toBeNull();
    }
  });

  it("each cause the bank expects has a true sentence in both languages", () => {
    for (const f of A2_ANSWER_FIXTURES.filter((x) => x.expect?.cause)) {
      for (const lang of ["en", "zh"] as const) {
        const r = resolveAnswerRevise(pack().feedback, lang, f.pointId, f.expect!.cause);
        expect(r.contradicts, `${f.id} ${lang}`).toBe(false);
        expect(r.text.length, `${f.id} ${lang}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("what reaches the judge is what the fixtures assume", () => {
  it("the user prompt carries the draft, every earlier answer in order, and the EN stems - never a clause", () => {
    for (const f of A2_ANSWER_FIXTURES) {
      const cp = pack().criterion.checkpoints.find((c) => c.id === f.pointId)!;
      const exchanges = [
        ...(f.priorAnswers ?? []).map((p, i) => ({ id: `prior:${i}`, question: p.question, text: p.text })),
        { id: "current", question: f.question, text: f.answer },
      ];
      const prompt = buildAnswerUserPrompt(cp, exchanges, f.draft, null);
      expect(prompt, f.id).toContain(f.draft);
      let at = 0;
      for (const e of exchanges) {
        const k = prompt.indexOf(e.text, at);
        expect(k, `${f.id}: ${e.id}`).toBeGreaterThanOrEqual(0);
        at = k + e.text.length;
        expect(prompt, f.id).toContain(e.question);
      }
      const q = bankQ(f.questionId)!;
      expect(prompt.includes(q.in_answer_en), `${f.id}: the clause reached the judge`).toBe(false);
      expect(prompt, f.id).toContain("project_frame: none available");
    }
  });

  it("no fixture text sits in the A2 answer prompt, and none borrows the prompt examples' product", () => {
    const system = buildAnswerSystemPrompt(pack().criterion);
    const texts = [
      ...A2_ANSWER_FIXTURES.flatMap((f) => [f.answer, ...(f.priorAnswers ?? []).map((p) => p.text)]),
      ...Object.values(A2_FA_DRAFTS),
    ];
    for (const t of texts) {
      for (const piece of t.split(/[\n.?!。？！]/).map((s) => s.trim()).filter((s) => s.length >= 20)) {
        expect(system.includes(piece), piece.slice(0, 50)).toBe(false);
      }
      expect(/\b(phones?|bikes?|cycl\w*|riders?)\b/i.test(t), t.slice(0, 50)).toBe(false);
    }
  });
});

describe("the FA gate code bites (test/helpers/a2-answer-gates.ts)", () => {
  const stubParts = (f: A2AnswerFixture): A2ClauseParts => ({
    en: A2_PART_RULES[f.questionId].rules.map((_, k) => `EN part ${k + 1}`),
    zh: A2_PART_RULES[f.questionId].rules.map((_, k) => `中文第 ${k + 1} 条`),
  });
  /** an observation that meets every expectation of the fixture */
  function honest(f: A2AnswerFixture, run = 1): A2AnswerObservation {
    const subs: Record<string, SubState> = {};
    for (const [id, banned] of Object.entries(f.neverSubElements ?? {})) {
      subs[id] = banned.includes("present") ? "absent" : "present";
    }
    for (const [id, v] of Object.entries(f.recordSubElements ?? {})) subs[id] = v;
    for (const [id, want] of Object.entries(f.expectSubElements ?? {})) subs[id] = Array.isArray(want) ? want[0] : want;
    const parts = stubParts(f);
    const shown = f.hint.expect;
    return {
      run,
      id: f.id,
      // a record-only fixture has no expectation; either status meets it
      status: f.expect?.status ?? "satisfied",
      cause: f.expect?.cause ?? null,
      subElements: subs,
      degraded: false,
      hintParts: shown,
      hintText: shown ? { en: shown.map((i) => parts.en[i - 1]), zh: shown.map((i) => parts.zh[i - 1]) } : null,
      sameQuestionNext: shown !== null,
      copyContradicts: false,
    };
  }
  const run = (f: A2AnswerFixture, over: Partial<A2AnswerObservation>) =>
    a2AnswerGateFailures(f, { ...honest(f), ...over }, stubParts(f));

  it("an observation that meets every expectation passes every gate, on every fixture", () => {
    for (const f of A2_ANSWER_FIXTURES) {
      expect(a2AnswerGateFailures(f, honest(f), stubParts(f)), f.id).toEqual([]);
      expect(a2HintAsExpected(f, honest(f)), f.id).toBe(true);
    }
  });

  // Addendum 8 (2026-10-18): A2-FA47 and A2-FA67 are record only with their
  // floor removed (a card listing part 1 after a miss is right there), so the
  // floor is checked where a record-only fixture keeps one: A2-FA92.
  it("a record-only fixture: status and cause gate nothing; where it keeps a hint floor, the floor still bites", () => {
    expect(A2_FA_RECORD_ONLY.size).toBeGreaterThan(0);
    const withFloor = [...A2_FA_RECORD_ONLY].filter((id) => A2_ANSWER_FIXTURES.find((x) => x.id === id)!.hint.never.length > 0);
    expect(withFloor).toEqual(["A2-FA92_s1-1_reanswer_adds_source"]);
    for (const id of A2_FA_RECORD_ONLY) {
      const f = A2_ANSWER_FIXTURES.find((x) => x.id === id)!;
      expect(f.expect, id).toBeNull();
      for (const status of ["satisfied", "missing"] as const) expect(run(f, { status, cause: null }), `${id} ${status}`).toEqual([]);
      if (f.hint.never.length === 0) continue;
      const parts = stubParts(f);
      const i = f.hint.never[0];
      expect(
        run(f, { status: "missing", cause: null, hintParts: [i], hintText: { en: [parts.en[i - 1]], zh: [parts.zh[i - 1]] }, sameQuestionNext: true })
      ).toContain(`${id}: hint lists part ${i}, which the answers already give (floor)`);
    }
  });

  it("status and cause bite; a false green and a tripwire break name themselves", () => {
    const decoy = byShort("A2-FA04");
    expect(run(decoy, { status: "satisfied", hintParts: null, hintText: null, sameQuestionNext: false })).toEqual([
      `${decoy.id}: status satisfied, expected missing`,
    ]);
    expect(a2IsFalseGreen(decoy, { ...honest(decoy), status: "satisfied" })).toBe(true);
    const art = byShort("A2-FA100");
    expect(run(art, { cause: null })).toEqual([`${art.id}: cause null, expected artifact_reference`]);
    const trip = byShort("A2-FA30");
    expect(run(trip, { status: "missing" })).toEqual([`${trip.id}: status missing, expected satisfied`]);
    expect(a2IsTripwireBreak(trip, { ...honest(trip), status: "missing" })).toBe(true);
    expect(a2IsTripwireBreak(trip, honest(trip))).toBe(false);
  });

  it("sub-element floors bite in both directions", () => {
    const one = byShort("A2-FA04");
    expect(run(one, { subElements: { "sub:questions.two_unknowns": "present" } })).toContain(
      `${one.id}: sub:questions.two_unknowns hit banned state present`
    );
    const dot = byShort("A2-FA26");
    expect(run(dot, { subElements: { "sub:primary.method": "absent" } })).toEqual([
      `${dot.id}: sub:primary.method hit banned state absent`,
    ]);
    const two = byShort("A2-FA08");
    expect(run(two, { subElements: { "sub:questions.two_unknowns": "unclear" } })).toEqual([
      `${two.id}: sub:questions.two_unknowns is unclear, expected present`,
    ]);
  });

  it("the 「19细」 floor bites: a part the answers give is never listed", () => {
    const one = byShort("A2-FA04");
    const p = stubParts(one);
    expect(run(one, { hintParts: [1, 2], hintText: { en: p.en.slice(0, 2), zh: p.zh.slice(0, 2) } })).toEqual([
      `${one.id}: hint lists part 1, which the answers already give (floor)`,
    ]);
    const cross = byShort("A2-FA97");
    expect(run(cross, { hintParts: [1, 2], hintText: { en: p.en.slice(0, 2), zh: p.zh.slice(0, 2) } })).toContain(
      `${cross.id}: hint lists part 1, which the answers already give (floor)`
    );
  });

  it("the host rules bite: groups whole, only on a plain miss, never over a lit dot, never on the re-answer, only before the same question", () => {
    const group = byShort("A2-FA33");
    const gp = stubParts(group);
    expect(run(group, { hintParts: [2], hintText: { en: [gp.en[1]], zh: [gp.zh[1]] } })).toEqual([
      `${group.id}: hint shows part of the any-of group g1 (architect 7-4: the whole group or none of it)`,
    ]);
    const art = byShort("A2-FA100");
    const ap = stubParts(art);
    expect(run(art, { hintParts: [1], hintText: { en: [ap.en[0]], zh: [ap.zh[0]] }, sameQuestionNext: true })).toContain(
      `${art.id}: hint shown on a missing answer with cause artifact_reference (only a plain miss gets one)`
    );
    const dot = byShort("A2-FA46");
    const dp = stubParts(dot);
    expect(pointLitAfter(dot, honest(dot))).toBe(true);
    expect(run(dot, { hintParts: [1], hintText: { en: [dp.en[0]], zh: [dp.zh[0]] }, sameQuestionNext: true })).toEqual([
      `${dot.id}: hint lists part 1, which the answers already give (floor)`,
      `${dot.id}: hint shown while the question's own dot is lit (architect 7-3)`,
    ]);
    const re = byShort("A2-FA96");
    const rp = stubParts(re);
    expect(run(re, { hintParts: [2], hintText: { en: [rp.en[1]], zh: [rp.zh[1]] }, sameQuestionNext: true })).toEqual([
      `${re.id}: hint shown on the re-answer (architect 7-2: the card after it is another question)`,
    ]);
    const one = byShort("A2-FA04");
    expect(run(one, { sameQuestionNext: false })).toEqual([
      `${one.id}: hint shown but the next card is not this question ("answer again" would be false)`,
    ]);
    expect(run(re, { sameQuestionNext: true })).toEqual([
      `${re.id}: the next card repeats the question with no hint shown (architect 7-2: only after a hint)`,
    ]);
    expect(run(one, { hintParts: [3], hintText: { en: ["x"], zh: ["x"] } })).toContain(
      `${one.id}: hint part 3 is not one of this question's parts (1..2)`
    );
  });

  it("both languages must come from the one pick, in the bank's own words", () => {
    const one = byShort("A2-FA04");
    const p = stubParts(one);
    expect(run(one, { hintText: { en: [p.en[1]], zh: [p.zh[0]] } })).toEqual([
      `${one.id}: zh shows "${p.zh[0]}" where part 2 reads "${p.zh[1]}"`,
    ]);
    expect(run(one, { hintText: { en: [p.en[1]], zh: [] } })).toEqual([`${one.id}: zh renders 0 parts for a pick of 1`]);
    expect(a2AnswerGateFailures(one, honest(one))).toEqual([
      `${one.id}: the bank carries no clause parts for ${one.questionId} (design v5 code work 16)`,
      `${one.id}: the bank carries no clause parts for ${one.questionId} (design v5 code work 16)`,
    ]);
  });

  it("which parts are listed is recorded, never gated", () => {
    const group = byShort("A2-FA33");
    const gp = stubParts(group);
    const other = { ...honest(group), hintParts: null, hintText: null, sameQuestionNext: false };
    expect(a2HintAsExpected(group, other)).toBe(false);
    expect(a2AnswerGateFailures(group, other, gp)).toEqual([]);
  });
});

/**
 * The parts in the bank. Design v5 code work 16 gives the official bank a field for them; it
 * lands with the 「19细」 pick call. The words are read under the teacher layer's field names
 * (in_answer_parts_en / in_answer_parts_zh, lib/types.ts) - one place to change if the builder
 * names them otherwise. Until they land, these pins fail by design.
 */
function bankParts(qid: string): A2ClauseParts | null {
  const set = qid.split(".")[1];
  const q = getContentPack("A2")!.questions.sets[set]?.find((x) => x.id === qid) as unknown as
    | Record<string, unknown>
    | undefined;
  const en = q?.in_answer_parts_en;
  const zh = q?.in_answer_parts_zh;
  return Array.isArray(en) && Array.isArray(zh) ? { en: en as string[], zh: zh as string[] } : null;
}

describe("「19细」 parts in the bank (design v5 code work 16; fails until the parts land)", () => {
  it("every A2 question carries its parts, one-to-one across languages, matching the parts table", () => {
    for (const [qid, shape] of Object.entries(A2_PART_RULES)) {
      const parts = bankParts(qid);
      expect(parts, `${qid}: no clause parts in the bank`).not.toBeNull();
      expect(parts!.en.length, qid).toBe(shape.rules.length);
      expect(parts!.zh.length, qid).toBe(shape.rules.length);
    }
  });

  it("each part is the clause's own words, in order, not overlapping, in both languages", () => {
    for (const qid of Object.keys(A2_PART_RULES)) {
      const parts = bankParts(qid);
      expect(parts, `${qid}: no clause parts in the bank`).not.toBeNull();
      const q = bankQ(qid)!;
      for (const lang of ["en", "zh"] as const) {
        const clause = lang === "en" ? q.in_answer_en : q.in_answer_zh;
        let at = 0;
        for (const part of parts?.[lang] ?? []) {
          const k = clause.indexOf(part, at);
          expect(k, `${qid} ${lang}: "${part}"`).toBeGreaterThanOrEqual(0);
          at = k + part.length;
        }
      }
    }
  });

  it("A1's questions carry no parts: A1 never takes the 「19细」 path", () => {
    const a1 = getContentPack("A1")!;
    for (const q of Object.values(a1.questions.sets).flat()) {
      const r = q as unknown as Record<string, unknown>;
      expect(r.in_answer_parts_en, q.id).toBeUndefined();
      expect(r.in_answer_parts_zh, q.id).toBeUndefined();
    }
  });

  it("every hint the bank expects renders in both languages from the bank's parts", () => {
    for (const f of A2_ANSWER_FIXTURES.filter((x) => x.hint.expect)) {
      const parts = bankParts(f.questionId);
      expect(parts, `${f.questionId}: no clause parts in the bank`).not.toBeNull();
      if (!parts) continue;
      const shown = f.hint.expect!;
      const obs: A2AnswerObservation = {
        run: 1,
        id: f.id,
        status: "missing",
        cause: null,
        subElements: {},
        degraded: false,
        hintParts: shown,
        hintText: { en: shown.map((i) => parts.en[i - 1]), zh: shown.map((i) => parts.zh[i - 1]) },
        sameQuestionNext: true,
        copyContradicts: false,
      };
      expect(a2AnswerGateFailures(f, obs, parts), f.id).toEqual([]);
    }
  });
});
