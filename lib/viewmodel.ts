import type { ContentPack } from "@/content/registry";
import { rationaleTextForKey, templateEchoFollows, type Lang } from "./copy";
import type {
  AnalysisResult,
  ChecklistRowVM,
  PointStatus,
  ScanViewModel,
  UiCopy,
} from "./types";
import { askedPerTarget, selectQuestion, type TargetSignal } from "./questions";
import { typeLabelsFor } from "./maptypes";
import { linkTarget, selectTarget, type GenerationAttempt } from "./orchestration";
import { solidWhenSatisfied } from "./subdisplay";
import { labelOnlyCell } from "./label-only";
import type { QuestionHistory } from "./types";
import { originFill } from "./images";
import type { EvidenceImage } from "./types";

/**
 * C photo addendum 1: one line for a tick that stands on several pictures, written by the host
 * from where each picture came from (invariant 8: only what the pipeline knows). All added by
 * the student: "pictures 1, 3 you added"; otherwise each picture's own short label.
 */
/**
 * C photo addendum 1: the line for an answer confirmed by pictures. A picture attached to the
 * answer is named as one (its number among the attached); a scan picture as on the scan path.
 */
export function answerImageLabel(
  images: readonly EvidenceImage[],
  attachedIds: readonly string[],
  ui: { input: { images: Record<string, string> } }
): string {
  const t = ui.input.images;
  const n = (i: EvidenceImage) => String(attachedIds.indexOf(i.id) + 1);
  if (images.every((i) => attachedIds.includes(i.id))) {
    return fillTemplate(t.evidence_answer_images, { list: images.map(n).join(t.list_separator) });
  }
  if (images.every((i) => !attachedIds.includes(i.id))) return multiImageLabel(images, ui);
  const parts = images.map((i) =>
    attachedIds.includes(i.id)
      ? fillTemplate(t.answer_attached_label, { n: n(i) })
      : fillTemplate(i.origin.kind === "slide" ? t.slide_image_label : t.added_image_label, originFill(i.origin))
  );
  return fillTemplate(t.evidence_images, { list: parts.join(t.list_separator) });
}

function multiImageLabel(images: readonly EvidenceImage[], ui: { input: { images: Record<string, string> } }): string {
  const t = ui.input.images;
  if (images.every((i) => i.origin.kind === "pasted")) {
    return fillTemplate(t.evidence_added_images, { list: images.map((i) => originFill(i.origin).n).join(t.list_separator) });
  }
  const parts = images.map((i) =>
    fillTemplate(i.origin.kind === "slide" ? t.slide_image_label : t.added_image_label, originFill(i.origin))
  );
  return fillTemplate(t.evidence_images, { list: parts.join(t.list_separator) });
}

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
  questionHistory?: QuestionHistory,
  /** A2 fix round 2, V1: the text this scan read (the route's cut), for the label-only line */
  scannedText?: string
): ScanViewModel {
  const { criterion, questions } = pack;
  const ordered = [...criterion.checkpoints].sort((a, b) => a.order - b.order);
  // A2 fix round 1, J1: a cold start as lib/merge.ts reads it, every checkpoint missing
  const coldStart = result.assessments.every((x) => x.status === "missing");

  const history = questionHistory ?? { askedIds: [], timesTargeted: {} };

  // S2-J2: a fresh scan starts a new generation, so the budget and the fuse
  // both reset here. Stopping is always "for this round" — never a closed gap.
  const attempts: GenerationAttempt[] = [];

  const rows: ChecklistRowVM[] = ordered.map((cp) => {
    const a = result.assessments.find((x) => x.pointId === cp.id);
    const status = a?.status ?? "missing";
    // A2 fix round 1, U1: the dots a complete row draws (lib/subdisplay.ts).
    const marks = solidWhenSatisfied(criterion.display.solid_dots_when_satisfied, status, a?.subElements);
    let question: ChecklistRowVM["question"] = null;
    if (status !== "satisfied") {
      // S2-J2: two target signals, ordered by freshness inside selectQuestion.
      // Both come from THIS scan here, so the sub-element leads by the
      // within-event tiebreak; on the answer path the sub-element is genuinely
      // newer and leads for the real reason.
      const signals: TargetSignal[] = [];
      const choice = selectTarget(cp, a?.subElements ?? {}, attempts);
      if (choice) {
        signals.push({
          label: choice.subElement.id,
          from: "scan",
          kind: "sub_element",
        });
      } else if (criterion.orchestration?.alternate_dots_when_all_lit === true) {
        // every dot lit and the row not confirmed: aim at the half asked about least
        const link = linkTarget(cp, a?.subElements ?? {}, attempts, askedPerTarget(questions, cp.question_set, history.askedIds));
        if (link) signals.push({ label: link, from: "scan", kind: "sub_element" });
      }
      const code = a?.reasonCode ?? a?.cause ?? null;
      if (code) signals.push({ label: code, from: "scan", kind: "reason_code" });

      const q = selectQuestion(
        questions,
        cp.question_set,
        history.askedIds,
        signals
      );
      if (q) {
        question = {
          id: q.question.id,
          text: lang === "zh" ? q.question.zh : q.question.en,
          inAnswer:
            lang === "zh" ? q.question.in_answer_zh : q.question.in_answer_en,
        };
      }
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
      // Only the DIMENSION label travels; the definition never does.
      //
      // NO DATA → NO MARKS (architect ruling, 2026-08-08). Only sub-elements
      // the pipeline actually REPORTED are rendered. An L1-locked checkpoint
      // and a degraded scan carry none, and drawing two hollow marks for them
      // would be the display layer asserting an absence the pipeline never
      // claimed — the same defect class as copy that says "not detected" when
      // the verdict was "unclear".
      subElements: (cp.sub_elements ?? [])
        .filter((se) => marks?.[se.id] !== undefined)
        .map((se) => ({
          id: se.id,
          label: lang === "zh" ? se.label_zh : se.label_en,
          present: marks?.[se.id] === "present",
        })),
      // W1: the pipeline baked ONE language into `rationale`; re-resolve the
      // SAME chosen sentence (same key) for this view's language, so switching
      // language re-renders the explanation instead of leaving it behind.
      rationale: rationaleFor(pack, lang, a),
      // 修二 (production self-test, 2026-08-10): the sentence to show once the
      // BOARD has every half lit and the checkpoint still is not satisfied.
      // That state is reached by answers, after the scan that wrote `rationale`
      // — so the row would otherwise keep displaying a single-cause line the
      // board has already outgrown (measured: evidence ●● still captioned
      // benefit_source_only). Pre-resolved here because the client is
      // criterion-blind; it only ever CHOOSES between two server-written
      // strings, and choosing is not composing.
      // Round 4: only a checkpoint with at least two halves has a join to
      // describe; with one, the sentence would be about nothing.
      // Fix round 2, item 1 (product owner, 2026-09-24): never over a
      // coherence_mismatch. "Each part was found" is true of such a row, but the
      // sharper truth is that it belongs to a different matter — and that
      // sentence asserts no absence, so it cannot contradict the lit dots.
      // Fix round R55-R61, item 1 (product owner, 2026-11-26): nor over a quote
      // the host refused (span_verification_failed). Its sentence is the true
      // reason, it denies no half (rationale_denies is empty), and "both parts
      // were confirmed" would send the student to join halves that are fine.
      rationaleAllLit:
        (cp.sub_elements ?? []).length >= 2 &&
        a?.cause !== "coherence_mismatch" &&
        a?.cause !== "span_verification_failed" &&
        a?.cause !== "quote_missing"
          ? pack.feedback.rationale[lang].by_cause?.[`${cp.id}.elements_unlinked`] ?? null
          : null,
      // Fix round 4, items 4-5: what "every half" means, which halves the
      // sentence above denies, and what to say instead when a mark it denies is
      // lit (lib/rowtext.ts). All server-resolved: the client stays criterion-blind.
      subElementsDefined: (cp.sub_elements ?? []).map((se) => {
        // A2 fix round 1, U17: absent where the pack gives none (all of A1)
        const openNote = lang === "zh" ? se.student_open_note_zh : se.student_open_note_en;
        return { id: se.id, label: lang === "zh" ? se.label_zh : se.label_en, ...(openNote ? { openNote } : {}) };
      }),
      // Never over a coherence_mismatch, for the reason rationaleAllLit is
      // withheld there (fix round 2, item 1): that sentence is the sharper
      // truth and wins; the answer path puts it first for the same reason.
      rationaleDenies:
        a?.rationaleKey && a.cause !== "coherence_mismatch"
          ? pack.feedback.rationale_denies?.[a.rationaleKey] ?? []
          : [],
      rationalePartial:
        (cp.sub_elements ?? []).length >= 2
          ? { template: ui.checklist.sub_element_partial, join: ui.revise.sub_element_join }
          : null,
      // A2 fix round 1, J1: the template line after the row's own sentence, in
      // this language. Absent where it does not apply, so A1 is unchanged.
      ...(a &&
      templateEchoFollows(criterion.judgment_rules.template_echo_after_base, {
        status: a.status,
        reasonCode: a.reasonCode,
        cause: a.cause,
        coldStart,
        lowInformation: result.mode === "low_information",
      })
        ? (() => {
            const key = `${cp.id}.reason_codes.template_echo`;
            const text = rationaleTextForKey(pack.feedback, lang, key);
            return text ? { rationaleAfter: { key, text } } : {};
          })()
        : {}),
      // A2 code order, item 9: one dot, and the row's sentence denies it (the
      // denial table) or says the scan could not tell (model_uncertain) — once
      // that dot is lit and the row still is not confirmed, the sentence would
      // contradict the mark, so the row switches to "confirmed: X; the
      // checkpoint as a whole is not" (lib/rowtext.ts). The key is left out
      // otherwise, so A1's rows and recordings are byte-for-byte unchanged.
      ...(cp.sub_elements?.length === 1 &&
      ((a?.rationaleKey !== undefined &&
        a.rationaleKey !== null &&
        (pack.feedback.rationale_denies?.[a.rationaleKey] ?? []).includes(cp.sub_elements[0].id)) ||
        a?.cause === "model_uncertain")
        ? { rationaleWholeUnconfirmed: ui.checklist.sub_element_whole_unconfirmed }
        : {}),
      // A2 fix round 2, V1 (R13): a plan's table cell holds only this half's
      // label and the model reported the half absent. Only the half that
      // carries the definition line (the first with one), because the client
      // shows the two together and drops both once that half is lit. Never on
      // a complete or skipped row, a short draft or a degraded scan; a cold
      // start counts. Absent otherwise, so A1's rows are unchanged.
      ...(() => {
        if (!a || status === "satisfied" || status === "skipped" || !scannedText) return {};
        if (result.degraded || result.mode === "low_information") return {};
        const half = (cp.sub_elements ?? []).find((se) => (lang === "zh" ? se.student_open_note_zh : se.student_open_note_en));
        const note = half && (lang === "zh" ? half.label_only_note_zh : half.label_only_note_en);
        if (!half || !note || a.subElements?.[half.id] !== "absent") return {};
        return labelOnlyCell(scannedText, half.label_shapes ?? []) ? { labelOnlyNote: note } : {};
      })(),
      evidenceQuote: a?.evidenceQuote ?? null,
      // S2-P3: derived HERE, server-side, because the client is criterion-blind
      // and the classifier reads the pack's SOURCE_MARKER lexicon. It runs off
      // the already-span-verified quote and can reach no verdict — see the note
      // at the top of lib/maptypes.ts for why that boundary is load-bearing.
      typeLabels: typeLabelsFor(pack.criterion, a?.evidenceQuote ?? null).map(
        (k) => ui.submit.map_types[k]
      ),
      // Scan-derived quotes come from the draft; the client overrides this to
      // "answer" when it carries an answer-earned quote across a re-scan.
      evidenceSource: "draft" as const,
      // F11: the evidence line of a picture-confirmed row, written by the host from what it
      // knows of the picture (where it came from), never by the model
      ...(a?.evidenceImage && status === "satisfied"
        ? {
            evidenceImage: {
              id: a.evidenceImage.id,
              sha256: a.evidenceImage.sha256,
              label: fillTemplate(
                a.evidenceImage.origin.kind === "slide" ? ui.input.images.evidence_slide_image : ui.input.images.evidence_added_image,
                originFill(a.evidenceImage.origin)
              ),
            },
          }
        : {}),
      ...(a?.evidenceImages?.length && status === "satisfied"
        ? { evidenceImages: { items: a.evidenceImages.map((i) => ({ id: i.id, sha256: i.sha256 })), label: multiImageLabel(a.evidenceImages, ui) } }
        : {}),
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
        inAnswer: row.question.inAnswer,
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
    ...(pack.feedback.submit_reader ? { submitReader: pack.feedback.submit_reader[lang] } : {}),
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
