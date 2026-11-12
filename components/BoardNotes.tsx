interface Props {
  /** "green is not the teacher's mark" — the board's own line, or null */
  coverageNote: string | null;
  /** "what this tool cannot see" — the board's own line, or null */
  limitsNote: string | null;
  /** A3: "analyse more than one product" — the board's own line, or null */
  oneProductNote?: string | null;
}

/**
 * Two board lines shown all the time under the progress bar and at the top of
 * the Summary (A2 code order, item 7; ROADMAP §0, A2 ruling 4: on A2 they must
 * show). A board without them (A1) renders nothing here. Never in the all-green
 * dialog.
 */
export function BoardNotes({ coverageNote, limitsNote, oneProductNote = null }: Props) {
  if (!coverageNote && !limitsNote && !oneProductNote) return null;
  return (
    <div className="mt-3 space-y-1 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-xs leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
      {coverageNote && <p>{coverageNote}</p>}
      {limitsNote && <p>{limitsNote}</p>}
      {oneProductNote && <p>{oneProductNote}</p>}
    </div>
  );
}
