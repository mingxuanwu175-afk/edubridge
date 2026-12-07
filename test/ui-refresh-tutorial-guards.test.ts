import { afterEach, beforeEach, expect, it, vi } from "vitest";

const lifecycle = vi.hoisted(() => ({ effects: [] as Array<() => unknown>, state: null as unknown }));
vi.mock("react", () => ({
  useEffect: (effect: () => unknown) => { lifecycle.effects.push(effect); },
  useRef: (value: unknown) => ({ current: value }),
  useCallback: (fn: unknown) => fn,
  useMemo: (fn: () => unknown) => fn(),
  useReducer: () => [lifecycle.state, vi.fn()],
  useState: () => [true, vi.fn()],
  useSyncExternalStore: (_subscribe: unknown, read: () => unknown) => read(),
}));

import { initialState, SELECTION_KEY, useQuickCheck } from "@/hooks/useQuickCheck";
import { useTeacherSelection } from "@/hooks/useTeacherSelection";
import { useUsage } from "@/hooks/useUsage";

let values: Map<string, string>;
let read: ReturnType<typeof vi.fn>;
let write: ReturnType<typeof vi.fn>;
beforeEach(() => {
  values = new Map();
  read = vi.fn((key: string) => values.get(key) ?? null);
  write = vi.fn((key: string, value: string) => { values.set(key, value); });
  vi.stubGlobal("sessionStorage", { getItem: read, setItem: write, removeItem: vi.fn(), get length() { return values.size; }, key: (index: number) => [...values.keys()][index] ?? null });
  vi.stubGlobal("window", { location: { search: "?mock=1" } });
  lifecycle.effects = [];
  // Deliberately inject a restored teacher task: the guard must hold even with this bad input.
  lifecycle.state = { ...initialState, views: { en: { rows: [] }, zh: { rows: [] } }, teacher: { ...initialState.teacher, taskId: "constructed-task", scannedText: "Constructed text", status: "idle" } };
});
afterEach(() => vi.unstubAllGlobals());

it.each([{ scope: "tutorial" as const, expected: 0 }, { scope: undefined, expected: 1 }])("the actual teacher effect scope $scope makes $expected requests", async ({ scope, expected }) => {
  const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
  vi.stubGlobal("fetch", fetch);
  useQuickCheck("A1", { lang: "en", scope }, "1");
  for (const effect of lifecycle.effects) effect();
  await Promise.resolve();
  expect(fetch).toHaveBeenCalledTimes(expected); // the ordinary control really reaches the effect
});

it("the actual selection hook never reads or writes the normal selection when disabled", () => {
  values.set(SELECTION_KEY, "protected ordinary choice");
  const catalog = { schools: [], items: {}, answersOnly: [] };
  const tutorial = useTeacherSelection(catalog, false);
  tutorial.choose(null);
  tutorial.chooseNotListed();
  expect(read).not.toHaveBeenCalled();
  expect(write).not.toHaveBeenCalled();
  expect(values.get(SELECTION_KEY)).toBe("protected ordinary choice");
  useTeacherSelection(catalog);
  expect(read).toHaveBeenCalledWith(SELECTION_KEY);
});

it("tutorial visit/active effects exit before touching normal anonymous statistics", () => {
  const beacon = vi.fn();
  vi.stubGlobal("navigator", { sendBeacon: beacon });
  useUsage(1, "A1", false);
  for (const effect of lifecycle.effects) effect();
  expect(beacon).not.toHaveBeenCalled();
  expect(read).not.toHaveBeenCalled();
  expect(write).not.toHaveBeenCalled();
});
