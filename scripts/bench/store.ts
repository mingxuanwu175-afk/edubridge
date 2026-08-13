import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";

/**
 * Checkpointing for the bench — append after EVERY call, resume from what is
 * already on disk.
 *
 * Ordered after the DeepSeek round threw away roughly 25 minutes of completed
 * calls: the runner accumulated everything in memory and wrote once at the
 * end, so stopping it mid-run lost the lot. A measurement harness that can
 * only be interrupted destructively will eventually be interrupted.
 *
 * JSONL, not JSON: an append is one line and a crash mid-write costs one
 * record instead of the file.
 */

export interface Record_ {
  key: string;
  [k: string]: unknown;
}

export class BenchStore {
  private readonly path: string;
  private readonly done = new Set<string>();

  constructor(name: string) {
    mkdirSync("test/results", { recursive: true });
    this.path = `test/results/${name}.jsonl`;
    if (existsSync(this.path)) {
      for (const line of readFileSync(this.path, "utf8").split("\n")) {
        if (!line.trim()) continue;
        try {
          const rec = JSON.parse(line) as Record_ & { settled?: boolean };
          // Records written before `settled` existed are treated as settled —
          // correct, because every one of them carried data.
          if (rec.settled !== false) this.done.add(rec.key);
        } catch {
          // A truncated last line is the one thing JSONL costs; skip it.
        }
      }
    }
  }

  /**
   * Already SETTLED? Only a call that produced usable data counts.
   *
   * The first version marked every appended record as done, success or not, so
   * a run that hit a quota wall wrote 37 failures down as finished business and
   * a resume would have skipped them forever. That is the mirror image of the
   * defect that lost data the round before: both come from letting "we wrote
   * something down" stand in for "this call is settled". A 429 is not settled.
   */
  has(key: string): boolean {
    return this.done.has(key);
  }

  /**
   * `settled` is the caller's judgement about whether this record answers the
   * question. Unsettled records are still written — a failure shape is data —
   * but the key stays open so a later run retries it.
   */
  append(rec: Record_, settled = true): void {
    appendFileSync(this.path, JSON.stringify({ ...rec, settled }) + "\n", "utf8");
    if (settled) this.done.add(rec.key);
  }

  all(): Record_[] {
    if (!existsSync(this.path)) return [];
    return readFileSync(this.path, "utf8")
      .split("\n")
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l) as Record_);
  }

  get resumedFrom(): number {
    return this.done.size;
  }
}
