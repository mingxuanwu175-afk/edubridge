"use client";

import { useEffect, useReducer, useState } from "react";
import type { Scene } from "@/lib/explain-script";
import { initialPlayer, playerReducer } from "@/lib/explain-player";
import type { UiCopy } from "@/lib/types";
import styles from "./ReadingStudio.module.css";

interface Props {
  copy: UiCopy["explain"];
  script: Scene[];
}

const reducedNow = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function PlayerIcon({ kind }: { kind: "play" | "pause" | "back" | "next" | "restart" | "close" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {kind === "play" && <path d="m9 5 10 7-10 7V5Z" />}
      {kind === "pause" && <path d="M8 5v14M16 5v14" />}
      {kind === "back" && <path d="m14 6-6 6 6 6" />}
      {kind === "next" && <path d="m10 6 6 6-6 6" />}
      {kind === "restart" && <><path d="M4 10a8 8 0 1 1 1 7" /><path d="M4 4v6h6" /></>}
      {kind === "close" && <path d="m6 6 12 12M6 18 18 6" />}
    </svg>
  );
}

/**
 * The walkthrough still opens explicitly and plays only this page's text. Its reducer,
 * timing and reduced-motion behavior are unchanged; no verdict or progress is presented.
 */
export function ExplainPlayer({ copy, script }: Props) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button type="button" className={styles.playerLauncher} aria-expanded={false} onClick={() => setOpen(true)}>
        <span className={styles.launcherIcon}><PlayerIcon kind="play" /></span>
        <span className={styles.launcherCopy}>
          <strong>{copy.player_open}</strong>
          <span>{copy.player_note}</span>
        </span>
      </button>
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
    <section role="region" aria-label={copy.player_region} className={styles.player}>
      <p className={styles.playerNote}>{copy.player_note}</p>
      {scene && <SceneView key={s.step} scene={scene} copy={copy} />}
      {s.ended && <p role="status" className={styles.playerStatus}>{copy.player_end}</p>}
      {s.reduced && <p className={styles.playerNote}>{copy.player_reduced}</p>}
      <div className={styles.playerControls}>
        {!s.reduced &&
          (s.playing ? (
            <button type="button" className="btn btn-secondary" onClick={() => dispatch({ type: "pause" })}>
              <PlayerIcon kind="pause" />{copy.player_pause}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => dispatch({ type: "play" })}>
              <PlayerIcon kind="play" />{copy.player_play}
            </button>
          ))}
        <button type="button" className="btn btn-secondary" disabled={s.step === 0} onClick={() => dispatch({ type: "back" })}>
          <PlayerIcon kind="back" />{copy.player_back}
        </button>
        <button type="button" className="btn btn-secondary" disabled={last && s.ended} onClick={() => dispatch({ type: "next" })}>
          {copy.player_next}<PlayerIcon kind="next" />
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => dispatch({ type: "restart" })}>
          <PlayerIcon kind="restart" />{copy.player_restart}
        </button>
        <button type="button" className={`btn btn-secondary ${styles.playerClose}`} onClick={onClose}>
          <PlayerIcon kind="close" />{copy.player_close}
        </button>
      </div>
    </section>
  );
}

function SceneView({ scene, copy }: { scene: Scene; copy: UiCopy["explain"] }) {
  return (
    <div className={`walk-fade ${styles.playerStage}`}>
      {scene.notChecked && <p className={styles.uncheckedBadge}>{copy.not_checked_tag}</p>}
      <h3 aria-live="polite" className={styles.sceneHeading}>{scene.heading}</h3>
      {scene.kind === "term" && (
        <dl className={styles.sceneText}>
          <dt className={styles.sceneTerm}>{scene.term}</dt>
          <dd>{scene.def}</dd>
        </dl>
      )}
      {scene.kind === "closing" && <p className={styles.sceneText}>{scene.text}</p>}
      {scene.kind === "pitfall" && <p className={styles.sceneTerm}>{scene.title}</p>}
      {scene.kind === "intro" && <p className={styles.sceneText}>{scene.text}</p>}
      {scene.kind === "item" && (
        <div className={styles.sceneItem}>
          <ol className={styles.sceneContents}>
            {scene.titles.map((t, i) => (
              <li key={t} aria-current={i === scene.current ? "step" : undefined}>
                {t}
              </li>
            ))}
          </ol>
          <p className={styles.sceneText}>{scene.body}</p>
        </div>
      )}
      {scene.kind === "pitfall" &&
        (scene.parts ? (
          <div className={styles.sceneText}>
            <p>
              {scene.parts.lead}
              <span className={scene.beat === 2 ? "walk-strike" : ""}>{scene.parts.quote}</span>
            </p>
            {scene.beat === 2 && (
              <>
                <p className={`walk-stamp ${styles.sceneStamp}`}>{scene.stamp}</p>
                <p>{scene.parts.reason}</p>
              </>
            )}
          </div>
        ) : (
          <p className={styles.sceneText}>{scene.whole}</p>
        ))}
    </div>
  );
}
