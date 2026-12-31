import Link from "next/link";
import { UI } from "@/content/ui";
import { phone, tr, type Lang } from "@/lib/i18n";
import type { Settings, Work } from "@/lib/schema";
import { waLink } from "@/lib/site";
import { Logo } from "./logo";

export function Footer({ lang, s, work }: { lang: Lang; s: Settings; work: Work[] }) {
  const social = [["Facebook", s.facebook], ["LinkedIn", s.linkedin], ["YouTube", s.youtube]].filter(([, u]) => u);
  const li = "leading-tight hover:underline underline-offset-4";
  return (
    <footer className="cover">
      {/* the stitching that joins the cover to the page above */}
      <div className="border-t-[3px] border-dashed border-white/55" />
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_1fr]">
        <div>
          <Logo onRed />
          <address className="mt-6 space-y-2 not-italic">
            <p><a className={li} href={`tel:+88${s.phone}`}>{phone(s.phone, lang)}</a></p>
            <p><a className={li} href={waLink(s.whatsapp)}>WhatsApp</a></p>
            <p><a className={li} href={`mailto:${s.email}`}>{s.email}</a></p>
            <p>{tr(s.address, lang)}</p>
          </address>
        </div>
        <nav aria-label={UI.work[lang]}>
          <ul className="space-y-2.5">
            {work.filter((w) => w.kind === "software").map((w) => (
              <li key={w.id}><Link className={li} href={`/${lang}/work/${w.slug}`}>{tr(w.title, lang)}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label={UI.menu[lang]}>
          <ul className="space-y-2.5">
            {([["/services", UI.services], ["/about", UI.about], ["/blog", UI.blog], ["/contact", UI.contact], ["/terms", UI.terms], ["/privacy", UI.privacy]] as const).map(([h, l]) => (
              <li key={h}><Link className={li} href={`/${lang}${h}`}>{l[lang]}</Link></li>
            ))}
            {social.map(([n, u]) => <li key={n}><a className={li} href={u} rel="me noopener" target="_blank">{n}</a></li>)}
          </ul>
        </nav>
      </div>
      <p className="wrap pb-8 text-white/85">© {new Date().getFullYear()} Diverce IT</p>
    </footer>
  );
}
