import { describe, expect, it } from "vitest";
import { initialPlayer, playerReducer, type PlayerAction, type PlayerState } from "@/lib/explain-player";

/** F20 (design §7.1): the walkthrough player's reducer. */

const run = (s: PlayerState, ...a: PlayerAction[]) => a.reduce(playerReducer, s);

describe("the walkthrough player", () => {
  it("plays on its own, one scene a tick, and stops at the end", () => {
    const s = initialPlayer(3, false);
    expect(s).toMatchObject({ step: 0, playing: true, ended: false });
    expect(run(s, { type: "tick" }).step).toBe(1);
    expect(run(s, { type: "tick" }, { type: "tick" }, { type: "tick" })).toMatchObject({ step: 2, playing: false, ended: true });
  });
  it("Next and Back stop the automatic play and never leave the script", () => {
    const s = initialPlayer(3, false);
    expect(run(s, { type: "next" })).toMatchObject({ step: 1, playing: false });
    expect(run(s, { type: "back" })).toMatchObject({ step: 0, playing: false });
    expect(run(s, { type: "next" }, { type: "next" }, { type: "next" }, { type: "next" })).toMatchObject({ step: 2, ended: true });
    expect(run(s, { type: "pause" }, { type: "tick" }).step).toBe(0);
  });
  it("under reduced motion nothing moves on its own and play does nothing", () => {
    const s = initialPlayer(3, true);
    expect(s.playing).toBe(false);
    expect(run(s, { type: "play" }).playing).toBe(false);
    expect(run(s, { type: "restart" }).playing).toBe(false);
    expect(run(initialPlayer(3, false), { type: "setReduced", reduced: true }).playing).toBe(false);
    expect(run(s, { type: "next" }).step).toBe(1);
  });
  it("hidden pauses; restart goes back to the first scene; play after the end starts again", () => {
    const s = initialPlayer(3, false);
    expect(run(s, { type: "hidden" }).playing).toBe(false);
    expect(run(s, { type: "next" }, { type: "next" }, { type: "restart" })).toMatchObject({ step: 0, playing: true, ended: false });
    expect(run(s, { type: "tick" }, { type: "tick" }, { type: "tick" }, { type: "play" })).toMatchObject({ step: 0, playing: true, ended: false });
  });
});
