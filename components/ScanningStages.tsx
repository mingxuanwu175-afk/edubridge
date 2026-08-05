"use client";

import { useEffect, useState } from "react";

interface Props {
  stages: [string, string, string];
}

/**
 * Perceived progress instead of token streaming (R7.1): 0ms "reading" →
 * 400ms "checking" → "preparing" until the result lands and unmounts this.
 */
export function ScanningStages({ stages }: Props) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 400);
    const t2 = setTimeout(() => setStage(2), 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="py-10" role="status" aria-live="polite">
      {stages.map((label, i) => (
        <p
          key={label}
          className={`flex items-center gap-2 py-1 text-sm transition-opacity duration-300 ${
            i <= stage ? "opacity-100" : "opacity-0"
          } ${i === stage ? "text-neutral-900 dark:text-neutral-100" : "text-neutral-400"}`}
        >
          {i === stage ? (
            <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          ) : (
            <span className="inline-block h-3.5 w-3.5 text-center text-xs leading-none text-green-600">✓</span>
          )}
          {label}
        </p>
      ))}
    </div>
  );
}
