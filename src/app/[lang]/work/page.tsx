import type { Metadata } from "next";
import { Cta, CustomList, LiveWork, PageHead } from "@/components/bits";
import { UI } from "@/content/ui";
import { list, settings } from "@/lib/db";
import { tr, type Lang } from "@/lib/i18n";
import { meta } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return meta(lang, "/work", UI.work[lang], list("work").map((x) => tr(x.title, lang)).join(", "));
}

export default async function WorkList({ params }: Props) {
  const { lang } = await params;
  const work = list("work");
  const live = work.filter((w) => w.kind === "software" && w.status === "live");
  const custom = work.filter((w) => w.kind === "software" && w.status === "custom");
  const sites = work.filter((w) => w.kind === "website");
  const grid = "mt-8 grid gap-x-12 gap-y-14 md:grid-cols-2";
  return (
    <>
      <PageHead title={UI.work[lang]} text={UI.liveText[lang]} />
      <div className="wrap space-y-16 py-14 sm:space-y-20 sm:py-20">
        {live.length > 0 && <section><h2>{UI.live[lang]}</h2><div className={grid}>{live.map((w) => <LiveWork key={w.id} w={w} lang={lang} />)}</div></section>}
        {custom.length > 0 && (
          <section>
            <h2>{UI.customTitle[lang]}</h2>
            <p className="mt-3 mb-8 text-lg text-soft">{UI.customText[lang]}</p>
            <CustomList items={custom} lang={lang} />
          </section>
        )}
        {sites.length > 0 && <section><h2>{UI.websites[lang]}</h2><div className={grid}>{sites.map((w) => <LiveWork key={w.id} w={w} lang={lang} />)}</div></section>}
      </div>
      <Cta lang={lang} s={settings()} />
    </>
  );
}
