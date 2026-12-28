import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { get, payment, paymentsOf, project } from "@/lib/db";
import { date, num } from "@/lib/i18n";
import { PAY_METHODS, type Client } from "@/lib/schema";
import { takaInWords } from "@/lib/words";
import { number, Sheet } from "../../sheet";

// The name the browser gives the PDF.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: `Diverce IT ${number("RCV", Number((await params).id))}` };
}

export default async function Receipt({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const lang = (await searchParams).lang === "en" ? "en" : "bn";
  const y = /^\d{1,15}$/.test(id) ? payment(Number(id)) : undefined;
  if (!y) notFound();
  const p = project(y.project_id)!;
  // As it stood with this payment, so that printing it again later gives the same receipt.
  const all = paymentsOf(p.id);
  const paid = all.slice(0, all.findIndex((x) => x.id === y.id) + 1).reduce((n, x) => n + (x.voided_at ? 0 : x.amount), 0);
  const client = get<Client>("SELECT * FROM clients WHERE id = ?", p.client_id)!;
  const t = (bn: string, en: string) => (lang === "bn" ? bn : en);
  const taka = (n: number) => `৳${num(n, lang)}`;
  const facts: [string, string][] = [
    [t("কাজ", "For"), p.title],
    [t("কীভাবে দিয়েছেন", "Paid by"), [PAY_METHODS[y.method][lang], y.reference].filter(Boolean).join(", ")],
    [t("মোট দাম", "Total price"), taka(p.price)],
    [t("এ পর্যন্ত জমা", "Paid so far"), taka(paid)],
    [t("বাকি", "Balance due"), taka(p.price - paid)],
  ];
  return (
    <Sheet lang={lang} title={t("টাকা জমার রসিদ", "Payment receipt")} to={client} facts={[[t("নম্বর", "No"), number("RCV", y.id)], [t("তারিখ", "Date"), date(y.paid_on, lang)]]}>
      {y.voided_at && <p className="mb-6 border-[3px] border-red p-4 text-center text-3xl font-bold text-red">{t("বাতিল", "CANCELLED")}</p>}
      <div className="border-y-2 border-ink py-5"><p className="text-4xl font-bold tabular-nums">{taka(y.amount)}</p><p className="mt-1">{takaInWords(y.amount, lang)}</p></div>
      <dl className="mt-4">{facts.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-rule py-2.5"><dt className="text-soft">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>
      <p className="mt-24 ml-auto w-56 border-t-2 border-ink pt-2 text-center">{t("Diverce IT-এর পক্ষে স্বাক্ষর", "Signature, Diverce IT")}</p>
    </Sheet>
  );
}
