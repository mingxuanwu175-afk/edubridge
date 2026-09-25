import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { scanCacheKey } from "@/lib/scan-cache";
import { getContentPack } from "@/content/registry";

/**
 * Fix round 2, item 4: the client scan cache is keyed on the server's content
 * version as well as the request body, so a deploy that changes the version
 * can never replay a response judged and worded by the old pack.
 */

const body = { criterionId: "A1", text: "a draft", knownStatuses: {}, previousAssessments: [], lang: "en", mock: false };

describe("scanCacheKey", () => {
  it("the same body under the same version is the same key", () => {
    expect(scanCacheKey("3", body)).toBe(scanCacheKey("3", { ...body }));
  });

  it("the same body under another version is a different key — a miss", () => {
    expect(scanCacheKey("3", body)).not.toBe(scanCacheKey("4", body));
  });

  it("another body under the same version is a different key", () => {
    expect(scanCacheKey("3", body)).not.toBe(scanCacheKey("3", { ...body, text: "another draft" }));
  });

  it("a key written before this change (the body alone) never matches a new one", () => {
    expect(scanCacheKey("3", body)).not.toBe(JSON.stringify(body));
  });
});

describe("the version reaches the key through the real chain", () => {
  // Source pins, as for the hook's timer (test/teacher-deadline.test.ts): the
  // hook runs only in a browser, so these read the three files that carry the
  // version from the pack to the key.
  const src = (p: string) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");

  it("the page passes the pack's content_version to the screen", () => {
    expect(src("app/page.tsx")).toMatch(/contentVersion=\{pack\.criterion\.content_version\}/);
    expect(getContentPack("A1")!.criterion.content_version).toMatch(/\S/);
  });

  it("the screen hands it to the hook", () => {
    expect(src("components/QuickCheckScreen.tsx")).toMatch(/useQuickCheck\(\s*criterionId,[\s\S]*?\},\s*contentVersion\s*\)/);
  });

  it("the hook keys the scan cache with it, and never with the body alone", () => {
    const hook = src("hooks/useQuickCheck.ts");
    expect(hook).toMatch(/const cacheKey = scanCacheKey\(contentVersion, body\);/);
    expect(hook).not.toMatch(/cacheKey = JSON\.stringify\(body\)/);
  });
});
