/**
 * Full answer text with the carrying span highlighted (P2). Green for an
 * official checkpoint; blue for a teacher requirement (round 4), matching the
 * tick each one earned.
 */
export function HighlightedAnswer({
  text,
  span,
  tone = "green",
}: {
  text: string;
  span: string | null;
  tone?: "green" | "blue";
}) {
  if (span) {
    const idx = text.toLowerCase().indexOf(span.toLowerCase());
    if (idx !== -1) {
      return (
        <>
          {text.slice(0, idx)}
          <mark
            className={
              tone === "blue"
                ? "rounded bg-blue-100 px-0.5 text-blue-900 dark:bg-blue-900/60 dark:text-blue-100"
                : "rounded bg-green-100 px-0.5 text-green-900 dark:bg-green-900/60 dark:text-green-100"
            }
          >
            {text.slice(idx, idx + span.length)}
          </mark>
          {text.slice(idx + span.length)}
        </>
      );
    }
  }
  return <>{text}</>;
}
