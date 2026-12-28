import type { Metadata } from "next";
import { Cta, PageHead } from "@/components/bits";
import { STEPS, UI } from "@/content/ui";
import { settings } from "@/lib/db";
import { num, tr, type Lang } from "@/lib/i18n";
import { html } from "@/lib/markdown";
import { meta } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return meta(lang, "/about", UI.about[lang], UI.siteDesc[lang]);
}

export default async function About({ params }: Props) {
  const { lang } = await params;
  const s = settings();
  return (
    <>
      <PageHead title={UI.about[lang]} />
      <div className="wrap grid gap-x-16 gap-y-12 py-14 sm:py-20 lg:grid-cols-[1.6fr_1fr]">
        <div className="prose text-xl" dangerouslySetInnerHTML={html(tr(s.about, lang))} />
        <div>
          <h2 className="text-2xl sm:text-2xl">{UI.howTitle[lang]}</h2>
          <ol className="mt-4 border-t-2 border-rule">
            {STEPS.map((x, i) => (
              <li key={i} className="border-b-2 border-rule py-3.5 text-lg font-semibold"><span className="text-red">{num(i + 1, lang)}. </span>{x.title[lang]}</li>
            ))}
          </ol>
        </div>
      </div>
      <Cta lang={lang} s={s} />
    </>
  );
}
