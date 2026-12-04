import { describe, expect, it } from "vitest";
import { canPressLayout, initialLayout, layoutReducer, type LayoutState } from "@/lib/pptx-layout/state";
import type { LayoutFinding } from "@/lib/types";

/** F15 design §7 L10: the button's state, a pure reducer. */

const F: LayoutFinding[] = [{ id: "overlap", slides: [{ slide: 2 }] }];
const step = (s: LayoutState, ...actions: Parameters<typeof layoutReducer>[1][]) => actions.reduce(layoutReducer, s);

describe("L10: the layout button", () => {
  it("only a press runs; a result for that press is shown", () => {
    expect(initialLayout.kind).toBe("idle");
    const running = step(initialLayout, { type: "PRESS" });
    expect(running).toEqual({ kind: "running", seq: 1 });
    expect(step(running, { type: "RESULT", seq: 1, findings: F })).toEqual({ kind: "done", seq: 1, findings: F, contrastUnchecked: [] });
  });
  it("cannot be pressed again while it runs", () => {
    const running = step(initialLayout, { type: "PRESS" });
    expect(canPressLayout(running)).toBe(false);
    expect(step(running, { type: "PRESS" })).toBe(running);
    expect(canPressLayout(step(running, { type: "RESULT", seq: 1, findings: [] }))).toBe(true);
  });
  it("a different file drops the result and says so; before any result it stays as it was", () => {
    const done = step(initialLayout, { type: "PRESS" }, { type: "RESULT", seq: 1, findings: F });
    expect(step(done, { type: "FILE_CHANGED" }).kind).toBe("stale");
    expect(step(initialLayout, { type: "FILE_CHANGED" }).kind).toBe("idle");
  });
  it("a result from an earlier press or an earlier file is dropped", () => {
    const pressed = step(initialLayout, { type: "PRESS" }, { type: "FILE_CHANGED" }, { type: "PRESS" });
    expect(pressed).toEqual({ kind: "running", seq: 3 });
    expect(step(pressed, { type: "RESULT", seq: 1, findings: F })).toBe(pressed);
    // a result arriving after the file changed mid-run
    const midRun = step(initialLayout, { type: "PRESS" }, { type: "FILE_CHANGED" });
    expect(step(midRun, { type: "RESULT", seq: 1, findings: F }).kind).toBe("stale");
  });
  it("a file that cannot be read is unreadable, and can be pressed again", () => {
    const u = step(initialLayout, { type: "PRESS" }, { type: "RESULT", seq: 1, findings: null });
    expect(u.kind).toBe("unreadable");
    expect(canPressLayout(u)).toBe(true);
  });
});
