import Link from "next/link";
import { renewals } from "@/lib/db";
import { Done, Head, RenewalList, type Flags } from "../ui";

export default async function Renewals({ searchParams }: { searchParams: Promise<Flags & { off?: string }> }) {
  const { off, deleted } = await searchParams;
  const items = renewals(!off);
  const tab = "rounded-sm border-2 border-rule px-3 py-1.5 font-medium hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-white";
  return (
    <>
      <Head title="নবায়ন"><Link href="/admin/renewals/new" className="btn-red min-h-11 text-base">নতুন নবায়ন</Link></Head>
      <Done deleted={deleted} />
      <nav aria-label="অবস্থা অনুযায়ী" className="mb-6 flex gap-2">
        <Link className={tab} href="/admin/renewals" aria-current={off ? undefined : "page"}>চালু</Link>
        <Link className={tab} href="/admin/renewals?off=1" aria-current={off ? "page" : undefined}>বন্ধ</Link>
      </nav>
      {items.length ? <RenewalList items={items} /> : <p>{off ? "বন্ধ কোনো নবায়ন নেই।" : "এখনো কিছু নেই। ক্লায়েন্টের ডোমেইন, হোস্টিং বা বাৎসরিক ফি যোগ করলে মেয়াদ শেষের ৩০ দিন আগে থেকে “আজকের কাজ”-এ দেখাবে।"}</p>}
    </>
  );
}
