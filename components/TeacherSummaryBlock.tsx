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
  listedAnswers,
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
  /**
   * Fix round R35-R53 (R38): every answer this Summary lists, official and teacher, so the
   * Chinese-answer line judges the draft without the ones already in it word for word, as the
   * official side does since V10. Absent: this block's own answers.
   */
  listedAnswers?: readonly string[];
}) {
  const listed = listedAnswers ?? data.items.flatMap((i) => i.answers.map((a) => a.text));
  return (
    <div className="mt-8 border-t border-line pt-5">
      <p className="text-sm font-extrabold uppercase tracking-wide text-link">{data.heading}</p>
      {data.answersOnlyNote && <p className="mt-1 text-sm leading-relaxed text-info-ink">{data.answersOnlyNote}</p>}
      {data.line !== null ? (
        <p className="mt-1 text-sm leading-relaxed text-muted">{data.line}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {data.items.map((item) => (
            <li key={item.id} className="flex items-start gap-2">
              <TeacherGlyph mark={item.mark} label={item.markLabel} />
              <div className="min-w-0 flex-1 text-sm leading-relaxed text-muted">
                <span>{item.label}</span>
                {item.mark === "dashed" && <span className="ml-2 text-sm text-muted">{data.checkYourself}</span>}
                {item.answers.map((a) => {
                  const key = `teacher:${item.id}:${a.key}`;
                  return (
                    <div key={key} className="mt-1.5">
                      <p className="whitespace-pre-wrap text-muted">
                        <HighlightedAnswer text={a.text} span={a.span} tone="blue" />
                      </p>
                      {answerNeedsEnglishReminder(a.text, draftValue, listed) && (
                        <p className="mt-1 text-sm leading-relaxed text-info-ink">
                          {englishReminder}
                        </p>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onInsert(a.text, key)}
                          disabled={disabled}
                          className="btn btn-secondary"
                        >
                          {insertedKeys.includes(key) ? insertedNote : insertLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => onCopy(a.text, `c:${key}`)}
                          className="text-sm text-muted underline-offset-2 hover:underline"
                        >
                          {copyLabel}
                        </button>
                        <span aria-live="polite" className="text-sm text-muted">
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
