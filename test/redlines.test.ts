import { describe, expect, it } from "vitest";
import criterionA1 from "@/content/criteria/A1.json";
import questionsA1 from "@/content/questions/A1.json";
import feedbackA1 from "@/content/feedback/A1.json";
import uiCopy from "@/content/ui.json";
import uiCopyZh from "@/content/ui.zh.json";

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

  it("every question is open (no closed yes/no stem) and ends with a question mark", () => {
    for (const [setName, set] of Object.entries(questionsA1.sets)) {
      for (const q of set) {
        expect(
          /^(Does|Is|Are|Do|Did|Can|Will|Have|Has|Was|Were|Would|Should|Could)\b/i.test(
            q.en
          ),
          `closed stem in ${setName}/${q.id}: ${q.en}`
        ).toBe(false);
        expect(/\?$/.test(q.en), `${q.id} en must end with ?`).toBe(true);
        expect(/？$/.test(q.zh), `${q.id} zh must end with ？`).toBe(true);
      }
    }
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
