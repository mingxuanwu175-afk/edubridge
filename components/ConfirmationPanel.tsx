interface Props {
  text: string; // preset cognitive-confirmation copy: what was done right + why the rubric cares
  continueLabel: string;
  onContinue: () => void;
}

export function ConfirmationPanel({ text, continueLabel, onContinue }: Props) {
  const [headline, ...rest] = text.split("\n");
  return (
    <section className="confirm-pop rounded-xl border-2 border-green-200 bg-green-50/60 p-5 dark:border-green-900 dark:bg-green-950/40">
      <p className="font-semibold text-green-900 dark:text-green-200">{headline}</p>
      {rest.filter(Boolean).map((line, i) => (
        <p key={i} className="mt-2 text-sm leading-relaxed text-green-950/80 dark:text-green-100/80">
          {line}
        </p>
      ))}
      <button
        type="button"
        onClick={onContinue}
        className="mt-4 inline-flex items-center rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-800"
      >
        {continueLabel}
      </button>
    </section>
  );
}
