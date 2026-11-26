import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

// The restyle order v1: Nunito, the variable weight axis, Latin only. next/font downloads it
// at build time and serves it from this site, so a student's browser sends nothing to Google.
// Chinese falls back to the system fonts named in globals.css.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EduBridge — A1 Quick Check",
  description:
    "Checkpoint diagnosis for IB MYP Design Criterion A1. Shows what your draft already covers and what is not there yet — with evidence from your own words.",
};

// Explicit props type instead of Next's generated LayoutProps global: the
// generated .next/types don't exist on a fresh CI checkout, and typecheck
// must not depend on a codegen step (CI fix, architect ruling).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
