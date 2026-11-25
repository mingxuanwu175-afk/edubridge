import { Redis } from "@upstash/redis";
import { StoredUsageEventSchema, type StoredUsageEvent } from "./types";

/**
 * SERVER ONLY: where usage events are kept, one Redis list per day, each expiring 180 days
 * after its last write. Without the two connection variables there is no store, nothing is
 * written and the site behaves as before.
 *
 * The database is shared with another project, so the token here belongs to an ACL user
 * that may only RPUSH, EXPIRE and LRANGE keys under "edubridge:". Only the two variables
 * below are read: never the integration's own full-access pair (KV_*, UPSTASH_*).
 */
export const KEEP_DAYS = 180;
const KEEP_SECONDS = KEEP_DAYS * 86_400;
const DAY_MS = 86_400_000;

export const dayKey = (ts: number) => `edubridge:events:${new Date(ts).toISOString().slice(0, 10)}`;

export function usageRedis(): Redis | null {
  const url = process.env.EDUBRIDGE_REDIS_REST_URL;
  const token = process.env.EDUBRIDGE_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token, retry: false });
}

export async function saveUsageEvent(redis: Redis, event: StoredUsageEvent): Promise<void> {
  const key = dayKey(event.ts);
  await redis.pipeline().rpush(key, event).expire(key, KEEP_SECONDS).exec();
}

/** Every stored event of the kept days; an entry that does not fit the schema is skipped. */
export async function readUsageEvents(redis: Redis, now: number): Promise<StoredUsageEvent[]> {
  const batch = redis.pipeline();
  for (let i = 0; i <= KEEP_DAYS; i++) batch.lrange(dayKey(now - i * DAY_MS), 0, -1);
  const lists = (await batch.exec()) as unknown[];
  return lists.flatMap((list) =>
    (Array.isArray(list) ? list : []).flatMap((item) => {
      const parsed = StoredUsageEventSchema.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    })
  );
}
