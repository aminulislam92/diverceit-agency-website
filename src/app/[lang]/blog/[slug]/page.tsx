import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta } from "@/components/bits";
import { UI } from "@/content/ui";
import { bySlug, settings } from "@/lib/db";
import { date, tr, type Lang } from "@/lib/i18n";
import { html } from "@/lib/markdown";
import { meta, siteUrl } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = bySlug("post", slug);
  return p ? meta(lang, `/blog/${slug}`, tr(p.title, lang), tr(p.summary, lang), p.image || undefined) : {};
}

export default async function PostPage({ params }: Props) {
  const { lang, slug } = await params;
  const p = bySlug("post", slug);
  if (!p) notFound();
  const ld = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: tr(p.title, lang), description: tr(p.summary, lang),
    datePublished: p.date, inLanguage: lang, url: `${siteUrl}/${lang}/blog/${slug}`, author: { "@type": "Organization", name: "Diverce IT", url: siteUrl },
  };
  return (
    <>
      <article className="wrap py-12 sm:py-16">
        <p><Link className="link" href={`/${lang}/blog`}>{UI.allPosts[lang]}</Link></p>
        <h1 className="mt-6 max-w-4xl text-4xl sm:text-5xl">{tr(p.title, lang)}</h1>
        <p className="mt-4 text-soft"><time dateTime={p.date}>{date(p.date, lang)}</time></p>
        {p.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt="" className="mt-8 h-auto w-full max-w-4xl" />
        )}
        <div className="prose mt-8" dangerouslySetInnerHTML={html(tr(p.body, lang))} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      </article>
      <Cta lang={lang} s={settings()} />
    </>
  );
}
