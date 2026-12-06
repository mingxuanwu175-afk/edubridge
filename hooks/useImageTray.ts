"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { nextAddedIndex, ready, toggle, type TickRefusal, type TrayImage } from "@/lib/image-tray";
import type { SlideImage } from "@/lib/pptx-images";
import { encodeImage } from "@/lib/image-encode";

/**
 * F11 reading pictures: the tray's pictures, in page memory only. Never in the reducer
 * the page saves to sessionStorage (design §4.1): a refresh, another part or starting
 * over clears them, and every thumbnail URL is released then.
 */
export type TrayNotice = TickRefusal | "format" | "too_big";

const extType = (path: string) => (/\.png$/i.test(path) ? "image/png" : /\.jpe?g$/i.test(path) ? "image/jpeg" : /\.gif$/i.test(path) ? "image/gif" : /\.webp$/i.test(path) ? "image/webp" : "");

export function useImageTray(max: number, budget?: number) {
  const [tray, setTray] = useState<TrayImage[]>([]);
  const [notice, setNotice] = useState<TrayNotice>(null);
  const seq = useRef(0);
  const trayRef = useRef<TrayImage[]>([]);
  useEffect(() => {
    trayRef.current = tray;
  }, [tray]);

  const revoke = (items: readonly TrayImage[]) => {
    for (const t of items) if (t.thumbUrl) URL.revokeObjectURL(t.thumbUrl);
  };
  useEffect(() => () => revoke(trayRef.current), []);

  const settle = useCallback(
    (key: string, result: Awaited<ReturnType<typeof encodeImage>>) => {
      setTray((cur) => {
        if (!cur.some((t) => t.key === key)) {
          if (result.ok) URL.revokeObjectURL(result.thumbUrl);
          return cur;
        }
        if (!result.ok) {
          // a slide picture too small to read is not offered at all
          if (result.error === "too_small") return cur.filter((t) => t.key !== key);
          const item = cur.find((t) => t.key === key)!;
          if (item.origin.kind === "pasted") setNotice(result.error);
          return cur.map((t) => (t.key === key ? { ...t, error: result.error as "format" | "too_big" } : t));
        }
        const { tray: next, refused } = ready(cur, key, result, max, budget);
        if (refused) setNotice(refused);
        return next;
      });
    },
    [max, budget]
  );

  const addFiles = useCallback(
    (files: readonly File[]) => {
      setNotice(null);
      for (const file of files) {
        const key = `add-${++seq.current}`;
        setTray((cur) => [...cur, { key, origin: { kind: "pasted", index: nextAddedIndex(cur) }, ticked: false }]);
        void encodeImage(file).then((r) => settle(key, r));
      }
    },
    [settle]
  );

  /** The pictures on the slides just put in the box replace the ones listed before. */
  const setSlideImages = useCallback(
    async (images: readonly SlideImage[], headings: ReadonlyMap<number, string | null>, signal: AbortSignal) => {
      setNotice(null);
      const fresh: TrayImage[] = images.map((img) => ({
        key: `slide-${++seq.current}`,
        origin: { kind: "slide", slide: img.slide, heading: (headings.get(img.slide) ?? null)?.slice(0, 80) ?? null, index: img.index },
        ticked: false,
      }));
      setTray((cur) => {
        revoke(cur.filter((t) => t.origin.kind === "slide"));
        return [...fresh, ...cur.filter((t) => t.origin.kind !== "slide")];
      });
      const keys = new Set(fresh.map((item) => item.key));
      const discard = () => setTray((cur) => {
        revoke(cur.filter((item) => keys.has(item.key)));
        return cur.filter((item) => !keys.has(item.key));
      });
      signal.addEventListener("abort", discard, { once: true });
      const encoded = await Promise.all(images.map(async (img, i) => {
        const blob = new Blob([img.bytes as BlobPart], { type: extType(img.path) });
        const result = await encodeImage(blob, { crop: img.crop, minEdge: true }).catch(() => ({ ok: false, error: "format" } as const));
        if (signal.aborted) {
          if (result.ok) URL.revokeObjectURL(result.thumbUrl);
          return false;
        }
        settle(fresh[i].key, result);
        return result.ok;
      }));
      signal.removeEventListener("abort", discard);
      return encoded.filter(Boolean).length;
    },
    [settle]
  );

  const toggleKey = useCallback(
    (key: string) => {
      setTray((cur) => {
        const { tray: next, refused } = toggle(cur, key, max, budget);
        setNotice(refused);
        return next;
      });
    },
    [max, budget]
  );

  const clear = useCallback(() => {
    setTray((cur) => {
      revoke(cur);
      return [];
    });
    setNotice(null);
  }, []);

  return { tray, notice, addFiles, setSlideImages, toggleKey, clear };
}
