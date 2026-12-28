import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { UI } from "@/content/ui";
import { list } from "@/lib/db";
import { date, tr, type Lang } from "@/lib/i18n";
import { meta } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return meta(lang, "/blog", UI.blog[lang], UI.siteDesc[lang]);
}

export default async function Blog({ params }: Props) {
  const { lang } = await params;
  const posts = list("post");
  return (
    <>
      <PageHead title={UI.blog[lang]} />
      <div className="wrap py-6 sm:py-10">
        {posts.length === 0 && <p className="py-10 text-xl">{UI.noPosts[lang]}</p>}
        {posts.map((p) => (
          <article key={p.id} className="grid gap-x-10 gap-y-2 border-b-2 border-rule py-9 last:border-0 md:grid-cols-[12rem_1fr]">
            <p className="text-soft md:pt-2"><time dateTime={p.date}>{date(p.date, lang)}</time></p>
            <div>
              <h2 className="text-2xl sm:text-3xl"><Link className="hover:text-red" href={`/${lang}/blog/${p.slug}`}>{tr(p.title, lang)}</Link></h2>
              <p className="mt-2 max-w-2xl text-lg">{tr(p.summary, lang)}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
