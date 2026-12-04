import type { ChecklistRowVM, PageUiCopy, PointStatus, ScanViewModel } from "./types";
import { fillTemplate } from "./viewmodel";
import { clipForMap } from "./mapclip";

/**
 * Can I Submit — a PURE CLIENT function (TECH_SPEC §3): no route, no AI, no
 * network. Every string it emits is preset copy indexed by (pointId, status),
 * shipped inside the view model. It is structurally incapable of predicting
 * scores: nothing numeric goes in, only preset sentences come out.
 */

export interface SubmitRow {
  pointId: string;
  name: string;
  status: PointStatus;
  statusLabel: string;
  /** verbatim quote for shown checkpoints */
  evidenceQuote: string | null;
  /** teacher-perspective line for open checkpoints */
  perception: string | null;
  /**
   * PRD 4.6: what a teacher reading the work may make of this open part. Null on a
   * satisfied row, and on every row of a degraded scan: that scan did not check, so a
   * line about what is missing would not be true.
   */
  readerLine: string | null;
  /** extra note when the student chose to skip */
  skippedNote: string | null;
}

export interface AnswerGroup {
  pointId: string;
  name: string;
  /**
   * Confirming answers, FULL text verbatim, with the server-verified span
   * that carried the checkpoint (P2 supersedes the earlier span-only P12
   * shape: the student copies whole answers into their draft, so the panel
   * shows the whole answer and highlights the part that carried).
   * Attempts that confirmed nothing are still not collected.
   */
  entries: {
    text: string;
    span: string | null;
    /**
     * A2 fix round 1, U2b: for an answer with no highlight that newly lit dots
     * when it was sent, the line saying which. Absent otherwise (never null).
     */
    litLine?: string;
  }[];
}

/** P4 / S2-P3: one branch of the zero-AI structure map. */
export interface MapNode {
  pointId: string;
  name: string;
  status: PointStatus;
  /** ~8-word verbatim snippet for satisfied nodes; null for open ones */
  quote: string | null;
  /**
   * S2-P3 leaves. Same source as the checklist row — one status, rendered
   * twice — so the map can never disagree with the list beside it. Empty when
   * the pipeline reported nothing, which renders as no leaves at all rather
   * than as hollow ones claiming an absence nobody found.
   */
  subElements: { id: string; label: string; present: boolean }[];
  /** closed system vocabulary, already localised (lib/maptypes.ts) */
  typeLabels: string[];
}

export interface SubmitReport {
  title: string;
  shown: SubmitRow[];
  open: SubmitRow[];
  /**
   * S2-P3 structure map: a connector tree. Root = the criterion's display
   * name (增补 H) — the old root spliced two raw excerpts with a middle dot
   * and was measured unreadable. Five status-coloured branches, each with its
   * sub-element leaves. Zero AI, zero fetch.
   */
  map: { root: string; nodes: MapNode[] };
  /** deterministic pointer at the highest-leverage open gap, or null */
  strongerLine: string | null;
  /** shown instead of open rows when everything is satisfied */
  allClear: string | null;
  /**
   * Fix round F2: checkpoints that went green from an ANSWER whose words are
   * not in the draft yet. Three persona testers read "hand it in" while two
   * checkpoints stood on answers they had never inserted. It holds the line
   * naming those checkpoints, and while it is non-null the all-clear line is
   * withheld.
   */
  answersPending: string | null;
  /**
   * Fix round F2: the teacher's sentence, once its own paragraph rather than
   * a clause spliced into the all-clear line — otherwise the pending line
   * above would swallow it whole.
   */
  teacherNote: string | null;
  /**
   * Verbatim answer collection — nothing rewritten, merged, or added; the
   * student weaves their own words into the draft themselves. Draft
   * integration (restructuring their words) is Guided Build territory and
   * deliberately out of demo scope. Null when no answers were given.
   */
  answers: {
    heading: string;
    note: string;
    copyLabel: string;
    groups: AnswerGroup[];
    /** plain-text form for the copy button, checkpoint names as headings */
    plainText: string;
  } | null;
  /**
   * Persona fix round 2026-12-04c, item 10 (the architect's ruling): the answers that carried
   * nothing and lit nothing new, in a group of their own. They are the student's own words
   * and were dropped from the Summary; they can be inserted like the others. Null when none.
   */
  unconfirmed: { heading: string; groups: Array<{ pointId: string; name: string; entries: string[] }> } | null;
}

/**
 * A2 fix round 1, U2b: an answer's insert key names the answer, not its place
 * in the list — the list now grows with answers that only lit a part, and an
 * index would move under the student. Keys saved before ("<point>:<i>") never
 * match one, so those buttons read "Insert into draft" again; an answer
 * already in the draft is only selected, never inserted twice (lib/insert.ts).
 */
export function answerInsertKey(pointId: string, text: string): string {
  return `ans:${pointId}:${text}`;
}

export function buildSubmitReport(
  view: ScanViewModel,
  ui: PageUiCopy,
  statuses: Record<string, PointStatus>,
  priorityPointId: string | null,
  sessionAnswers: Record<
    string,
    { questionId: string; text: string; span?: string | null; at: string; lit?: string[] }[]
  > = {},
  /** board copy the page assembled (round 4): the all-clear line in parts */
  board: {
    allClear?: { lead: string; sep: string; close: string } | null;
    /**
     * C24, only when a teacher pack is in force AND its judgment has finished:
     * it goes between the lead and the close. Teacher items never decide
     * whether the line shows — only the official rows do.
     */
    teacherInsert?: string | null;
  } = {},
  /**
   * Fix round F13 (product owner's ruling 7): the teacher layer's confirming
   * answers, so "copy all as text" carries them too. Client-only, like the
   * teacher layer itself: nothing here reaches a view model or a request.
   */
  teacherAnswers: { name: string; entries: string[] }[] = []
): SubmitReport {
  const toRow = (row: ChecklistRowVM): SubmitRow => {
    const status = statuses[row.pointId] ?? row.status;
    return {
      pointId: row.pointId,
      name: row.name,
      status,
      statusLabel: view.statusLabels[status] ?? row.statusLabel,
      evidenceQuote: status === "satisfied" ? row.evidenceQuote : null,
      perception:
        status === "satisfied"
          ? null
          : view.submitPerception?.[row.pointId] ?? null,
      readerLine: status === "satisfied" || view.degraded ? null : view.submitReader?.[row.pointId] ?? null,
      skippedNote: status === "skipped" ? ui.submit.skipped_note : null,
    };
  };

  const rows = view.rows.map(toRow);
  const shown = rows.filter((r) => r.status === "satisfied");
  const open = rows.filter((r) => r.status !== "satisfied");
  // F2: green, but only because of an answer — the draft itself does not carry
  // it yet. Read off the row's own evidenceSource; nothing else is consulted.
  const answerOnly = view.rows.filter(
    (r) => (statuses[r.pointId] ?? r.status) === "satisfied" && r.evidenceSource === "answer"
  );

  // P4 map — student's own words only, clipped to ~8 words per node, or 24
  // characters when the text is mostly Chinese (A2 fix round 1, U5).
  const map = {
    // 增补 H: the criterion's display name. It is already in the content pack
    // and already through the red-line linter, so it costs no approval.
    root: view.title,
    nodes: rows.map((r) => {
      const vm = view.rows.find((x) => x.pointId === r.pointId);
      return {
        pointId: r.pointId,
        name: r.name,
        status: r.status,
        quote: r.evidenceQuote ? clipForMap(r.evidenceQuote) : null,
        subElements: vm?.subElements ?? [],
        typeLabels: vm?.typeLabels ?? [],
      };
    }),
  };

  // Prefer the server-computed priority when it is still an open, unskipped
  // gap; otherwise fall back to the highest-weight open gap (skips happen
  // client-side and must not leave the report pointing at a stale target).
  const candidates = rows.filter(
    (r) => r.status !== "satisfied" && r.status !== "skipped"
  );
  const priorityRow =
    candidates.find((r) => r.pointId === priorityPointId) ??
    candidates
      .slice()
      .sort(
        (a, b) =>
          (view.weightOrder ?? []).indexOf(a.pointId) -
          (view.weightOrder ?? []).indexOf(b.pointId)
      )[0];

  // A2 fix round 1, U2b: the whole session's answers that carried a
  // checkpoint (highlighted) or newly lit a dot when they were sent (a line
  // says which, about then only). The judge reads a checkpoint's answers
  // together, so an answer that only lit a part belongs in the draft too.
  // Attempts that did neither are still not collected; a session saved before
  // U2b has no `lit` and lists the highlighted answers only.
  const groups: AnswerGroup[] = view.rows
    .map((row) => {
      const labels = new Map<string, string>();
      for (const se of [...(row.subElementsDefined ?? []), ...(row.subElements ?? [])]) {
        if (!labels.has(se.id)) labels.set(se.id, se.label);
      }
      const place = new Map<string, number>();
      const entries: AnswerGroup["entries"] = [];
      for (const a of sessionAnswers[row.pointId] ?? []) {
        const text = a.text.trim();
        if (text.length === 0) continue;
        const span = a.span && a.span.trim().length > 0 ? a.span : null;
        const landed = span ? [] : (a.lit ?? []).flatMap((id) => labels.get(id) ?? []);
        if (!span && landed.length === 0) continue;
        const entry: AnswerGroup["entries"][number] = span
          ? { text, span }
          : { text, span: null, litLine: fillTemplate(ui.submit.answer_lit_parts, { landed: landed.join(ui.submit.names_join) }) };
        // the same words twice: one entry, the highlighted one if either is
        const at = place.get(text);
        if (at === undefined) {
          place.set(text, entries.length);
          entries.push(entry);
        } else if (span && !entries[at].span) entries[at] = entry;
      }
      return { pointId: row.pointId, name: row.name, entries };
    })
    .filter((g) => g.entries.length > 0);

  // item 10: every other answer of the session, verbatim, once each, not repeating a listed one
  const unconfirmedGroups = view.rows
    .map((row) => {
      const listed = new Set(groups.find((g) => g.pointId === row.pointId)?.entries.map((e) => e.text) ?? []);
      const entries: string[] = [];
      for (const a of sessionAnswers[row.pointId] ?? []) {
        const text = a.text.trim();
        if (text.length === 0 || listed.has(text) || entries.includes(text)) continue;
        entries.push(text);
      }
      return { pointId: row.pointId, name: row.name, entries };
    })
    .filter((g) => g.entries.length > 0);
  const unconfirmed = unconfirmedGroups.length > 0 ? { heading: ui.submit.unconfirmed_heading, groups: unconfirmedGroups } : null;

  const answers =
    groups.length > 0
      ? {
          heading: ui.submit.answers_heading,
          // U2b: the note speaks of the highlight only when one is on the page
          note: groups.some((g) => g.entries.some((e) => e.span))
            ? ui.submit.answers_note
            : ui.submit.answers_note_plain,
          copyLabel: ui.submit.copy_button,
          groups,
          plainText: [
            groups.map((g) => `${g.name}\n${g.entries.map((e) => e.text).join("\n")}`).join("\n\n"),
            // F13: the teacher's part follows, under its own heading. With no
            // teacher answers the output is what it has always been.
            ...(teacherAnswers.length > 0
              ? [[ui.teacher.heading, ...teacherAnswers.map((g) => `${g.name}\n${g.entries.join("\n")}`)].join("\n\n")]
              : []),
          ].join("\n\n"),
        }
      : null;

  return {
    title: ui.submit.title,
    shown,
    open,
    map,
    strongerLine: priorityRow
      ? fillTemplate(ui.submit.stronger_template, { name: priorityRow.name })
      : null,
    // F2: "hand it in" only when the DRAFT carries every checkpoint.
    allClear:
      open.length === 0 && answerOnly.length === 0 && board.allClear
        ? board.allClear.lead + board.allClear.sep + board.allClear.close
        : null,
    answersPending:
      answerOnly.length > 0
        ? fillTemplate(ui.submit.answers_pending_template, {
            names: answerOnly.map((r) => r.name).join(ui.submit.names_join),
          })
        : null,
    teacherNote: open.length === 0 ? board.teacherInsert ?? null : null,
    answers,
    unconfirmed,
  };
}
