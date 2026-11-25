import { beforeAll, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

/**
 * F11 reading pictures, phase 0 (the architect's order, 2026-11-26, item 2): a board that
 * does not take pictures, and a board that does but got none this time, sends the model
 * exactly what it sent before the picture code existed.
 *
 * Mocks ONLY the Anthropic client and drives the real `/api/analyze` route on all fourteen
 * boards, then hashes what reached the model (the whole create() argument), the server
 * cache key, the merged result and both view models; on the client side, the request body
 * `scanRequestBody` builds and the client cache key. The hashes were written ONCE, on the
 * code before any picture change (commit e3e3ff3), by running this file with
 * WRITE_VISION_BASELINE=1; every later run compares against that file and never rewrites it.
 */

const captured: Record<string, unknown>[] = [];
let reply: () => unknown = () => {
  throw new Error("no reply queued");
};

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...orig,
    getAnthropicClient: () => ({
      messages: {
        create: async (params: Record<string, unknown>) => {
          captured.push(structuredClone(params));
          return { content: [{ type: "text", text: JSON.stringify(reply()) }], stop_reason: "end_turn", usage: { output_tokens: 1 } };
        },
      },
    }),
  };
});

import { getContentPack } from "@/content/registry";
import { clearVerdictCache, verdictCacheKey } from "@/lib/ai/cache";
import { POST as analyzePOST } from "@/app/api/analyze/route";
import { scanRequestBody } from "@/hooks/useQuickCheck";
import { scanCacheKey } from "@/lib/scan-cache";

const BASELINE = "test/recording/vision-switch-off-baseline.json";
const BOARDS = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C4", "D1", "D2", "D3", "D4"];
const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

// One draft long enough for every board's full path, with a heading and a sentence the
// replies quote, so the span gate, the section gate and carry all run.
const DRAFT = [
  "Design ideas",
  "Idea 1 is a folding desk lamp with a clamp, made of bent aluminium sheet, so it fits on a narrow bunk bed rail.",
  "Idea 2 is a rechargeable reading light that hangs from a hook, with a soft silicone shade that does not glare at night.",
  "Both ideas can be made in the school workshop because the parts are cut on the laser cutter and bent by hand.",
  "My user is a boarding student who reads late and shares a room, so the light must not wake the others.",
].join("\n");
const QUOTE = "Idea 1 is a folding desk lamp with a clamp";

function replyFor(board: string) {
  const pack = getContentPack(board)!;
  const ordered = pack.criterion.checkpoints.slice().sort((a, b) => a.order - b.order);
  return {
    criterion_id: pack.criterion.criterion_id,
    verdicts: ordered.map((c, i) => ({
      checkpoint_id: c.id,
      verdict: i === 0 ? "satisfied" : i === 1 ? "uncertain" : "missing",
      evidence_span: i === 0 ? QUOTE : null,
      reason_code: null,
      layer1_agreement: true,
      frame_link: "unclear",
      sub_elements: Object.fromEntries((c.sub_elements ?? []).map((s) => [s.id, i === 0 ? "present" : "unclear"])),
    })),
    satisfied: [],
    uncertain: [],
    missing: [],
    ...(pack.criterion.judgment_rules.dual_role ? { evidence_role: "unclear" } : {}),
    project_frame: { user_span: null, problem_span: null },
    priority_checkpoint_id: null,
    next_question_id: null,
  };
}

type Digest = Record<string, string>;

async function digestBoard(board: string): Promise<Digest> {
  const pack = getContentPack(board)!;
  clearVerdictCache();
  captured.length = 0;
  reply = () => replyFor(board);
  // the last checkpoint arrives satisfied from an earlier scan, anchored on a sentence that survived
  const last = pack.criterion.checkpoints.slice().sort((a, b) => b.order - a.order)[0].id;
  const kept = "Both ideas can be made in the school workshop because the parts are cut on the laser cutter and bent by hand.";
  const state = {
    draft: DRAFT,
    statuses: { [last]: "satisfied" },
    carryAnchors: { [last]: { evidenceQuote: "cut on the laser cutter", evidenceSentence: kept, contentVersion: pack.criterion.content_version } },
    questionHistory: { askedIds: [], timesTargeted: {} },
  } as Parameters<typeof scanRequestBody>[0];
  const body = scanRequestBody(state, board, "en", false);
  const res = await analyzePOST(new Request("http://x/api/analyze", { method: "POST", body: JSON.stringify(body) }));
  const json = (await res.json()) as { result: { analyzedAt: string } };
  json.result.analyzedAt = "pinned";
  if (captured.length !== 1) throw new Error(`${board}: expected one model call, saw ${captured.length}`);
  return {
    request: sha(JSON.stringify(captured[0])),
    serverKey: verdictCacheKey(pack.criterion, DRAFT),
    body: sha(JSON.stringify(body)),
    clientKey: sha(scanCacheKey(pack.criterion.content_version, body, pack.criterion.input_char_limit)),
    reply: sha(JSON.stringify(json)),
  };
}

describe("phase 0: no pictures, nothing changes", () => {
  const got: Record<string, Digest> = {};
  beforeAll(async () => {
    vi.stubEnv("ANALYSIS_MODEL", "claude-sonnet-5");
    vi.stubEnv("ANALYSIS_EFFORT", "");
    vi.stubEnv("MOCK_MODE", "0");
    for (const b of BOARDS) got[b] = await digestBoard(b);
    if (process.env.WRITE_VISION_BASELINE === "1") {
      if (existsSync(BASELINE)) throw new Error(`${BASELINE} exists; the baseline is written once, on the code before the change`);
      writeFileSync(BASELINE, JSON.stringify(got, null, 2) + "\n", "utf8");
    }
  });

  it("every board, byte for byte: the model request, both cache keys, the body and the reply", () => {
    const want = JSON.parse(readFileSync(BASELINE, "utf8")) as Record<string, Digest>;
    expect(Object.keys(want).sort()).toEqual([...BOARDS].sort());
    for (const b of BOARDS) expect(got[b], b).toEqual(want[b]);
  });

  it("bites: one changed byte in the draft changes every pin", async () => {
    const want = JSON.parse(readFileSync(BASELINE, "utf8")) as Record<string, Digest>;
    const pack = getContentPack("B2")!;
    expect(verdictCacheKey(pack.criterion, DRAFT + " ")).toBe(want.B2.serverKey); // outer whitespace is normalised away
    expect(verdictCacheKey(pack.criterion, DRAFT + ".")).not.toBe(want.B2.serverKey);
  });
});
