import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { ContactForm } from "@/components/contact-form";
import { UI } from "@/content/ui";
import { list, settings } from "@/lib/db";
import { phone, tr, type Lang } from "@/lib/i18n";
import { meta, waLink } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ topic?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return meta(lang, "/contact", UI.contact[lang], UI.contactText[lang]);
}

export default async function Contact({ params, searchParams }: Props) {
  const { lang } = await params;
  const { topic } = await searchParams;
  const s = settings();
  const topics = [...list("service"), ...list("work").filter((w) => w.kind === "software")].map((x) => tr(x.title, lang));
  const big = "text-2xl font-bold hover:text-red";
  return (
    <>
      <PageHead title={UI.contactTitle[lang]} text={UI.contactText[lang]} />
      <div className="wrap grid gap-x-16 gap-y-12 py-14 sm:py-20 lg:grid-cols-[1.6fr_1fr]">
        <ContactForm lang={lang} topics={topics} topic={typeof topic === "string" && topics.includes(topic) ? topic : ""} />
        <div className="space-y-7">
          <div><p className="text-soft">{UI.phoneLabel[lang]}</p><a className={big} href={`tel:+88${s.phone}`}>{phone(s.phone, lang)}</a></div>
          <div><p className="text-soft">WhatsApp</p><a className={big} href={waLink(s.whatsapp, UI.waHello[lang])} target="_blank" rel="noopener">{phone(s.whatsapp, lang)}</a></div>
          <div><p className="text-soft">{UI.emailLabel[lang]}</p><a className={big} href={`mailto:${s.email}`}>{s.email}</a></div>
          {tr(s.address, lang) && <div><p className="text-soft">{UI.addressLabel[lang]}</p><p className="text-2xl font-bold">{tr(s.address, lang)}</p></div>}
        </div>
      </div>
    </>
  );
}
