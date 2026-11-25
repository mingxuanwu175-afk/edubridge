import { NextResponse } from "next/server";
import { getContentPack, getUiCopy } from "@/content/registry";
import { AnalyzeRequestSchema } from "@/lib/types";
import { runQuickScan } from "@/lib/pipeline";
import { buildScanViewModel } from "@/lib/viewmodel";
import { inputCharLimit, truncateInput } from "@/lib/limits";
import { SERVER_DEADLINE_MS } from "@/lib/request-timing";
import { checkImages } from "@/lib/image-check";

export const maxDuration = 60;
export const runtime = "nodejs";

/**
 * Quick Scan endpoint. Business failures never 500 — the pipeline degrades and
 * still answers 200 (TECH_SPEC §3). Only malformed requests get 400.
 *
 * MOCK_MODE note (★1 ruling): only the exact env value "1" forces mock; the
 * production value "0" runs the real pipeline. ?mock=1 rides the request flag.
 */
export async function POST(req: Request) {
  // fix round 3: the deadline counts from here, so the reply — degraded if the
  // model was too slow — is sent before the platform's cap (lib/request-timing.ts)
  const started = Date.now();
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

  // F11: pictures only to a board that takes them, and only as the browser prepares them
  // (lib/image-check.ts). A request with no pictures passes untouched.
  if (!checkImages(pack.criterion, parsed.data.images).ok) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  // A2 fix round 2, L1: the board's own cap (A2: 20,000; A1: the site-wide 4,000)
  const { text } = truncateInput(parsed.data.text, inputCharLimit(pack.criterion));
  // The judgment itself is language-blind; only the rendered strings differ.
  // We run the pipeline ONCE and assemble both view models from that single
  // result, so the two languages can never disagree about a verdict (W1).
  const result = await runQuickScan({
    pack,
    text,
    knownStatuses: parsed.data.knownStatuses ?? {},
    previousAssessments: parsed.data.previousAssessments,
    mockRequested: parsed.data.mock === true,
    lang: parsed.data.lang ?? "en",
    deadline: started + SERVER_DEADLINE_MS,
    ...(parsed.data.images ? { images: parsed.data.images } : {}),
  });
  const views = {
    en: buildScanViewModel(pack, getUiCopy("en"), result, "en", parsed.data.questionHistory, text),
    zh: buildScanViewModel(pack, getUiCopy("zh"), result, "zh", parsed.data.questionHistory, text),
  };

  return NextResponse.json({ result, views });
}
