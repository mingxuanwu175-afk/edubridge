import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { zipSync, unzip } from "fflate";
import {
  base64ByteLength,
  cacheKeyBody,
  ENCODE_TRIES,
  fitsOne,
  fitsTotal,
  iconOnSlide,
  imageDimensions,
  originFill,
  scaledSize,
  sniffMediaType,
  toHex,
  tooSmall,
  withImages,
} from "@/lib/images";
import {
  IMAGE_IDS,
  IMAGE_LONG_EDGE,
  MAX_IMAGE_BYTES,
  MAX_IMAGES,
  MAX_TOTAL_IMAGE_BYTES,
  NON_IMAGE_BODY_ALLOWANCE_BYTES,
  PLATFORM_BODY_LIMIT_BYTES,
} from "@/lib/image-limits";
import { nextAddedIndex, ready, requestImages, thumbsBySha, tickRefusal, toggle, type TrayImage } from "@/lib/image-tray";
import { checkImages } from "@/lib/image-check";
import { orderedSlidePaths, readSlideImages, resolveTarget, slideImageRefs, slideSize } from "@/lib/pptx-images";
import { readPptx, type Unzip } from "@/lib/pptx";
import { getContentPack } from "@/content/registry";
import type { AnalyzeImage, AnalyzeRequest, Criterion } from "@/lib/types";

/** F11 reading pictures, phase 0: everything about a picture that is not judgment. */

// a PNG header only: signature + IHDR (width, height); enough for the sniff and the size read
function png(width: number, height: number, pad = 0): Uint8Array {
  const b = new Uint8Array(33 + pad);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const dv = new DataView(b.buffer);
  dv.setUint32(16, width);
  dv.setUint32(20, height);
  return b;
}
// a JPEG with one SOF0 segment after an APP0
function jpeg(width: number, height: number): Uint8Array {
  const app0 = [0xff, 0xe0, 0x00, 0x10, ...new Array(14).fill(0)];
  const sof = [0xff, 0xc0, 0x00, 0x11, 0x08, height >> 8, height & 255, width >> 8, width & 255, 3, ...new Array(9).fill(0)];
  return new Uint8Array([0xff, 0xd8, ...app0, ...sof, 0xff, 0xd9]);
}
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const b64 = (b: Uint8Array) => Buffer.from(b).toString("base64");

describe("the limits", () => {
  it("six pictures at the total, base64, plus the largest draft, stay under the platform's body cap", () => {
    const worst = Math.ceil((MAX_TOTAL_IMAGE_BYTES * 4) / 3) + NON_IMAGE_BODY_ALLOWANCE_BYTES;
    expect(worst).toBeLessThan(PLATFORM_BODY_LIMIT_BYTES);
    // the allowance holds the largest draft any board takes, JSON-escaped at worst
    expect(20000 * 3 * 2).toBeLessThan(NON_IMAGE_BODY_ALLOWANCE_BYTES);
  });
  it("bites: one more megabyte of pictures would not fit", () => {
    expect(Math.ceil(((MAX_TOTAL_IMAGE_BYTES + 1024 * 1024) * 4) / 3) + NON_IMAGE_BODY_ALLOWANCE_BYTES).toBeGreaterThan(PLATFORM_BODY_LIMIT_BYTES);
  });
  it("the ids are img1…img6, one per picture allowed", () => {
    expect(IMAGE_IDS).toEqual(["img1", "img2", "img3", "img4", "img5", "img6"]);
    expect(IMAGE_IDS.length).toBe(MAX_IMAGES);
  });
});

describe("sizes and formats", () => {
  it("shrinks the long edge to 1,568 and never enlarges", () => {
    expect(scaledSize(3136, 1764)).toEqual({ width: 1568, height: 882 });
    expect(scaledSize(1000, 3000)).toEqual({ width: 523, height: 1568 });
    expect(scaledSize(800, 600)).toEqual({ width: 800, height: 600 });
    expect(scaledSize(3000, 3000, 1280)).toEqual({ width: 1280, height: 1280 });
  });
  it("tries lower quality first, then a smaller edge", () => {
    expect(ENCODE_TRIES.map((t) => [t.longEdge, t.quality])).toEqual([
      [1568, 0.85],
      [1568, 0.75],
      [1280, 0.75],
    ]);
  });
  it("one picture and the total", () => {
    expect(fitsOne(MAX_IMAGE_BYTES)).toBe(true);
    expect(fitsOne(MAX_IMAGE_BYTES + 1)).toBe(false);
    expect(fitsTotal([MAX_TOTAL_IMAGE_BYTES - 10], 10)).toBe(true);
    expect(fitsTotal([MAX_TOTAL_IMAGE_BYTES - 10], 11)).toBe(false);
  });
  it("too small to read, and an icon on a slide", () => {
    expect(tooSmall(199, 800)).toBe(true);
    expect(tooSmall(200, 200)).toBe(false);
    expect(iconOnSlide(100, 100, 1000, 1000)).toBe(true); // 1% of the slide
    expect(iconOnSlide(300, 300, 1000, 1000)).toBe(false); // 9%
    expect(iconOnSlide(0, 0, 1000, 1000)).toBe(false); // the slide does not say: kept
  });
  it("reads the format from the bytes and the size from the header", () => {
    expect(sniffMediaType(png(10, 20))).toBe("image/png");
    expect(sniffMediaType(jpeg(10, 20))).toBe("image/jpeg");
    expect(sniffMediaType(new Uint8Array([0x47, 0x49, 0x46, 0x38]))).toBeNull(); // GIF is not sent
    expect(imageDimensions(png(1568, 882))).toEqual({ width: 1568, height: 882 });
    expect(imageDimensions(jpeg(1200, 900))).toEqual({ width: 1200, height: 900 });
    expect(imageDimensions(new Uint8Array([1, 2, 3]))).toBeNull();
  });
  it("base64 length and hex", () => {
    for (const n of [1, 2, 3, 10, 1000]) expect(base64ByteLength(Buffer.alloc(n).toString("base64"))).toBe(n);
    expect(toHex(new Uint8Array([0, 15, 255]))).toBe("000fff");
  });
});

describe("the request body", () => {
  const body: AnalyzeRequest = { criterionId: "B2", text: "x", lang: "en", mock: false };
  const img: AnalyzeImage = { id: "img1", media_type: "image/jpeg", data: "AAAA", sha256: "a".repeat(64), origin: { kind: "pasted", index: 1 } };
  it("no pictures: the very same body, with no images key at all", () => {
    expect(withImages(body, [])).toBe(body);
    expect("images" in withImages(body, [])).toBe(false);
    expect(cacheKeyBody(body)).toBe(body);
  });
  it("with pictures: the key body carries their sha256, never their bytes", () => {
    const withPic = withImages(body, [img]);
    expect(withPic.images).toHaveLength(1);
    const key = JSON.stringify(cacheKeyBody(withPic));
    expect(key).toContain(img.sha256);
    expect(key).not.toContain('"data"');
  });
  it("the host's evidence numbers come from where the picture came from", () => {
    expect(originFill({ kind: "slide", slide: 3, heading: null, index: 2 })).toEqual({ slide: "3", n: "2" });
    expect(originFill({ kind: "pasted", index: 4 })).toEqual({ n: "4" });
  });
});

describe("the tray", () => {
  const item = (key: string, bytes: number, ticked = false, kind: "slide" | "pasted" = "slide", index = 1): TrayImage => ({
    key,
    origin: kind === "slide" ? { kind, slide: 1, heading: null, index } : { kind, index },
    ticked,
    data: "AAAA",
    sha256: key.padEnd(64, "0"),
    bytes,
    thumbUrl: `blob:${key}`,
  });
  it("stops at the board's maximum", () => {
    const tray = [item("a", 10, true), item("b", 10, true), item("c", 10)];
    expect(tickRefusal(tray, "c", 2)).toBe("limit");
    expect(toggle(tray, "c", 2).tray.find((t) => t.key === "c")!.ticked).toBe(false);
    expect(toggle(tray, "c", 3).tray.find((t) => t.key === "c")!.ticked).toBe(true);
  });
  it("stops at the total size", () => {
    const tray = [item("a", MAX_TOTAL_IMAGE_BYTES - 5, true), item("b", 10)];
    expect(toggle(tray, "b", 6).refused).toBe("total");
  });
  it("unticking is never refused", () => {
    const tray = [item("a", 10, true)];
    expect(toggle(tray, "a", 1).tray[0].ticked).toBe(false);
  });
  it("a slide picture arrives unticked; one the student added arrives ticked", () => {
    const pending: TrayImage[] = [{ key: "s", origin: { kind: "slide", slide: 2, heading: "Ideas", index: 1 }, ticked: false }, { key: "p", origin: { kind: "pasted", index: 1 }, ticked: false }];
    const enc = { data: "AAAA", sha256: "b".repeat(64), bytes: 10, thumbUrl: "blob:x" };
    const afterSlide = ready(pending, "s", enc, 6).tray;
    expect(afterSlide.find((t) => t.key === "s")!.ticked).toBe(false);
    expect(ready(afterSlide, "p", { ...enc, sha256: "c".repeat(64) }, 6).tray.find((t) => t.key === "p")!.ticked).toBe(true);
  });
  it("sends only the ticked ones, numbered img1… in tray order", () => {
    const tray = [item("a", 10, true), item("b", 10), item("c", 10, true, "pasted", 1)];
    const sent = requestImages(tray);
    expect(sent.map((s) => s.id)).toEqual(["img1", "img2"]);
    expect(sent.map((s) => s.sha256)).toEqual([tray[0].sha256, tray[2].sha256]);
    expect(sent[1].origin).toEqual({ kind: "pasted", index: 1 });
    expect(thumbsBySha(tray)[tray[1].sha256!]).toBe("blob:b");
  });
  it("added pictures are numbered from 1, after the highest so far", () => {
    expect(nextAddedIndex([])).toBe(1);
    expect(nextAddedIndex([item("a", 1, false, "pasted", 2), item("b", 1)])).toBe(3);
  });
});

describe("the route's check", () => {
  const b2 = getContentPack("B2")!.criterion;
  const on: Criterion = { ...b2, input_images: { enabled: true, max_images: 6, image_evidence_checkpoints: ["ideas", "features"] } };
  const pic = (bytes: Uint8Array, i = 0, media: "image/png" | "image/jpeg" = "image/png"): AnalyzeImage => ({
    id: IMAGE_IDS[i],
    media_type: media,
    data: b64(bytes),
    sha256: sha(bytes),
    origin: { kind: "pasted", index: i + 1 },
  });
  it("no pictures always passes, on any board", () => {
    expect(checkImages(b2, undefined).ok).toBe(true);
  });
  it("a board that takes no pictures refuses any", () => {
    expect(checkImages(getContentPack("B3")!.criterion, [pic(png(800, 600))]).ok).toBe(false);
  });
  it("a board that takes them accepts what the browser prepares", () => {
    expect(checkImages(on, [pic(png(800, 600)), pic(jpeg(1568, 882), 1, "image/jpeg")]).ok).toBe(true);
  });
  it("bites: too many, out of order, wrong format, too large an edge, wrong hash, too big", () => {
    const max2: Criterion = { ...on, input_images: { ...on.input_images!, max_images: 2 } };
    expect(checkImages(max2, [pic(png(10, 10)), pic(png(10, 10), 1), pic(png(10, 10), 2)]).ok).toBe(false);
    expect(checkImages(on, [pic(png(10, 10), 1)]).ok).toBe(false);
    expect(checkImages(on, [{ ...pic(png(10, 10)), media_type: "image/jpeg" }]).ok).toBe(false);
    expect(checkImages(on, [pic(png(IMAGE_LONG_EDGE + 1, 10))]).ok).toBe(false);
    expect(checkImages(on, [{ ...pic(png(10, 10)), sha256: "0".repeat(64) }]).ok).toBe(false);
    expect(checkImages(on, [pic(png(10, 10, MAX_IMAGE_BYTES))]).ok).toBe(false);
    expect(checkImages(on, [{ ...pic(png(10, 10)), data: "not base64!" }]).ok).toBe(false);
  });
});

// ── pictures on slides ──────────────────────────────────────────────────────
const enc = (s: string) => new TextEncoder().encode(s);
const P = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const pic = (rid: string, cx: number, cy: number, crop = "") =>
  `<p:pic><p:blipFill><a:blip r:embed="${rid}"/>${crop}</p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm></p:spPr></p:pic>`;
const slide = (body: string, bg = "") => `<?xml version="1.0"?><p:sld ${P}><p:cSld>${bg}<p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Design ideas</a:t></a:r></a:p></p:txBody></p:sp>${body}</p:spTree></p:cSld></p:sld>`;
const rels = (pairs: Array<[string, string]>) =>
  `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${pairs
    .map(([id, t]) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${t}"/>`)
    .join("")}</Relationships>`;
const W = 12192000;
const H = 6858000;

function deck(): Uint8Array {
  return zipSync({
    "ppt/presentation.xml": enc(`<?xml version="1.0"?><p:presentation ${P}><p:sldIdLst><p:sldId id="257" r:id="rId3"/><p:sldId id="256" r:id="rId2"/></p:sldIdLst><p:sldSz cx="${W}" cy="${H}"/></p:presentation>`),
    "ppt/_rels/presentation.xml.rels": enc(
      `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/></Relationships>`
    ),
    // shown first: slide2 has a big sketch, a cropped photo, a small icon and a background picture
    "ppt/slides/slide2.xml": enc(
      slide(
        pic("rId1", W / 2, H / 2) + pic("rId2", W / 3, H / 3, '<a:srcRect l="10000" t="0" r="5000" b="0"/>') + pic("rId3", W / 20, H / 20),
        '<p:bg><p:bgPr><a:blipFill><a:blip r:embed="rId4"/></a:blipFill></p:bgPr></p:bg>'
      )
    ),
    "ppt/slides/_rels/slide2.xml.rels": enc(rels([["rId1", "../media/image1.png"], ["rId2", "../media/image2.jpeg"], ["rId3", "../media/icon.png"], ["rId4", "../media/bg.png"]])),
    "ppt/slides/slide1.xml": enc(slide(pic("rId1", W / 2, H / 2))),
    "ppt/slides/_rels/slide1.xml.rels": enc(rels([["rId1", "../media/image3.png"]])),
    "ppt/media/image1.png": png(800, 600),
    "ppt/media/image2.jpeg": jpeg(640, 480),
    "ppt/media/icon.png": png(64, 64),
    "ppt/media/bg.png": png(1920, 1080),
    "ppt/media/image3.png": png(1024, 768),
  });
}
const unzipP: Unzip = (data, opts) => new Promise((resolve, reject) => unzip(data, opts, (err, files) => (err ? reject(err) : resolve(files))));

describe("pictures on slides", () => {
  it("a relationship target becomes its zip path", () => {
    expect(resolveTarget("ppt/slides/slide2.xml", "../media/image1.png")).toBe("ppt/media/image1.png");
    expect(resolveTarget("ppt/slides/slide2.xml", "/ppt/media/x.png")).toBe("ppt/media/x.png");
  });
  it("only placed pictures, each with its shown size and crop; never the background", () => {
    const refs = slideImageRefs("ppt/slides/slide2.xml", slide(pic("rId1", 5, 6) + pic("rId2", 7, 8, '<a:srcRect l="10000"/>'), '<p:bg><a:blip r:embed="rId4"/></p:bg>'), rels([["rId1", "../media/a.png"], ["rId2", "../media/b.png"], ["rId4", "../media/bg.png"]]));
    expect(refs).toEqual([
      { path: "ppt/media/a.png", cx: 5, cy: 6, crop: null },
      { path: "ppt/media/b.png", cx: 7, cy: 8, crop: { l: 10000, t: 0, r: 0, b: 0 } },
    ]);
  });
  it("one media file may supply several separate placements, even with the same crop", async () => {
    const large = pic("rId1", W / 2, H / 2, '<a:srcRect r="50000"/>');
    const right = pic("rId1", W / 2, H / 2, '<a:srcRect l="50000"/>');
    const raw = slide(pic("rId1", W / 30, H / 30) + large + large + right).replace("Design ideas", "");
    const relation = rels([["rId1", "../media/a.png"]]);
    const sample = (xml: string, rel: string) => zipSync({
      "ppt/presentation.xml": enc(`<p:presentation ${P}><p:sldSz cx="${W}" cy="${H}"/></p:presentation>`),
      "ppt/slides/slide1.xml": enc(xml),
      "ppt/slides/_rels/slide1.xml.rels": enc(rel),
      "ppt/media/a.png": png(800, 600),
    });
    const data = sample(raw, relation);
    const pictures = await readSlideImages(data, unzipP, new Set([1]));
    expect(pictures.map(({ index, crop }) => [index, crop?.l, crop?.r])).toEqual([[1,0,50000],[2,0,50000],[3,50000,0]]);
    expect((await readPptx(data, unzipP, true)).ok).toBe(true);
    expect(await readPptx(data, unzipP)).toEqual({ ok: false, error: "no_text" });
    for (const unusable of [
      sample(raw, relation.replace("Target=", 'TargetMode="External" Target=')),
      sample(raw, relation.replace("a.png","missing.png")),
      sample(slide("").replace("Design ideas", ""), relation),
    ]) expect(await readPptx(unusable, unzipP, true)).toEqual({ ok: false, error: "no_text" });
  });
  it("other prefixes read the same (by namespace, as lib/pptx.ts does)", () => {
    const xml = `<pml:sld xmlns:pml="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:dml="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><pml:cSld><pml:spTree><pml:pic><pml:blipFill><dml:blip rel:embed="rId1"/></pml:blipFill><pml:spPr><dml:xfrm><dml:ext cx="5" cy="6"/></dml:xfrm></pml:spPr></pml:pic></pml:spTree></pml:cSld></pml:sld>`;
    expect(slideImageRefs("ppt/slides/slide1.xml", xml, rels([["rId1", "../media/a.png"]]))).toHaveLength(1);
  });
  it("the slide size", () => {
    expect(slideSize(`<p:presentation ${P}><p:sldSz cx="10" cy="20"/></p:presentation>`)).toEqual({ cx: 10, cy: 20 });
  });
  it("only the ticked slides, in the order the student sees, icons left out", async () => {
    const out = await readSlideImages(deck(), unzipP, new Set([1]));
    // position 1 is slide2.xml (sldIdLst order): the sketch and the cropped photo; the icon and the background are not taken
    expect(out.map((o) => [o.slide, o.index, o.path])).toEqual([
      [1, 1, "ppt/media/image1.png"],
      [1, 2, "ppt/media/image2.jpeg"],
    ]);
    expect(out[1].crop).toEqual({ l: 10000, t: 0, r: 5000, b: 0 });
    expect(sha(out[0].bytes)).toBe(sha(png(800, 600)));
    expect((await readSlideImages(deck(), unzipP, new Set([2]))).map((o) => o.path)).toEqual(["ppt/media/image3.png"]);
    expect(await readSlideImages(deck(), unzipP, new Set())).toEqual([]);
  });
  it("its slide order is readPptx's: same positions, same slide", async () => {
    const r = await readPptx(deck(), unzipP);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // readPptx counts image relationships per slide (4 on the first shown, 1 on the second)
    expect(r.slides.map((s) => s.images)).toEqual([4, 1]);
    const order = orderedSlidePaths("", undefined, ["ppt/slides/slide2.xml", "ppt/slides/slide1.xml"]);
    expect(order).toEqual(["ppt/slides/slide1.xml", "ppt/slides/slide2.xml"]); // no sldIdLst: by number, as readPptx falls back
  });
  it("an unreadable deck gives no pictures, never a throw", async () => {
    expect(await readSlideImages(new Uint8Array([1, 2, 3]), unzipP, new Set([1]))).toEqual([]);
  });
});
