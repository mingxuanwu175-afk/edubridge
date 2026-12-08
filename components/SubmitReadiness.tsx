"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { answerInsertKey, type SubmitReport } from "@/lib/submit";
import { planInsert } from "@/lib/insert";
import { copyText } from "@/lib/clipboard";
import { answerNeedsEnglishReminder } from "@/lib/langmix";
import { StructureMap } from "./StructureMap";
import { ExpressionPanel } from "./ExpressionPanel";
import { ScanningStages } from "./ScanningStages";
import { HighlightedAnswer } from "./HighlightedAnswer";
import type { TeacherSummaryData } from "@/lib/teacher-view";
import { TeacherSummaryBlock } from "./TeacherSummaryBlock";
import { BoardNotes } from "./BoardNotes";

interface Props {
  report: SubmitReport;
  /** A2 fix round 1, U16: the map draws solid dots in the checklist's green (A2) */
  dotNames?: boolean;
  /** A2 fix round 1, U15: said in the all-confirmed block while a Chinese answer sits in an English draft */
  zhInDraftNote?: string | null;
  /** A2 code order, item 7: the board's two standing lines, at the very top, scanning or not */
  coverageNote?: string | null;
  limitsNote?: string | null;
  /** A3: the board's third standing line */
  oneProductNote?: string | null;
  mapHeading: string;
  mapLegend: string;
  /** ui.checklist.quote_template, for the map's excerpts */
  quoteTemplate?: string;
  openHeading: string;
  copiedNote: string;
  backLabel: string;
  onPickGap: (pointId: string) => void;
  onBack: () => void;

  /** S2-P2 workbench — the draft is editable here, and scanned here. */
  draftLabel: string;
  draftHint: string;
  draftValue: string;
  onDraftChange: (text: string) => void;
  insertLabel: string;
  insertedNote: string;
  copyEntryLabel: string;
  /** fix round F1: shown under the box once the draft passes the scan's limit */
  tooLongNote: string | null;
  /** fix round F1: a Chinese answer heading into an English draft */
  englishReminder: string;
  /** fix round F1: the clipboard refused */
  copyFailedNote: string;
  /** 修四: keys already placed into the draft this generation */
  insertedKeys: readonly string[];
  onInserted: (key: string) => void;
  finalScanLabel: string;
  canScan?: boolean;
  answerPending?: boolean;
  imageTray?: React.ReactNode;
  onFinalScan: () => void;
  scanning: boolean;
  scanningStages: [string, string, string];
  error: string | null;
  /** round 4: the teacher block (10.4); null while no teacher pack covers this board */
  teacher?: TeacherSummaryData | null;
  /** F14 the expression block (zone ②b), given the box and the scan state here */
  expression?: Omit<ComponentProps<typeof ExpressionPanel>, "draftValue" | "draftRef" | "scanning">;
}

/**
 * The Summary, now a WORKBENCH (S2-P2).
 *
 * The old shape made the student do four steps by hand — copy an answer,
 * switch screens, paste, scan — and the middle two were pure friction: the
 * words were already theirs and already on the page. Now the draft is
 * editable right here, each answer has its own Insert, and Final scan reads
 * this box and refreshes the Summary underneath it.
 *
 * Insert is MECHANICAL PLACEMENT, never composition: the answer goes in at
 * the cursor exactly as the student typed it. Nothing is rewritten, joined,
 * or smoothed — that would be the tool writing the draft, which is red line 1.
 */
export function SubmitReadiness({
  report,
  dotNames = false,
  zhInDraftNote = null,
  mapHeading,
  mapLegend,
  quoteTemplate,
  openHeading,
  copiedNote,
  backLabel,
  onPickGap,
  onBack,
  draftLabel,
  draftHint,
  draftValue,
  onDraftChange,
  insertLabel,
  insertedNote,
  copyEntryLabel,
  tooLongNote,
  englishReminder,
  copyFailedNote,
  insertedKeys,
  onInserted,
  finalScanLabel,
  canScan,
  answerPending = false,
  imageTray,
  onFinalScan,
  scanning,
  scanningStages,
  error,
  teacher = null,
  expression,
  coverageNote = null,
  limitsNote = null,
  oneProductNote = null,
}: Props) {
  // F1: which button was copied from last, and whether it worked. The status
  // is rendered BESIDE the button, in a live region, and stays until the next
  // copy — the old code overwrote the button's own label for two seconds, so a
  // student who looked away never learned whether it had worked.
  const [copyStatus, setCopyStatus] = useState<{ key: string; ok: boolean } | null>(null);
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const scanRowRef = useRef<HTMLDivElement>(null);
  // A2 fix round 2, V10: the answers listed here, so the English reminder under
  // each judges the draft without the Chinese ones already inserted (lib/langmix.ts)
  const listedTexts = report.answers?.groups.flatMap((g) => g.entries.map((e) => e.text)) ?? [];
  /**
   * F1: has the student themselves put a caret in the box? Only their own
   * click, typing or arrow key counts. The tool's own focus()/setSelectionRange
   * after an insert must not, or the next insert would chase the last one.
   */
  const placedByStudent = useRef(false);
  const markPlaced = () => {
    placedByStudent.current = true;
  };
  /**
   * Where the caret goes once the new draft has actually rendered. Setting it
   * straight after onDraftChange looked right and was not: the re-render that
   * carries the new value lands afterwards and resets the selection to the end,
   * so the student saw neither the selection nor the focus. Caught in the F1
   * walkthrough, which is the only instrument that could catch it.
   */
  const pendingSelection = useRef<{ start: number; end: number } | null>(null);
  const showSelection = () => {
    const p = pendingSelection.current;
    const el = draftRef.current;
    pendingSelection.current = null;
    if (!p || !el) return;
    el.setSelectionRange(p.start, p.end);
    el.focus();
    // the box itself has to be on screen: the button that was pressed sits
    // further down the Summary, and focus alone does not always bring it back
    el.scrollIntoView({ block: "nearest" });
    // Persona fix round 2026-12-04c, item 4: and the scan button under the box has to be on
    // screen where it can be pressed. After an insert the page moved to the box and a tester's
    // next press, aimed at where the button had been, landed in the box.
    scanRowRef.current?.scrollIntoView({ block: "nearest" });
    // and the placed paragraph has to be inside the box's own scroll. Measured
    // by share of the text rather than by counting newlines: a long line wraps
    // into several rendered lines, and counting "\n" put the estimate short.
    if (el.scrollHeight > el.clientHeight) {
      const share = el.value.length > 0 ? p.end / el.value.length : 1;
      const target = share * el.scrollHeight - el.clientHeight / 2;
      el.scrollTop = Math.max(0, Math.min(target, el.scrollHeight - el.clientHeight));
    }
  };
  useEffect(showSelection, [draftValue]);

  const copy = async (text: string, key: string) => {
    setCopyStatus({ key, ok: await copyText(text) });
  };
  const copyNote = (key: string) =>
    copyStatus?.key === key ? (copyStatus.ok ? copiedNote : copyFailedNote) : "";

  /**
   * Place the answer verbatim, as its own paragraph (F1, lib/insert.ts). The
   * only characters ever added are newlines; the words are the student's and
   * are never rewritten, joined or smoothed — that would be the tool writing
   * the draft, which is red line 1.
   */
  const insert = (text: string, key: string) => {
    const el = draftRef.current;
    // selectionEnd, not Start: an answer is often several lines, and the caret
    // sits at the end of what was placed last.
    const caret = placedByStudent.current && el ? el.selectionEnd : null;
    const plan = planInsert(draftValue, text, caret);
    pendingSelection.current = { start: plan.start, end: plan.end };
    if (plan.kind === "insert") {
      // the effect above shows the selection once this value has rendered
      onDraftChange(plan.next);
    } else {
      // already in the draft: no re-render is coming, so show it now
      showSelection();
    }
    // An answer already in the draft still counts as inserted: the button says
    // so, and the student is shown where it sits.
    onInserted(key);
  };

  return (
    <section className="confirm-pop">
      <h2 className="text-xl font-extrabold text-ink">
        {report.title}
      </h2>
      <BoardNotes coverageNote={coverageNote} limitsNote={limitsNote} oneProductNote={oneProductNote} />

{/* zone ① — the headline. Hidden while a scan runs, so a re-scan cannot
          flash the previous verdict's sentence (F2). */}
      {!scanning && (
        <>
          {report.allClear ? (
            <>
              <p className="mt-4 rounded-2xl border-2 border-b-4 border-line bg-ok-tint px-4 py-3 text-sm leading-relaxed text-ok-ink">
                {report.allClear}
              </p>
              {/* A2 fix round 1, U15: a Chinese answer still in an English draft */}
              {zhInDraftNote && (
                <p className="mt-2 text-sm leading-relaxed text-info-ink">{zhInDraftNote}</p>
              )}
            </>
          ) : (
            report.strongerLine && (
              <p className="mt-4 text-sm font-bold leading-relaxed text-ink">
                {report.strongerLine}
              </p>
            )
          )}
          {report.answersPending && (
            <p className="mt-3 rounded-2xl border-2 border-b-4 border-line bg-field px-4 py-3 text-sm leading-relaxed text-muted">
              {report.answersPending}
            </p>
          )}
          {report.teacherNote && (
            <p className="mt-3 rounded-2xl border-2 border-b-4 border-line bg-field px-4 py-3 text-sm leading-relaxed text-muted">
              {report.teacherNote}
            </p>
          )}
        </>
      )}

      {/* zone ② — the workbench: editable draft + in-place scan */}
      <div className="mt-6">
        <label
          htmlFor="workbench-draft"
          className="text-sm font-extrabold uppercase tracking-wide text-muted"
        >
          {draftLabel}
        </label>
        <textarea
          data-tour="draft"
          id="workbench-draft"
          ref={draftRef}
          value={draftValue}
          onChange={(e) => {
            markPlaced();
            onDraftChange(e.target.value);
          }}
          onMouseDown={markPlaced}
          onKeyDown={markPlaced}
          disabled={scanning}
          rows={10}
          className="field mt-2 block w-full resize-y px-4 py-3 text-base leading-relaxed disabled:opacity-60 focus:border-focus"
        />
        <span data-tour-slot="draft" style={{ display: "contents" }} />
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {draftHint}
        </p>
        {tooLongNote && (
          <p className="mt-1.5 text-sm leading-relaxed text-info-ink">{tooLongNote}</p>
        )}
        {imageTray}
        <div ref={scanRowRef} className="mt-3 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onFinalScan}
            data-tour="scan"
            data-tour-action="scan"
            disabled={scanning || !(canScan ?? draftValue.trim().length > 0)}
            className="btn btn-primary"
          >
            {finalScanLabel}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-muted underline-offset-2 hover:underline"
          >
            {backLabel}
          </button>
        </div>
        <span data-tour-slot="scan" style={{ display: "contents" }} />
        {error && (
          <div
            role="alert"
            className="mt-3 rounded-2xl border-2 border-b-4 border-danger-line bg-danger-tint px-4 py-3 text-sm leading-relaxed text-danger-ink"
          >
            {error}
          </div>
        )}
        {scanning && (
          <div className="mt-4">
            <ScanningStages stages={scanningStages} />
          </div>
        )}
      </div>

      {/* zone ②b — F14: where the draft may be hard to read, and why; only when pressed */}
      {expression && <ExpressionPanel {...expression} draftValue={draftValue} draftRef={draftRef} scanning={scanning} />}

      {/* zone ③ — the structure map */}
      <div className="mt-8 border-t border-line pt-6">
        <StructureMap
          heading={mapHeading}
          root={report.map.root}
          nodes={report.map.nodes}
          legend={mapLegend}
          quoteTemplate={quoteTemplate}
          onPick={onPickGap}
          disabled={answerPending}
          greenDots={dotNames}
        />
      </div>

      {/* zone ③b — the teacher's extra requirements (round 4): the Summary lists
          only open rows, so teacher items need a place of their own */}
      {teacher && (
        <TeacherSummaryBlock
          data={teacher}
          insertLabel={insertLabel}
          insertedNote={insertedNote}
          copyLabel={copyEntryLabel}
          insertedKeys={insertedKeys}
          copyNote={copyNote}
          englishReminder={englishReminder}
          draftValue={draftValue}
          listedAnswers={[...listedTexts, ...teacher.items.flatMap((i) => i.answers.map((a) => a.text))]}
          disabled={scanning}
          onInsert={insert}
          onCopy={copy}
        />
      )}

      {/* zone ④ — the student's own answers, each one insertable */}
      {report.answers && (
        <div className="mt-8 border-t border-line pt-5">
          <p className="text-sm font-extrabold uppercase tracking-wide text-muted">
            {report.answers.heading}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {report.answers.note}
          </p>
          <ul className="mt-3 space-y-3">
            {report.answers.groups.map((g) => (
              <li
                key={g.pointId}
                className="rounded-2xl border-2 border-b-4 border-line bg-card px-4 py-3"
              >
                <p className="text-sm font-bold text-ink">
                  {g.name}
                </p>
                {g.entries.map((e) => {
                  // A2 fix round 1, U2b: a key that names the answer, not its place
                  const key = answerInsertKey(g.pointId, e.text);
                  return (
                    <div key={key} className="mt-2">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">
                        <HighlightedAnswer text={e.text} span={e.span} />
                      </p>
                      {e.litLine && (
                        <p className="mt-1 text-sm leading-relaxed text-muted">{e.litLine}</p>
                      )}
                      {answerNeedsEnglishReminder(e.text, draftValue, listedTexts) && (
                        <p className="mt-1 text-sm leading-relaxed text-info-ink">{englishReminder}</p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-3">
                        <button
                          data-tour="insert"
                          data-tour-action="insert"
                          data-tour-point={g.pointId}
                          type="button"
                          onClick={() => insert(e.text, key)}
                          disabled={scanning}
                          className="btn btn-secondary"
                        >
                          {insertedKeys.includes(key) ? insertedNote : insertLabel}
                        </button>
                        <span data-tour-slot="insert" data-tour-point={g.pointId} style={{ display: "contents" }} />
                        <button
                          type="button"
                          onClick={() => copy(e.text, `c:${key}`)}
                          className="text-sm text-muted underline-offset-2 hover:underline"
                        >
                          {copyEntryLabel}
                        </button>
                        <span aria-live="polite" className="text-sm text-muted">
                          {copyNote(`c:${key}`)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </li>
            ))}
          </ul>
          {/* demoted to secondary: per-answer Insert is the primary path now */}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => copy(report.answers!.plainText, "c:all")}
              className="text-sm text-muted underline-offset-2 hover:underline"
            >
              {report.answers.copyLabel}
            </button>
            <span aria-live="polite" className="text-sm text-muted">
              {copyNote("c:all")}
            </span>
          </div>
        </div>
      )}

      {/* Persona fix round 2026-12-04c, item 10: the answers that were not confirmed, in a group
          of their own. The student's own words, shown as typed, with the same two buttons. */}
      {report.unconfirmed && (
        <div className="mt-6" data-unconfirmed-answers>
          <p className="text-sm font-extrabold uppercase tracking-wide text-muted">{report.unconfirmed.heading}</p>
          <ul className="mt-3 space-y-3">
            {report.unconfirmed.groups.map((g) => (
              <li key={g.pointId} className="rounded-2xl border-2 border-b-4 border-line bg-card px-4 py-3">
                <p className="text-sm font-bold text-ink">{g.name}</p>
                {g.entries.map((text) => {
                  const key = answerInsertKey(g.pointId, text);
                  return (
                    <div key={key} className="mt-2">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">{text}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3">
                        <button data-tour="insert" data-tour-action="insert" data-tour-point={g.pointId} type="button" onClick={() => insert(text, key)} disabled={scanning} className="btn btn-secondary">
                          {insertedKeys.includes(key) ? insertedNote : insertLabel}
                        </button>
                        <span data-tour-slot="insert" data-tour-point={g.pointId} style={{ display: "contents" }} />
                        <button type="button" onClick={() => copy(text, `c:${key}`)} className="text-sm text-muted underline-offset-2 hover:underline">
                          {copyEntryLabel}
                        </button>
                        <span aria-live="polite" className="text-sm text-muted">
                          {copyNote(`c:${key}`)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* zone ⑤ — open rows only, reader-perception lines */}
      {report.open.length > 0 && (
        <div className="mt-6">
          <p className="text-sm font-extrabold uppercase tracking-wide text-unc-ink">
            {openHeading}
          </p>
          <ul className="mt-2 space-y-2">
            {report.open.map((r) => (
              <li
                key={r.pointId}
                className="rounded-2xl border-2 border-b-4 border-line bg-unc-tint px-4 py-3"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-ink">
                    {r.name}
                  </span>
                  <span className="text-sm text-unc-ink">
                    {r.statusLabel}
                  </span>
                </div>
                {r.perception && (
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {r.perception}
                  </p>
                )}
                {r.readerLine && (
                  <p className="mt-1 text-sm leading-relaxed text-muted">{r.readerLine}</p>
                )}
                {r.skippedNote && (
                  <p className="mt-1 text-sm text-unc-ink">{r.skippedNote}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
