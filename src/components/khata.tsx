"use client";

import Link from "next/link";
import { useState } from "react";
import { LEDGERS } from "@/content/ledger";
import { UI } from "@/content/ui";
import { num, type Lang } from "@/lib/i18n";

/** An open register: the paper page on the left, the same rows as software on the right. */
export function Khata({ lang, slugs }: { lang: Lang; slugs: string[] }) {
  const [at, setAt] = useState(0);
  const [taken, setTaken] = useState<string[]>([]);
  const book = LEDGERS[at];
  const rows = book.rows.map((r, i) => ({ ...r, i, now: !r.paid && taken.includes(`${at}-${i}`) }));
  const sum = (paid: boolean) => rows.filter((r) => (r.paid || r.now) === paid).reduce((n, r) => n + r.amount, 0);
  const cell = "flex h-12 items-center";

  return (
    <div>
      <fieldset>
        <legend className="mb-3 text-lg font-semibold">{UI.pickBusiness[lang]}</legend>
        <div className="flex flex-wrap gap-2">
          {LEDGERS.map((l, i) => (
            <label key={l.work} className="cursor-pointer rounded-sm border-2 border-rule px-4 py-2 font-medium hover:border-ink has-checked:border-red has-checked:bg-red has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-red">
              <input type="radio" name="business" className="sr-only" checked={i === at} onChange={() => setAt(i)} />
              {l.tab[lang]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="cover stitched mt-6 rounded-md p-5 max-sm:-mx-2 sm:p-7">
        <div className="relative grid grid-cols-1 md:grid-cols-2">
          {/* paper */}
          <section aria-label={UI.book[lang]} className="paper relative min-w-0 overflow-hidden rounded-t-sm pr-4 pl-14 font-hand text-lg text-ink sm:pr-6 md:rounded-l-sm md:rounded-tr-none">
            <div className="absolute inset-y-0 left-11 border-l-2 border-margin" />
            <p className={`${cell} justify-center text-xl`}>{book.book[lang]}</p>
            <ul>
              {rows.map((r) => (
                <li key={`${at}-${r.i}`} className={`${cell} gap-3 pt-1.5`}>
                  <span className="absolute left-0 w-11 text-center text-soft">{num(r.i + 1, lang)}</span>
                  <span className="flex-1 truncate">{r.name[lang]}</span>
                  <span className="hidden flex-1 truncate sm:block">{r.what[lang]}</span>
                  <span className={`w-32 shrink-0 text-right ${r.paid ? "" : "text-red"}`}>
                    {!r.paid && <span className="mr-2">{r.now ? UI.paid[lang] : UI.due[lang]}</span>}
                    <span className={`relative inline-block ${r.now ? "strike" : ""}`}>{num(r.amount, lang)}/-</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className={cell} /><div className={`${cell} max-md:hidden`} />
          </section>

          {/* the fold, with its stitching */}
          <div aria-hidden="true" className="absolute inset-y-0 left-1/2 z-10 -ml-px hidden border-l-3 border-dashed border-red/70 md:block" />

          {/* screen */}
          <section aria-label={UI.screen[lang]} className="flex min-w-0 flex-col rounded-b-sm bg-wash text-ink md:rounded-r-sm md:rounded-bl-none">
            <p className={`${cell} px-5 text-lg font-bold`}>{book.app[lang]}</p>
            <ul className="mx-3 rounded-sm bg-white">
              {rows.map((r) => (
                <li key={`${at}-${r.i}`} className={`${cell} gap-2 border-b border-rule px-3 sm:gap-3 last:border-0`}>
                  <span className="min-w-0 flex-1 truncate font-medium">{r.name[lang]}</span>
                  <span className="w-16 text-right tabular-nums sm:w-20">৳{num(r.amount, lang)}</span>
                  <span className="flex w-20 justify-end sm:w-28">
                    {r.paid || r.now ? (
                      <span className="tag bg-wash text-ink">{UI.paid[lang]}</span>
                    ) : (
                      <button type="button" onClick={() => setTaken([...taken, `${at}-${r.i}`])} aria-label={`${UI.take[lang]}: ${r.name[lang]}`}
                        className="rounded-sm bg-red px-2.5 py-1.5 text-sm leading-5 font-semibold whitespace-nowrap text-white hover:bg-deep">
                        {UI.take[lang]}
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <dl aria-live="polite" className="flex flex-1 items-center justify-between gap-4 px-5 py-4">
              <div><dt className="text-sm text-soft">{UI.totalPaid[lang]}</dt><dd className="text-2xl leading-tight font-bold tabular-nums">৳{num(sum(true), lang)}</dd></div>
              <div className="text-right"><dt className="text-sm text-soft">{UI.totalDue[lang]}</dt><dd className="text-2xl leading-tight font-bold text-red tabular-nums">৳{num(sum(false), lang)}</dd></div>
            </dl>
          </section>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-x-8 gap-y-1">
        <p>{book.does[lang]}{" "}
          {slugs.includes(book.work) && <Link className="link whitespace-nowrap" href={`/${lang}/work/${book.work}`}>{UI.seeThis[lang]}</Link>}
        </p>
        <p className="text-soft">{UI.sample[lang]}</p>
      </div>
    </div>
  );
}
