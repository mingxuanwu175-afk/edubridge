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
}

// Rendered at the Quick Scan entry point, and on every screen after it. Never removed (red line 4).
export function IntegrityNotice({ title, body, positioning, compact = false }: Props) {
  if (compact) {
    return (
      <aside className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm dark:border-neutral-800 dark:bg-neutral-900">
        <details>
          <summary className="cursor-pointer select-none font-medium text-neutral-900 underline-offset-2 hover:underline dark:text-neutral-100">
            {title}
          </summary>
          <p className="mt-1 leading-relaxed text-neutral-600 dark:text-neutral-400">{body}</p>
          <p className="mt-1 text-neutral-500 dark:text-neutral-500">{positioning}</p>
        </details>
      </aside>
    );
  }
  return (
    <aside className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm dark:border-neutral-800 dark:bg-neutral-900">
      <p className="font-medium text-neutral-900 dark:text-neutral-100">{title}</p>
      <p className="mt-1 leading-relaxed text-neutral-600 dark:text-neutral-400">{body}</p>
      <p className="mt-1 text-neutral-500 dark:text-neutral-500">{positioning}</p>
    </aside>
  );
}
