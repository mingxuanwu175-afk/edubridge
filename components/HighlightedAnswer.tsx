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
                ? "rounded bg-info-tint px-0.5 text-info-ink"
                : "rounded bg-ok-tint px-0.5 text-ok-ink"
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
