import { describe, expect, it } from "vitest";
import { getUiCopy } from "@/content/registry";

/**
 * A2 fix round 2, V6 (R24): the footer said the session is gone when the tab
 * is closed, but the browser's "reopen closed tab" and "duplicate tab" both
 * bring it back (it lives in sessionStorage, hooks/useQuickCheck.ts). The line
 * now says only where it is kept. Shared by both boards.
 */
describe("the footer's session line (A2 fix round 2, V6)", () => {
  it("does not say the session is gone when the tab closes", () => {
    const en = getUiCopy("en").footer.session_note;
    const zh = getUiCopy("zh").footer.session_note;
    expect(en.toLowerCase()).not.toContain("gone");
    expect(zh).not.toContain("关闭即消失");
    expect(en).toContain("in this browser");
    expect(zh).toContain("这个浏览器");
  });
});
