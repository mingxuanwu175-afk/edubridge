import { describe, expect, it } from "vitest";
import { labelOnlyCell } from "@/lib/label-only";
import { getUiCopy } from "@/content/registry";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DeltaStrip } from "@/components/DeltaStrip";
import { TeacherSummaryBlock } from "@/components/TeacherSummaryBlock";
import { layoutDisplay } from "@/lib/pptx-layout/display";

/**
 * Fix round (architect's order of 2026-11-27, R35-R53). Each pin was red on the code before
 * its change; each has a control that stands.
 */

const SHAPES = ["Primary", "一手"];

describe("R53: tabs at a line's ends are blank space, as spaces are", () => {
  it("a heading cell with trailing tabs on its own line is not a label-only cell", () => {
    expect(labelOnlyCell("Primary Research\t\t\nI will interview five classmates.", SHAPES)).toBe(false);
    expect(labelOnlyCell("\tPrimary\t\nI will measure ten desks.", SHAPES)).toBe(false);
  });
  it("control: a table row with the label in a cell still matches", () => {
    expect(labelOnlyCell("How heavy does the base need to be?\tPrimary\tHigh", SHAPES)).toBe(true);
    expect(labelOnlyCell("Q\tPrimary\t\t", SHAPES)).toBe(true);
  });
  it("control: the heading with spaces, as before, does not match", () => {
    expect(labelOnlyCell("Primary Research   \nI will interview five classmates.", SHAPES)).toBe(false);
  });
});

describe("slides: one slide is singular in English, Chinese unchanged", () => {
  const en = getUiCopy("en").input.pptx.layout;
  const zh = getUiCopy("zh").input.pptx.layout;
  const fonts = (slides: number[]) => [{ id: "many_fonts" as const, latin: 5, ea: 0, fonts: [{ font: "Arial", slides }] }];
  const colours = (slides: number[]) => [{ id: "many_colours" as const, count: 7, colours: [{ hex: "#112233", slides }] }];
  const pics = (n: number) => [{ id: "picture_no_title" as const, slides: Array.from({ length: n }, (_, i) => ({ slide: i + 1 })) }];
  it("one slide: 'slide 6'", () => {
    expect(layoutDisplay(fonts([6]), en, "en")[0].items[0].text).toBe("Arial: slide 6");
    expect(layoutDisplay(colours([6]), en, "en")[0].items[0].text).toBe("#112233: slide 6");
  });
  it("several slides: 'slides 6, 7', as before", () => {
    expect(layoutDisplay(fonts([6, 7]), en, "en")[0].items[0].text).toBe("Arial: slides 6, 7");
    expect(layoutDisplay(colours([6, 7]), en, "en")[0].items[0].text).toBe("#112233: slides 6, 7");
  });
  it("one more slide past the list: 'and 1 more slide'; two: 'and 2 more slides'", () => {
    expect(layoutDisplay(pics(11), en, "en")[0].items.at(-1)!.text).toBe("and 1 more slide");
    expect(layoutDisplay(pics(12), en, "en")[0].items.at(-1)!.text).toBe("and 2 more slides");
  });
  it("Chinese reads as before", () => {
    expect(layoutDisplay(fonts([6]), zh, "zh")[0].items[0].text).toBe("Arial：第 6 页");
    expect(layoutDisplay(pics(11), zh, "zh")[0].items.at(-1)!.text).toBe("另外还有 1 页");
  });
});

describe("R35: the strip's separators come from the copy, the words unchanged", () => {
  const props = (lang: "en" | "zh") => {
    const c = getUiCopy(lang).checklist;
    return { template: c.delta_line_template, newlyPrefix: c.delta_newly_complete_prefix, downgradedPrefix: c.delta_downgraded_prefix, newlyComplete: ["A", "B"], downgraded: ["C", "D"], remaining: "R" };
  };
  it("a separator from the copy is the one drawn", () => {
    const html = renderToStaticMarkup(createElement(DeltaStrip, { ...props("en"), nameSeparator: " | ", remainingLine: " ~ {remaining}" }));
    expect(html).toContain("A | B");
    expect(html).toContain("C | D");
    expect(html).toContain("~ R");
    expect(html).not.toContain("·");
  });
  for (const lang of ["en", "zh"] as const) {
    it(`${lang}: the copy's own separators draw what was drawn before`, () => {
      const c = getUiCopy(lang).checklist;
      const html = renderToStaticMarkup(createElement(DeltaStrip, { ...props(lang), nameSeparator: c.delta_name_separator, remainingLine: c.delta_remaining_line_template }));
      const text = html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "");
      const before = renderToStaticMarkup(createElement(DeltaStrip, props(lang))).replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "");
      expect(text).toBe(before);
      expect(text).toContain("A · B");
      expect(text).toContain(" · R");
    });
  }
});

describe("R38: the teacher block's Chinese-answer line judges the draft without the answers already in it", () => {
  // test text only; three Chinese answers inserted into a short English draft pull it under "mostly English"
  const ZH = ["我会去问五个同学他们的书桌有多高", "我要量一量教室里十张书桌的高度", "我会读两家网店里台灯的评价"];
  const DRAFT_EN =
    "Research plan. I will measure five desks in my classroom with a tape measure to find out how high they are. " +
    "I will read reviews of desk lamps on two online shops to find out how bright they are and what buyers complain about. " +
    "First the measuring, then the reviews, because the size decides everything else.";
  const draft = [DRAFT_EN, ...ZH].join(" ");
  const REMINDER = "REMINDER-LINE";
  const block = (listed?: readonly string[]) =>
    renderToStaticMarkup(
      createElement(TeacherSummaryBlock, {
        data: {
          heading: "H",
          line: null,
          checkYourself: "C",
          items: [{ id: "t1", label: "L", mark: "blue_tick", markLabel: "M", answers: ZH.map((text, i) => ({ text, span: null, key: String(i) })) }],
        } as never,
        insertLabel: "I",
        insertedNote: "N",
        copyLabel: "Y",
        copyNote: () => "",
        englishReminder: REMINDER,
        draftValue: draft,
        insertedKeys: [],
        disabled: false,
        onInsert: () => {},
        onCopy: () => {},
        ...(listed ? { listedAnswers: listed } : {}),
      })
    );
  it("three inserted Chinese answers: the line shows under each, as on the official side (V10)", () => {
    expect(block(ZH).split(REMINDER).length - 1).toBe(3);
  });
  it("control: a draft that is really Chinese shows no line", () => {
    const zhDraft = renderToStaticMarkup(createElement(TeacherSummaryBlock, {
      data: { heading: "H", line: null, checkYourself: "C", items: [{ id: "t1", label: "L", mark: "blue_tick", markLabel: "M", answers: [{ text: ZH[0], span: null, key: "0" }] }] } as never,
      insertLabel: "I", insertedNote: "N", copyLabel: "Y", copyNote: () => "", englishReminder: REMINDER,
      draftValue: "我的研究计划。我会去图书馆查书，还会问同学。" + ZH[0], insertedKeys: [], disabled: false, onInsert: () => {}, onCopy: () => {}, listedAnswers: [ZH[0]],
    } as never));
    expect(zhDraft).not.toContain(REMINDER);
  });
});

describe("R50: the crash screen's button reloads and keeps the session; clearing is a second button, only on a repeat crash", () => {
  type El = { type: unknown; props: { onClick?: () => void; children?: unknown } };
  const buttons = (node: unknown): El[] => {
    if (node === null || typeof node !== "object") return [];
    if (Array.isArray(node)) return node.flatMap(buttons);
    const el = node as El;
    return [...(el.type === "button" ? [el] : []), ...buttons(el.props?.children)];
  };
  function world() {
    const store = new Map<string, string>();
    const ss = {
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
    };
    let reloads = 0;
    (globalThis as Record<string, unknown>).sessionStorage = ss;
    (globalThis as Record<string, unknown>).window = { location: { reload: () => void reloads++ } };
    store.set("edubridge.quickcheck.v4", '{"draft":"my draft"}');
    store.set("edubridge.selection.v1", '{"school":"x"}');
    return { store, reloads: () => reloads };
  }
  const props = { title: "T", body: "B", bodyRepeat: "BR", restartLabel: "R", clearLabel: "C", children: null };
  async function crashed(ready = true): Promise<{ render: () => unknown; mount: () => void; restored: () => void; catchIt: () => void }> {
    const { ErrorBoundary } = await import("@/components/ErrorBoundary");
    const b = new ErrorBoundary({ ...props, ready } as never) as unknown as {
      state: { crashed: boolean };
      props: Record<string, unknown>;
      render: () => unknown;
      componentDidMount?: () => void;
      componentDidUpdate?: () => void;
      componentDidCatch: (e: unknown) => void;
    };
    return {
      render: () => b.render(),
      mount: () => b.componentDidMount?.(),
      restored: () => {
        b.props = { ...b.props, ready: true };
        b.componentDidUpdate?.();
      },
      catchIt: () => {
        b.state = { ...b.state, crashed: true };
        const err = console.error;
        console.error = () => {};
        b.componentDidCatch(new Error("x"));
        console.error = err;
      },
    };
  }
  it("first crash: one button; pressing it reloads and the session is still there", async () => {
    const w = world();
    const b = await crashed();
    b.catchIt();
    const bs = buttons(b.render());
    expect(bs).toHaveLength(1);
    bs[0].props.onClick!();
    expect(w.reloads()).toBe(1);
    expect(w.store.get("edubridge.quickcheck.v4")).toBe('{"draft":"my draft"}');
    expect(w.store.get("edubridge.selection.v1")).toBe('{"school":"x"}');
  });
  it("a crash again right after the reload: both buttons; the second clears, then reloads", async () => {
    const w = world();
    (await crashed()).catchIt(); // the first load crashed
    const again = await crashed(); // the reloaded page crashes before it mounts
    again.catchIt();
    again.mount();
    const bs = buttons(again.render());
    expect(bs).toHaveLength(2);
    bs[1].props.onClick!();
    expect(w.store.has("edubridge.quickcheck.v4")).toBe(false);
    expect(w.reloads()).toBe(1);
  });
  it("a reload that mounts clears the mark, so a later crash is a first crash again", async () => {
    world();
    (await crashed()).catchIt();
    const ok = await crashed();
    ok.mount(); // mounted fine
    const later = await crashed();
    later.catchIt();
    expect(buttons(later.render())).toHaveLength(1);
  });
});

describe("R50: the session is restored after the first mount, so a corrupt snapshot crashes a mounted page", () => {
  it("mounted, not yet restored, then the restore crashes: still a repeat crash, both buttons", async () => {
    const store = new Map<string, string>([["edubridge.crashed.v1", "1"]]);
    (globalThis as Record<string, unknown>).sessionStorage = {
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    const { ErrorBoundary } = await import("@/components/ErrorBoundary");
    const props = { title: "T", body: "B", bodyRepeat: "BR", restartLabel: "R", clearLabel: "C", children: null, ready: false };
    const b = new ErrorBoundary(props as never) as unknown as { state: { crashed: boolean }; render: () => { props: { children: unknown } }; componentDidMount: () => void; componentDidCatch: (e: unknown) => void };
    b.componentDidMount(); // the page mounts before its session is restored
    expect(store.has("edubridge.crashed.v1")).toBe(true);
    b.state = { crashed: true }; // the restore renders and breaks
    const err = console.error;
    console.error = () => {};
    b.componentDidCatch(new Error("x"));
    console.error = err;
    expect(JSON.stringify(b.render(), (_k, v) => (typeof v === "function" ? "fn" : v))).toContain('"BR"');
  });
});
