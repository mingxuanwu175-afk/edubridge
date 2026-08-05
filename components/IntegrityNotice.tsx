interface Props {
  title: string;
  body: string;
  positioning: string;
}

// Rendered at the Quick Scan entry point. Never removed (red line 4).
export function IntegrityNotice({ title, body, positioning }: Props) {
  return (
    <aside className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm dark:border-neutral-800 dark:bg-neutral-900">
      <p className="font-medium text-neutral-900 dark:text-neutral-100">{title}</p>
      <p className="mt-1 leading-relaxed text-neutral-600 dark:text-neutral-400">{body}</p>
      <p className="mt-1 text-neutral-500 dark:text-neutral-500">{positioning}</p>
    </aside>
  );
}
