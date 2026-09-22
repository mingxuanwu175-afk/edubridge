"use client";

import { useRef, useState } from "react";
import type { SubmitReport } from "@/lib/submit";
import { StructureMap } from "./StructureMap";
import { ScanningStages } from "./ScanningStages";
import { HighlightedAnswer } from "./HighlightedAnswer";
import type { TeacherSummaryData } from "@/lib/teacher-view";
import { TeacherSummaryBlock } from "./TeacherSummaryBlock";

interface Props {
  report: SubmitReport;
  mapHeading: string;
  mapLegend: string;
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
  /** 修四: keys already placed into the draft this generation */
  insertedKeys: readonly string[];
  onInserted: (key: string) => void;
  finalScanLabel: string;
  onFinalScan: () => void;
  scanning: boolean;
  scanningStages: [string, string, string];
  error: string | null;
  /** round 4: the teacher block (10.4); null while no teacher pack covers this board */
  teacher?: TeacherSummaryData | null;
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
  mapHeading,
  mapLegend,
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
  insertedKeys,
  onInserted,
  finalScanLabel,
  onFinalScan,
  scanning,
  scanningStages,
  error,
  teacher = null,
}: Props) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const draftRef = useRef<HTMLTextAreaElement>(null);

  const note = (key: string) => {
    setFlash(key);
    setTimeout(() => setFlash((f) => (f === key ? null : f)), 2000);
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => note(key)).catch(() => {});
  };

  /**
   * Place the answer verbatim at the cursor. The only things added are the
   * separators needed so the insertion is not glued to the neighbouring word
   * — spacing is typography, not authorship.
   */
  const insert = (text: string, key: string) => {
    const el = draftRef.current;
    const at = el ? el.selectionStart : draftValue.length;
    const before = draftValue.slice(0, at);
    const after = draftValue.slice(at);
    const lead = before.length === 0 || /\s$/.test(before) ? "" : " ";
    const trail = after.length === 0 || /^\s/.test(after) ? "" : " ";
    const next = `${before}${lead}${text}${trail}${after}`;
    onDraftChange(next);
    onInserted(key);
    // put the caret after what was just placed, so a second insert does not
    // land inside the first
    const caret = before.length + lead.length + text.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  };

  return (
    <section className="confirm-pop">
      <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
        {report.title}
      </h2>

      {/* zone ① — the headline: one line, gap or all-clear */}
      {report.allClear ? (
        <p className="mt-4 rounded-lg border border-green-200 bg-green-50/60 px-4 py-3 text-sm leading-relaxed text-green-950/90 dark:border-green-900 dark:bg-green-950/40 dark:text-green-100">
          {report.allClear}
        </p>
      ) : (
        report.strongerLine && (
          <p className="mt-4 text-sm font-medium leading-relaxed text-neutral-800 dark:text-neutral-200">
            {report.strongerLine}
          </p>
        )
      )}

      {/* zone ② — the workbench: editable draft + in-place scan */}
      <div className="mt-6">
        <label
          htmlFor="workbench-draft"
          className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
        >
          {draftLabel}
        </label>
        <textarea
          id="workbench-draft"
          ref={draftRef}
          value={draftValue}
          onChange={(e) => onDraftChange(e.target.value)}
          disabled={scanning}
          rows={10}
          className="mt-2 block w-full resize-y rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm leading-relaxed text-neutral-900 outline-none transition focus:border-blue-500 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
        />
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
          {draftHint}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onFinalScan}
            disabled={scanning || draftValue.trim().length === 0}
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {finalScanLabel}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-neutral-600 underline-offset-2 hover:underline dark:text-neutral-400"
          >
            {backLabel}
          </button>
        </div>
        {error && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50/70 px-4 py-3 text-sm leading-relaxed text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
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

      {/* zone ③ — the structure map */}
      <div className="mt-8 border-t border-neutral-200 pt-6 dark:border-neutral-800">
        <StructureMap
          heading={mapHeading}
          root={report.map.root}
          nodes={report.map.nodes}
          legend={mapLegend}
          onPick={onPickGap}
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
          copiedNote={copiedNote}
          insertedKeys={insertedKeys}
          flashKey={flash}
          disabled={scanning}
          onInsert={insert}
          onCopy={copy}
        />
      )}

      {/* zone ④ — the student's own answers, each one insertable */}
      {report.answers && (
        <div className="mt-8 border-t border-neutral-200 pt-5 dark:border-neutral-800">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {report.answers.heading}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">
            {report.answers.note}
          </p>
          <ul className="mt-3 space-y-3">
            {report.answers.groups.map((g) => (
              <li
                key={g.pointId}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900"
              >
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {g.name}
                </p>
                {g.entries.map((e, i) => {
                  const key = `${g.pointId}:${i}`;
                  return (
                    <div key={i} className="mt-2">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                        <HighlightedAnswer text={e.text} span={e.span} />
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => insert(e.text, key)}
                          disabled={scanning}
                          className="rounded-md border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-50 disabled:opacity-50 dark:border-blue-900 dark:text-blue-400 dark:hover:bg-blue-950/40"
                        >
                          {insertedKeys.includes(key) ? insertedNote : insertLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => copy(e.text, `c:${key}`)}
                          className="text-xs text-neutral-500 underline-offset-2 hover:underline"
                        >
                          {flash === `c:${key}` ? copiedNote : copyEntryLabel}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </li>
            ))}
          </ul>
          {/* demoted to secondary: per-answer Insert is the primary path now */}
          <button
            type="button"
            onClick={() => {
              navigator.clipboard
                .writeText(report.answers!.plainText)
                .then(() => {
                  setCopiedAll(true);
                  setTimeout(() => setCopiedAll(false), 2000);
                })
                .catch(() => {});
            }}
            className="mt-3 text-xs text-neutral-500 underline-offset-2 hover:underline"
          >
            {copiedAll ? copiedNote : report.answers.copyLabel}
          </button>
        </div>
      )}

      {/* zone ⑤ — open rows only, reader-perception lines */}
      {report.open.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            {openHeading}
          </p>
          <ul className="mt-2 space-y-2">
            {report.open.map((r) => (
              <li
                key={r.pointId}
                className="rounded-lg border border-amber-200 bg-amber-50/40 px-4 py-3 dark:border-amber-900 dark:bg-amber-950/20"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {r.name}
                  </span>
                  <span className="text-xs text-amber-700 dark:text-amber-400">
                    {r.statusLabel}
                  </span>
                </div>
                {r.perception && (
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {r.perception}
                  </p>
                )}
                {r.skippedNote && (
                  <p className="mt-1 text-xs text-amber-600">{r.skippedNote}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
