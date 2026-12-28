import type { Metadata } from "next";
import Link from "next/link";
import { Cta, CustomList, LiveWork } from "@/components/bits";
import { Khata } from "@/components/khata";
import { STEPS, UI } from "@/content/ui";
import { list, settings } from "@/lib/db";
import { date, num, tr, type Lang } from "@/lib/i18n";
import { meta, waLink } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "bn" ? "Diverce IT: ওয়েবসাইট ও সফটওয়্যার, জামালপুর" : "Diverce IT: websites and software from Jamalpur, Bangladesh";
  return { ...meta(lang, "", title, UI.siteDesc[lang]), title: { absolute: title } };
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  const s = settings();
  const work = list("work");
  const software = work.filter((w) => w.kind === "software");
  const [first, ...live] = software.filter((w) => w.status === "live");
  const custom = software.filter((w) => w.status === "custom");
  const services = list("service");
  const quotes = list("testimonial");
  const faqs = list("faq");
  const posts = list("post").slice(0, 2);
  const gap = "wrap py-16 sm:py-24";

  return (
    <>
      <section className="wrap pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[1.45fr_1fr]">
          <h1>{tr(s.heroTitle, lang)}</h1>
          <div>
            <p className="text-xl">{tr(s.heroText, lang)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn-red" href={waLink(s.whatsapp, UI.waHello[lang])} target="_blank" rel="noopener">{UI.whatsapp[lang]}</a>
              <Link className="btn-line" href={`/${lang}/work`}>{UI.seeSoftware[lang]}</Link>
            </div>
          </div>
        </div>
        <div className="mt-12"><Khata lang={lang} slugs={work.map((w) => w.slug)} /></div>
      </section>

      {first && (
        <section className="border-t-2 border-rule">
          <div className={gap}>
            <h2>{UI.liveTitle[lang]}</h2>
            <p className="mt-3 max-w-2xl text-xl text-soft">{UI.liveText[lang]}</p>
            <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-[1.7fr_1fr]">
              <LiveWork w={first} lang={lang} full />
              <div className="grid content-start gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-1">
                {live.slice(0, 2).map((w) => <LiveWork key={w.id} w={w} lang={lang} />)}
              </div>
            </div>
          </div>
        </section>
      )}

      {custom.length > 0 && (
        <section className="wrap grid gap-x-12 gap-y-8 pb-16 sm:pb-24 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="sm:text-4xl">{UI.customTitle[lang]}</h2>
            <p className="mt-3 text-lg text-soft">{UI.customText[lang]}</p>
            <p className="mt-4"><Link className="link" href={`/${lang}/contact`}>{UI.notListed[lang]}</Link></p>
          </div>
          <CustomList items={custom} lang={lang} />
        </section>
      )}

      {services.length > 0 && (
        <section className="border-y-2 border-rule bg-wash">
          <div className={gap}>
            <h2>{UI.servicesTitle[lang]}</h2>
            <p className="mt-3 text-xl text-soft">{UI.servicesText[lang]}</p>
            <div className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((x) => (
                <div key={x.id}>
                  <h3><Link className="hover:text-red" href={`/${lang}/services#${x.slug}`}>{tr(x.title, lang)}</Link></h3>
                  <p className="mt-2">{tr(x.summary, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={gap}>
        <h2>{UI.howTitle[lang]}</h2>
        <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((x, i) => (
            <li key={i} className="border-t-[3px] border-dashed border-red pt-5">
              <h3><span className="text-red">{num(i + 1, lang)}. </span>{x.title[lang]}</h3>
              <p className="mt-2">{x.text[lang]}</p>
            </li>
          ))}
        </ol>
      </section>

      {quotes.length > 0 && (
        <section className="border-t-2 border-rule">
          <div className={gap}>
            <h2>{UI.quotesTitle[lang]}</h2>
            <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
              {quotes.map((q) => (
                <figure key={q.id} className="border-l-4 border-margin pl-6">
                  <blockquote className="text-xl">{tr(q.quote, lang)}</blockquote>
                  <figcaption className="mt-4"><span className="block font-bold">{tr(q.name, lang)}</span><span className="text-soft">{tr(q.role, lang)}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {(faqs.length > 0 || posts.length > 0) && (
        <section className="border-t-2 border-rule">
          <div className={`${gap} grid gap-x-16 gap-y-14 lg:grid-cols-[1.4fr_1fr]`}>
            {faqs.length > 0 && (
              <div>
                <h2>{UI.faqTitle[lang]}</h2>
                <div className="mt-6 border-t-2 border-rule">
                  {faqs.map((f) => (
                    <details key={f.id} className="group border-b-2 border-rule">
                      <summary className="flex list-none items-start justify-between gap-4 py-4 text-xl font-semibold hover:text-red [&::-webkit-details-marker]:hidden">
                        {tr(f.question, lang)}
                        <span aria-hidden="true" className="text-2xl leading-7 text-red group-open:rotate-45">+</span>
                      </summary>
                      <p className="max-w-2xl pb-5 whitespace-pre-line">{tr(f.answer, lang)}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
            {posts.length > 0 && (
              <div>
                <h2>{UI.postsTitle[lang]}</h2>
                <ul className="mt-6 space-y-7">
                  {posts.map((p) => (
                    <li key={p.id}>
                      <h3><Link className="hover:text-red" href={`/${lang}/blog/${p.slug}`}>{tr(p.title, lang)}</Link></h3>
                      <p className="mt-1 text-soft"><time dateTime={p.date}>{date(p.date, lang)}</time></p>
                    </li>
                  ))}
                </ul>
                <p className="mt-6"><Link className="link" href={`/${lang}/blog`}>{UI.allPosts[lang]}</Link></p>
              </div>
            )}
          </div>
        </section>
      )}

      <Cta lang={lang} s={s} />
    </>
  );
}
