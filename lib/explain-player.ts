/**
 * F20 the walkthrough player's state (design §7), a pure reducer. Under reduced motion the
 * steps never change on their own: play does nothing, and only Next and Back move.
 */

export interface PlayerState {
  step: number;
  /** how many scenes there are; fixed for a page */
  count: number;
  playing: boolean;
  ended: boolean;
  reduced: boolean;
}

export type PlayerAction =
  | { type: "play" }
  | { type: "pause" }
  | { type: "next" }
  | { type: "back" }
  | { type: "restart" }
  /** a scene's time ran out while playing */
  | { type: "tick" }
  /** the page was hidden: stop, so nothing moves while nobody is looking */
  | { type: "hidden" }
  | { type: "setReduced"; reduced: boolean };

export const initialPlayer = (count: number, reduced: boolean): PlayerState => ({ step: 0, count, playing: !reduced && count > 0, ended: false, reduced });

export function playerReducer(s: PlayerState, a: PlayerAction): PlayerState {
  const last = Math.max(0, s.count - 1);
  switch (a.type) {
    case "play":
      if (s.reduced || s.count === 0) return s;
      // from the end, play starts again from the first scene
      return s.ended ? { ...s, step: 0, ended: false, playing: true } : { ...s, playing: true };
    case "pause":
      return { ...s, playing: false };
    case "next":
      // a manual step stops the automatic one: the student sets the pace
      if (s.step >= last) return { ...s, playing: false, ended: true };
      return { ...s, step: s.step + 1, playing: false };
    case "back":
      return { ...s, step: Math.max(0, s.step - 1), playing: false, ended: false };
    case "restart":
      return { ...s, step: 0, ended: false, playing: !s.reduced };
    case "tick":
      if (!s.playing) return s;
      if (s.step >= last) return { ...s, playing: false, ended: true };
      return { ...s, step: s.step + 1 };
    case "hidden":
      return { ...s, playing: false };
    case "setReduced":
      return { ...s, reduced: a.reduced, playing: a.reduced ? false : s.playing };
  }
}
