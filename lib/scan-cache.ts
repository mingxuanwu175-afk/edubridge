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
 */
export function scanCacheKey(contentVersion: string, body: unknown): string {
  return JSON.stringify({ contentVersion, body });
}
