import { describe, expect, it, vi } from "vitest";
import { strToU8, unzipSync, zipSync, Zip, ZipDeflate, type Zippable } from "fflate";
import { PPTX_MAX_BYTES, readPptx, tickedText, type Unzip } from "@/lib/pptx";
import { readSlideImages } from "@/lib/pptx-images";
import { readDeckLayout } from "@/lib/pptx-layout/read";
import { unzipPptx } from "@/lib/pptx-archive";
import { box, deck, pic, slide } from "./fixtures/pptx-layout-slides";

const unzip: Unzip = async (bytes, opts) => unzipSync(bytes, opts);
const MIB = 1024 * 1024;
const content = () => {
  const files = unzipSync(deck([
    slide([box("Fictional practice: first slide", [0, 0, 3_000_000, 1_000_000]), pic([0, 0, 6_000_000, 4_000_000])], { images: 1 }),
    slide([box("Fictional practice: second slide", [0, 0, 3_000_000, 1_000_000])]),
  ], { order: [2, 1] }));
  files["ppt/media/image1_0.png"] = new Uint8Array([1, 2, 3]);
  return files;
};

class SlicedFile extends Blob {
  ranges: Array<[number, number]> = [];
  override arrayBuffer(): Promise<ArrayBuffer> { throw new Error("A whole-file read is forbidden"); }
  override slice(start = 0, end = this.size, type?: string): Blob {
    this.ranges.push([start, end]);
    return super.slice(start, end, type);
  }
}
const fileOf = (bytes: Uint8Array) => new SlicedFile([new Uint8Array(bytes).buffer]);

describe("PPTX files are read by selected ZIP ranges", () => {
  it.each([0, 6] as const)("matches the existing byte reader for stored/deflated entries (compression %s)", async level => {
    const bytes = zipSync(content(), { level });
    const file = fileOf(bytes);
    const ordinary = await readPptx(bytes, unzip, true);
    const sliced = await readPptx(file, unzip, true);
    expect(sliced).toEqual(ordinary);
    expect(sliced.ok).toBe(true);
    if (sliced.ok) {
      expect(sliced.slides.map(x => x.text)).toEqual(["Fictional practice: second slide", "Fictional practice: first slide"]);
      expect(tickedText(sliced.slides, new Set([2]))).toBe("Fictional practice: first slide");
    }
    expect(await readSlideImages(file, unzip, new Set([2]))).toEqual(await readSlideImages(bytes, unzip, new Set([2])));
    expect(await readDeckLayout(file, unzip, async () => {})).toEqual(await readDeckLayout(bytes, unzip, async () => {}));
  });

  it("imports a 72 MB media-heavy deck while reading less than 128 KB of its file", async () => {
    const files: Zippable = content();
    files["ppt/media/unselected-recording.bin"] = [new Uint8Array(72 * MIB), { level: 0 }];
    const bytes = zipSync(files);
    const file = fileOf(bytes);
    expect(file.size).toBeGreaterThan(50 * MIB);
    expect(file.size).toBeLessThan(PPTX_MAX_BYTES);
    const result = await readPptx(file, unzip);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.slides).toHaveLength(2);
    expect(file.ranges.reduce((sum, [start, end]) => sum + end - start, 0)).toBeLessThan(128 * 1024);
    // The unused recording is never copied or inflated; selected pictures still read.
    expect(await readSlideImages(file, unzip, new Set([2]))).toEqual([
      { slide: 2, index: 1, path: "ppt/media/image1_0.png", bytes: new Uint8Array([1, 2, 3]), crop: null },
    ]);
  });

  it("supports ZIP data descriptors from a streaming writer", async () => {
    const chunks: Uint8Array[] = [];
    const zip = new Zip((err, data) => { if (err) throw err; chunks.push(data); });
    for (const [name, data] of Object.entries(content())) {
      const entry = new ZipDeflate(name);
      zip.add(entry); entry.push(data, true);
    }
    zip.end();
    const bytes = new Uint8Array(chunks.reduce((n, x) => n + x.length, 0));
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    expect(await readPptx(fileOf(bytes), unzip)).toEqual(await readPptx(bytes, unzip));
  });

  it("rejects over-1-GB input before even reading its signature", async () => {
    class TooLarge extends SlicedFile {
      override get size() { return PPTX_MAX_BYTES + 1; }
      override slice(): Blob { throw new Error("Must not read oversized input"); }
    }
    const decoder = vi.fn(unzip);
    expect(await readPptx(new TooLarge([]), decoder)).toEqual({ ok: false, error: "too_big" });
    expect(decoder).not.toHaveBeenCalled();
  });

  it("reports corrupt directory bounds as unreadable", async () => {
    const bytes = zipSync(content());
    new DataView(bytes.buffer).setUint32(bytes.length - 6, bytes.length, true);
    expect(await readPptx(fileOf(bytes), unzip)).toEqual({ ok: false, error: "unreadable" });
  });

  it("rejects a forged huge decompression size before calling the inflater", async () => {
    const bytes = zipSync({ "ppt/presentation.xml": strToU8("<p:presentation/>") });
    const data = new DataView(bytes.buffer);
    const directory = data.getUint32(bytes.length - 6, true);
    data.setUint32(directory + 24, 0xfffffffe, true);
    const decoder = vi.fn(unzip);
    await expect(unzipPptx(fileOf(bytes), decoder, { filter: () => true })).rejects.toThrow();
    expect(decoder).not.toHaveBeenCalled();
  });
});
