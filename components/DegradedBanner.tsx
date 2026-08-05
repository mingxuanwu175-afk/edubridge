interface Props {
  title: string;
  body: string;
}

// Shown whenever the pipeline fell back to rules-only (invariant 5: failures
// degrade visibly, they never pretend).
export function DegradedBanner({ title, body }: Props) {
  return (
    <div
      role="status"
      className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm dark:border-amber-800 dark:bg-amber-950"
    >
      <p className="font-medium text-amber-900 dark:text-amber-200">{title}</p>
      <p className="mt-0.5 leading-relaxed text-amber-800 dark:text-amber-300">{body}</p>
    </div>
  );
}
