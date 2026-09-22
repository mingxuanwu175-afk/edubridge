"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  stages: [string, string, string];
}

/**
 * Perceived progress instead of token streaming (R7.1).
 *
 * 修三 (persona test, 2026-08-10). Two independent testers read the wait as a
 * hang — "是不是卡住了", "转了两轮我没耐心". Neither complained about the
 * LENGTH. What was missing was evidence of life: the three lines finished
 * revealing after 1.4s and then nothing on screen changed for the remaining
 * ten-odd seconds.
 *
 * So the reveal is paced to the scan rather than to an animation: each line
 * waits its turn, spins while it is the live one, and gets a real tick when
 * the next one starts. Nothing here changes how long a scan takes or what it
 * asks for — the only thing being fixed is whether the student can tell it is
 * still working.
 */
export function ScanningStages({ stages }: Props) {
  const [stage, setStage] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // F8: two persona testers pressed scan with the button at the bottom of a
  // phone screen and saw nothing happen — the stages were below the fold.
  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest" });
  }, []);

  useEffect(() => {
    // Paced across a real scan (typically 8-15s) rather than across 1.4s.
    const t1 = setTimeout(() => setStage(1), 2500);
    const t2 = setTimeout(() => setStage(2), 6000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div ref={box} className="py-10" role="status" aria-live="polite">
      {stages.map((label, i) => {
        const done = i < stage;
        const live = i === stage;
        return (
          <p
            key={label}
            className={`flex items-center gap-2 py-1 text-sm transition-all duration-300 ${
              live
                ? "text-neutral-900 dark:text-neutral-100"
                : done
                  ? "text-neutral-500"
                  : "text-neutral-300 dark:text-neutral-600"
            }`}
          >
            {done ? (
              <span className="inline-block h-3.5 w-3.5 text-center text-xs leading-none text-green-600">
                ✓
              </span>
            ) : live ? (
              <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            ) : (
              // Not started: a placeholder that holds the line's position, so
              // the list does not jump when its turn comes.
              <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-neutral-200 dark:border-neutral-700" />
            )}
            {label}
          </p>
        );
      })}
    </div>
  );
}
