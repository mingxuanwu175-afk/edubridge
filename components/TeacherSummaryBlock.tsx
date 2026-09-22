import type { TeacherSummaryData } from "@/lib/teacher-view";
import { answerNeedsEnglishReminder } from "@/lib/langmix";
import { TeacherGlyph } from "./TeacherGlyph";
import { HighlightedAnswer } from "./HighlightedAnswer";

/**
 * The Summary's own teacher block (round 4, 10.4): the Summary lists only the
 * open official rows, so a persona row that went green would take its teacher
 * items with it — they need a place of their own. Every item with its mark;
 * confirming teacher answers carry Insert and Copy exactly like official ones
 * (verbatim placement, never composition — red line 1), through the same
 * insert and copy paths as the official answers (fix round F1).
 */
export function TeacherSummaryBlock({
  data,
  insertLabel,
  insertedNote,
  copyLabel,
  copyNote,
  englishReminder,
  draftValue,
  insertedKeys,
  disabled,
  onInsert,
  onCopy,
}: {
  data: TeacherSummaryData;
  insertLabel: string;
  insertedNote: string;
  copyLabel: string;
  /** the shared copy status, rendered beside the button that was pressed */
  copyNote: (key: string) => string;
  englishReminder: string;
  draftValue: string;
  insertedKeys: readonly string[];
  disabled: boolean;
  onInsert: (text: string, key: string) => void;
  onCopy: (text: string, key: string) => void;
}) {
  return (
    <div className="mt-8 border-t border-neutral-200 pt-5 dark:border-neutral-800">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300">{data.heading}</p>
      {data.line !== null ? (
        <p className="mt-1 text-sm leading-relaxed text-neutral-500">{data.line}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {data.items.map((item) => (
            <li key={item.id} className="flex items-start gap-2">
              <TeacherGlyph mark={item.mark} label={item.markLabel} />
              <div className="min-w-0 flex-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                <span>{item.label}</span>
                {item.mark === "dashed" && <span className="ml-2 text-xs text-neutral-500">{data.checkYourself}</span>}
                {item.answers.map((a) => {
                  const key = `teacher:${item.id}:${a.key}`;
                  return (
                    <div key={key} className="mt-1.5">
                      <p className="whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
                        <HighlightedAnswer text={a.text} span={a.span} tone="blue" />
                      </p>
                      {answerNeedsEnglishReminder(a.text, draftValue) && (
                        <p className="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                          {englishReminder}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onInsert(a.text, key)}
                          disabled={disabled}
                          className="rounded-md border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-50 disabled:opacity-50 dark:border-blue-900 dark:text-blue-400 dark:hover:bg-blue-950/40"
                        >
                          {insertedKeys.includes(key) ? insertedNote : insertLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => onCopy(a.text, `c:${key}`)}
                          className="text-xs text-neutral-500 underline-offset-2 hover:underline"
                        >
                          {copyLabel}
                        </button>
                        <span aria-live="polite" className="text-xs text-neutral-500">
                          {copyNote(`c:${key}`)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
