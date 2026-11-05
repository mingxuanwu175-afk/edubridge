/**
 * The client scan cache's key (fix round 2, item 4).
 *
 * The client replays a stored response for an identical request, so the key
 * was the request body alone. The body does not carry the server's content
 * version, so after a deploy that bumped content_version the same tab kept
 * replaying a response judged by the old pack. The version the page was
 * rendered with now joins the key: a version change is a miss, and the stale
 * entries age out of the cache.
 *
 * What this does NOT cover: content_version is bumped for judgment changes
 * (the lexicon, 2026-08-07 and 2026-09-23), never for copy, and bumping it for
 * copy would cost more than it saves — carry (lib/carry.ts) requires it to
 * match, so every open session would lose its answer-earned marks on the next
 * scan. A copy-only deploy can therefore still replay a response worded by the
 * old copy, for an identical request, until the entry ages out (six entries).
 *
 * The version travels as an opaque string the server page passes down; the
 * client still never reads criterion content (architecture invariant 1).
 *
 * A2 fix round 2, L: a board's own cap joins the key when it declares one. The
 * body carries the whole draft but not the cap, and the cap moved without a
 * version bump, so a tab open across that deploy would otherwise replay a scan
 * that read 4,000 characters under a page saying 20,000. A board with no cap of
 * its own keeps the key it always had, so A1's replays are untouched.
 */
export function scanCacheKey(contentVersion: string, body: unknown, charLimit?: number): string {
  return JSON.stringify(charLimit === undefined ? { contentVersion, body } : { contentVersion, charLimit, body });
}

/**
 * A2 fix round 3, R51: a degraded reply is never stored. It says the model could
 * not be reached and tells the student to scan again, so replaying it for the
 * same text would make that advice false for as long as the tab stays open.
 */
export function mayCacheScan(response: { result: { degraded: boolean } }): boolean {
  return !response.result.degraded;
}
