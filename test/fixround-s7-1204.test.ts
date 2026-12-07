import { describe, expect, it } from "vitest";
import { getContentPack, getUiCopy, listCriterionIds, type ContentPack } from "@/content/registry";
import { mergeVerdicts } from "@/lib/merge";
import { runRules } from "@/lib/rules/engine";
import type { AiVerdict } from "@/lib/ai/schema";
import { buildChrome } from "@/lib/chrome";
import { CRASH_MARK_KEY, ErrorBoundary } from "@/components/ErrorBoundary";
import { QuickCheckScreen } from "@/components/QuickCheckScreen";
import { layoutDisplay } from "@/lib/pptx-layout/display";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EvidenceLine } from "@/components/EvidenceLine";

/**
 * Fix round "section 7 close-out" (architect's order v1, 2026-12-04). Each pin was red on the
 * code before its change; each has a control that stands. Exam text only.
 */

const en = getUiCopy("en");
const zh = getUiCopy("zh");

function storage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  (globalThis as Record<string, unknown>).sessionStorage = {
    get length() { return store.size; },
    key: (i: number) => [...store.keys()][i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
  };
  return store;
}
type El = { type: unknown; props: Record<string, unknown> & { children?: unknown } };
const texts = (node: unknown): string[] => {
  if (typeof node === "string") return [node];
  if (node === null || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as El).props?.children);
};

describe("1: an error in QuickCheckScreen's own body lands on the crash screen, not a white page", () => {
  const pack = getContentPack("A1")!;
  const props = { criterionId: "A1", contentVersion: "v", lang: "en" as const, chrome: { en: buildChrome(pack, "en"), zh: buildChrome(pack, "zh") } };

  it("the exported screen is a boundary around the screen's body, with the crash copy of the page's language", () => {
    // hook-free on purpose: the boundary must sit outside every hook of the body
    const el = (QuickCheckScreen as unknown as (p: typeof props) => El)(props);
    expect(el.type).toBe(ErrorBoundary);
    expect(el.props.title).toBe(en.errors.title);
    expect(el.props.body).toBe(en.errors.body);
    expect(el.props.bodyRepeat).toBe(en.errors.body_repeat);
    expect(el.props.restartLabel).toBe(en.errors.restart_button);
    expect(el.props.clearLabel).toBe(en.errors.clear_button);
    expect(typeof el.props.children).toBe("function");
    const zhEl = (QuickCheckScreen as unknown as (p: unknown) => El)({ ...props, lang: "zh" });
    expect(zhEl.props.body).toBe(zh.errors.body);
  });

  const boundary = (store: Map<string, string>) => {
    void store;
    let ready: (() => void) | null = null;
    const b = new ErrorBoundary({ title: "T", body: "B", bodyRepeat: "BR", restartLabel: "R", clearLabel: "C", children: (r: () => void) => ((ready = r), "CHILD") } as never) as unknown as {
      state: { crashed: boolean };
      render: () => unknown;
      componentDidMount: () => void;
      componentDidCatch: (e: unknown) => void;
    };
    const crash = () => {
      b.state = { crashed: true };
      const err = console.error;
      console.error = () => {};
      b.componentDidCatch(new Error("x"));
      console.error = err;
    };
    return { b, crash, ready: () => ready!() };
  };

  it("the body throws: the crash screen shows, and the saved draft is still in storage", () => {
    const store = storage({ "edubridge.quickcheck.v4": '{"draft":"my exam draft"}' });
    const { b, crash } = boundary(store);
    expect(b.render()).toBe("CHILD");
    b.componentDidMount();
    crash();
    expect(texts(b.render())).toEqual(expect.arrayContaining(["T", "B", "R"]));
    expect(store.get("edubridge.quickcheck.v4")).toBe('{"draft":"my exam draft"}');
    expect(store.get(CRASH_MARK_KEY)).toBe("1");
  });
  it("a boundary whose child says when it is ready keeps the mark until then: a crash while restoring is a repeat crash", () => {
    const store = storage({ [CRASH_MARK_KEY]: "1" });
    const { b, crash } = boundary(store);
    b.render();
    b.componentDidMount(); // mounted; the body has not rendered its restored session yet
    expect(store.has(CRASH_MARK_KEY)).toBe(true);
    crash();
    expect(texts(b.render())).toEqual(expect.arrayContaining(["BR", "C"]));
  });
  it("control: once the body says it rendered its restored session, the mark comes off", () => {
    const store = storage({ [CRASH_MARK_KEY]: "1" });
    const { b, ready, crash } = boundary(store);
    b.render();
    b.componentDidMount();
    ready();
    expect(store.has(CRASH_MARK_KEY)).toBe(false);
    crash();
    expect(texts(b.render())).toEqual(expect.arrayContaining(["B"]));
    expect(texts(b.render())).not.toContain("BR");
  });
});

describe("2: a font or colour used on more than five slides says how many more", () => {
  const L = { en: en.input.pptx.layout, zh: zh.input.pptx.layout };
  const fonts = (slides: number[]) => [{ id: "many_fonts" as const, latin: 5, ea: 0, fonts: [{ font: "Arial", slides }] }];
  const colours = (slides: number[]) => [{ id: "many_colours" as const, count: 7, colours: [{ hex: "#112233", slides }] }];
  it("seven slides: five listed, then 'and 2 more slides'", () => {
    expect(layoutDisplay(fonts([1, 2, 3, 4, 5, 6, 7]), L.en, "en")[0].items[0].text).toBe("Arial: slides 1, 2, 3, 4, 5, and 2 more slides");
    expect(layoutDisplay(colours([1, 2, 3, 4, 5, 6, 7]), L.en, "en")[0].items[0].text).toBe("#112233: slides 1, 2, 3, 4, 5, and 2 more slides");
    expect(layoutDisplay(fonts([1, 2, 3, 4, 5, 6, 7]), L.zh, "zh")[0].items[0].text).toBe("Arial：第 1、2、3、4、5 页，另外还有 2 页");
  });
  it("six slides: 'and 1 more slide'", () => {
    expect(layoutDisplay(fonts([1, 2, 3, 4, 5, 6]), L.en, "en")[0].items[0].text).toBe("Arial: slides 1, 2, 3, 4, 5, and 1 more slide");
  });
  it("control: five or fewer read as before", () => {
    expect(layoutDisplay(fonts([1, 2, 3, 4, 5]), L.en, "en")[0].items[0].text).toBe("Arial: slides 1, 2, 3, 4, 5");
    expect(layoutDisplay(fonts([6]), L.en, "en")[0].items[0].text).toBe("Arial: slide 6");
    expect(layoutDisplay(colours([6, 7]), L.zh, "zh")[0].items[0].text).toBe("#112233：第 6、7 页");
  });
});

describe("3: the quote marks come from the copy, the characters unchanged", () => {
  it("a mark template from the copy is the one drawn", () => {
    const html = renderToStaticMarkup(createElement(EvidenceLine, { template: "{label} {quote}", label: "L:", quote: "ask five", markClassName: "m", quoteTemplate: "<<{quote}>>" } as never));
    expect(html).toBe('L: <mark class="m">&lt;&lt;ask five&gt;&gt;</mark>');
  });
  for (const [lang, ui] of [["en", en], ["zh", zh]] as const) {
    it(`${lang}: the copy's own template draws what was drawn before`, () => {
      expect(ui.checklist.quote_template).toBe("“{quote}”");
      const base = { template: ui.checklist.evidence_line_template, label: "L:", quote: "ask five", markClassName: "m" };
      expect(renderToStaticMarkup(createElement(EvidenceLine, { ...base, quoteTemplate: ui.checklist.quote_template } as never))).toBe(renderToStaticMarkup(createElement(EvidenceLine, base)));
    });
  }
  it("control: a quote that brings its own marks is not wrapped again", () => {
    const html = renderToStaticMarkup(createElement(EvidenceLine, { template: "{label} {quote}", label: "L:", quote: "“ask five”", markClassName: "m", quoteTemplate: "“{quote}”" } as never));
    expect(html).toBe('L: <mark class="m">“ask five”</mark>');
  });
  it("no curly quote is left written in the three components", async () => {
    const { readFileSync } = await import("node:fs");
    for (const f of ["components/EvidenceLine.tsx", "components/StructureMap.tsx", "components/ExpressionPanel.tsx"]) {
      const code = readFileSync(f, "utf8").split(String.fromCharCode(10)).filter((l) => !/^\s*(\*|\/\/|\/\*)/.test(l)).join(" ");
      expect(code, f).not.toMatch(/[“”]/);
    }
  });
});

describe("15 (R22): a satisfied with no quote at all has its own cause and its own sentence", () => {
  const cell = (p: ContentPack, text: string, target: string, span: string | null) => {
    const ai = {
      criterion_id: p.criterion.criterion_id,
      verdicts: p.criterion.checkpoints.map((c) => ({
        checkpoint_id: c.id,
        verdict: c.id === target ? "satisfied" : "missing",
        evidence_span: c.id === target ? span : null,
        reason_code: null,
        layer1_agreement: true,
        frame_link: "unclear" as const,
        sub_elements: Object.fromEntries((c.sub_elements ?? []).map((s) => [s.id, c.id === target ? ("present" as const) : ("absent" as const)])),
      })),
      satisfied: [],
      uncertain: [],
      missing: [],
      evidence_role: "unclear",
      project_frame: { user_span: null, problem_span: null },
      priority_checkpoint_id: null,
      next_question_id: null,
    } as unknown as AiVerdict;
    const r = mergeVerdicts({ pack: p, rules: runRules(p.criterion, text), ai, studentText: text, knownStatuses: {} });
    return r.assessments.find((a) => a.pointId === target)!;
  };
  const TEXT =
    "Exam draft. My user is Mei, a Grade 9 violin student who practises every evening in her bedroom. Her music stand is too low, so after twenty minutes her neck hurts and she stops early. I watched her practise on three evenings and each time she bent forward to read the music.";
  const A1 = getContentPack("A1")!;

  it("no quote (null, or only blanks): not confirmed, cause quote_missing", () => {
    for (const span of [null, "", "   "]) {
      const row = cell(A1, TEXT, "persona", span);
      expect(row.status).toBe("uncertain");
      expect(row.cause).toBe("quote_missing");
    }
  });
  it("control: a quote that is not in the text keeps span_verification_failed", () => {
    const row = cell(A1, TEXT, "persona", "My user is Tom, a Grade 7 drummer.");
    expect(row.status).toBe("uncertain");
    expect(row.cause).toBe("span_verification_failed");
  });
  it("control: a quote found in the text confirms, with no cause", () => {
    const row = cell(A1, TEXT, "persona", "My user is Mei, a Grade 9 violin student");
    expect(row.status).toBe("satisfied");
    expect(row.cause ?? null).toBeNull();
  });
  it("every live board says the new sentence for it, in both languages, and it presumes no quote", () => {
    for (const id of listCriterionIds()) {
      const fb = getContentPack(id)!.feedback.rationale;
      expect(fb.en.by_cause?.["*.quote_missing"], id).toBe("The check said this is there but didn't quote a sentence from your draft, so it isn't confirmed yet.");
      expect(fb.zh.by_cause?.["*.quote_missing"], id).toBe("检查时说这一格写到了，但没指出是草稿里的哪一句，所以还不算确认。");
    }
  });
  it("the row's sentence is that one (A1 and A2), not the 'quoted sentence wasn't found' one", () => {
    for (const id of ["A1", "A2"]) {
      const p = getContentPack(id)!;
      const target = p.criterion.checkpoints[0].id;
      const none = cell(p, TEXT, target, null);
      expect(none.cause, id).toBe("quote_missing");
      expect(none.rationaleKey, id).toBe("by_cause.*.quote_missing");
    }
  });
});

describe("1: the session is saved only after the restore has rendered", () => {
  // The hook's effects cannot run without a browser here; the behaviour was walked in the real
  // page (ledger). This holds the guard itself: a save keyed on the ref wrote the empty initial
  // state over the stored snapshot in the pass that started the restore, and a restored render
  // that then threw left the draft gone under a screen saying it was still there.
  it("the save effect waits for sessionChecked, not for the restore having started", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("hooks/useQuickCheck.ts", "utf8");
    expect(src).toMatch(/if \(sessionChecked\) saveSession\(state, criterionId, initial\.scope\);/);
    expect(src).not.toMatch(/if \(restored\.current\) saveSession\(/);
  });
});
