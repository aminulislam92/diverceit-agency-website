import Link from "next/link";
import { UI } from "@/content/ui";
import { lines, phone, tr, type Lang } from "@/lib/i18n";
import type { Settings, Work } from "@/lib/schema";
import { waLink } from "@/lib/site";

export function PageHead({ title, text }: { title: string; text?: string }) {
  return (
    <div className="border-b-2 border-rule bg-wash">
      <div className="wrap py-12 sm:py-16">
        <h1 className="max-w-4xl text-4xl sm:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-xl text-soft">{text}</p>}
      </div>
    </div>
  );
}

export const Shot = ({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={alt} width={1440} height={900} loading={eager ? "eager" : "lazy"} decoding="async"
    className="aspect-[16/10] h-auto w-full border-2 border-rule object-cover object-top" />
);

/** Work with a running demo: its picture, what it is, and the way in. */
export function LiveWork({ w, lang, full }: { w: Work; lang: Lang; full?: boolean }) {
  return (
    <article>
      <Link href={`/${lang}/work/${w.slug}`} tabIndex={-1} aria-hidden="true">{w.image && <Shot src={w.image} alt="" />}</Link>
      <h3 className="mt-5"><Link className="hover:text-red" href={`/${lang}/work/${w.slug}`}>{tr(w.title, lang)}</Link></h3>
      <p className="mt-2">{tr(w.summary, lang)}</p>
      {full && (
        <ul className="mt-5 grid list-disc gap-x-10 gap-y-1.5 pl-5 marker:text-red sm:grid-cols-2">
          {lines(tr(w.features, lang)).map((f) => <li key={f}>{f}</li>)}
        </ul>
      )}
      <p className={`${full ? "mt-5" : "mt-3"} flex flex-wrap gap-x-6 gap-y-2`}>
        {w.demoUrl && <a className="link" data-demo={w.slug} href={w.demoUrl} target="_blank" rel="noopener">{(w.kind === "software" ? UI.openDemo : UI.openSite)[lang]}</a>}
        <Link className="link" href={`/${lang}/work/${w.slug}`} aria-label={`${UI.details[lang]}: ${tr(w.title, lang)}`}>{UI.details[lang]}</Link>
      </p>
    </article>
  );
}

/** Software made to order, listed like lines in a register. */
export function CustomList({ items, lang }: { items: Work[]; lang: Lang }) {
  return (
    <ul className="border-t-2 border-rule">
      {items.map((w) => (
        <li key={w.id} className="border-b-2 border-rule">
          <Link href={`/${lang}/work/${w.slug}`} className="group grid gap-x-8 gap-y-1 py-5 hover:bg-wash sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] sm:px-3">
            <span>
              <span className="block text-xl font-bold group-hover:text-red">{tr(w.title, lang)}</span>
              <span className="text-soft">{tr(w.audience, lang)}</span>
            </span>
            <span className="sm:pt-0.5">{tr(w.summary, lang)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Cta({ lang, s }: { lang: Lang; s: Settings }) {
  return (
    <section className="cover stitched">
      <div className="wrap relative grid items-end gap-8 py-20 sm:py-24 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="text-4xl sm:text-5xl">{UI.ctaTitle[lang]}</h2>
          <p className="mt-4 max-w-xl text-xl">{UI.ctaText[lang]}</p>
        </div>
        <div className="lg:text-right">
          <a href={`tel:+88${s.phone}`} className="text-4xl font-bold tabular-nums hover:underline sm:text-[2.75rem]">{phone(s.phone, lang)}</a>
          <div className="mt-5 flex flex-wrap gap-3 lg:justify-end">
            <a className="btn-white" href={waLink(s.whatsapp, UI.waHello[lang])} target="_blank" rel="noopener">{UI.whatsapp[lang]}</a>
            <Link className="btn-white-line" href={`/${lang}/contact`}>{UI.contact[lang]}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
