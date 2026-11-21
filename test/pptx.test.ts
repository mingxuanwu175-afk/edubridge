import { describe, expect, it } from "vitest";
import { strToU8, unzipSync, zipSync } from "fflate";
import { readPptx, tickedText, type Unzip } from "@/lib/pptx";
import { getContentPack, getUiCopy } from "@/content/registry";
import { buildChrome } from "@/lib/chrome";

/**
 * A3 build, pptx spec "测试": only what would really go wrong if not done. Each
 * .pptx is built here with fflate.zipSync, so no binary file is committed. The
 * unzip passed in is fflate's own, as the picker passes it.
 */

const unzip: Unzip = async (data, opts) => unzipSync(data, opts);
const P = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const REL_NS = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
const SLIDE_T = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide";
const IMAGE_T = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image";

const para = (...runs: string[]) => `<a:p>${runs.map((r) => (r === "<br>" ? "<a:br/>" : `<a:r><a:t>${r}</a:t></a:r>`)).join("")}</a:p>`;
const shape = (...paras: string[]) => `<p:sp><p:txBody>${paras.join("")}</p:txBody></p:sp>`;
const slide = (...body: string[]) => `<?xml version="1.0" encoding="UTF-8"?><p:sld ${P}><p:cSld><p:spTree>${body.join("")}</p:spTree></p:cSld></p:sld>`;
const cell = (t: string) => `<a:tc><a:txBody>${para(t)}</a:txBody></a:tc>`;
const table = (rows: string[][]) =>
  `<p:graphicFrame><a:graphic><a:graphicData><a:tbl>${rows.map((r) => `<a:tr>${r.join("")}</a:tr>`).join("")}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;

/** slides: file number → xml. order: the sldIdLst's file numbers, or null for a presentation.xml without one. */
function pptx(slides: Record<number, string>, order: number[] | null, rels: Record<number, string> = {}): Uint8Array {
  const nums = Object.keys(slides).map(Number);
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8("<Types/>"),
    "ppt/presentation.xml": strToU8(
      `<?xml version="1.0"?><p:presentation ${P}>${order ? `<p:sldIdLst>${order.map((k, i) => `<p:sldId id="${256 + i}" r:id="rId${k}"/>`).join("")}</p:sldIdLst>` : ""}</p:presentation>`
    ),
    "ppt/_rels/presentation.xml.rels": strToU8(
      `<?xml version="1.0"?><Relationships ${REL_NS}>${nums.map((k) => `<Relationship Id="rId${k}" Type="${SLIDE_T}" Target="slides/slide${k}.xml"/>`).join("")}</Relationships>`
    ),
  };
  for (const k of nums) files[`ppt/slides/slide${k}.xml`] = strToU8(slides[k]);
  for (const [k, xml] of Object.entries(rels)) files[`ppt/slides/_rels/slide${k}.xml.rels`] = strToU8(xml);
  return zipSync(files);
}
const imageRels = (...targets: string[]) =>
  `<?xml version="1.0"?><Relationships ${REL_NS}>${targets.map((t, i) => `<Relationship Id="rId${i + 1}" Type="${IMAGE_T}" Target="${t}"/>`).join("")}</Relationships>`;

async function ok(bytes: Uint8Array) {
  const r = await readPptx(bytes, unzip);
  if (!r.ok) throw new Error(`expected ok, got ${r.error}`);
  return r;
}

describe("1. order", () => {
  it("follows sldIdLst when it runs against the file numbers", async () => {
    const r = await ok(pptx({ 1: slide(shape(para("one"))), 2: slide(shape(para("two"))), 3: slide(shape(para("three"))) }, [3, 1, 2]));
    expect(r.slides.map((s) => s.text)).toEqual(["three", "one", "two"]);
    expect(r.slides.map((s) => s.position)).toEqual([1, 2, 3]);
  });

  it("without an order in presentation.xml, sorts by number: slide2 before slide10", async () => {
    const r = await ok(pptx({ 10: slide(shape(para("ten"))), 2: slide(shape(para("two"))), 1: slide(shape(para("one"))) }, null));
    expect(r.slides.map((s) => s.text)).toEqual(["one", "two", "ten"]);
  });
});

describe("2. tables", () => {
  it("two rows of three cells → tab-separated rows", async () => {
    const r = await ok(pptx({ 1: slide(table([[cell("a"), cell("b"), cell("c")], [cell("d"), cell("e"), cell("f")]])) }, [1]));
    expect(r.slides[0].text).toBe("a\tb\tc\nd\te\tf");
  });

  it("an hMerge cell comes out empty, and every row keeps the same number of cells", async () => {
    const r = await ok(pptx({ 1: slide(table([[cell("a"), '<a:tc hMerge="1"/>', cell("c")], [cell("d"), cell("e"), cell("f")]])) }, [1]));
    const rows = r.slides[0].text.split("\n");
    expect(rows).toEqual(["a\t\tc", "d\te\tf"]);
    expect(new Set(rows.map((x) => x.split("\t").length))).toEqual(new Set([3]));
  });
});

describe("3. text", () => {
  it("a:br becomes a line break; a group's text reads in document order; empty paragraphs are dropped", async () => {
    const group = `<p:grpSp>${shape(para("in group 1"))}${shape(para("in group 2"))}</p:grpSp>`;
    const r = await ok(pptx({ 1: slide(shape(para("line one", "<br>", "line two"), "<a:p/>", para("   ")), group, shape(para("after"))) }, [1]));
    expect(r.slides[0].text).toBe("line one\nline two\nin group 1\nin group 2\nafter");
    expect(r.slides[0].preview).toBe("line one");
  });
});

describe("4. image count", () => {
  it("the same Target on one slide counts once; a slide without a rels file counts 0", async () => {
    const r = await ok(
      pptx({ 1: slide(shape(para("pics"))), 2: slide(shape(para("none"))) }, [1, 2], { 1: imageRels("../media/image1.png", "../media/image1.png", "../media/image2.png") })
    );
    expect(r.slides.map((s) => s.images)).toEqual([2, 0]);
    expect(r.images).toBe(2);
  });
});

describe("5. the five errors, and readPptx never throws", () => {
  it("an OLE header → old_or_locked", async () => {
    const ole = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0, 0, 0]);
    expect(await readPptx(ole, unzip)).toEqual({ ok: false, error: "old_or_locked" });
  });

  it("not a zip → not_pptx", async () => {
    expect(await readPptx(strToU8("just some text, not a deck"), unzip)).toEqual({ ok: false, error: "not_pptx" });
  });

  it("a zip without presentation.xml → not_pptx", async () => {
    expect(await readPptx(zipSync({ "word/document.xml": strToU8("<w:document/>") }), unzip)).toEqual({ ok: false, error: "not_pptx" });
  });

  it("a broken zip → unreadable", async () => {
    const whole = pptx({ 1: slide(shape(para("x"))) }, [1]);
    const broken = whole.slice(0, 40);
    expect(await readPptx(broken, unzip)).toEqual({ ok: false, error: "unreadable" });
  });

  it("every slide empty → no_text", async () => {
    expect(await readPptx(pptx({ 1: slide(shape("<a:p/>")), 2: slide() }, [1, 2]), unzip)).toEqual({ ok: false, error: "no_text" });
  });

  it("an unzip that throws is still a named error, not a throw", async () => {
    const throwing: Unzip = async () => {
      throw new Error("boom");
    };
    await expect(readPptx(pptx({ 1: slide(shape(para("x"))) }, [1]), throwing)).resolves.toEqual({ ok: false, error: "unreadable" });
  });
});

describe("tickedText", () => {
  it("the ticked slides' text in slide order, a blank line between, nothing added", async () => {
    const r = await ok(pptx({ 1: slide(shape(para("one"))), 2: slide(shape(para("two"))), 3: slide(shape(para("three"))) }, [1, 2, 3]));
    expect(tickedText(r.slides, new Set([3, 1]))).toBe("one\n\nthree");
    expect(tickedText(r.slides, new Set())).toBe("");
  });
});

describe("6. the switch", () => {
  it("A3's chrome has pptx; A1's and A2's have none, and their ui.input has no pptx key", () => {
    for (const lang of ["en", "zh"] as const) {
      const a3 = buildChrome(getContentPack("A3")!, lang);
      expect(a3.pptx).toEqual(getUiCopy(lang).input.pptx);
      expect("pptx" in a3.ui.input).toBe(false);
      for (const board of ["A1", "A2"]) {
        const c = buildChrome(getContentPack(board)!, lang);
        expect("pptx" in c).toBe(false);
        expect("pptx" in c.ui.input).toBe(false);
      }
    }
  });
});

describe("7. the title placeholder (portfolio sort)", () => {
  const titled = (type: string, ...paras: string[]) => `<p:sp><p:nvSpPr><p:nvPr><p:ph type="${type}"/></p:nvPr></p:nvSpPr><p:txBody>${paras.join("")}</p:txBody></p:sp>`;
  it("title and ctrTitle are read even when the title shape is not first; a slide with none gets null", async () => {
    const r = await ok(
      pptx(
        {
          1: slide(shape(para("body line")), titled("title", para("B1 Research"))),
          2: slide(titled("ctrTitle", para("Portfolio"), para("cover"))),
          3: slide(shape(para("just text"))),
        },
        [1, 2, 3]
      )
    );
    expect(r.slides.map((s) => s.title)).toEqual(["B1 Research", "Portfolio\ncover", null]);
    expect(r.slides[0].text).toBe("body line\nB1 Research");
  });
});
