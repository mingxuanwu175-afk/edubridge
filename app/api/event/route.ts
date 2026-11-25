import { UsageEventSchema } from "@/lib/types";
import { rateLimiter } from "@/lib/rate-limit";
import { saveUsageEvent, usageRedis } from "@/lib/usage-store";

export const runtime = "nodejs";
export const maxDuration = 30;

const allow = rateLimiter(120, 60_000);
/** an honest event is under 200 bytes */
const MAX_BYTES = 600;

/**
 * One usage event. Always 204: a malformed or oversized event, one over the per-address
 * limit, a missing or failing store are all dropped without a word, because nothing on the
 * page may depend on this. The address is used for the limit only and is never stored; the
 * browser string is not read; nothing is logged.
 */
export async function POST(req: Request) {
  const done = () => new Response(null, { status: 204 });
  try {
    const redis = usageRedis();
    if (!redis) return done();
    const now = Date.now();
    const address = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (!allow(address, now)) return done();
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return done();
    const parsed = UsageEventSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return done();
    await saveUsageEvent(redis, { ...parsed.data, ts: now });
  } catch {
    // dropped
  }
  return done();
}
