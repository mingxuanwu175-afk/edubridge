import { afterEach, expect, it, vi } from "vitest";
import { focusTourLauncher, closeTourHelp, TOUR_HELP_EVENT } from "@/components/TourLaunch";

afterEach(() => vi.unstubAllGlobals());

// Only the DOM surface used by the focus helper. closest includes self and
// walks ancestors; inert keeps layout rects, while hidden removes them.
class FocusElement {
  focus = vi.fn();
  constructor(readonly attributes: Record<string, string> = {}, readonly parentElement: FocusElement | null = null) {}
  closest(selectors: string): FocusElement | null {
    const alternatives = selectors.split(",").map(selector => {
      const match = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(selector.trim());
      if (!match) throw new Error(`Unsupported focus-fixture selector: ${selector}`);
      return { name: match[1], value: match[2] };
    });
    if (alternatives.some(({ name, value }) => Object.hasOwn(this.attributes, name) && (value === undefined || this.attributes[name] === value))) return this;
    return this.parentElement?.closest(selectors) ?? null;
  }
  getClientRects() { return this.closest("[hidden]") ? [] : [{}]; }
}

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
  const hidden = new FocusElement({}, new FocusElement({ hidden: "" }));
  focusTourLauncher(hidden as unknown as HTMLElement);
  expect(hidden.focus).not.toHaveBeenCalled();
  expect(querySelector).toHaveBeenCalledWith("[data-tour-help-toggle]");
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
});

it("a still-visible launcher remains the focus destination, without opening a menu or changing a session", () => {
  const entry = new FocusElement({}, new FocusElement({ "data-ui-open": "true" }));
  vi.stubGlobal("document", { querySelector: () => { throw new Error("Visible entry should be used directly"); } });
  focusTourLauncher(entry as unknown as HTMLElement);
  expect(entry.focus).toHaveBeenCalledWith({ preventScroll: true });
});

it.each<{ state: string; attributes: Record<string, string> }>([
  { state: "inert ancestor with layout still present", attributes: { inert: "" } },
  { state: "pointer exit retained in layout but immediately inert", attributes: { "data-ui-open": "false", inert: "" } },
  { state: "help host that guide cleanup is about to close", attributes: { "data-help-panel": "", "data-ui-open": "true" } },
])("does not return focus into $state", ({ attributes }) => {
  const layer = new FocusElement(attributes), entry = new FocusElement({}, layer), help = new FocusElement();
  const querySelector = vi.fn(() => help);
  vi.stubGlobal("document", { querySelector });
  expect(entry.getClientRects()).toHaveLength(1);
  expect(entry.closest("[inert], [data-help-panel]")).toBe(layer);
  if (attributes["data-ui-open"] === "false") expect(entry.closest('[data-ui-open="false"]')).toBe(layer);
  focusTourLauncher(entry as unknown as HTMLElement);
  expect(entry.focus).not.toHaveBeenCalled();
  expect(querySelector).toHaveBeenCalledWith("[data-tour-help-toggle]");
  expect(help.focus).toHaveBeenCalledWith({ preventScroll: true });
});

it("closest checks the element itself before the nearest matching ancestor", () => {
  const outer = new FocusElement({ inert: "" }), inner = new FocusElement({ "data-help-panel": "" }, outer);
  const entry = new FocusElement({ inert: "" }, inner);
  expect(entry.closest("[inert], [data-help-panel]")).toBe(entry);
  expect(new FocusElement({}, inner).closest("[inert], [data-help-panel]")).toBe(inner);
});
