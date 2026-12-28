import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { get, paymentsOf, project, settings } from "@/lib/db";
import { date, num, tr } from "@/lib/i18n";
import { PAY_METHODS, type Client } from "@/lib/schema";
import { takaInWords } from "@/lib/words";
import { dhakaDay } from "../../../(panel)/ui";
import { number, Sheet } from "../../sheet";

// The name the browser gives the PDF.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: `Diverce IT ${number("INV", Number((await params).id))}` };
}

export default async function Invoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const lang = (await searchParams).lang === "en" ? "en" : "bn";
  const p = /^\d{1,15}$/.test(id) ? project(Number(id)) : undefined;
  if (!p?.price) notFound();
  const client = get<Client>("SELECT * FROM clients WHERE id = ?", p.client_id)!;
  const payments = paymentsOf(p.id).filter((y) => !y.voided_at);
  const t = (bn: string, en: string) => (lang === "bn" ? bn : en);
  const taka = (n: number) => `৳${num(n, lang)}`;
  const due = p.price - p.paid;
  const payInfo = tr(settings().payInfo, lang);
  const row = "flex justify-between gap-6 py-2";
  return (
    <Sheet lang={lang} title={t("ইনভয়েস", "Invoice")} to={client} facts={[[t("নম্বর", "No"), number("INV", p.id)], [t("তারিখ", "Date"), date(dhakaDay(), lang)]]}>
      <table className="w-full">
        <thead><tr className="border-y-2 border-ink text-left"><th className="py-2">{t("কাজ", "Work")}</th><th className="py-2 text-right">{t("টাকা", "Taka")}</th></tr></thead>
        <tbody><tr className="border-b-2 border-rule"><td className="py-3 pr-6">{p.title}</td><td className="py-3 text-right whitespace-nowrap tabular-nums">{taka(p.price)}</td></tr></tbody>
      </table>
      <div className="mt-6 ml-auto max-w-md">
        <p className={`${row} font-semibold`}><span>{t("মোট", "Total")}</span><span className="tabular-nums">{taka(p.price)}</span></p>
        {payments.map((y) => (
          <p key={y.id} className={`${row} border-t border-rule`}><span>{t("জমা", "Paid")}, {date(y.paid_on, lang)}, {PAY_METHODS[y.method][lang]}</span><span className="tabular-nums">{taka(y.amount)}</span></p>
        ))}
        <p className={`${row} border-t-2 border-ink text-2xl font-bold`}><span>{due ? t("বাকি", "Balance due") : t("পুরো টাকা পরিশোধিত", "Paid in full")}</span><span className="tabular-nums">{taka(due)}</span></p>
        {due > 0 && <p className="text-right">{takaInWords(due, lang)}</p>}
      </div>
      {due > 0 && payInfo && <section className="mt-10"><h2 className="text-lg sm:text-lg">{t("কীভাবে টাকা দেবেন", "How to pay")}</h2><p className="mt-1 whitespace-pre-line">{payInfo}</p></section>}
    </Sheet>
  );
}
