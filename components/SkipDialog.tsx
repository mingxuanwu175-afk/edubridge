interface Props {
  title: string;
  why: string;
  consequenceIntro: string;
  consequences: string[];
  keepLabel: string;
  confirmLabel: string;
  onKeep: () => void;
  onConfirm: () => void;
}

/**
 * The skip confirmation (PRD V1.5 skip spec, de-scored): the user may set any
 * question aside, after being told plainly what that means. Keep-answering is
 * the primary action; skipping is real but secondary.
 */
export function SkipDialog({
  title,
  why,
  consequenceIntro,
  consequences,
  keepLabel,
  confirmLabel,
  onKeep,
  onConfirm,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="confirm-pop w-full max-w-md rounded-xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-700 dark:bg-neutral-900">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {why}
        </p>
        <p className="mt-3 text-sm font-medium text-neutral-800 dark:text-neutral-200">
          {consequenceIntro}
        </p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-neutral-600 dark:text-neutral-400">
          {consequences.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={onKeep}
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            {keepLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="text-sm text-neutral-500 underline-offset-2 hover:underline"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
