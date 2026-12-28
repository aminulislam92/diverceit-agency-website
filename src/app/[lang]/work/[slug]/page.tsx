import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, Shot } from "@/components/bits";
import { UI } from "@/content/ui";
import { bySlug, list, settings } from "@/lib/db";
import { lines, tr, type Lang } from "@/lib/i18n";
import { html } from "@/lib/markdown";
import { meta, waLink } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const w = bySlug("work", slug);
  return w ? meta(lang, `/work/${slug}`, tr(w.title, lang), tr(w.summary, lang), w.image || undefined) : {};
}

export default async function WorkPage({ params }: Props) {
  const { lang, slug } = await params;
  const w = bySlug("work", slug);
  if (!w) notFound();
  const s = settings();
  const title = tr(w.title, lang);
  const live = w.status === "live";
  const others = list("work").filter((x) => x.id !== w.id);
  return (
    <>
      <div className="border-b-2 border-rule bg-wash">
        <div className={`wrap grid items-center gap-x-12 gap-y-8 py-12 sm:py-16 ${w.image ? "lg:grid-cols-[1fr_1.1fr]" : ""}`}>
          <div>
            <p className={`tag ${live ? "bg-red text-white" : "border-2 border-ink"}`}>{(live ? UI.live : UI.custom)[lang]}</p>
            <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
            <p className="mt-4 max-w-2xl text-xl">{tr(w.summary, lang)}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {w.demoUrl && <a className="btn-red" data-demo={w.slug} href={w.demoUrl} target="_blank" rel="noopener">{(w.kind === "software" ? UI.openDemo : UI.openSite)[lang]}</a>}
              <a className={w.demoUrl ? "btn-line" : "btn-red"} href={waLink(s.whatsapp, `${UI.waHello[lang]} (${title})`)} target="_blank" rel="noopener">{UI.whatsapp[lang]}</a>
            </div>
          </div>
          {w.image && <Shot src={w.image} alt={title} eager />}
        </div>
      </div>
      <div className="wrap grid gap-x-16 gap-y-12 py-14 sm:py-20 lg:grid-cols-[1.6fr_1fr]">
        <div>
          {tr(w.features, lang) && (
            <>
              <h2 className="sm:text-4xl">{(live ? UI.canDo : UI.couldDo)[lang]}</h2>
              <ul className="paper mt-6 pl-14 text-lg [--line:3.5rem] relative overflow-hidden">
                <li aria-hidden="true" className="absolute inset-y-0 left-11 border-l-2 border-margin" />
                {lines(tr(w.features, lang)).map((f) => <li key={f} className="flex h-14 items-center leading-tight">{f}</li>)}
              </ul>
            </>
          )}
          <div className="prose mt-10" dangerouslySetInnerHTML={html(tr(w.body, lang))} />
        </div>
        <aside className="space-y-7 lg:pt-3">
          {tr(w.audience, lang) && <div><h3 className="text-lg sm:text-lg">{UI.forWhom[lang]}</h3><p>{tr(w.audience, lang)}</p></div>}
          {w.tech && <div><h3 className="text-lg sm:text-lg">{UI.tech[lang]}</h3><p>{w.tech}</p></div>}
          <div>
            <h3 className="text-lg sm:text-lg">{UI.otherWork[lang]}</h3>
            <ul className="mt-1 space-y-1.5">
              {others.map((x) => <li key={x.id}><Link className="underline decoration-rule decoration-2 underline-offset-4 hover:decoration-red" href={`/${lang}/work/${x.slug}`}>{tr(x.title, lang)}</Link></li>)}
            </ul>
          </div>
        </aside>
      </div>
      <Cta lang={lang} s={s} />
    </>
  );
}
