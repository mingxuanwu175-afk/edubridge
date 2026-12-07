import type { Metadata } from "next";
import { refreshCopy } from "./ui-refresh-copy";

export const SITE_ORIGIN = "https://edubridge-weld.vercel.app";
export function pageMetadata(title: string, description: string, lang: "en" | "zh", privatePage = false): Metadata {
  return {
    title, description,
    openGraph: { title, description, siteName: "EduBridge", type: "website", locale: lang === "zh" ? "zh_CN" : "en_GB", images: [{ url: "/share.png", width: 1200, height: 630, alt: "EduBridge · IB MYP Design" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/share.png"] },
    ...(privatePage ? { robots: { index: false, follow: false } } : {}),
  };
}
export function entryDescription(kind: "home" | "portfolio" | "explain" | "misconceptions" | "peer" | "tutorial", lang: "en" | "zh"): string {
  return refreshCopy(lang)[`meta.${kind}`];
}
