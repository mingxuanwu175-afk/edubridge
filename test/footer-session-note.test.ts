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

  // A2 fix round 2, V12 (R41): the old first clause denied any server storage, but the
  // text goes to an AI and warm instances cache verdicts quoting it. The line now says
  // what happens, and the tool has no database (two readers searched, 2026-11-05).
  it("says the text goes to an AI and is not saved in a database, no longer that a server never holds it", () => {
    const en = getUiCopy("en").footer.session_note;
    const zh = getUiCopy("zh").footer.session_note;
    expect(en).toContain("sent to an AI");
    expect(en).toContain("doesn't save it in a database");
    expect(en.toLowerCase()).not.toContain("stored on a server");
    expect(zh).toContain("发给 AI 判断");
    expect(zh).toContain("不把它存进数据库");
    expect(zh).not.toContain("不会存储到任何服务器");
  });
});
