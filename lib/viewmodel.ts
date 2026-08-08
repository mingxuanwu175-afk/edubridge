import type { ContentPack } from "@/content/registry";
import { rationaleTextForKey, type Lang } from "./copy";
import type {
  AnalysisResult,
  ChecklistRowVM,
  PointStatus,
  ScanViewModel,
  UiCopy,
} from "./types";
import { selectQuestion, type TargetSignal } from "./questions";
import { selectSubElementTarget } from "./subelements";
import type { QuestionHistory } from "./types";

/**
 * Server-side assembly of rendering-ready strings. Components receive this and
 * nothing else — they never see criterion JSON, confidence values, or any
 * internal state names (architecture invariants 1 and 7).
 */

function statusLabel(
  pack: ContentPack,
  ui: UiCopy,
  status: PointStatus,
  lang: Lang
): string {
  if (status === "skipped") return ui.checklist.skipped_label;
  const labels =
    lang === "zh"
      ? pack.criterion.internal_states.display_label_zh
      : pack.criterion.internal_states.display_label_en;
  return labels[status] ?? "";
}

function rationaleFor(
  pack: ContentPack,
  lang: Lang,
  a: AnalysisResult["assessments"][number] | undefined
): string {
  if (!a) return "";
  if (!a.rationaleKey) return a.rationale;
  return rationaleTextForKey(pack.feedback, lang, a.rationaleKey) ?? a.rationale;
}

export function buildScanViewModel(
  pack: ContentPack,
  ui: UiCopy,
  result: AnalysisResult,
  lang: Lang = "en",
  questionHistory?: QuestionHistory
): ScanViewModel {
  const { criterion, questions } = pack;
  const ordered = [...criterion.checkpoints].sort((a, b) => a.order - b.order);

  const history = questionHistory ?? { askedIds: [], timesTargeted: {} };

  // S2-J2: "its target has not been asked this generation". Derived from the
  // asked question ids rather than tracked as separate state — one source of
  // truth, and it cannot drift out of sync with what was actually served.
  const consumedTargets = new Set<string>();
  for (const set of Object.values(questions.sets)) {
    for (const q of set) {
      if (history.askedIds.includes(q.id)) {
        for (const t of q.targets ?? []) consumedTargets.add(t);
      }
    }
  }

  const rows: ChecklistRowVM[] = ordered.map((cp) => {
    const a = result.assessments.find((x) => x.pointId === cp.id);
    const status = a?.status ?? "missing";
    let question: ChecklistRowVM["question"] = null;
    if (status !== "satisfied") {
      // S2-J2: two target signals, ordered by freshness inside selectQuestion.
      // Both come from THIS scan here, so the sub-element leads by the
      // within-event tiebreak; on the answer path the sub-element is genuinely
      // newer and leads for the real reason.
      const signals: TargetSignal[] = [];
      const subTarget = selectSubElementTarget(
        cp,
        a?.subElements ?? {},
        consumedTargets
      );
      if (subTarget) {
        signals.push({ label: subTarget.id, from: "scan", kind: "sub_element" });
      }
      const code = a?.reasonCode ?? a?.cause ?? null;
      if (code) signals.push({ label: code, from: "scan", kind: "reason_code" });

      const q = selectQuestion(
        questions,
        cp.question_set,
        history.timesTargeted[cp.id] ?? 0,
        history.askedIds,
        signals
      );
      if (q) question = { id: q.id, text: lang === "zh" ? q.zh : q.en };
    }
    return {
      pointId: cp.id,
      order: cp.order,
      name: lang === "zh" ? cp.name_zh : cp.name_en,
      description:
        lang === "zh" ? cp.student_description_zh : cp.student_description_en,
      status,
      statusLabel: statusLabel(pack, ui, status, lang),
      // S2-J1. `present` is a boolean on purpose: "absent" and "unclear" both
      // render as a hollow mark, because the difference between them is an
      // internal distinction the student has no use for — and collapsing it
      // here means no component can accidentally surface a third state.
      // Only the DIMENSION label travels; the internal gloss never does.
      subElements: (cp.sub_elements ?? []).map((se) => ({
        id: se.id,
        label: lang === "zh" ? se.label_zh : se.label_en,
        present: a?.subElements?.[se.id] === "present",
      })),
      // W1: the pipeline baked ONE language into `rationale`; re-resolve the
      // SAME chosen sentence (same key) for this view's language, so switching
      // language re-renders the explanation instead of leaving it behind.
      rationale: rationaleFor(pack, lang, a),
      evidenceQuote: a?.evidenceQuote ?? null,
      // Scan-derived quotes come from the draft; the client overrides this to
      // "answer" when it carries an answer-earned quote across a re-scan.
      evidenceSource: "draft" as const,
      why: lang === "zh" ? cp.why_it_matters_zh : cp.why_it_matters_en,
      estimatedMinutes: cp.estimated_minutes,
      question,
    };
  });

  const priorityCp = result.priorityPointId
    ? ordered.find((c) => c.id === result.priorityPointId) ?? null
    : null;

  // The headline question is the priority row's pre-resolved question.
  let question: ScanViewModel["question"] = null;
  if (priorityCp) {
    const row = rows.find((r) => r.pointId === priorityCp.id);
    if (row?.question) {
      question = {
        id: row.question.id,
        pointId: priorityCp.id,
        text: row.question.text,
      };
    }
  }

  return {
    criterionId: criterion.criterion_id,
    title: lang === "zh" ? criterion.display.label_zh : criterion.display.label_en,
    subtitle:
      lang === "zh" ? criterion.display.subtitle_zh : criterion.display.subtitle_en,
    artifact:
      lang === "zh" ? criterion.display.artifact_zh : criterion.display.artifact_en,
    unitNoun:
      lang === "zh" ? criterion.display.unit_noun_zh : criterion.display.unit_noun_en,
    provenance:
      lang === "zh"
        ? criterion.display.provenance_zh
        : criterion.display.provenance_en,
    mode: result.mode,
    degraded: result.degraded,
    statusLabels: {
      satisfied: statusLabel(pack, ui, "satisfied", lang),
      uncertain: statusLabel(pack, ui, "uncertain", lang),
      missing: statusLabel(pack, ui, "missing", lang),
      skipped: statusLabel(pack, ui, "skipped", lang),
    },
    rows,
    satisfiedCount: result.satisfiedCount,
    totalCount: result.totalCount,
    priority: priorityCp
      ? {
          pointId: priorityCp.id,
          name: lang === "zh" ? priorityCp.name_zh : priorityCp.name_en,
          why:
            lang === "zh"
              ? priorityCp.why_it_matters_zh
              : priorityCp.why_it_matters_en,
          estimatedMinutes: priorityCp.estimated_minutes,
        }
      : null,
    question,
    submitPerception: pack.feedback.submit_perception[lang],
    weightOrder: criterion.checkpoints
      .slice()
      .sort((a, b) => b.weight - a.weight || a.order - b.order)
      .map((c) => c.id),
  };
}

/** Fill a copy template like "{satisfied} of {total} checkpoints complete". */
export function fillTemplate(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (m, key) =>
    key in values ? String(values[key]) : m
  );
}
