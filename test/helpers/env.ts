import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Minimal .env.local loader for test-side scripts (vitest does not load Next's
 * env files). Never overrides variables already present in the environment,
 * and never prints values.
 */
export function loadEnvLocal(): void {
  const file = join(process.cwd(), ".env.local");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const [, key, rawValue] = m;
    if (process.env[key] !== undefined) continue;
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (value) process.env[key] = value;
  }
}
