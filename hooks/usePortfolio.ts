"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { loadSession, type Lang } from "@/hooks/useQuickCheck";
import { readPptx, type PptxError } from "@/lib/pptx";
import { applySort, partTexts, sortPayload, splitPaste, splitSlides, type SplitResult, type Unit } from "@/lib/portfolio-split";
import { partsReplacing, partsToRun, rowStatus, runPart, runPool, type RowStatus } from "@/lib/portfolio-run";
import { PORTFOLIO_CONCURRENCY, PORTFOLIO_SORT_CLIENT_TIMEOUT_MS } from "@/lib/request-timing";
import type { PortfolioChrome, PortfolioStrandVM } from "@/lib/portfolio-view";
import { LayoutResultSchema, type LayoutResult, type PortfolioSortResponse } from "@/lib/types";
import { track } from "@/lib/track";

/**
 * The whole-portfolio page's state (spec: portfolio_spec.md). Four screens: the entry, the
 * sort (only while the one model call is out), the preview where the student checks and
 * changes where each page went, and the run list. The portfolio's own state lives in this
 * browser's sessionStorage under one key and is cleared by "start over" without touching
 * any part's own session. A part's row is never stored here: it is read from that part's
 * session when drawn (lib/portfolio-run.ts rowStatus), so it is whatever that part says now.
 */

export type Screen = "entry" | "sorting" | "preview" | "results";
export type RunState = "queued" | "running" | "failed" | "done";

export const PORTFOLIO_KEY = "edubridge.portfolio.v1";
/**
 * Persona fix round 2026-12-04b, item 3: the last finished layout measurement of the deck in
 * this portfolio, under a key of its own. After the parts were checked the result was gone,
 * and once the page had been left and opened again there was not even a button (the file is
 * only ever in memory). It is in no request and in no part's session; "start over", another
 * file or pasted text clears it.
 */
export const PORTFOLIO_LAYOUT_KEY = "edubridge.portfolio.layout.v1";

/** What is kept of a layout measurement, read back through its schema; anything else is nothing. */
export function readLayoutResult(raw: string | null): LayoutResult | null {
  if (!raw) return null;
  try {
    const parsed = LayoutResultSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

interface Snapshot {
  screen: "preview" | "results";
  source: "pptx" | "paste";
  units: Unit[];
  selected: Record<string, string[]>;
  blank: number;
  images: number;
  sortFailed: boolean;
}

function readSnapshot(): Snapshot | null {
  try {
    const raw = sessionStorage.getItem(PORTFOLIO_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Snapshot;
    return Array.isArray(s.units) && s.units.length ? s : null;
  } catch {
    return null;
  }
}

export interface PartRow {
  strand: PortfolioStrandVM;
  status: RowStatus | RunState;
  /** "{satisfied} of {total}" figures read from the part's own session; null while there is none */
  progress: { satisfied: number; total: number } | null;
}

type Restorable = Omit<Snapshot, "screen"> & { screen: Screen };

const emptyState: Restorable = { screen: "entry", source: "pptx", units: [], selected: {}, blank: 0, images: 0, sortFailed: false };

type Act =
  | { type: "RESTORE"; snap: Snapshot }
  | { type: "PLACED"; source: "pptx" | "paste"; units: Unit[]; blank: number; images: number; sortFailed: boolean; screen: Screen }
  | { type: "UNITS"; units: Unit[]; sortFailed: boolean }
  | { type: "SCREEN"; screen: Screen }
  | { type: "SELECT"; id: string; index: number; strand: string }
  | { type: "ADD_PART"; id: string }
  | { type: "RESET" };

function baseOf(state: Restorable, id: string): string[] {
  return state.selected[id] ?? state.units.find((u) => u.id === id)?.selected ?? [];
}

function reduce(state: Restorable, a: Act): Restorable {
  switch (a.type) {
    case "RESTORE":
      return { ...a.snap };
    case "PLACED":
      return { screen: a.screen, source: a.source, units: a.units, selected: {}, blank: a.blank, images: a.images, sortFailed: a.sortFailed };
    case "UNITS":
      return { ...state, units: a.units, sortFailed: a.sortFailed, screen: "preview" };
    case "SCREEN":
      return { ...state, screen: a.screen };
    case "SELECT": {
      const next = [...baseOf(state, a.id)];
      if (a.strand === "") next.splice(a.index, 1);
      else next[a.index] = a.strand;
      return { ...state, selected: { ...state.selected, [a.id]: [...new Set(next)] } };
    }
    case "ADD_PART": {
      // a second box needs a first; the new one is empty until the student picks
      const base = baseOf(state, a.id);
      return { ...state, selected: { ...state.selected, [a.id]: base.length ? [...base, ""] : [""] } };
    }
    case "RESET":
      return emptyState;
  }
}

export function usePortfolio(chrome: PortfolioChrome, initialLang: Lang) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [state, dispatch] = useReducer(reduce, emptyState);
  const { screen, units, selected, blank, images, sortFailed } = state;
  const source = screen === "entry" ? null : state.source;
  const [error, setError] = useState<PptxError | null>(null);
  const [reading, setReading] = useState(false);
  // F15: the chosen .pptx, in memory only, for the layout check; never stored, never sent
  const [layoutFile, setLayoutFile] = useState<File | null>(null);
  // a reducer so the restore below may set it from an effect, as the snapshot is
  const [layoutResult, setLayoutResultState] = useReducer((_: LayoutResult | null, next: LayoutResult | null) => next, null);
  const setLayoutResult = useCallback((r: LayoutResult | null) => {
    setLayoutResultState(r);
    try {
      if (r) sessionStorage.setItem(PORTFOLIO_LAYOUT_KEY, JSON.stringify(r));
      else sessionStorage.removeItem(PORTFOLIO_LAYOUT_KEY);
    } catch {
      // storage unavailable: the result still shows while this page stays open
    }
  }, []);
  const [paste, setPaste] = useState("");
  const [runs, setRuns] = useState<Record<string, RunState>>({});
  // bumped when a part's session may have changed, so its row is read again
  const [tick, setTick] = useState(0);
  const restored = useRef(false);
  const generation = useRef(new AbortController());
  const pending = useRef(new Set<string>());
  const invalidate = useCallback(() => {
    generation.current.abort();
    generation.current = new AbortController();
    pending.current.clear();
    return generation.current.signal;
  }, []);
  useEffect(() => {
    const leave = () => { invalidate(); };
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [invalidate]);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const s = readSnapshot();
    if (s) dispatch({ type: "RESTORE", snap: s });
    try {
      // only with the portfolio it was measured for
      if (s?.source === "pptx") setLayoutResultState(readLayoutResult(sessionStorage.getItem(PORTFOLIO_LAYOUT_KEY)));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!restored.current || (screen !== "preview" && screen !== "results")) return;
    try {
      const snap: Snapshot = { screen, source: state.source, units, selected, blank, images, sortFailed };
      sessionStorage.setItem(PORTFOLIO_KEY, JSON.stringify(snap));
    } catch {
      // storage unavailable: the page still works for this visit
    }
  }, [screen, state.source, units, selected, blank, images, sortFailed]);

  const vocab = chrome.strands;
  const mock = () => new URLSearchParams(window.location.search).has("mock");

  /** Place what the heading rules left; the one model call, only when something is left. */
  const place = useCallback(async (result: SplitResult, from: "pptx" | "paste", signal: AbortSignal) => {
    const payload = sortPayload(result.units);
    const placed = { type: "PLACED" as const, source: from, blank: result.blank, images: result.images };
    if (payload.length === 0) {
      dispatch({ ...placed, units: result.units, sortFailed: false, screen: "preview" });
      return;
    }
    dispatch({ ...placed, units: result.units, sortFailed: false, screen: "sorting" });
    let answers: Record<string, string> | null = null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PORTFOLIO_SORT_CLIENT_TIMEOUT_MS);
    try {
      const res = await fetch("/api/portfolio-sort", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ units: payload, mock: mock() }),
        signal: AbortSignal.any([signal, controller.signal]),
      });
      if (res.ok) {
        const body = (await res.json()) as PortfolioSortResponse;
        if (body.state === "ok") answers = body.results;
      }
    } catch {
      // falls through to the manual choice below
    } finally {
      clearTimeout(timer);
    }
    if (signal.aborted) return;
    // a unit the model call could not place is for the student to place; a unit beyond the 120th was never sent
    const failed = answers === null || result.units.some((u) => u.needsAi && !(u.id in (answers ?? {})));
    dispatch({ type: "UNITS", units: applySort(result.units, answers), sortFailed: failed });
  }, []);

  const chooseFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const signal = invalidate();
      setError(null);
      setReading(true);
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const { unzip } = await import("fflate");
        const read = await readPptx(bytes, (data, opts) => new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files)))));
        if (signal.aborted) return;
        if (!read.ok) {
          setError(read.error);
          return;
        }
        setLayoutFile(file);
        setLayoutResult(null);
        const pages = read.slides.map((s) => ({ position: s.position, text: s.text, title: s.title, images: s.images, hidden: s.hidden }));
        await place(splitSlides(pages, vocab), "pptx", signal);
      } catch {
        if (!signal.aborted) setError("unreadable");
      } finally {
        if (!signal.aborted) setReading(false);
      }
    },
    [place, vocab, setLayoutResult, invalidate]
  );

  const sortPaste = useCallback(async () => {
    if (!paste.trim()) return;
    setError(null);
    setLayoutFile(null);
    setLayoutResult(null);
    setReading(false);
    await place(splitPaste(paste, vocab), "paste", invalidate());
  }, [paste, place, vocab, setLayoutResult, invalidate]);

  /** the student's choice for a page, or the sort's preselection where they made none */
  const selectionOf = useCallback((u: Unit) => selected[u.id] ?? u.selected, [selected]);
  const setSelection = useCallback((unitId: string, index: number, strand: string) => dispatch({ type: "SELECT", id: unitId, index, strand }), []);
  const addPart = useCallback((unitId: string) => dispatch({ type: "ADD_PART", id: unitId }), []);

  const effective = useMemo(() => Object.fromEntries(units.map((u) => [u.id, (selected[u.id] ?? u.selected).filter(Boolean)])), [units, selected]);
  const texts = useMemo(() => partTexts(units, effective), [units, effective]);
  const toRun = useMemo(() => partsToRun(vocab, texts), [vocab, texts]);

  const runOne = useCallback(
    async (strand: PortfolioStrandVM, signal: AbortSignal) => {
      if (signal.aborted || pending.current.has(strand.id)) return;
      pending.current.add(strand.id);
      setRuns((r) => ({ ...r, [strand.id]: "running" }));
      const outcome = await runPart({ strand, text: texts[strand.id], lang: initialLang, mock: mock(), signal });
      if (signal.aborted) return;
      pending.current.delete(strand.id);
      setRuns((r) => ({ ...r, [strand.id]: outcome === "done" ? "done" : "failed" }));
      setTick((t) => t + 1);
      return outcome;
    },
    [texts, initialLang]
  );

  const run = useCallback(async () => {
    const parts = partsToRun(vocab, texts);
    if (!parts.length) return;
    track("portfolio_run", null, parts.length);
    dispatch({ type: "SCREEN", screen: "results" });
    setRuns(Object.fromEntries(parts.map((p) => [p.id, "queued" as const])));
    const signal = invalidate();
    await runPool(parts.map((p) => () => runOne(p, signal)), PORTFOLIO_CONCURRENCY, signal);
  }, [vocab, texts, runOne, invalidate]);

  const retry = useCallback((id: string) => {
    const strand = vocab.find((s) => s.id === id);
    if (strand && texts[id]) void runOne(strand, generation.current.signal);
  }, [vocab, texts, runOne]);

  const startOver = useCallback(() => {
    invalidate();
    setReading(false);
    try {
      sessionStorage.removeItem(PORTFOLIO_KEY);
    } catch {
      // ignore
    }
    dispatch({ type: "RESET" });
    setRuns({});
    setPaste("");
    setError(null);
    setLayoutFile(null);
    setLayoutResult(null);
  }, [setLayoutResult, invalidate]);

  /** the parts that already hold a draft this run would replace: read from their own sessions, in the browser only */
  const replacing = useMemo(
    () => (typeof window === "undefined" ? [] : partsReplacing(toRun, texts, (id) => loadSession(id, initialLang)?.draft ?? null)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toRun, texts, initialLang, screen]
  );

  const rows: PartRow[] = useMemo(() => {
    void tick;
    if (typeof window === "undefined") return [];
    return toRun.map((strand) => {
      const live = runs[strand.id];
      const session = loadSession(strand.id, initialLang);
      const status: PartRow["status"] = live && live !== "done" ? live : rowStatus(session);
      const view = session?.views?.[session.lang];
      const progress = view ? { satisfied: Object.values(session!.statuses).filter((s) => s === "satisfied").length, total: view.totalCount } : null;
      return { strand, status, progress };
    });
  }, [toRun, runs, tick, initialLang]);

  return {
    lang,
    setLang,
    screen,
    setScreen: (screen: Screen) => {
      invalidate();
      setRuns({});
      dispatch({ type: "SCREEN", screen });
    },
    source,
    units,
    blank,
    images,
    sortFailed,
    error,
    reading,
    paste,
    setPaste,
    chooseFile,
    layoutFile,
    layoutResult,
    setLayoutResult,
    sortPaste,
    selectionOf,
    setSelection,
    addPart,
    texts,
    toRun,
    replacing,
    run,
    retry,
    rows,
    runs,
    startOver,
  };
}
