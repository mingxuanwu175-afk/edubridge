"use client";

import { useSyncExternalStore } from "react";

const readHash = () => window.location.hash;
const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

/** Keep a document anchor (or private peer fragment) entirely in the browser. */
export function LanguageLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  return <a href={`${href}${hash}`} className={className}>{children}</a>;
}
