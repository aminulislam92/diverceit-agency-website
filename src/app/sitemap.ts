import type { MetadataRoute } from "next";
import { list } from "@/lib/db";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const day = (s: string) => new Date(`${s.replace(" ", "T")}Z`);
  const pages: [path: string, changed?: Date][] = [
    [""], ["/services"], ["/work"], ["/about"], ["/blog"], ["/contact"], ["/terms"], ["/privacy"],
    ...list("work").map((w): [string, Date] => [`/work/${w.slug}`, day(w.updatedAt)]),
    ...list("post").map((p): [string, Date] => [`/blog/${p.slug}`, day(p.updatedAt)]),
  ];
  return pages.flatMap(([path, lastModified]) =>
    ["bn", "en"].map((lang) => ({
      url: `${siteUrl}/${lang}${path}`, lastModified,
      alternates: { languages: { bn: `${siteUrl}/bn${path}`, en: `${siteUrl}/en${path}` } },
    })),
  );
}
