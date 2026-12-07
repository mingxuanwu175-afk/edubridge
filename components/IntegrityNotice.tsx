interface Props {
  title: string;
  body: string;
  positioning: string;
  /**
   * Fix round F11 (product owner's ruling 5, 2026-09-23): full text on the
   * entry screen, one line everywhere else, opening to the full text on a
   * click. Red line 4 is "never removed", not "never folded" — the notice
   * still renders on every screen and is still readable in one action. On a
   * phone the full text took half the screen on every page.
   */
  compact?: boolean;
  showPositioning?: boolean;
}

// Rendered at the Quick Scan entry point, and on every screen after it. Never removed (red line 4).
export function IntegrityNotice({ title, body, positioning, compact = false, showPositioning = false }: Props) {
  if (compact) {
    return (
      <aside className="rounded-2xl border-2 border-b-4 border-line bg-field px-4 py-2 text-sm">
        <details>
          <summary className="cursor-pointer select-none font-bold text-ink underline-offset-2 hover:underline">
            {title}
          </summary>
          <p className="mt-1 leading-relaxed text-muted">{body}</p>
          {!showPositioning && <p className="mt-1 text-muted">{positioning}</p>}
        </details>
        {showPositioning && <p className="mt-1 leading-relaxed text-muted">{positioning}</p>}
      </aside>
    );
  }
  return (
    <aside className="rounded-2xl border-2 border-b-4 border-line bg-field px-4 py-3 text-sm">
      <p className="font-bold text-ink">{title}</p>
      <p className="mt-1 leading-relaxed text-muted">{body}</p>
      <p className="mt-1 text-muted">{positioning}</p>
    </aside>
  );
}
