import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import criterionA1 from "@/content/criteria/A1.json";
import questionsA1 from "@/content/questions/A1.json";
import feedbackA1 from "@/content/feedback/A1.json";
import uiCopy from "@/content/ui.json";
import uiCopyZh from "@/content/ui.zh.json";
import roundStart from "./redlines-baseline.json";
import { getTaskRegistry, listTeacherPacks } from "@/content/tasks/loader";

/**
 * The red-line linter (CLAUDE.md red line 1+2, A1_judgment_design §4).
 * Scans every USER-FACING string in every content JSON for content-suggestion
 * and score language. It gates the build.
 *
 * Scope note: detection machinery (lexicons, rule strings, naming_policy's own
 * blocklist, satisfied_test specs) is deliberately NOT scanned — those strings
 * are triggers and internal specs, not copy shown to a student. The blocklist
 * applies to system-authored copy only, and NEVER to the student's own quoted
 * text (that filtering lives nowhere in the codebase by design).
 */

// ---- collect user-facing strings ------------------------------------------

interface Entry {
  path: string;
  value: string;
}

function collect(obj: unknown, path: string, out: Entry[]) {
  if (typeof obj === "string") {
    out.push({ path, value: obj });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => collect(v, `${path}[${i}]`, out));
  } else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) collect(v, `${path}.${k}`, out);
  }
}

const entries: Entry[] = [];

// feedback + questions + ui (both languages): every string is copy.
collect(feedbackA1, "feedback", entries);
collect(questionsA1.sets, "questions.sets", entries);
collect(uiCopy, "ui", entries);
collect(uiCopyZh, "ui.zh", entries);

// criteria: user-facing fields only (+ relations, so the J1 logic-graph data
// stays inside the red-line perimeter as the sprint spec claims).
collect(criterionA1.display, "criteria.display", entries);
collect(criterionA1.relations, "criteria.relations", entries);
collect(criterionA1.internal_states.display_label_en, "criteria.labels.en", entries);
collect(criterionA1.internal_states.display_label_zh, "criteria.labels.zh", entries);
collect(criterionA1.task_layer, "criteria.task_layer", entries);
for (const cp of criterionA1.checkpoints) {
  for (const field of [
    "name_en",
    "name_zh",
    "student_description_en",
    "student_description_zh",
    "why_it_matters_en",
    "why_it_matters_zh",
  ] as const) {
    entries.push({ path: `criteria.${cp.id}.${field}`, value: cp[field] });
  }
  // Rendered next to every dot, never scanned until round 4.
  for (const se of cp.sub_elements ?? []) {
    entries.push({ path: `criteria.${cp.id}.sub_elements.${se.id}.label_en`, value: se.label_en });
    entries.push({ path: `criteria.${cp.id}.sub_elements.${se.id}.label_zh`, value: se.label_zh });
  }
}

// Round 4: the teacher layer's student-visible strings — each teacher pack's
// display items and the registry's names. The judge block is model-only and is
// never shown, so it is deliberately not scanned here.
for (const [key, tp] of Object.entries(listTeacherPacks())) {
  tp.display.items.forEach((it, i) => {
    entries.push({ path: `tasks.${key}.items[${i}].label_en`, value: it.label_en });
    entries.push({ path: `tasks.${key}.items[${i}].label_zh`, value: it.label_zh });
    // D5: the teacher layer's own questions, both parts, both languages
    if (it.question) {
      for (const k of ["en", "zh", "in_answer_en", "in_answer_zh"] as const) {
        entries.push({ path: `tasks.${key}.items[${i}].question.${k}`, value: it.question[k] });
      }
    }
  });
}
for (const school of getTaskRegistry().schools) {
  entries.push({ path: `tasks.registry.${school.id}.name_en`, value: school.name_en });
  entries.push({ path: `tasks.registry.${school.id}.name_zh`, value: school.name_zh });
  for (const task of school.tasks) {
    entries.push({ path: `tasks.registry.${task.id}.name_en`, value: task.name_en });
    entries.push({ path: `tasks.registry.${task.id}.name_zh`, value: task.name_zh });
  }
}

// ---- round-4 scope: keys added or changed since the round started ---------
//
// Some rules land with round 4 and must not convict copy approved before it
// (the five Chinese confirmations carry inter-character spaces and were
// signed off as written). So they apply ONLY to keys whose path is absent
// from, or whose value differs from, the snapshot taken when the round began:
// test/redlines-baseline.json, path → sha256(value). A moved key is a new
// path, so a string relocated into another pack is re-checked.
// Regenerate the snapshot only at the start of a round:
//   WRITE_REDLINES_BASELINE=1 npx vitest run test/redlines.test.ts

const sha = (v: string) => createHash("sha256").update(v, "utf8").digest("hex");
if (process.env.WRITE_REDLINES_BASELINE === "1") {
  writeFileSync(
    "test/redlines-baseline.json",
    JSON.stringify(Object.fromEntries(entries.map((e) => [e.path, sha(e.value)])), null, 2) + "\n",
    "utf8"
  );
}
const ROUND_START = roundStart as Record<string, string>;
const isNewThisRound = (e: Entry) => ROUND_START[e.path] !== sha(e.value);

const isZhPath = (path: string) => /(^|\.)zh(\.|$|\[)|_zh($|\.)/.test(path);

/** Rules that bind round-4 keys only. Returns the names of those broken. */
function roundFourViolations(path: string, value: string): string[] {
  const broken: string[] = [];
  // Year-band ruling (product owner, 2026-09-22): the official layer is the
  // union of Year 1/3/5 and the interface never says which year. Kept apart
  // from the "Grade 10" allowance above, which is about assessment grades.
  if (/year\s*\d/i.test(value)) broken.push("year band (Year N)");
  if (/year\s+(one|two|three|four|five)\b/i.test(value)) broken.push("year band (Year one…)");
  if (/MYP\s*\d/i.test(value)) broken.push("year band (MYP N)");
  if (/第[一二三四五1-5]年/.test(value)) broken.push("year band (第N年)");
  // DESIGN_LAWS §7: no new counts — "{n} of 5 checkpoints" is the one
  // grandfathered quantity. A lone total is not a count of progress.
  // 2026-09-23 addition (DESIGN_LAWS §七): the teacher layer gets a progress
  // bar of its own, so its label is the second counted quantity — and the only
  // one. Exempt by KEY, so no other string can borrow the shape.
  const teacherProgressKey = /(^|\.)teacher\.progress_template$/.test(path);
  if (!teacherProgressKey && /(\{\w+\}|\d+)\s*(of|out of|\/|／)\s*(\{\w+\}|\d+)/i.test(value)) {
    broken.push("count template (X of Y)");
  }
  if (/(\{\w+\}|\d+|几)\s*(项|个|条)?\s*(里|中)\s*(的)?\s*(\{\w+\}|\d+|几)/.test(value)) {
    broken.push("count template (几项里几项)");
  }
  if (isZhPath(path)) {
    // The five Chinese confirmations were signed off as written, spaces and
    // all (see the scope note above). They were out of this rule's reach only
    // because they had not changed since the snapshot; the 2026-09-23 pronoun
    // pass touched one of them, which would have convicted approved copy for
    // spacing nobody asked to change. Exempt by key, like the count rule.
    const signedOffConfirmation = /(^|\.)confirmation\.zh\./.test(path);
    if (!signedOffConfirmation && /[\u4e00-\u9fff]\s+[\u4e00-\u9fff]/.test(value)) {
      broken.push("space between Chinese characters");
    }
    if (/\b(checkpoints?|summary|summaries)\b/i.test(value)) broken.push("bare English checkpoint/summary in Chinese");
  }
  return broken;
}

// ---- banned vocabulary ----------------------------------------------------

// Union of CLAUDE.md and A1_judgment_design §4 lists.
const BANNED_EN_SUBSTRINGS = [
  "you can",
  "you could",
  "you should",
  "you might",
  "suggest", // also catches suggestion/suggested
  "for example",
  "e.g.",
  "such as",
  "like this",
  "try ",
  "try writing",
  "improve to",
  "well done",
  "good job",
  "great work",
];

// Score language as word-boundary regexes. "checkpoint(s)" is product
// vocabulary and is stripped before the scan so "points" inside it cannot
// false-positive.
const BANNED_EN_PATTERNS: Array<[string, RegExp]> = [
  ["score(s)", /\bscores?\b/i],
  ["mark(s)", /\bmarks?\b/i],
  ["point(s)", /\bpoints?\b/i],
  // "Grade 10" (year group) is legitimate; assessment "grade(d/s)" is not.
  ["grade(s/d)", /\bgraded?s?\b(?!\s*\d)/i],
  ["level N", /\blevel\s/i],
  ["band N", /\bband\s/i],
  ["X/N fraction", /\b\d+\s*\/\s*\d+\b/],
  // P3: the numerator/denominator ban includes SPELLED forms ("three of the
  // five"). Totality phrasing ("all five checkpoints") is not a fraction and
  // stays legal.
  [
    "spelled X of Y",
    /\b(one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:out\s+)?of\s+(?:the\s+)?(one|two|three|four|five|six|seven|eight|nine|ten|checkpoints)\b/i,
  ],
];

// Note: bare "可以" is NOT banned — the addendum §4 evidence copy ("评审者可以
// 核实") is authored product voice explicitly declared red-line-checked; the
// suggestion pattern the rule targets is "你可以". CLAUDE.md's own list agrees.
const BANNED_ZH = [
  "建议",
  "例如",
  "比如",
  "譬如",
  "你可以",
  "不妨",
  "分数",
  "得分",
  "评分",
  "等级",
  "做得好",
  "很棒",
  "不错",
  "加油",
];

// Product-specified glyphs allowed in copy (checklist iconography), exempt
// from the no-emoji tone rule.
const ALLOWED_GLYPHS = /[✅⏭✓]/g;

// "Bare" = one question, no alternative, opened by a yes/no auxiliary.
// Multi-question and alternative stems are detected structurally (how many
// "?"; the presence of "or") rather than by looking for question words —
// "take into account when designing" contains "when" and is not a second
// question. The two exclusions are deliberate; do not trim them to make the
// check match more.
//
// Round 4: until now the \b in these patterns were raw 0x08 bytes (8942621),
// so "or" matched inside "for"/"your"/"work" and excluded almost every stem —
// the check had never run. With real word boundaries it matches exactly one
// stem, A1.persona.q10, which passes on its ①② clause.
function isBareYesNo(stem: string): boolean {
  return (
    /^(Does|Is|Are|Do|Did|Can|Will|Have|Has|Was|Were|Would|Should|Could)\b/i.test(stem) &&
    !/\bor\b/i.test(stem) &&
    (stem.match(/\?/g) ?? []).length <= 1
  );
}
const WH = /\b(what|who|whom|whose|where|when|why|how|which)\b/i;
function clauseDemandsContent(clause: string): boolean {
  return WH.test(clause) || /[①②]/.test(clause);
}

describe("red lines over all content JSON", () => {
  it("collected a sane number of strings (guard against path drift)", () => {
    expect(entries.length).toBeGreaterThan(150);
  });

  it.each(entries.map((e) => [e.path, e.value] as const))(
    "%s carries no banned language",
    (path, value) => {
      const lower = value.toLowerCase();
      for (const banned of BANNED_EN_SUBSTRINGS) {
        expect(lower.includes(banned), `"${banned}" in ${path}: ${value}`).toBe(false);
      }
      const stripped = value.replace(/checkpoints?/gi, "").replace(ALLOWED_GLYPHS, "");
      for (const [label, re] of BANNED_EN_PATTERNS) {
        expect(re.test(stripped), `${label} in ${path}: ${value}`).toBe(false);
      }
      for (const banned of BANNED_ZH) {
        expect(value.includes(banned), `"${banned}" in ${path}: ${value}`).toBe(false);
      }
    }
  );

  it("rationale copy never asks a question", () => {
    const rationale: Entry[] = [];
    collect(feedbackA1.rationale, "rationale", rationale);
    for (const { path, value } of rationale) {
      if (path.endsWith("._when")) continue; // internal doc key
      expect(/[?？]\s*$/.test(value), `question mark ends ${path}`).toBe(false);
    }
  });

  it("every question is two complete parts, in both languages", () => {
    // WHAT THIS GUARD ASSERTS, AND WHAT IT DELIBERATELY DOES NOT.
    //
    // Until v1.3.0 this asserted "no yes/no first word, must end with ?" — a
    // PROXY for openness that worked while a question was a single sentence.
    // Ruling 4 made every question two parts, and openness moved to the second
    // one: facing "① what that thing is ② how it affects your design", a
    // student structurally cannot answer "yes". The proxy then started
    // convicting four legitimate shapes — imperative prompts, alternative
    // questions, follow-on chains, and the "have you ever…? if so…" form the
    // bank uses precisely so it does not presuppose the student saw anything.
    //
    // So: the machine asserts STRUCTURE. Semantic openness is reviewed by the
    // pause-2 joint pass, where all 34 questions went through the product
    // owner line by line, and where any future question must go too (copy is
    // ask-first). Tests assert what a test can assert; people assert what only
    // a person can. Same family as pinning the rule instead of the wording.
    for (const [setName, set] of Object.entries(questionsA1.sets)) {
      for (const q of set) {
        // 1. Both parts present, both languages. This IS the structural
        //    guarantee of openness — a question with no clause has nothing
        //    telling the student what a complete answer contains.
        for (const [field, value] of [
          ["en", q.en],
          ["zh", q.zh],
          ["in_answer_en", q.in_answer_en],
          ["in_answer_zh", q.in_answer_zh],
        ] as const) {
          expect(
            typeof value === "string" && value.trim().length > 0,
            `${setName}/${q.id}: ${field} is empty`
          ).toBe(true);
        }
        // no empty item inside an enumerated clause
        for (const [field, value] of [
          ["in_answer_en", q.in_answer_en],
          ["in_answer_zh", q.in_answer_zh],
        ] as const) {
          for (const item of value.split(/[①②③④⑤]/).slice(1)) {
            expect(
              item.trim().length > 0,
              `${setName}/${q.id}: ${field} has an empty enumerated item`
            ).toBe(true);
          }
        }

        // 2. No question-mark requirement, and no conviction on first word
        //    alone — see above.

        // 3. The one narrow pin that survives: a stem that really is a bare
        //    yes/no question must have a clause that demands content. This is
        //    the line between "stem can be answered yes, clause forces the
        //    substance" (legal) and "the whole card can be closed with one
        //    word" (not).
        // "Bare" = one question, no alternative, opened by a yes/no auxiliary.
        // Multi-question and alternative stems are detected structurally (how
        // many "?"; the presence of "or") rather than by looking for question
        // words — "take into account when designing" contains "when" and is
        // not a second question, and a heuristic that reads it as one makes
        // this pin fire on nothing at all, which was the first version's bug.
        if (isBareYesNo(q.en)) {
          expect(
            clauseDemandsContent(q.in_answer_en),
            `${setName}/${q.id}: bare yes/no stem whose clause does not demand content`
          ).toBe(true);
        }
      }
    }
  });

  it("the bare yes/no check matches exactly A1.persona.q10, and bites on a synthetic one", () => {
    const matched = Object.values(questionsA1.sets)
      .flat()
      .filter((q) => isBareYesNo(q.en))
      .map((q) => q.id);
    expect(matched).toEqual(["A1.persona.q10"]);
    // the proof it can fail: a yes/no stem whose clause asks for nothing
    expect(isBareYesNo("Does your user have a problem?")).toBe(true);
    expect(clauseDemandsContent("say yes or no.")).toBe(false);
    // and the two exclusions still hold
    expect(isBareYesNo("Is it the desk or the lamp?")).toBe(false);
    expect(isBareYesNo("Is it dark? Is it cold?")).toBe(false);
  });

  it("the teacher questions are in the scan: both parts, both languages, every machine-judgeable item", () => {
    const machine = Object.values(listTeacherPacks()).flatMap((tp) => tp.display.items.filter((i) => i.machine));
    const scanned = entries.filter((e) => /^tasks\..+\.question\.(en|zh|in_answer_en|in_answer_zh)$/.test(e.path));
    expect(machine.length).toBeGreaterThan(0);
    expect(scanned).toHaveLength(machine.length * 4);
  });

  it("round-4 rules hold on every key added or changed this round", () => {
    for (const e of entries.filter(isNewThisRound)) {
      expect(roundFourViolations(e.path, e.value), `${e.path}: ${e.value}`).toEqual([]);
    }
  });

  it("round-4 rules bite, and stay off what they must allow", () => {
    expect(roundFourViolations("ui.x", "for Year 5 students")).toContain("year band (Year N)");
    expect(roundFourViolations("ui.x", "in year three")).toContain("year band (Year one…)");
    expect(roundFourViolations("ui.x", "MYP 3 criteria")).toContain("year band (MYP N)");
    expect(roundFourViolations("ui.zh.x", "第三年的标准")).toContain("year band (第N年)");
    expect(roundFourViolations("ui.x", "{done} of {total} requirements")).toContain("count template (X of Y)");
    // the teacher bar's label is exempt by key; the same shape anywhere else is not
    expect(roundFourViolations("ui.teacher.progress_template", "{met} of {total} teacher requirements this tool can check")).toEqual([]);
    expect(roundFourViolations("ui.submit.progress_template", "{met} of {total} teacher requirements this tool can check")).toContain("count template (X of Y)");
    expect(roundFourViolations("ui.teacher.heading", "{met} of {total}")).toContain("count template (X of Y)");
    expect(roundFourViolations("ui.zh.x", "{total}项里{done}项")).toContain("count template (几项里几项)");
    expect(roundFourViolations("ui.zh.x", "老师 要求")).toContain("space between Chinese characters");
    // the exemption is by key and nothing else: the same spacing elsewhere in
    // the same file is still convicted
    expect(roundFourViolations("feedback.confirmation.zh.persona", "老师 要求")).toEqual([]);
    expect(roundFourViolations("feedback.rationale.zh.persona", "老师 要求")).toContain("space between Chinese characters");
    expect(roundFourViolations("ui.zh.x", "打开 summary 看")).toContain("bare English checkpoint/summary in Chinese");
    expect(roundFourViolations("ui.x", "G9 Design (lighting project)")).toEqual([]);
    expect(roundFourViolations("ui.x", "Checking {total} checkpoints")).toEqual([]);
    expect(roundFourViolations("ui.x", "Official criteria | School | Task")).toEqual([]);
    // scope: a key the snapshot has never seen is in scope
    expect(isNewThisRound({ path: "ui.brand_new_key", value: "x" })).toBe(true);
    expect(isNewThisRound({ path: entries[0].path, value: entries[0].value + " changed" })).toBe(true);
  });

  it("no user-facing string renders internal state names", () => {
    // "uncertain" describes the system's confidence, never the student's work.
    const uiStrings: Entry[] = [];
    collect(uiCopy, "ui", uiStrings);
    collect(criterionA1.internal_states.display_label_en, "labels", uiStrings);
    for (const { path, value } of uiStrings) {
      expect(/\buncertain\b/i.test(value), `"uncertain" leaks in ${path}`).toBe(false);
    }
  });
});
