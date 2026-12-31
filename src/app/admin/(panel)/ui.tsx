import Link from "next/link";
import type { ReactNode } from "react";
import { paidIn, type NoticeRow, type PaymentRow, type ProjectRow, type RenewalRow } from "@/lib/db";
import { dhakaDay } from "@/lib/day";
import { date, num, phone } from "@/lib/i18n";
import { ACTIVE_STATUS, PAY_METHODS, PROJECT_STATUS, RENEWAL_KINDS, type Message } from "@/lib/schema";
import { siteUrl, waTo } from "@/lib/site";
import { acceptNotice, rejectNotice, voidPayment } from "../money-actions";
import { AdminForm } from "../forms";

export function Head({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl sm:text-4xl">{title}</h1>{children}</div>;
}

export type Flags = { saved?: string; deleted?: string };
export function Done({ saved, deleted }: Flags) {
  if (!saved && !deleted) return null;
  return <p role="status" className="mb-6 border-l-4 border-ink bg-wash px-4 py-2.5 font-medium">{saved ? "সেভ হয়েছে। সাইটে এখনই দেখা যাচ্ছে।" : "মুছে ফেলা হয়েছে।"}</p>;
}

/** Times are kept in UTC; shown in Dhaka time. */
export const when = (utc: string) =>
  new Date(`${utc.replace(" ", "T")}Z`).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export { dhakaDay };

/** Phone, WhatsApp and email links for someone who got in touch. */
export function Reach({ m }: { m: { name: string; phone: string; email: string } }) {
  const local = m.phone.startsWith("01");
  if (!m.phone && !m.email) return <span className="text-soft">ফোন বা ইমেইল নেই</span>;
  return (
    <span className="flex flex-wrap gap-x-5 gap-y-1">
      {m.phone && <a className="link" href={`tel:${local ? `+88${m.phone}` : m.phone}`}>{phone(m.phone, "bn")}</a>}
      {m.phone && <a className="link" href={waTo(m.phone)} target="_blank" rel="noopener" aria-label={`WhatsApp: ${m.name}`}>WhatsApp</a>}
      {m.email && <a className="link break-all" href={`mailto:${m.email}`}>{m.email}</a>}
    </span>
  );
}

export const messageLink = (m: Message) => (
  <Link href={`/admin/messages/${m.id}`} className="text-lg font-bold hover:text-red">{m.name}</Link>
);

export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400_000);

export const Saved = ({ children = "সেভ হয়েছে।" }: { children?: ReactNode }) => (
  <p role="status" className="mb-6 border-l-4 border-ink bg-wash px-4 py-2.5 font-medium">{children}</p>
);

/** How long is left, or how late it is; only for work that isn't finished. */
function dueText(p: ProjectRow) {
  if (!p.due_on) return { text: "শেষ তারিখ দেওয়া হয়নি", late: false };
  if (!ACTIVE_STATUS.includes(p.status)) return { text: `শেষ তারিখ ${date(p.due_on, "bn")}`, late: false };
  const left = daysBetween(dhakaDay(), p.due_on);
  if (left < 0) return { text: `${num(-left, "bn")} দিন দেরি, শেষ তারিখ ছিল ${date(p.due_on, "bn")}`, late: true };
  return { text: left ? `${num(left, "bn")} দিন বাকি, শেষ তারিখ ${date(p.due_on, "bn")}` : "আজ শেষ তারিখ", late: left === 0 };
}

export function ProjectList({ items, showClient = true }: { items: ProjectRow[]; showClient?: boolean }) {
  return (
    <ul className="border-t-2 border-rule">
      {items.map((p) => {
        const due = dueText(p);
        return (
          <li key={p.id} className="grid gap-x-8 gap-y-1 border-b-2 border-rule py-4 sm:grid-cols-[1fr_auto]">
            <div className="min-w-0">
              <p><Link href={`/admin/projects/${p.id}`} className="text-lg font-bold hover:text-red">{p.title}</Link></p>
              {showClient && <p className="truncate"><Link href={`/admin/clients/${p.client_id}`} className="hover:underline">{[p.client, p.organisation].filter(Boolean).join(", ")}</Link></p>}
              <p className={due.late ? "font-medium text-red" : "text-soft"}>{due.text}</p>
            </div>
            <div className="sm:text-right">
              <p><span className="tag bg-wash">{PROJECT_STATUS[p.status]}</span></p>
              <p className="mt-1">{p.price ? `৳${num(p.price, "bn")}` : <span className="text-soft">দাম লেখা হয়নি</span>}</p>
              {p.price > 0 && p.status !== "stopped" && <p className={p.price > p.paid ? "text-red" : "text-soft"}>{p.price > p.paid ? `বাকি ৳${num(p.price - p.paid, "bn")}` : "পুরো টাকা জমা"}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** The admin's picture, or the first letter of their name. */
export function Avatar({ user, className }: { user: { name: string; email: string; photo: string }; className: string }) {
  if (user.photo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.photo} alt="" className={`${className} shrink-0 rounded-full object-cover`} />;
  return <span aria-hidden="true" className={`${className} flex shrink-0 items-center justify-center rounded-full bg-red font-bold text-white`}>{firstLetter(user.name || user.email)}</span>;
}

// A Bangla letter can be several characters (কৃ), so it is cut where a reader would.
const firstLetter = (s: string) => [...new Intl.Segmenter("bn").segment(s)][0]?.segment.toUpperCase() ?? "";

/** Payments with their receipts. A cancelled one stays in the list, struck through, with the reason. */
export function PaymentList({ items, showProject = true }: { items: PaymentRow[]; showProject?: boolean }) {
  return (
    <ul className="border-t-2 border-rule">
      {items.map((y) => (
        <li key={y.id} className="grid gap-x-8 gap-y-1 border-b-2 border-rule py-3.5 sm:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <p className={y.voided_at ? "text-soft line-through" : ""}><span className="text-lg font-bold">৳{num(y.amount, "bn")}</span><span className="ml-3">{date(y.paid_on, "bn")}, {PAY_METHODS[y.method].bn}{y.reference && `, ${y.reference}`}</span></p>
            {showProject && <p className="truncate"><Link href={`/admin/projects/${y.project_id}`} className="hover:underline">{y.client}, {y.title}</Link></p>}
            {y.note && <p className="text-soft">{y.note}</p>}
            {y.voided_at && <p className="font-medium text-red">বাতিল: {y.void_reason}</p>}
          </div>
          {!y.voided_at && (
            <div className="flex flex-wrap items-start gap-x-5 sm:justify-end">
              <a className="link" href={`/admin/print/receipt/${y.id}`} target="_blank">রসিদ</a>
              <details className="open:basis-full">
                <summary className="list-none underline underline-offset-4 hover:text-red [&::-webkit-details-marker]:hidden">বাতিল</summary>
                <AdminForm action={voidPayment.bind(null, y.id)} submit="জমাটা বাতিল করুন" className="mt-3 max-w-sm space-y-3 border-2 border-red p-4">
                  <label className="block"><span className="mb-1.5 block font-semibold">কেন বাতিল?</span><input name="reason" maxLength={300} className="field" /></label>
                </AdminForm>
              </details>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Payments clients say they have made. Red until checked: money may have come in that isn't in the books. */
export function NoticeList({ items, showProject = true }: { items: NoticeRow[]; showProject?: boolean }) {
  return (
    <ul className="border-t-2 border-rule">
      {items.map((n) => (
        <li key={n.id} className="border-b-2 border-rule py-4">
          <p><span className="text-lg font-bold">৳{num(n.amount, "bn")}</span><span className="ml-3">{PAY_METHODS[n.method].bn}, {date(n.paid_on, "bn")}</span></p>
          <p>লেনদেন নম্বর: <span className="font-bold break-all select-all">{n.reference}</span></p>
          {showProject && <p><Link href={`/admin/projects/${n.project_id}`} className="hover:underline">{n.client}, {n.title}</Link></p>}
          <p className="text-soft">জানিয়েছেন {when(n.created_at)}, এখন বাকি ৳{num(n.due, "bn")}</p>
          {n.used && <p className="font-medium text-red">সাবধান: এই লেনদেন নম্বর আগেই “{n.used}”-এ জমা লেখা আছে।</p>}
          <div className="mt-3 flex flex-wrap items-start gap-x-8 gap-y-3">
            <details className="open:basis-full">
              <summary className="font-semibold text-red underline underline-offset-4">টাকা এসেছে</summary>
              <AdminForm action={acceptNotice.bind(null, n.id)} submit="জমা লিখুন" className="mt-3 max-w-sm space-y-3">
                <label className="block"><span className="mb-1.5 block font-semibold">আপনার হিসাবে কত এসেছে?</span><input name="amount" inputMode="numeric" defaultValue={n.amount} className="field" /></label>
              </AdminForm>
            </details>
            <details className="open:basis-full">
              <summary className="underline underline-offset-4 hover:text-red">মেলেনি</summary>
              <AdminForm action={rejectNotice.bind(null, n.id)} submit="মেলেনি বলে জানান" className="mt-3 max-w-sm space-y-3">
                <label className="block"><span className="mb-1.5 block font-semibold">কেন?<span className="ml-2 font-normal text-soft">ক্লায়েন্ট এটা দেখবেন</span></span><input name="reason" maxLength={300} placeholder="এই নম্বরে কোনো টাকা আসেনি" className="field" /></label>
              </AdminForm>
            </details>
          </div>
        </li>
      ))}
    </ul>
  );
}

export const payLink = (token: string, lang = "bn") => `${siteUrl}/${lang}/pay/${token}`;

export const monthName = (m: string, month: "short" | "long" = "long", year = true) =>
  new Date(`${m}-01T00:00:00Z`).toLocaleDateString("bn-BD", { month, ...(year && { year: "numeric" }), timeZone: "UTC" });

/** The month `plus` months from this one, as YYYY-MM. */
export function shiftMonth(m: string, plus: number) {
  const d = new Date(`${m}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + plus);
  return d.toISOString().slice(0, 7);
}

/** Money received in each of the last six months. Every bar carries its own figure, so there is no axis to read. */
export function MonthChart() {
  const now = dhakaDay().slice(0, 7);
  const months = [-5, -4, -3, -2, -1, 0].map((n) => shiftMonth(now, n)).map((m) => ({ m, total: paidIn(m) }));
  const top = Math.max(...months.map((x) => x.total));
  if (!top) return null;
  return (
    <figure className="max-w-2xl">
      <figcaption className="mb-5 text-2xl font-bold">শেষ ৬ মাসের জমা</figcaption>
      <ol className="flex border-b-2 border-ink">
        {months.map((x) => (
          <li key={x.m} className="flex h-52 flex-1 flex-col items-center justify-end">
            <Link href={`/admin/payments?month=${x.m}`} aria-label={`${monthName(x.m)}: ৳${num(x.total, "bn")}`} className="group flex h-full w-full flex-col items-center justify-end">
              <span className="text-sm tabular-nums sm:text-base">{x.total ? num(x.total, "bn") : "০"}</span>
              <span className="mt-1 w-6 rounded-t bg-ink group-hover:bg-soft" style={{ height: `${(x.total / top) * 80}%` }} />
            </Link>
          </li>
        ))}
      </ol>
      <ol aria-hidden="true" className="flex pt-2 text-sm text-soft">{months.map((x) => <li key={x.m} className="flex-1 text-center">{monthName(x.m, "short", false)}</li>)}</ol>
    </figure>
  );
}

/** A reminder ready to send, worded for whether the period has ended yet. */
export const remindRenewal = (r: RenewalRow) =>
  waTo(
    r.phone,
    `আসসালামু আলাইকুম। Diverce IT থেকে বলছি। “${r.title}” (${RENEWAL_KINDS[r.kind]})-এর মেয়াদ ${date(r.due_on, "bn")} তারিখে শেষ ${r.due_on < dhakaDay() ? "হয়ে গেছে" : "হবে"}।${
      r.amount ? ` নবায়ন ফি ৳${num(r.bill_id ? r.bill_price - r.bill_paid || r.amount : r.amount, "bn")}।` : ""
    }${r.bill_token && r.bill_paid < r.bill_price ? ` বিল ও টাকা দেওয়ার নিয়ম: ${payLink(r.bill_token)}` : ""} চালু রাখতে চাইলে জানাবেন। ধন্যবাদ।`,
  );

export function RenewalList({ items, showClient = true }: { items: RenewalRow[]; showClient?: boolean }) {
  return (
    <ul className="border-t-2 border-rule">
      {items.map((r) => {
        const left = daysBetween(dhakaDay(), r.due_on);
        const paid = r.bill_id && r.bill_paid >= r.bill_price;
        return (
          <li key={r.id} className="grid gap-x-8 gap-y-1 border-b-2 border-rule py-4 sm:grid-cols-[1fr_auto]">
            <div className="min-w-0">
              <p><Link href={`/admin/renewals/${r.id}`} className="text-lg font-bold hover:text-red">{r.title}</Link><span className="ml-3 text-soft">{RENEWAL_KINDS[r.kind]}</span></p>
              {showClient && <p className="truncate"><Link href={`/admin/clients/${r.client_id}`} className="hover:underline">{[r.client, r.organisation].filter(Boolean).join(", ")}</Link></p>}
              <p className={r.active && left <= 7 ? "font-medium text-red" : "text-soft"}>
                {!r.active ? "বন্ধ" : left < 0 ? `${num(-left, "bn")} দিন আগে মেয়াদ শেষ, ${date(r.due_on, "bn")}` : left ? `${num(left, "bn")} দিন বাকি, মেয়াদ ${date(r.due_on, "bn")}` : "আজ মেয়াদ শেষ"}
              </p>
            </div>
            <div className="sm:text-right">
              <p>{r.amount ? `৳${num(r.amount, "bn")}` : <span className="text-soft">টাকা লেখা হয়নি</span>}</p>
              {r.bill_id && <p><Link href={`/admin/projects/${r.bill_id}`} className={`hover:underline ${paid ? "text-soft" : "text-red"}`}>{paid ? "বিলের টাকা জমা" : `বিল বাকি ৳${num(r.bill_price - r.bill_paid, "bn")}`}</Link></p>}
              {!!r.active && r.phone && !paid && left <= 30 && <p><a className="link" href={remindRenewal(r)} target="_blank" rel="noopener" aria-label={`WhatsApp-এ মনে করান: ${r.client}`}>WhatsApp-এ মনে করান</a></p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
