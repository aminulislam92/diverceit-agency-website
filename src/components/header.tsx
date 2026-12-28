"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { UI } from "@/content/ui";
import type { Lang } from "@/lib/i18n";
import { Logo } from "./logo";

export function Header({ lang }: { lang: Lang }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const other = lang === "bn" ? "en" : "bn";
  const items = [
    ["/work", UI.work], ["/services", UI.services], ["/about", UI.about], ["/blog", UI.blog],
  ] as const;
  const links = items.map(([href, label]) => {
    const to = `/${lang}${href}`;
    const here = path === to || path.startsWith(`${to}/`);
    return (
      <Link key={href} href={to} onClick={() => setOpen(false)} aria-current={here ? "page" : undefined}
        className="block py-3 text-lg font-medium decoration-red decoration-2 underline-offset-8 hover:underline aria-[current]:underline lg:py-2 lg:text-base">
        {label[lang]}
      </Link>
    );
  });
  const switcher = (
    // A plain link: the page's language attribute and fonts change with a full load.
    <a href={path.replace(/^\/(bn|en)/, `/${other}`)} lang={other} hrefLang={other}
      onClick={() => { document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`; }}
      className="inline-flex min-h-11 items-center px-2 font-medium hover:underline">
      {other === "en" ? "English" : "বাংলা"}
    </a>
  );
  return (
    <header className="relative z-20 border-b-2 border-rule bg-white">
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
        <Link href={`/${lang}`} onClick={() => setOpen(false)}><Logo /></Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label={UI.menu[lang]}>
          {links}
          {switcher}
          <Link href={`/${lang}/contact`} className="btn-red min-h-11 px-5 py-2 text-base">{UI.talk[lang]}</Link>
        </nav>
        <div className="flex items-center gap-1 lg:hidden">
          {switcher}
          <button type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}
            className="min-h-11 rounded-sm border-2 border-ink px-4 font-semibold">
            {open ? UI.close[lang] : UI.menu[lang]}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label={UI.menu[lang]} className="wrap absolute inset-x-0 top-full border-b-2 border-rule bg-white pb-6 lg:hidden">
          <div className="divide-y divide-rule">{links}</div>
          <Link href={`/${lang}/contact`} onClick={() => setOpen(false)} className="btn-red mt-4 w-full">{UI.talk[lang]}</Link>
        </nav>
      )}
    </header>
  );
}
