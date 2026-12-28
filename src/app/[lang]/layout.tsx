import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Counter } from "@/components/counter";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { UI } from "@/content/ui";
import { list, settings } from "@/lib/db";
import { isLang, tr } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import "../globals.css";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#b8131f" };
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Diverce IT", template: "%s | Diverce IT" },
};

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const s = settings();
  const org = {
    "@context": "https://schema.org", "@type": "ProfessionalService", name: "Diverce IT", url: siteUrl,
    logo: `${siteUrl}/icon.svg`, image: `${siteUrl}/og.png`, description: UI.siteDesc[lang], telephone: `+88${s.phone}`, email: s.email,
    address: { "@type": "PostalAddress", streetAddress: tr(s.address, lang), addressCountry: "BD" },
    sameAs: [s.facebook, s.linkedin, s.youtube].filter(Boolean),
  };
  return (
    <html lang={lang}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">{UI.skip[lang]}</a>
        <Header lang={lang} />
        <main id="main" className="flex-1">{children}</main>
        <Footer lang={lang} s={s} work={list("work")} />
        <Counter />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
