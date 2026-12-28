import Link from "next/link";
import { paidIn, paymentsIn, unpaidProjects } from "@/lib/db";
import { num } from "@/lib/i18n";
import { dhakaDay, Head, MonthChart, monthName, PaymentList, ProjectList, shiftMonth } from "../ui";

export default async function Payments({ searchParams }: { searchParams: Promise<{ month?: string | string[] }> }) {
  const { month: asked } = await searchParams;
  const now = dhakaDay().slice(0, 7);
  const month = typeof asked === "string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(asked) && asked <= now ? asked : now;
  const items = paymentsIn(month);
  const unpaid = unpaidProjects();
  const move = "rounded-sm border-2 border-rule px-3 py-1.5 font-medium hover:border-ink";
  return (
    <>
      <Head title="টাকা" />
      <MonthChart />
      <section className="mt-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-2xl">{monthName(month)}: জমা ৳{num(paidIn(month), "bn")}</h2>
          <nav aria-label="মাস" className="flex gap-2">
            <Link className={move} href={`/admin/payments?month=${shiftMonth(month, -1)}`}>আগের মাস</Link>
            {month < now && <Link className={move} href={`/admin/payments?month=${shiftMonth(month, 1)}`}>পরের মাস</Link>}
          </nav>
        </div>
        {items.length ? <PaymentList items={items} /> : <p>এ মাসে কোনো জমা লেখা নেই। জমা লিখতে প্রজেক্টের পাতায় যান।</p>}
      </section>
      <section className="mt-12">
        <h2 className="mb-4 text-2xl sm:text-2xl">যাঁদের কাছে বাকি{unpaid.length > 0 && `: ৳${num(unpaid.reduce((n, p) => n + p.price - p.paid, 0), "bn")}`}</h2>
        {unpaid.length ? <ProjectList items={unpaid} /> : <p>কারও কাছে বাকি নেই।</p>}
      </section>
    </>
  );
}
