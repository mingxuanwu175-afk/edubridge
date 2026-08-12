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
          this.done.add((JSON.parse(line) as Record_).key);
        } catch {
          // A truncated last line is the one thing JSONL costs; skip it.
        }
      }
    }
  }

  /** Already recorded? Then the call does not need making again. */
  has(key: string): boolean {
    return this.done.has(key);
  }

  append(rec: Record_): void {
    appendFileSync(this.path, JSON.stringify(rec) + "\n", "utf8");
    this.done.add(rec.key);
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
