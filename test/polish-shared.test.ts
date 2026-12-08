import { afterEach, expect, it, vi } from "vitest";
import { focusTourLauncher, closeTourHelp, TOUR_HELP_EVENT } from "@/components/TourLaunch";

afterEach(() => vi.unstubAllGlobals());

it("a portal action sends its explicit close command and returns focus to the visible help control", () => {
  const dispatchEvent = vi.fn(), focus = vi.fn();
  vi.stubGlobal("window", { dispatchEvent });
  vi.stubGlobal("document", { querySelector: () => ({ focus }) });
  closeTourHelp();
  expect(dispatchEvent).toHaveBeenCalledTimes(1);
  expect(dispatchEvent.mock.calls[0][0]).toMatchObject({ type: TOUR_HELP_EVENT, detail: { open: false } });
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
});

it("closing a portal guide returns focus to its visible header trigger when its menu entry is hidden", () => {
  const focus = vi.fn();
  const querySelector = vi.fn(() => ({ focus }));
  vi.stubGlobal("document", { querySelector });
  const hidden = { getClientRects: () => [], focus: vi.fn() };
  focusTourLauncher(hidden as unknown as HTMLElement);
  expect(hidden.focus).not.toHaveBeenCalled();
  expect(querySelector).toHaveBeenCalledWith("[data-tour-help-toggle]");
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
});

it("a still-visible launcher remains the focus destination, without opening a menu or changing a session", () => {
  const focus = vi.fn();
  vi.stubGlobal("document", { querySelector: () => { throw new Error("Visible entry should be used directly"); } });
  focusTourLauncher({ getClientRects: () => [{}], focus } as unknown as HTMLElement);
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
});
