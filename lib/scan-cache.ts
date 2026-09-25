/**
 * The client scan cache's key (fix round 2, item 4).
 *
 * The client replays a stored response for an identical request, so the key
 * was the request body alone. The body does not carry the server's content
 * version, so after a deploy that changed the criterion or its copy — a new
 * content_version — the same tab kept replaying a response judged and worded
 * by the old pack. The version the page was rendered with now joins the key:
 * a version change is a miss, and the stale entries age out of the cache.
 *
 * The version travels as an opaque string the server page passes down; the
 * client still never reads criterion content (architecture invariant 1).
 */
export function scanCacheKey(contentVersion: string, body: unknown): string {
  return JSON.stringify({ contentVersion, body });
}
