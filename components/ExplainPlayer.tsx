"use client";

import { useEffect, useReducer, useState } from "react";
import type { Scene } from "@/lib/explain-script";
import { initialPlayer, playerReducer } from "@/lib/explain-player";
import type { UiCopy } from "@/lib/types";

interface Props {
  copy: UiCopy["explain"];
  script: Scene[];
}

const reducedNow = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * F20 the explain walkthrough (design §3, the order v1). Closed until the button is pressed,
 * so the page is unchanged for a student who never opens it. It plays this page's own text,
 * one scene at a time; it reads no draft and calls no route. No tick, no green, no count and
 * no progress bar: nothing on it looks like a checker's verdict. Under reduced motion it never
 * moves on its own, and nothing slides or fades.
 */
export function ExplainPlayer({ copy, script }: Props) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <div className="mt-6">
        <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>
          {copy.player_open}
        </button>
      </div>
    );
  return <Player copy={copy} script={script} onClose={() => setOpen(false)} />;
}

function Player({ copy, script, onClose }: Props & { onClose: () => void }) {
  const [s, dispatch] = useReducer(playerReducer, undefined, () => initialPlayer(script.length, reducedNow()));
  const scene = script[s.step];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => dispatch({ type: "setReduced", reduced: mq.matches });
    mq.addEventListener("change", onChange);
    const onVis = () => {
      if (document.hidden) dispatch({ type: "hidden" });
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", onChange);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (!s.playing || !scene) return;
    const t = setTimeout(() => dispatch({ type: "tick" }), scene.ms);
    return () => clearTimeout(t);
  }, [s.playing, s.step, scene]);

  const last = s.step >= script.length - 1;
  return (
    <section role="region" aria-label={copy.player_region} className="card mt-6 p-4 sm:p-5">
      <p className="text-sm leading-relaxed text-muted">{copy.player_note}</p>
      {scene && <SceneView key={s.step} scene={scene} copy={copy} />}
      {s.ended && (
        <p role="status" className="mt-3 text-sm font-bold text-ink">
          {copy.player_end}
        </p>
      )}
      {s.reduced && <p className="mt-3 text-sm leading-relaxed text-muted">{copy.player_reduced}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {!s.reduced &&
          (s.playing ? (
            <button type="button" className="btn btn-secondary" onClick={() => dispatch({ type: "pause" })}>
              {copy.player_pause}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => dispatch({ type: "play" })}>
              {copy.player_play}
            </button>
          ))}
        <button type="button" className="btn btn-secondary" disabled={s.step === 0} onClick={() => dispatch({ type: "back" })}>
          {copy.player_back}
        </button>
        <button type="button" className="btn btn-secondary" disabled={last && s.ended} onClick={() => dispatch({ type: "next" })}>
          {copy.player_next}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => dispatch({ type: "restart" })}>
          {copy.player_restart}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          {copy.player_close}
        </button>
      </div>
    </section>
  );
}

function SceneView({ scene, copy }: { scene: Scene; copy: UiCopy["explain"] }) {
  return (
    <div className="walk-fade relative mt-3 min-h-48 rounded-2xl bg-field p-4 sm:p-5">
      {scene.notChecked && (
        <p className="mb-2 inline-block rounded-lg bg-card px-2 py-1 text-sm font-bold text-muted sm:float-right sm:mb-0 sm:ml-3">{copy.not_checked_tag}</p>
      )}
      {/* the scene's heading is read out when the scene changes */}
      <h3 aria-live="polite" className="text-lg font-black text-ink">
        {scene.heading}
      </h3>
      {scene.kind === "term" && (
        <dl className="mt-2">
          <dt className="font-extrabold text-ink">{scene.term}</dt>
          <dd className="mt-1 text-base leading-relaxed text-ink">{scene.def}</dd>
        </dl>
      )}
      {scene.kind === "closing" && <p className="mt-2 text-base leading-relaxed text-ink">{scene.text}</p>}
      {scene.kind === "pitfall" && <p className="mt-1 font-extrabold text-ink">{scene.title}</p>}
      {scene.kind === "intro" && <p className="mt-2 text-base leading-relaxed text-ink">{scene.text}</p>}
      {scene.kind === "item" && (
        <div className="mt-3 flex flex-col gap-4 sm:flex-row">
          <ol className="flex shrink-0 flex-col gap-1 sm:w-48">
            {scene.titles.map((t, i) => (
              <li key={t} className={`border-l-4 pl-2.5 text-sm ${i === scene.current ? "border-ink font-black text-ink" : "border-transparent text-muted"}`}>
                {t}
              </li>
            ))}
          </ol>
          <p className="text-base leading-relaxed text-ink">{scene.body}</p>
        </div>
      )}
      {scene.kind === "pitfall" &&
        (scene.parts ? (
          <div className="mt-3">
            <p className="text-base leading-relaxed text-ink">
              {scene.parts.lead}
              <span className={scene.beat === 2 ? "walk-strike" : ""}>{scene.parts.quote}</span>
            </p>
            {scene.beat === 2 && (
              <>
                <p className="walk-stamp mt-3 inline-block -rotate-3 rounded-lg border-[3px] border-danger-ink px-3 py-1 text-base font-black text-danger-ink">{scene.stamp}</p>
                <p className="mt-3 text-base leading-relaxed text-ink">{scene.parts.reason}</p>
              </>
            )}
          </div>
        ) : (
          <p className="mt-3 text-base leading-relaxed text-ink">{scene.whole}</p>
        ))}
    </div>
  );
}
