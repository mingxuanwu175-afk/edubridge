import type { Unzip } from "./pptx";

/** File/Blob stays on disk; existing byte-array callers keep their original path. */
export type PptxSource = Uint8Array | Blob;

export const pptxSourceSize = (source: PptxSource): number => source instanceof Uint8Array ? source.length : source.size;
export async function pptxSignature(source: PptxSource): Promise<Uint8Array> {
  return source instanceof Uint8Array ? source.subarray(0, 8) : new Uint8Array(await source.slice(0, 8).arrayBuffer());
}

interface Entry {
  name: string;
  nameBytes: Uint8Array;
  record: Uint8Array;
  offset: number;
  size: number;
  originalSize: number;
  method: number;
  flags: number;
  crc: number;
}

const indexes = new WeakMap<Blob, Promise<Entry[]>>();
const decoder = new TextDecoder();
const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const read = async (file: Blob, start: number, end: number) => {
  if (start < 0 || end < start || end > file.size) throw new Error("Invalid ZIP range");
  const bytes = new Uint8Array(await file.slice(start, end).arrayBuffer());
  if (bytes.length !== end - start) throw new Error("Incomplete ZIP range");
  return bytes;
};

async function directory(file: Blob): Promise<Entry[]> {
  // ZIP's directory is at the end. Large photos/videos are not read to list slides.
  const tailStart = Math.max(0, file.size - 65_557);
  const tail = await read(file, tailStart, file.size);
  const end = view(tail);
  let at = tail.length - 22;
  while (at >= 0 && !(end.getUint32(at, true) === 0x06054b50 && at + 22 + end.getUint16(at + 20, true) === tail.length)) at--;
  if (at < 0) throw new Error("Missing ZIP directory");
  const count = end.getUint16(at + 10, true);
  const size = end.getUint32(at + 12, true);
  const offset = end.getUint32(at + 16, true);
  if (end.getUint16(at + 4, true) || end.getUint16(at + 6, true) || end.getUint16(at + 8, true) !== count ||
      count === 0xffff || size === 0xffffffff || offset === 0xffffffff || size > 16 * 1024 * 1024 || offset + size > tailStart + at) {
    throw new Error("Unsupported ZIP directory");
  }
  const bytes = await read(file, offset, offset + size);
  const data = view(bytes);
  const entries: Entry[] = [];
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    if (cursor + 46 > size || data.getUint32(cursor, true) !== 0x02014b50) throw new Error("Invalid ZIP entry");
    const nameSize = data.getUint16(cursor + 28, true);
    const next = cursor + 46 + nameSize + data.getUint16(cursor + 30, true) + data.getUint16(cursor + 32, true);
    if (next > size || data.getUint16(cursor + 34, true)) throw new Error("Invalid ZIP entry bounds");
    const flags = data.getUint16(cursor + 8, true);
    const nameBytes = bytes.slice(cursor + 46, cursor + 46 + nameSize);
    const name = flags & 0x800 ? decoder.decode(nameBytes) : Array.from(nameBytes, c => String.fromCharCode(c)).join("");
    entries.push({
      name, nameBytes, record: bytes.slice(cursor, next), flags,
      method: data.getUint16(cursor + 10, true), crc: data.getUint32(cursor + 16, true),
      size: data.getUint32(cursor + 20, true), originalSize: data.getUint32(cursor + 24, true), offset: data.getUint32(cursor + 42, true),
    });
    cursor = next;
  }
  if (cursor !== size) throw new Error("Invalid ZIP directory size");
  return entries;
}

/**
 * Retain the existing fflate decoder. Repack only the filtered compressed entries,
 * without inflating or copying the rest of the student's deck into memory.
 */
export async function unzipPptx(source: PptxSource, unzip: Unzip, opts: Parameters<Unzip>[1]): Promise<Record<string, Uint8Array>> {
  if (source instanceof Uint8Array) return unzip(source, opts);
  let pending = indexes.get(source);
  if (!pending) {
    pending = directory(source);
    indexes.set(source, pending);
  }
  const entries = (await pending).filter(entry => opts.filter(entry));
  if (!entries.length) return {};
  // Bound selected output too, including highly compressed or malformed archives.
  let totalOutput = 0;
  let totalInput = 0;
  for (const entry of entries) {
    totalOutput += entry.originalSize;
    totalInput += entry.size;
    if (entry.flags & 1 || ![0, 8].includes(entry.method) || entry.originalSize > 128 * 1024 * 1024 ||
        totalOutput > 256 * 1024 * 1024 || totalInput > 256 * 1024 * 1024 || entry.offset >= source.size) {
      throw new Error("Unsupported ZIP entry");
    }
  }
  const chunks: Uint8Array[] = [];
  const records: Uint8Array[] = [];
  let position = 0;
  for (const entry of entries) {
    const local = view(await read(source, entry.offset, entry.offset + 30));
    if (local.getUint32(0, true) !== 0x04034b50 || local.getUint16(6, true) & 1 || local.getUint16(8, true) !== entry.method) {
      throw new Error("Invalid ZIP local header");
    }
    const dataStart = entry.offset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
    const compressed = await read(source, dataStart, dataStart + entry.size);
    const header = new Uint8Array(30 + entry.nameBytes.length);
    const h = view(header);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true);
    h.setUint16(6, entry.flags & 0x800, true); h.setUint16(8, entry.method, true);
    h.setUint32(14, entry.crc, true); h.setUint32(18, entry.size, true); h.setUint32(22, entry.originalSize, true);
    h.setUint16(26, entry.nameBytes.length, true); header.set(entry.nameBytes, 30);
    const record = entry.record.slice();
    const r = view(record);
    r.setUint16(8, entry.flags & 0x800, true); r.setUint32(42, position, true);
    chunks.push(header, compressed); records.push(record);
    position += header.length + compressed.length;
  }
  const directoryStart = position;
  const directorySize = records.reduce((sum, record) => sum + record.length, 0);
  const tail = new Uint8Array(22);
  const t = view(tail);
  t.setUint32(0, 0x06054b50, true); t.setUint16(8, entries.length, true); t.setUint16(10, entries.length, true);
  t.setUint32(12, directorySize, true); t.setUint32(16, directoryStart, true);
  const compact = new Uint8Array(directoryStart + directorySize + tail.length);
  let cursor = 0;
  for (const chunk of [...chunks, ...records, tail]) { compact.set(chunk, cursor); cursor += chunk.length; }
  return unzip(compact, { filter: () => true });
}
