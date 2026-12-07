"use client";

import { useEffect } from "react";

/** A language toggle updates share chrome without navigating or discarding the draft. */
export function MetadataSync({ title, description, lang }: { title: string; description: string; lang: "en" | "zh" }) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang;
    for (const [attribute, key, content] of [
      ["name", "description", description], ["property", "og:title", title],
      ["property", "og:description", description], ["property", "og:locale", lang === "zh" ? "zh_CN" : "en_GB"],
      ["name", "twitter:title", title], ["name", "twitter:description", description],
    ]) {
      let node = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!node) { node = document.createElement("meta"); node.setAttribute(attribute, key); document.head.appendChild(node); }
      node.content = content;
    }
  }, [title, description, lang]);
  return null;
}
