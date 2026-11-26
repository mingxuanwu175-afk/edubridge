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
      className="rounded-2xl border-2 border-b-4 border-unc bg-unc-tint px-4 py-3 text-sm"
    >
      <p className="font-bold text-unc-ink">{title}</p>
      <p className="mt-0.5 leading-relaxed text-unc-ink">{body}</p>
    </div>
  );
}
