import { labelLine } from "@/lib/labelline";

/**
 * The "since the last scan" strip: what this re-scan newly completed and what
 * it no longer confirms. Moved out of QuickCheckScreen in A2 fix round 2 (V8),
 * so its label line can come from a copy template instead of a hard-coded
 * space (none in Chinese) and be tested without a browser. No hooks.
 * Fix round R35-R53 (R35): the " · " between names and the " · " before the
 * remaining count come from the copy too (ui.checklist.delta_name_separator,
 * delta_remaining_line_template), with the old characters as the fallback.
 */
export function DeltaStrip({
  template,
  newlyPrefix,
  downgradedPrefix,
  newlyComplete,
  downgraded,
  remaining,
  nameSeparator = " · ",
  remainingLine = " · {remaining}",
}: {
  /** ui.checklist.delta_line_template, "{label} {items}" in English */
  template: string;
  newlyPrefix: string;
  downgradedPrefix: string;
  /** checkpoint names */
  newlyComplete: string[];
  downgraded: string[];
  /** the remaining-count line, filled */
  remaining: string;
  /** ui.checklist.delta_name_separator */
  nameSeparator?: string;
  /** ui.checklist.delta_remaining_line_template; its leading blank sits outside the muted span, as before */
  remainingLine?: string;
}) {
  const newly = labelLine(template, "items", newlyPrefix);
  const lost = labelLine(template, "items", downgradedPrefix);
  const line = remainingLine.replace("{remaining}", remaining);
  const gap = /^\s*/.exec(line)![0];
  return (
    <div className="space-y-1 rounded-2xl border-2 border-b-4 border-line bg-card px-4 py-2.5 text-sm">
      {newlyComplete.length > 0 && (
        <p className="text-ok-ink">
          {newly.head}
          <span className="font-bold">{newlyComplete.join(nameSeparator)}</span>
          {newly.tail}
          {gap}
          <span className="text-muted">{line.slice(gap.length)}</span>
        </p>
      )}
      {downgraded.length > 0 && (
        <p className="text-unc-ink">
          {lost.head}
          <span className="font-bold">{downgraded.join(nameSeparator)}</span>
          {lost.tail}
        </p>
      )}
    </div>
  );
}
