import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_ORIGIN, pageMetadata, entryDescription } from "@/lib/page-metadata";
import { getUiCopy } from "@/content/registry";
import { buildHomeChrome } from "@/lib/home-chrome";
import { refreshCopy } from "@/lib/ui-refresh-copy";
import { HomeMark, HomeNavigation } from "@/components/HomeNavigation";
import { UIInteraction } from "@/components/UIInteraction";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono-code", subsets: ["latin"], weight: "variable", display: "swap" });

export const metadata: Metadata = { metadataBase: new URL(SITE_ORIGIN), ...pageMetadata("EduBridge", entryDescription("home", "en"), "en") };

// Explicit props type instead of Next's generated LayoutProps global: the
// generated .next/types don't exist on a fresh CI checkout, and typecheck
// must not depend on a codegen step (CI fix, architect ruling).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const copy = Object.fromEntries((["en", "zh"] as const).map(lang => {
    const refresh = refreshCopy(lang), ui = getUiCopy(lang);
    return [lang, { label: refresh["nav.home"], ariaLabel: refresh["nav.homeAria"], overview: refresh["home.overview"], portfolio: ui.portfolio.title, pitfalls: ui.explain.misconceptions_link, menu: refresh["nav.menu"], closeMenu: refresh["nav.closeMenu"], primary: refresh["nav.primary"], language: refresh["nav.language"], english: refresh["nav.english"], chinese: refresh["nav.chinese"], practice: refresh["tutorial.entry"], help: refresh["polish.help"] }];
  })) as import("@/components/HomeNavigation").HomeNavigationCopy;
  const boards = buildHomeChrome().boards.filter(board => board.checked).map(board => ({ id: board.id, name: board.name }));
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <UIInteraction />
        <Suspense fallback={<HomeMark lang="en" copy={copy.en} />}>
          <HomeNavigation copy={copy} boards={boards} />
        </Suspense>
        <div className="site-page">{children}</div>
      </body>
    </html>
  );
}
