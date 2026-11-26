import type { ContentPack } from "@/content/registry";
import { reachableAnswerCauses } from "@/lib/answer-merge";
import { ALLOWED_GLYPHS, BANNED_EN_PATTERNS, BANNED_EN_SUBSTRINGS, BANNED_ZH } from "@/lib/redlines";

/**
 * The per-pack guards (A2 code order, item 1). Each takes a parsed content
 * pack and returns what it found, empty when the pack is clean. The shared
 * tests run them over every registered board; test/pack-guards.test.ts feeds
 * them a synthetic pack, clean and deliberately broken, so each is proven to
 * bite before a second board ever depends on it. One implementation, so a
 * guard can never be stricter on A1 than on the board it is meant to protect.
 */

export interface Entry {
  path: string;
  value: string;
}

export function collect(obj: unknown, path: string, out: Entry[]) {
  if (typeof obj === "string") {
    out.push({ path, value: obj });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => collect(v, `${path}[${i}]`, out));
  } else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) collect(v, `${path}.${k}`, out);
  }
}

/**
 * Every student-visible string of one pack, the same perimeter A1 has always
 * had in test/redlines.test.ts: the whole feedback pack, the whole question
 * bank (parts included), the criterion's display block, relations, both state
 * label sets, the task layer, each checkpoint's six fields, each dot's two
 * labels and, where a dot has one, its definition line for the student (A2 fix
 * round 1, U17). `prefix` keeps the paths of different boards apart ("A2:").
 */
export function packEntries(pack: ContentPack, prefix = ""): Entry[] {
  const out: Entry[] = [];
  const c = pack.criterion;
  collect(pack.feedback, `${prefix}feedback`, out);
  collect(pack.questions.sets, `${prefix}questions.sets`, out);
  collect(c.display, `${prefix}criteria.display`, out);
  collect(c.relations, `${prefix}criteria.relations`, out);
  collect(c.internal_states.display_label_en, `${prefix}criteria.labels.en`, out);
  collect(c.internal_states.display_label_zh, `${prefix}criteria.labels.zh`, out);
  collect(c.task_layer, `${prefix}criteria.task_layer`, out);
  for (const cp of c.checkpoints) {
    for (const field of [
      "name_en",
      "name_zh",
      "student_description_en",
      "student_description_zh",
      "why_it_matters_en",
      "why_it_matters_zh",
    ] as const) {
      out.push({ path: `${prefix}criteria.${cp.id}.${field}`, value: cp[field] });
    }
    for (const se of cp.sub_elements ?? []) {
      out.push({ path: `${prefix}criteria.${cp.id}.sub_elements.${se.id}.label_en`, value: se.label_en });
      out.push({ path: `${prefix}criteria.${cp.id}.sub_elements.${se.id}.label_zh`, value: se.label_zh });
      // A2 fix round 1, U17: the student-visible definition line, where a dot has one;
      // A2 fix round 2, V1: the label-only line, where a dot has one
      for (const field of ["student_open_note_en", "student_open_note_zh", "label_only_note_en", "label_only_note_zh"] as const) {
        const value = se[field];
        if (value !== undefined) out.push({ path: `${prefix}criteria.${cp.id}.sub_elements.${se.id}.${field}`, value });
      }
    }
  }
  return out;
}

/** Red lines 1 and 2: content-suggestion and score language in one string. */
export function bannedLanguageHits(value: string): string[] {
  const hits: string[] = [];
  const lower = value.toLowerCase();
  for (const banned of BANNED_EN_SUBSTRINGS) if (lower.includes(banned)) hits.push(`"${banned}"`);
  const stripped = value.replace(/checkpoints?/gi, "").replace(ALLOWED_GLYPHS, "");
  for (const [label, re] of BANNED_EN_PATTERNS) if (re.test(stripped)) hits.push(label);
  for (const banned of BANNED_ZH) if (value.includes(banned)) hits.push(`"${banned}"`);
  return hits;
}

/** A rationale line is a statement, never a question. Takes feedback.rationale. */
export function rationaleQuestionHits(rationaleBlock: unknown): string[] {
  const rationale: Entry[] = [];
  collect(rationaleBlock, "rationale", rationale);
  return rationale
    .filter(({ path }) => !path.endsWith("._when")) // internal doc key
    .filter(({ value }) => /[?？]\s*$/.test(value))
    .map(({ path }) => `question mark ends ${path}`);
}

// "Bare" = one question, no alternative, opened by a yes/no auxiliary. See the
// long note in test/redlines.test.ts for why it is structural.
export function isBareYesNo(stem: string): boolean {
  return (
    /^(Does|Is|Are|Do|Did|Can|Will|Have|Has|Was|Were|Would|Should|Could)\b/i.test(stem) &&
    !/\bor\b/i.test(stem) &&
    (stem.match(/\?/g) ?? []).length <= 1
  );
}
const WH = /\b(what|who|whom|whose|where|when|why|how|which)\b/i;
export function clauseDemandsContent(clause: string): boolean {
  return WH.test(clause) || /[①②]/.test(clause);
}

interface QuestionText {
  id: string;
  en: string;
  zh: string;
  in_answer_en: string;
  in_answer_zh: string;
}

/** Every question is two complete parts in both languages (structure only). Takes questions.sets. */
export function twoPartHits(sets: Record<string, QuestionText[]>): string[] {
  const hits: string[] = [];
  for (const [setName, set] of Object.entries(sets)) {
    for (const q of set) {
      for (const [field, value] of [
        ["en", q.en],
        ["zh", q.zh],
        ["in_answer_en", q.in_answer_en],
        ["in_answer_zh", q.in_answer_zh],
      ] as const) {
        if (!(typeof value === "string" && value.trim().length > 0)) hits.push(`${setName}/${q.id}: ${field} is empty`);
      }
      for (const [field, value] of [
        ["in_answer_en", q.in_answer_en],
        ["in_answer_zh", q.in_answer_zh],
      ] as const) {
        for (const item of value.split(/[①②③④⑤]/).slice(1)) {
          if (item.trim().length === 0) hits.push(`${setName}/${q.id}: ${field} has an empty enumerated item`);
        }
      }
      if (isBareYesNo(q.en) && !clauseDemandsContent(q.in_answer_en)) {
        hits.push(`${setName}/${q.id}: bare yes/no stem whose clause does not demand content`);
      }
    }
  }
  return hits;
}

/** "uncertain" describes the system's confidence, never the student's work. Takes any label block. */
export function stateNameHits(labelBlock: unknown): string[] {
  const labels: Entry[] = [];
  collect(labelBlock, "labels", labels);
  return labels.filter(({ value }) => /\buncertain\b/i.test(value)).map(({ path }) => `"uncertain" leaks in ${path}`);
}

/** The pack's own display blocklist, case-insensitive substrings, over all its copy. */
export function forbiddenDisplayHits(pack: ContentPack, entries: Entry[] = packEntries(pack)): string[] {
  const words = pack.criterion.naming_policy.forbidden_display_strings;
  const hits: string[] = [];
  for (const { path, value } of entries) {
    const lower = value.toLowerCase();
    for (const w of words) if (w.trim() && lower.includes(w.toLowerCase())) hits.push(`"${w}" in ${path}`);
  }
  return hits;
}

/**
 * A teacher's marking-scale words in what a student reads as the task: stems,
 * "what to include", checkpoint names, dot labels. English as whole words,
 * 打分 as a substring.
 */
export function teacherScaleHits(pack: ContentPack): string[] {
  const hits: string[] = [];
  const scan = (path: string, value: string) => {
    for (const w of ["high", "med", "medium", "low", "scale"]) {
      if (new RegExp(`\\b${w}\\b`, "i").test(value)) hits.push(`"${w}" in ${path}`);
    }
    if (value.includes("打分")) hits.push(`"打分" in ${path}`);
  };
  for (const [setName, set] of Object.entries(pack.questions.sets)) {
    for (const q of set) {
      scan(`${setName}/${q.id}.en`, q.en);
      scan(`${setName}/${q.id}.zh`, q.zh);
      scan(`${setName}/${q.id}.in_answer_en`, q.in_answer_en);
      scan(`${setName}/${q.id}.in_answer_zh`, q.in_answer_zh);
    }
  }
  for (const cp of pack.criterion.checkpoints) {
    scan(`${cp.id}.name_en`, cp.name_en);
    scan(`${cp.id}.name_zh`, cp.name_zh);
    for (const se of cp.sub_elements ?? []) {
      scan(`${se.id}.label_en`, se.label_en);
      scan(`${se.id}.label_zh`, se.label_zh);
    }
  }
  return hits;
}

// ---- test/content.test.ts ----------------------------------------------------

/** Anchors reference existing checkpoints (or null). */
export function anchorHits(pack: ContentPack): string[] {
  const ids = new Set(pack.criterion.checkpoints.map((c) => c.id));
  return pack.criterion.checkpoints.filter((c) => c.anchor !== null && !ids.has(c.anchor)).map((c) => `${c.id} → ${c.anchor}`);
}

/**
 * Every checkpoint has a question set and every point at least three parallel
 * angles; returns the problems and the bank's total.
 */
export function angleHits(pack: ContentPack): { hits: string[]; total: number } {
  const hits: string[] = [];
  let total = 0;
  for (const c of pack.criterion.checkpoints) {
    const set = pack.questions.sets[c.question_set];
    if (!set) {
      hits.push(`question set ${c.question_set}`);
      continue;
    }
    total += set.length;
    for (const se of c.sub_elements ?? []) {
      const angles = set.filter((q) => q.primary_target === se.id);
      if (angles.length < 3) hits.push(`${se.id} needs >= 3 parallel angles (has ${angles.length})`);
    }
  }
  return { hits, total };
}

/** The kickoff ruling every board keeps: the 25-word low-information threshold. */
export function thresholdHits(pack: ContentPack): string[] {
  const t = pack.criterion.detection_policy.short_input_bypass.token_threshold;
  return t === 25 ? [] : [`token_threshold is ${t}, not 25`];
}

/** Anchored rationale carries both anchor branches; the root carries anchor_na. */
export function anchorBranchHits(pack: ContentPack): string[] {
  const hits: string[] = [];
  for (const lang of ["en", "zh"] as const) {
    const r = pack.feedback.rationale[lang] as Record<string, Record<string, Record<string, string | undefined>> | undefined>;
    for (const c of pack.criterion.checkpoints) {
      const entry = r[c.id];
      const at = `${lang}/${c.id}`;
      if (!entry) {
        hits.push(`${at}: no rationale`);
        continue;
      }
      if (c.anchor === null) {
        if (!entry.missing?.anchor_na) hits.push(`${at}: missing.anchor_na`);
      } else {
        for (const [state, branch] of [
          ["missing", "anchor_satisfied"],
          ["missing", "anchor_unsatisfied"],
          ["uncertain", "anchor_satisfied"],
          ["uncertain", "anchor_unsatisfied"],
        ] as const) {
          if (!entry[state]?.[branch]) hits.push(`${at}: ${state}.${branch}`);
        }
      }
    }
  }
  return hits;
}

/** Every board writes its all-clear line: lead and close, both languages. */
export function allClearHits(pack: ContentPack): string[] {
  const ac = pack.feedback.all_clear;
  if (!ac) return ["no all_clear"];
  const hits: string[] = [];
  for (const lang of ["en", "zh"] as const) {
    for (const part of ["lead", "close"] as const) {
      if (!(typeof ac[lang]?.[part] === "string" && ac[lang][part].trim().length > 0)) hits.push(`all_clear.${lang}.${part} is empty`);
    }
  }
  return hits;
}

// ---- test/answer-gates.test.ts: the answer copy table ------------------------

function answerTable(pack: ContentPack) {
  const table = pack.feedback.answer_copy_table ?? {};
  const ids = pack.criterion.checkpoints.map((c) => c.id);
  const reachable = reachableAnswerCauses(ids, pack.criterion.judgment_rules, pack.criterion.input_images);
  const reachableSet = new Set(reachable.map(({ pointId, cause }) => `${pointId}.${cause}`));
  return { table, reachable, reachableSet };
}

/** Every reachable (checkpoint, cause) pair has an explicit key. */
export function answerCopyCoverageHits(pack: ContentPack): string[] {
  const { table, reachable } = answerTable(pack);
  return reachable
    .filter(({ pointId, cause }) => {
      const e = table[pointId]?.[cause];
      return !e || "unreachable" in e;
    })
    .map(({ pointId, cause }) => `${pointId}.${cause}`);
}

/** Every declared key resolves to real copy in both languages. */
export function answerCopyResolveHits(pack: ContentPack): string[] {
  const { table } = answerTable(pack);
  const broken: string[] = [];
  for (const [pointId, byCause] of Object.entries(table)) {
    for (const [cause, entry] of Object.entries(byCause)) {
      if (!entry || "unreachable" in entry) continue;
      for (const lang of ["en", "zh"] as const) {
        const text = pack.feedback.rationale[lang].by_cause?.[entry.key];
        if (typeof text !== "string" || text.length === 0) broken.push(`${lang} ${pointId}.${cause} → ${entry.key}`);
      }
    }
  }
  return broken;
}

/** Every "unreachable" declaration is true. */
export function answerCopyUnreachableLies(pack: ContentPack): string[] {
  const { table, reachableSet } = answerTable(pack);
  const lying: string[] = [];
  for (const [pointId, byCause] of Object.entries(table)) {
    for (const [cause, entry] of Object.entries(byCause)) {
      if (entry && "unreachable" in entry && reachableSet.has(`${pointId}.${cause}`)) lying.push(`${pointId}.${cause}`);
    }
  }
  return lying;
}

/** The table claims nothing about pairs the gates cannot produce. */
export function answerCopyStale(pack: ContentPack): string[] {
  const { table, reachableSet } = answerTable(pack);
  const stale: string[] = [];
  for (const [pointId, byCause] of Object.entries(table)) {
    for (const [cause, entry] of Object.entries(byCause)) {
      if (entry && !("unreachable" in entry) && !reachableSet.has(`${pointId}.${cause}`)) stale.push(`${pointId}.${cause}`);
    }
  }
  return stale;
}

// ---- test/fixround4-halves.test.ts: the denial table -------------------------

/** Every sentence key that can sit beside marks (the denial table's domain). */
export function denialSentenceKeys(pack: ContentPack): string[] {
  const out = new Set<string>();
  for (const lang of ["en", "zh"] as const) {
    const walk = (node: unknown, path: string[]) => {
      if (typeof node === "string") {
        if (!path.some((p) => p.startsWith("_"))) out.add(path.join("."));
        return;
      }
      if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walk(v, [...path, k]);
    };
    const { by_cause, ...rest } = pack.feedback.rationale[lang];
    for (const k of Object.keys(by_cause ?? {})) if (!k.startsWith("_")) out.add(`by_cause.${k}`);
    walk(rest, []);
    for (const k of Object.keys(pack.feedback.revise[lang])) out.add(`revise.${k}`);
  }
  // fix round 5, item 2: the card's whole-checkpoint line, classified like the rest
  out.add("ui.revise.whole_unconfirmed");
  return [...out].sort();
}

/** Keys with no entry, and entries for no key. */
export function denialTableHits(pack: ContentPack): { missing: string[]; extra: string[] } {
  const table = pack.feedback.rationale_denies ?? {};
  const keys = denialSentenceKeys(pack);
  return { missing: keys.filter((k) => !(k in table)), extra: Object.keys(table).filter((k) => !keys.includes(k)) };
}

/** Each entry names only halves of its own checkpoint. */
export function denialCrossHits(pack: ContentPack): string[] {
  const ids = new Set(pack.criterion.checkpoints.flatMap((c) => (c.sub_elements ?? []).map((s) => s.id)));
  const hits: string[] = [];
  for (const [key, denied] of Object.entries(pack.feedback.rationale_denies ?? {})) {
    for (const id of denied) {
      if (!ids.has(id)) hits.push(`${key}: ${id} (unknown dot)`);
      const cp = id.slice("sub:".length).split(".")[0];
      if (!(key.includes(`${cp}.`) || key.endsWith(`.${cp}`) || key.startsWith("by_cause.*."))) hits.push(`${key}: ${id} (other checkpoint)`);
    }
  }
  return hits;
}

// ---- test/route-stem-only.test.ts -------------------------------------------

/** The output schema a recorded Anthropic call asked for. */
export function outputSchemaOf(params: Record<string, unknown>): Record<string, unknown> {
  return ((params.output_config as { format?: { schema?: Record<string, unknown> } })?.format?.schema ?? {}) as Record<string, unknown>;
}

/** The judgment call: its output schema has a `verdict` property. */
export function isJudgmentCall(params: Record<string, unknown>): boolean {
  const props = outputSchemaOf(params).properties as Record<string, unknown> | undefined;
  return Boolean(props && "verdict" in props);
}

/** The hint call: its output schema requires exactly ["missing"]. */
export function isHintCall(params: Record<string, unknown>): boolean {
  const req = outputSchemaOf(params).required;
  return Array.isArray(req) && req.length === 1 && req[0] === "missing";
}

/** Index of the judgment call among recorded calls, -1 if none. */
export function judgmentCallIndex(calls: Array<Record<string, unknown>>): number {
  return calls.findIndex(isJudgmentCall);
}
