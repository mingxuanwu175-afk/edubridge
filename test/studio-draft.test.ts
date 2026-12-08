import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialState } from "@/hooks/useQuickCheck";
import { clearStudioDraftBuffers, readStudioBuffer, reconcileStudioBuffer, studioBufferKey, studioResultsStale, studioSource, studioSourceMatches } from "@/lib/studio-draft";
import { pageLanguageHref } from "@/lib/ui-navigation";

function storage() {
  const data = new Map<string,string>();
  return { getItem: (key:string) => data.get(key) ?? null, setItem: (key:string,value:string) => { data.set(key,value); }, removeItem: (key:string) => { data.delete(key); }, key: (index:number) => [...data.keys()][index] ?? null, get length() { return data.size; } };
}
beforeEach(() => vi.stubGlobal("sessionStorage", storage()));
afterEach(() => vi.unstubAllGlobals());
const source = studioSource({ ...initialState, draft: "Original constructed draft", scanInput: { board: "fixture", text: "Original constructed draft", limit: 4000, version: "v1", hasImages: false, degraded: false } }, "v1");

describe("UI draft source binding", () => {
  it("restores local edits only onto their exact full source and version", () => {
    const buffer = { ...readStudioBuffer(null,source), text: "Unsubmitted local edits" };
    expect(readStudioBuffer(JSON.stringify(buffer),source)).toEqual(buffer);
    for (const changed of [{ ...source, draft: "Another session" }, { ...source, version: "v2" }, { ...source, scan: { ...source.scan!, text: "Another full scan input" } }]) {
      expect(readStudioBuffer(JSON.stringify(buffer),changed).text).toBe(changed.draft);
      expect(studioSourceMatches(source,changed)).toBe(false);
    }
    expect(readStudioBuffer("broken",source).text).toBe(source.draft);
  });
  it("checks the full scan input rather than a truncated prefix and keeps failed scans stale", () => {
    const full = "x".repeat(5000);
    const bound = { ...source, draft: full, scan: { ...source.scan!, text: full } };
    const clean = readStudioBuffer(null,bound);
    expect(studioResultsStale(clean,true)).toBe(false);
    expect(studioResultsStale({ ...clean, text: full + " changed tail" },true)).toBe(true);
    expect(studioResultsStale({ ...clean, retry: true },true)).toBe(true);
    expect(studioResultsStale({ ...clean, text: "Before any result" },false)).toBe(false);
  });
  it("follows accepted low-information source appends while preserving unrelated edits on rerender", () => {
    const clean = readStudioBuffer(null,source);
    const appended = { ...source, draft: source.draft + "\nConstructed starter answer" };
    expect(reconcileStudioBuffer(clean,appended).text).toBe(appended.draft);
    const dirty = { ...clean, text: "Local unsubmitted changes" };
    expect(reconcileStudioBuffer(dirty,source)).toBe(dirty);
    expect(reconcileStudioBuffer(dirty,appended).text).toBe(dirty.text);
  });
  it("clears only the requested UI scope/board, never ordinary work from tutorial cleanup", () => {
    const ordinary = studioBufferKey("fixture"), other = studioBufferKey("other"), practice = studioBufferKey("fixture","tutorial");
    for (const key of [ordinary,other,practice,"edubridge.quickcheck.v4","edubridge.selection.v1"]) sessionStorage.setItem(key,"protected bytes");
    clearStudioDraftBuffers("tutorial");
    expect(sessionStorage.getItem(practice)).toBeNull();
    for (const key of [ordinary,other,"edubridge.quickcheck.v4","edubridge.selection.v1"]) expect(sessionStorage.getItem(key)).toBe("protected bytes");
    clearStudioDraftBuffers(undefined,"fixture");
    expect(sessionStorage.getItem(ordinary)).toBeNull(); expect(sessionStorage.getItem(other)).toBe("protected bytes");
  });
});

describe("page language URLs", () => {
  it.each(["/","/tutorial","/portfolio","/explain","/explain/misconceptions","/peer"])("preserves the actual %s path, necessary parameters and complete browser-only fragment", path => {
    const hash = "#private-constructed-fragment%2Bwith%3Dbytes";
    expect(pageLanguageHref(path,"?board=fixture&focus=images&mock=1",hash,"zh")).toBe(`${path}?board=fixture&focus=images&lang=zh${hash}`);
    expect(pageLanguageHref(path,"?board=fixture&lang=zh",hash,"en")).toBe(`${path}?board=fixture${hash}`);
  });
});
