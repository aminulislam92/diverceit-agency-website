import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { settings } from "@/lib/db";
import { phone, tr, type Lang } from "@/lib/i18n";
import type { Client } from "@/lib/schema";
import { siteUrl } from "@/lib/site";
import { PrintButton } from "./print-button";

/** An A4 page to print or save as a PDF. The bar on top isn't printed. */
export function Sheet({ lang, title, facts, to, children }: { lang: Lang; title: string; facts: [string, string][]; to: Client; children: ReactNode }) {
  const s = settings();
  const bn = lang === "bn";
  return (
    <main lang={lang} className="min-h-dvh bg-wash p-4 sm:p-8 print:bg-white print:p-0">
      <div className="mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-4 print:hidden">
        <PrintButton>প্রিন্ট বা PDF</PrintButton>
        <a className="link" href={`?lang=${bn ? "en" : "bn"}`}>{bn ? "English" : "বাংলা"}</a>
      </div>
      <article className="mx-auto max-w-[210mm] bg-white p-6 sm:p-12 print:max-w-none print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-[3px] border-dashed border-red pb-6">
          <div><Logo /><p className="mt-3 text-sm">{tr(s.address, lang)}<br />{phone(s.phone, lang)}, {s.email}<br />{siteUrl.replace("https://", "")}</p></div>
          <div className="sm:text-right">
            <h1 className="text-3xl sm:text-4xl">{title}</h1>
            <dl className="mt-2">{facts.map(([k, v]) => <div key={k}><dt className="inline text-soft">{k}: </dt><dd className="inline font-semibold">{v}</dd></div>)}</dl>
          </div>
        </header>
        <section className="py-6">
          <p className="text-soft">{bn ? "যাঁর নামে" : "To"}</p>
          <p className="text-xl font-bold">{to.name}</p>
          {to.organisation && <p>{to.organisation}</p>}
          {to.address && <p>{to.address}</p>}
          {to.phone && <p>{phone(to.phone, lang)}</p>}
        </section>
        {children}
      </article>
    </main>
  );
}

export const number = (prefix: string, id: number) => `${prefix}-${String(id).padStart(4, "0")}`;
