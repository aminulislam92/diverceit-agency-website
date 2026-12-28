import Form from "next/form";
import Link from "next/link";
import { clients } from "@/lib/db";
import { num } from "@/lib/i18n";
import { Done, Head, Reach, type Flags } from "../ui";

export default async function Clients({ searchParams }: { searchParams: Promise<Flags & { q?: string | string[] }> }) {
  const p = await searchParams;
  const q = typeof p.q === "string" ? p.q.trim() : "";
  const items = clients(q);
  return (
    <>
      <Head title="ক্লায়েন্ট"><Link href="/admin/clients/new" className="btn-red min-h-11 text-base">নতুন ক্লায়েন্ট</Link></Head>
      <Done deleted={p.deleted} />
      <Form key={q} action="/admin/clients" className="mb-6 flex max-w-xl gap-2">
        <input type="search" name="q" defaultValue={q} aria-label="ক্লায়েন্ট খুঁজুন" placeholder="নাম, প্রতিষ্ঠান বা ফোন" className="field" />
        <button className="btn-line min-h-11 text-base">খুঁজুন</button>
      </Form>
      {items.length === 0 && (
        <p>{q ? <>“{q}” দিয়ে কাউকে পাওয়া যায়নি। <Link className="link" href="/admin/clients">সবাইকে দেখুন</Link></> : "এখনো কেউ নেই। কোনো মেসেজের অবস্থা “কাজ পাওয়া গেছে” করলে সেখান থেকেই ক্লায়েন্ট বানানো যায়, অথবা এখানে নিজে যোগ করুন।"}</p>
      )}
      <ul className={items.length ? "border-t-2 border-rule" : ""}>
        {items.map((c) => (
          <li key={c.id} className="grid gap-x-8 gap-y-1 border-b-2 border-rule py-4 sm:grid-cols-[1fr_auto]">
            <div className="min-w-0">
              <p><Link href={`/admin/clients/${c.id}`} className="text-lg font-bold hover:text-red">{c.name}</Link></p>
              <p className="truncate text-soft">{[c.organisation, `${num(c.projects, "bn")}টা প্রজেক্ট`].filter(Boolean).join(", ")}</p>
            </div>
            <div className="sm:pt-1"><Reach m={c} /></div>
          </li>
        ))}
      </ul>
    </>
  );
}
