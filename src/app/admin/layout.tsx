import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../globals.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "অ্যাডমিন | Diverce IT", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="bn"><body className="min-h-dvh text-base">{children}</body></html>;
}
