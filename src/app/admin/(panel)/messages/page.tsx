import Form from "next/form";
import Link from "next/link";
import { messages } from "@/lib/db";
import { date, num, phone } from "@/lib/i18n";
import { MESSAGE_STATUS, OPEN_STATUS } from "@/lib/schema";
import { dhakaDay, Done, Head, messageLink, when, type Flags } from "../ui";

export default async function Messages({ searchParams }: { searchParams: Promise<Flags & { status?: string | string[]; q?: string | string[] }> }) {
  const p = await searchParams;
  const status = typeof p.status === "string" && Object.hasOwn(MESSAGE_STATUS, p.status) ? p.status : "";
  const q = typeof p.q === "string" ? p.q.trim() : "";
  const items = messages({ status, q });
  const today = dhakaDay();
  const to = (s: string) => `/admin/messages?${new URLSearchParams({ ...(s && { status: s }), ...(q && { q }) })}`;
  return (
    <>
      <Head title="মেসেজ"><Link href="/admin/messages/new" className="btn-red min-h-11 text-base">কাস্টমার যোগ করুন</Link></Head>
      <Done deleted={p.deleted} />
      <Form key={`${status} ${q}`} action="/admin/messages" className="mb-5 flex max-w-xl gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input type="search" name="q" defaultValue={q} aria-label="মেসেজ খুঁজুন" placeholder="নাম, ফোন বা কাজের কথা" className="field" />
        <button className="btn-line min-h-11 text-base">খুঁজুন</button>
      </Form>
      <nav aria-label="অবস্থা অনুযায়ী" className="mb-6 flex flex-wrap gap-2">
        {[["", "সব"], ...Object.entries(MESSAGE_STATUS)].map(([k, l]) => (
          <Link key={k} href={to(k)} aria-current={status === k ? "page" : undefined} className="rounded-sm border-2 border-rule px-3 py-1.5 font-medium hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-white">{l}</Link>
        ))}
      </nav>
      {items.length === 0 && (
        <p>{q ? <>“{q}” দিয়ে কিছু পাওয়া যায়নি। <Link className="link" href="/admin/messages">সব মেসেজ দেখুন</Link></> : "এখানে কোনো মেসেজ নেই। যোগাযোগ ফর্মে কেউ লিখলে, বা আপনি নিজে যোগ করলে এই পাতায় জমা হবে।"}</p>
      )}
      <ul className={items.length ? "border-t-2 border-rule" : ""}>
        {items.map((m) => (
          <li key={m.id} className="grid gap-x-8 gap-y-1 border-b-2 border-rule py-4 sm:grid-cols-[1fr_13rem]">
            <div className="min-w-0">
              <p>{messageLink(m)}{m.phone && <span className="ml-3 text-soft">{phone(m.phone, "bn")}</span>}</p>
              <p className="truncate">{[m.topic, m.body].filter(Boolean).join(": ") || m.note}</p>
              <p className="text-sm text-soft">{when(m.created_at)}</p>
            </div>
            <div>
              <p><span className={`tag ${m.status === "new" ? "bg-red text-white" : "bg-wash"}`}>{MESSAGE_STATUS[m.status]}</span></p>
              {m.amount > 0 && <p className="mt-1">৳{num(m.amount, "bn")}</p>}
              {m.follow_up && OPEN_STATUS.includes(m.status) && <p className={`mt-1 ${m.follow_up <= today ? "font-medium text-red" : ""}`}>আবার কথা: {date(m.follow_up, "bn")}</p>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
