import { NextResponse } from "next/server";
import { getContentPack } from "@/content/registry";
import { ExpressionRequestSchema, type ExpressionResponse } from "@/lib/types";
import { callExpression, mockExpressionAnchors } from "@/lib/ai/expression";
import { expressionFlags } from "@/lib/expression/gates";
import { tooShortForExpression } from "@/lib/expression/state";
import { isMockForced } from "@/lib/env";
import { rateLimiter } from "@/lib/rate-limit";
import { EXPRESSION_CHAR_LIMIT } from "@/lib/request-timing";

export const maxDuration = 30;
export const runtime = "nodejs";

/**
 * F14 the expression layer (design §4): where the draft may be hard to read, and why. Not a
 * judgment and wholly apart from one. The reply holds no string that renders (enums,
 * offsets, booleans, a checkpoint id). Business failures answer 200 with "unavailable";
 * only a malformed request gets 400. The log line holds numbers only, never a student's word.
 */

// 12 presses per address in 10 minutes, counted in this instance's memory; the address is never written down
const allow = rateLimiter(12, 10 * 60_000);

const reply = (r: ExpressionResponse) => NextResponse.json(r);

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const parsed = ExpressionRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const pack = getContentPack(parsed.data.criterionId);
  if (!pack) return NextResponse.json({ error: "unknown criterion" }, { status: 400 });

  const truncated = parsed.data.text.length > EXPRESSION_CHAR_LIMIT;
  const text = parsed.data.text.slice(0, EXPRESSION_CHAR_LIMIT);
  if (tooShortForExpression(text)) return reply({ state: "too_short", truncated, more: false, flags: [] });

  const address = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allow(address, Date.now())) return reply({ state: "rate_limited", truncated, more: false, flags: [] });

  // only this board's checkpoints; the host checks each quote's place itself
  const ids = new Set(pack.criterion.checkpoints.map((c) => c.id));
  const confirmed = parsed.data.confirmed.filter((c) => ids.has(c.pointId) && c.quote.trim().length > 0);

  const mock = isMockForced() || parsed.data.mock === true;
  const { anchors, info } = mock ? { anchors: mockExpressionAnchors(text), info: { cached: false, ms: 0 } } : await callExpression(text, { signal: req.signal });
  if (anchors === null) {
    console.warn(`[expression] unavailable ms=${info.ms}`);
    return reply({ state: "unavailable", truncated, more: false, flags: [] });
  }
  const { flags, more } = expressionFlags(text, anchors, confirmed);
  console.warn(
    `[expression] ${flags.length ? "marked" : "none"} flags=${flags.length} anchors=${anchors.length} cached=${info.cached} ms=${info.ms} in=${"inputTokens" in info ? info.inputTokens : "-"} out=${"outputTokens" in info ? info.outputTokens : "-"}`
  );
  return reply({ state: flags.length ? "marked" : "none", truncated, more, flags });
}
