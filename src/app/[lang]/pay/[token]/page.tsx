import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoticeForm } from "@/components/notice-form";
import { UI } from "@/content/ui";
import { dhakaDay } from "@/lib/day";
import { noticesOf, paymentsOf, projectByToken, settings } from "@/lib/db";
import { date, num, phone, tr, type Lang } from "@/lib/i18n";
import { PAY_METHODS } from "@/lib/schema";
import { waLink } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang; token: string }> };

// Whoever has the address can see the bill, so it stays out of search engines and isn't told to other sites.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: UI.bill[(await params).lang], robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** A client's bill, opened from the link we sent them. */
export default async function Pay({ params }: Props) {
  const { lang, token } = await params;
  const p = projectByToken(token);
  if (!p?.price) notFound();
  const s = settings();
  const taka = (n: number) => `৳${num(n, lang)}`;
  const due = p.price - p.paid;
  const payments = paymentsOf(p.id).filter((y) => !y.voided_at);
  const notices = noticesOf(p.id).filter((n) => n.status !== "accepted");
  const payInfo = tr(s.payInfo, lang);
  const row = "flex justify-between gap-6 border-b border-rule py-3";
  const contact = (
    <p className="flex flex-wrap gap-x-6 gap-y-1"><a className="link" href={`tel:+88${s.phone}`}>{phone(s.phone, lang)}</a><a className="link" href={waLink(s.whatsapp)} target="_blank" rel="noopener">WhatsApp</a></p>
  );
  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <p className="text-soft">{UI.bill[lang]} INV-{String(p.id).padStart(4, "0")}</p>
      <h1 className="mt-1 text-3xl sm:text-4xl">{p.title}</h1>
      <p className="mt-2 text-lg">{[p.client, p.organisation].filter(Boolean).join(", ")}</p>

      <div className="mt-8 border-t-2 border-ink">
        <p className={row}><span>{UI.total[lang]}</span><span className="tabular-nums">{taka(p.price)}</span></p>
        {payments.map((y) => (
          <p key={y.id} className={row}><span>{UI.paid[lang]}, {date(y.paid_on, lang)}, {PAY_METHODS[y.method][lang]}</span><span className="tabular-nums">{taka(y.amount)}</span></p>
        ))}
        <p className={`flex justify-between gap-6 py-4 text-2xl font-bold ${due ? "text-red" : ""}`}><span>{UI.due[lang]}</span><span className="tabular-nums">{taka(due)}</span></p>
      </div>

      {due > 0 && notices.length > 0 && (
        <ul className="mt-4 space-y-3 border-l-4 border-ink bg-wash px-5 py-4">
          {notices.map((n) => (
            <li key={n.id}>
              <span className={`font-semibold ${n.status === "rejected" ? "text-red" : ""}`}>{UI[n.status === "rejected" ? "notMatched" : "checking"][lang]}:</span>{" "}
              {taka(n.amount)}, {PAY_METHODS[n.method][lang]}, <span className="inline-block max-w-full break-all">{n.reference}</span>{n.reason && <>. {n.reason}</>}
            </li>
          ))}
        </ul>
      )}

      {due === 0 ? <p className="mt-4 text-xl font-semibold">{UI.billPaid[lang]}</p>
        : p.status === "stopped" ? <div className="mt-6 space-y-2"><p>{UI.billStopped[lang]}</p>{contact}</div>
        : (
          <>
            <section className="mt-10 mb-12">
              <h2 className="text-2xl sm:text-3xl">{UI.howToPay[lang]}</h2>
              <p className="mt-3 mb-3 text-lg whitespace-pre-line">{payInfo || UI.askHowToPay[lang]}</p>
              {contact}
              <p className="mt-4"><Link className="link" href={`/${lang}/terms`}>{UI.terms[lang]}</Link></p>
            </section>
            <NoticeForm lang={lang} token={token} due={due} today={dhakaDay()} />
          </>
        )}
    </div>
  );
}
