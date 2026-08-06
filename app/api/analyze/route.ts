import { NextResponse } from "next/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { AnalyzeRequestSchema } from "@/lib/types";
import { runQuickScan } from "@/lib/pipeline";
import { buildScanViewModel } from "@/lib/viewmodel";
import { truncateInput } from "@/lib/limits";

export const maxDuration = 30;
export const runtime = "nodejs";

/**
 * Quick Scan endpoint. Business failures never 500 — the pipeline degrades and
 * still answers 200 (TECH_SPEC §3). Only malformed requests get 400.
 *
 * MOCK_MODE note (★1 ruling): only the exact env value "1" forces mock; the
 * production value "0" runs the real pipeline. ?mock=1 rides the request flag.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const pack = getContentPack(parsed.data.criterionId);
  if (!pack) {
    return NextResponse.json({ error: "unknown criterion" }, { status: 400 });
  }

  const lang = parsed.data.lang ?? "en";
  const { text } = truncateInput(parsed.data.text);
  const result = await runQuickScan({
    pack,
    text,
    knownStatuses: parsed.data.knownStatuses ?? {},
    previousAssessments: parsed.data.previousAssessments,
    mockRequested: parsed.data.mock === true,
    lang,
  });
  const view = buildScanViewModel(
    pack,
    getUiCopy(lang),
    result,
    lang,
    parsed.data.questionHistory
  );

  return NextResponse.json({ result, view });
}
