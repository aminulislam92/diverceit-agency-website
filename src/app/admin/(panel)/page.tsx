import Link from "next/link";
import { activeProjects, all, get, newNotices, paidIn, renewalsBy, todo, unpaidProjects, upcoming } from "@/lib/db";
import { date, num, tr, type Text } from "@/lib/i18n";
import { total } from "@/lib/visits";
import { COLLECTIONS, isCollection, MESSAGE_STATUS, type Message } from "@/lib/schema";
import { daysBetween, dhakaDay, Head, messageLink, MonthChart, NoticeList, ProjectList, Reach, RenewalList, when } from "./ui";

/** One person to talk to: who, why now, and how to reach them. */
function Person({ m, why, late }: { m: Message; why: string; late?: boolean }) {
  return (
    <li className="grid gap-x-8 gap-y-1 border-b-2 border-rule py-4 sm:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <p>{messageLink(m)}<span className={`ml-3 font-medium ${late ? "text-red" : "text-soft"}`}>{why}</span></p>
        <p className="truncate">{m.note || [m.topic, m.body].filter(Boolean).join(": ")}</p>
      </div>
      <div className="sm:pt-1"><Reach m={m} /></div>
    </li>
  );
}

export default function Dashboard() {
  const today = dhakaDay();
  const due = todo(today);
  const notices = newNotices();
  const next = upcoming(today, dhakaDay(7));
  const projects = activeProjects();
  const ending = renewalsBy(dhakaDay(30));
  const count = (sql: string) => num(get<{ n: number }>(sql)!.n, "bn");
  const drafts = all<{ id: number; collection: string; data: string }>("SELECT id, collection, data FROM entries WHERE published = 0");
  const why = (m: Message) => {
    if (!m.follow_up) return `নতুন মেসেজ, ${when(m.created_at)}`;
    const late = daysBetween(m.follow_up, today);
    return late ? `${num(late, "bn")} দিন পেরিয়ে গেছে` : `আজ কথা বলার দিন, ${MESSAGE_STATUS[m.status]}`;
  };
  return (
    <>
      <Head title="আজকের কাজ"><Link href="/admin/messages/new" className="btn-red min-h-11 text-base">কাস্টমার যোগ করুন</Link></Head>

      {notices.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl sm:text-2xl">টাকা দেওয়ার খবর</h2>
          <p className="mt-1 mb-3">নিজের বিকাশ বা ব্যাংকে টাকা এসেছে কি না দেখে তবেই “টাকা এসেছে” চাপুন।</p>
          <NoticeList items={notices} />
        </section>
      )}

      {due.length === 0
        ? <p className="border-y-2 border-rule py-5 text-lg">আজ কাউকে ফোন করা বাকি নেই। নতুন মেসেজ এলে বা কারও সঙ্গে কথা বলার দিন হলে এখানে দেখাবে।</p>
        : <ul className="border-t-2 border-rule">{due.map((m) => <Person key={m.id} m={m} why={why(m)} late={!!m.follow_up && m.follow_up < today} />)}</ul>}

      {ending.length > 0 && (
        <>
          <h2 className="mt-10 mb-3 text-2xl sm:text-2xl">৩০ দিনের মধ্যে নবায়ন</h2>
          <RenewalList items={ending} />
        </>
      )}

      <dl className="mt-10 grid grid-cols-2 gap-x-6 border-y-2 border-rule sm:grid-cols-3">
        {[
          ["গত ৩০ দিনে মেসেজ", count("SELECT count(*) n FROM messages WHERE created_at > datetime('now', '-30 days')")],
          ["গত ৩০ দিনে ভিজিট", num(total("visit", dhakaDay(-29), today), "bn")],
          ["দাম পাঠানো আছে", `৳${count("SELECT coalesce(sum(amount), 0) n FROM messages WHERE status = 'quoted'")}`],
          ["চলতি প্রজেক্ট", num(projects.length, "bn")],
          ["এ মাসের জমা", `৳${num(paidIn(today.slice(0, 7)), "bn")}`],
          ["মোট বাকি", `৳${num(unpaidProjects().reduce((n, p) => n + p.price - p.paid, 0), "bn")}`],
        ].map(([k, v]) => <div key={k} className="py-5"><dt className="text-soft">{k}</dt><dd className="text-3xl font-bold">{v}</dd></div>)}
      </dl>

      {projects.length > 0 && (
        <>
          <h2 className="mt-10 mb-3 text-2xl sm:text-2xl">চলতি প্রজেক্ট</h2>
          <ProjectList items={projects} />
        </>
      )}

      {next.length > 0 && (
        <>
          <h2 className="mt-10 mb-3 text-2xl sm:text-2xl">সামনের ৭ দিনে</h2>
          <ul className="border-t-2 border-rule">{next.map((m) => <Person key={m.id} m={m} why={date(m.follow_up, "bn")} />)}</ul>
        </>
      )}

      <div className="mt-12"><MonthChart /></div>

      {drafts.length > 0 && (
        <>
          <h2 className="mt-10 text-2xl sm:text-2xl">খসড়া, সাইটে দেখা যাচ্ছে না</h2>
          <ul className="mt-3 space-y-1.5">
            {drafts.map((d) => isCollection(d.collection) && (
              <li key={d.id}><Link className="link" href={`/admin/${d.collection}/${d.id}`}>{tr(JSON.parse(d.data)[COLLECTIONS[d.collection].titleField] as Text, "bn")}</Link></li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
