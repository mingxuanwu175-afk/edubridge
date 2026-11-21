import { NextResponse } from "next/server";
import { PortfolioSortRequestSchema, type PortfolioSortResponse } from "@/lib/types";
import { isMockForced } from "@/lib/env";
import { allUncertain, runPortfolioSort } from "@/lib/ai/portfolio-sort";

export const maxDuration = 30;
export const runtime = "nodejs";

/**
 * Which strand each unlabelled page of a whole portfolio belongs to. Called by the
 * portfolio page only for the pages its own heading rules could not place, and only
 * with their first few lines. Not a judgment: nothing here reaches a scan, an answer
 * or any board's cache, and the reply is only a preselection the student sees and can
 * change. Nothing of the request is logged, cached or stored.
 *
 * Malformed requests (more than 120 units, a unit over 600 characters, wrong fields)
 * answer 400. A business failure answers 200 with state "unavailable". Mock mode makes
 * no call and answers "uncertain" for every unit.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const parsed = PortfolioSortRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const { units } = parsed.data;
  if (isMockForced() || parsed.data.mock === true) {
    const reply: PortfolioSortResponse = { state: "ok", results: allUncertain(units) };
    return NextResponse.json(reply);
  }
  const reply: PortfolioSortResponse = await runPortfolioSort({ units, signal: req.signal });
  return NextResponse.json(reply);
}
