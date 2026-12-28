import type { Metadata } from "next";
import Link from "next/link";
import { Cta, PageHead } from "@/components/bits";
import { UI } from "@/content/ui";
import { list, settings } from "@/lib/db";
import { lines, tr, type Lang } from "@/lib/i18n";
import { meta } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return meta(lang, "/services", UI.services[lang], list("service").map((x) => tr(x.title, lang)).join(", "));
}

export default async function Services({ params }: Props) {
  const { lang } = await params;
  return (
    <>
      <PageHead title={UI.servicesTitle[lang]} text={UI.servicesText[lang]} />
      <div className="wrap py-6 sm:py-10">
        {list("service").map((x) => (
          <section key={x.id} id={x.slug} className="grid scroll-mt-6 gap-x-16 gap-y-6 border-b-2 border-rule py-10 last:border-0 md:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="text-3xl">{tr(x.title, lang)}</h2>
              <p className="mt-3 text-lg">{tr(x.summary, lang)}</p>
              <p className="mt-4"><Link className="link" href={`/${lang}/contact?topic=${encodeURIComponent(tr(x.title, lang))}`} aria-label={`${UI.wantThis[lang]}: ${tr(x.title, lang)}`}>{UI.wantThis[lang]}</Link></p>
            </div>
            <ul className="list-disc space-y-2 pl-5 marker:text-red">
              {lines(tr(x.features, lang)).map((f) => <li key={f}>{f}</li>)}
            </ul>
          </section>
        ))}
      </div>
      <Cta lang={lang} s={settings()} />
    </>
  );
}
