/**
 * At most `limit` hits per key in each window, counted in this server instance's memory
 * only: the key (an address) is never written anywhere.
 */
export function rateLimiter(limit: number, windowMs: number) {
  let start = 0;
  const seen = new Map<string, number>();
  return (key: string, now: number): boolean => {
    if (now - start >= windowMs) {
      start = now;
      seen.clear();
    }
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return n <= limit;
  };
}
