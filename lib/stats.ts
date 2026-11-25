import type { StoredUsageEvent } from "./types";

/**
 * The numbers read from the usage events (GET /api/stats). Pure. Days are Singapore days.
 * "Saw value early": of the browsers that got a first scan, those that, later in that same
 * session, sent an answer, opened the summary or opened another board.
 * "Stayed three minutes": of all sessions, those with at least three "active" events.
 */
const DAY_MS = 86_400_000;
const SG_OFFSET_MS = 8 * 3_600_000;

export interface Share {
  num: number;
  den: number;
  /** null when there is nothing to divide by */
  ratio: number | null;
}

export interface UsageStats {
  browsers: number;
  active7d: number;
  active14d: number;
  actedAfterFirstScan: Share;
  sessions3min: Share;
  /** browsers seen on three or more separate days within the last 14 */
  threeDaysIn14: number;
  boards: Record<string, { scan_done: number; answer_sent: number }>;
}

const share = (num: number, den: number): Share => ({ num, den, ratio: den ? num / den : null });

export function computeStats(events: readonly StoredUsageEvent[], now: number): UsageStats {
  const sorted = [...events].sort((a, b) => a.ts - b.ts);
  const browsers = new Set<string>();
  const week = new Set<string>();
  const fortnight = new Set<string>();
  const days = new Map<string, Set<number>>();
  const firstScan = new Map<string, { session: string; board: string | null; acted: boolean }>();
  const activeBySession = new Map<string, number>();
  const boards: UsageStats["boards"] = {};

  for (const e of sorted) {
    browsers.add(e.anon);
    if (e.ts >= now - 7 * DAY_MS) week.add(e.anon);
    if (e.ts >= now - 14 * DAY_MS) {
      fortnight.add(e.anon);
      const set = days.get(e.anon) ?? new Set<number>();
      set.add(Math.floor((e.ts + SG_OFFSET_MS) / DAY_MS));
      days.set(e.anon, set);
    }
    activeBySession.set(e.session, (activeBySession.get(e.session) ?? 0) + (e.event === "active" ? 1 : 0));

    const first = firstScan.get(e.anon);
    if (!first) {
      if (e.event === "scan_done") firstScan.set(e.anon, { session: e.session, board: e.board, acted: false });
    } else if (e.session === first.session) {
      const otherBoard = e.event === "visit" && e.board !== null && e.board !== first.board;
      if (e.event === "answer_sent" || e.event === "summary_open" || otherBoard) first.acted = true;
    }

    if (e.board && (e.event === "scan_done" || e.event === "answer_sent")) {
      const row = (boards[e.board] ??= { scan_done: 0, answer_sent: 0 });
      row[e.event] += 1;
    }
  }

  return {
    browsers: browsers.size,
    active7d: week.size,
    active14d: fortnight.size,
    actedAfterFirstScan: share([...firstScan.values()].filter((f) => f.acted).length, firstScan.size),
    sessions3min: share([...activeBySession.values()].filter((n) => n >= 3).length, activeBySession.size),
    threeDaysIn14: [...days.values()].filter((d) => d.size >= 3).length,
    boards,
  };
}
