import type { Metadata } from "next";
import { Suspense } from "react";
import { Nunito } from "next/font/google";
import "./globals.css";
import { SITE_ORIGIN, pageMetadata, entryDescription } from "@/lib/page-metadata";
import { refreshCopy } from "@/lib/ui-refresh-copy";
import { HomeMark, HomeNavigation } from "@/components/HomeNavigation";

// The restyle order v1: Nunito, the variable weight axis, Latin only. next/font downloads it
// at build time and serves it from this site, so a student's browser sends nothing to Google.
// Chinese falls back to the system fonts named in globals.css.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = { metadataBase: new URL(SITE_ORIGIN), ...pageMetadata("EduBridge", entryDescription("home", "en"), "en") };

// Explicit props type instead of Next's generated LayoutProps global: the
// generated .next/types don't exist on a fresh CI checkout, and typecheck
// must not depend on a codegen step (CI fix, architect ruling).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const copy = {
    en: { label: refreshCopy("en")["nav.home"], ariaLabel: refreshCopy("en")["nav.homeAria"] },
    zh: { label: refreshCopy("zh")["nav.home"], ariaLabel: refreshCopy("zh")["nav.homeAria"] },
  };
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<HomeMark lang="en" copy={copy.en} />}>
          <HomeNavigation copy={copy} />
        </Suspense>
        <div className="site-page">{children}</div>
      </body>
    </html>
  );
}
