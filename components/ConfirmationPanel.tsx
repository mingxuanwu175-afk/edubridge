interface Props {
  text: string; // preset cognitive-confirmation copy: what was done right + why the rubric cares
  continueLabel: string;
  onContinue: () => void;
  primary?: boolean;
}

export function ConfirmationPanel({ text, continueLabel, onContinue, primary = true }: Props) {
  const [headline, ...rest] = text.split("\n");
  return (
    <section data-tour="feedback" className="confirm-pop card p-5">
      <p className="text-lg font-semibold text-ink">{headline}</p>
      {rest.filter(Boolean).map((line, i) => (
        <p key={i} className="mt-2 text-base leading-relaxed text-ink">
          {line}
        </p>
      ))}
      <button
        type="button"
        onClick={onContinue}
        className={`btn ${primary ? "btn-primary" : "btn-secondary"} mt-4`}
      >
        {continueLabel}
      </button>
      <span data-tour-slot="feedback" style={{ display: "contents" }} />
    </section>
  );
}
