"use client";

import { useLayoutEffect, useRef } from "react";
import { PAGE_LANGUAGE_EVENT, type PageLanguageDetail } from "@/lib/ui-navigation";

/** Register the page's actual state owner; the header falls back to navigation for server pages. */
export function usePageLanguage(apply: (lang: "en" | "zh") => void) {
  const current = useRef(apply);
  useLayoutEffect(() => { current.current = apply; }, [apply]);
  useLayoutEffect(() => {
    const onLanguage = (event: Event) => {
      const detail = (event as CustomEvent<PageLanguageDetail>).detail;
      if (!detail || detail.handled || (detail.lang !== "en" && detail.lang !== "zh")) return;
      current.current(detail.lang);
      detail.handled = true;
    };
    window.addEventListener(PAGE_LANGUAGE_EVENT, onLanguage);
    return () => window.removeEventListener(PAGE_LANGUAGE_EVENT, onLanguage);
  }, []);
}
