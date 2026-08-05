import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
