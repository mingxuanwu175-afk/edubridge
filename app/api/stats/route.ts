import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { computeStats } from "@/lib/stats";
import { readUsageEvents, usageRedis } from "@/lib/usage-store";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

const digest = (s: string) => createHash("sha256").update(s).digest();

/** A byte-order mark or stray whitespace around a pasted value is not part of the key. */
const clean = (s: string) => s.replace(/^﻿/, "").trim();

/** Both sides are hashed first, so the comparison is constant-length whatever was sent. */
function keyMatches(header: string | null, key: string): boolean {
  const sent = clean(header ?? "").replace(/^Bearer\s+/i, "");
  return timingSafeEqual(digest(clean(sent)), digest(clean(key)));
}

/**
 * The usage numbers, as JSON, for the product owner. The key travels in the Authorization
 * header only (never in the address). No key set, none sent or a wrong one: 404, as if
 * there were no such route.
 */
export async function GET(req: Request) {
  const key = process.env.STATS_KEY;
  const header = req.headers.get("authorization");
  if (!key || !clean(key) || !header || !/^\s*Bearer\s/i.test(header) || !keyMatches(header, key)) return new Response(null, { status: 404 });
  const redis = usageRedis();
  if (!redis) return NextResponse.json({ error: "no store" }, { status: 503 });
  try {
    const now = Date.now();
    return NextResponse.json(computeStats(await readUsageEvents(redis, now), now), { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "store unavailable" }, { status: 503 });
  }
}
