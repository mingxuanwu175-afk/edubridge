import { labelLine } from "@/lib/labelline";

/**
 * The "since the last scan" strip: what this re-scan newly completed and what
 * it no longer confirms. Moved out of QuickCheckScreen in A2 fix round 2 (V8),
 * so its label line can come from a copy template instead of a hard-coded
 * space (none in Chinese) and be tested without a browser. No hooks.
 * The " · " between names and before the remaining count stays as it was
 * (registered R35).
 */
export function DeltaStrip({
  template,
  newlyPrefix,
  downgradedPrefix,
  newlyComplete,
  downgraded,
  remaining,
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
}) {
  const newly = labelLine(template, "items", newlyPrefix);
  const lost = labelLine(template, "items", downgradedPrefix);
  return (
    <div className="space-y-1 rounded-2xl border-2 border-b-4 border-line bg-card px-4 py-2.5 text-sm">
      {newlyComplete.length > 0 && (
        <p className="text-ok-ink">
          {newly.head}
          <span className="font-bold">{newlyComplete.join(" · ")}</span>
          {newly.tail}{" "}
          <span className="text-muted">
            ·{" "}
            {remaining}
          </span>
        </p>
      )}
      {downgraded.length > 0 && (
        <p className="text-unc-ink">
          {lost.head}
          <span className="font-bold">{downgraded.join(" · ")}</span>
          {lost.tail}
        </p>
      )}
    </div>
  );
}
