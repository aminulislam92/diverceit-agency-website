import Link from "next/link";
import { UI } from "@/content/ui";
import { get, list } from "@/lib/db";
import { date, num, tr } from "@/lib/i18n";
import { SOURCE_NAMES, total, totals, visitsByDay } from "@/lib/visits";
import { dhakaDay, Head } from "../ui";

const RANGES = [7, 30, 90];

type Bar = { from: string; to: string; n: number };

/** Visits over time: one bar a day, or a week when the range is long. Pointing at a bar shows its number. */
function VisitChart({ bars }: { bars: Bar[] }) {
  const top = Math.max(...bars.map((b) => b.n));
  if (!top) return null;
  const label = (b: Bar) => (b.from === b.to ? date(b.from, "bn") : `${date(b.from, "bn")} থেকে ${date(b.to, "bn")}`);
  return (
    <figure className="mt-10">
      <figcaption className="text-2xl font-bold">{bars[0].from === bars[0].to ? "দিনে কত ভিজিট" : "সপ্তাহে কত ভিজিট"}</figcaption>
      <p className="mt-4 border-b border-rule text-sm text-soft">{num(top, "bn")}</p>
      <ol className="flex h-44 items-end gap-0.5 border-b-2 border-ink">
        {bars.map((b, i) => (
          <li key={b.from} tabIndex={0} aria-label={`${label(b)}: ${num(b.n, "bn")}`} className="group relative flex h-full flex-1 items-end justify-center">
            <span className="w-full max-w-6 rounded-t bg-ink group-hover:bg-soft group-focus:bg-soft" style={{ height: `${(b.n / top) * 100}%` }} />
            <span aria-hidden="true" className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-sm bg-ink px-2.5 py-1 text-sm whitespace-nowrap text-white group-hover:block group-focus:block ${i < bars.length / 2 ? "left-0" : "right-0"}`}>
              {label(b)}: <strong>{num(b.n, "bn")}</strong>
            </span>
          </li>
        ))}
      </ol>
      <p aria-hidden="true" className="mt-2 flex justify-between text-sm text-soft"><span>{date(bars[0].from, "bn")}</span><span>{date(bars.at(-1)!.to, "bn")}</span></p>
    </figure>
  );
}

/** Names with their totals; the line under each shows its share of the largest. */
function Ranking({ title, rows, empty }: { title: string; rows: { name: string; n: number; href?: string }[]; empty: string }) {
  return (
    <section>
      <h2 className="mb-3 text-2xl sm:text-2xl">{title}</h2>
      {rows.length === 0 && <p>{empty}</p>}
      <ul>
        {rows.map((r) => (
          <li key={r.name} className="py-2">
            <p className="flex justify-between gap-4"><span className="min-w-0 truncate">{r.href ? <a href={r.href} target="_blank" className="hover:underline">{r.name}</a> : r.name}</span><span className="font-semibold tabular-nums">{num(r.n, "bn")}</span></p>
            <div className="mt-1 h-1.5 bg-wash"><div className="h-full rounded-r bg-ink" style={{ width: `${(r.n / rows[0].n) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Visitors({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const asked = Number((await searchParams).days);
  const days = RANGES.includes(asked) ? asked : 30;
  const from = dhakaDay(1 - days);
  const to = dhakaDay();
  const visits = total("visit", from, to);
  const before = total("visit", dhakaDay(1 - 2 * days), dhakaDay(-days));

  const perDay = visitsByDay(from, to);
  const step = days > 30 ? 7 : 1;
  const bars: Bar[] = [];
  // Counted back from today, so that the last bar is always a full one; the oldest may be shorter.
  for (let end = 0; end < days; end += step) {
    const span = Array.from({ length: Math.min(step, days - end) }, (_, i) => dhakaDay(-end - i));
    bars.unshift({ from: span.at(-1)!, to: span[0], n: span.reduce((n, d) => n + (perDay.get(d) ?? 0), 0) });
  }

  // The same page in Bangla and English is one line here.
  const names = new Map<string, string>([
    ["", "হোম"], ["/work", tr(UI.work, "bn")], ["/services", tr(UI.services, "bn")], ["/about", tr(UI.about, "bn")],
    ["/blog", tr(UI.blog, "bn")], ["/contact", tr(UI.contact, "bn")], ["/terms", tr(UI.terms, "bn")], ["/privacy", tr(UI.privacy, "bn")],
    ...list("work", { drafts: true }).map((w): [string, string] => [`/work/${w.slug}`, tr(w.title, "bn")]),
    ...list("post", { drafts: true }).map((p): [string, string] => [`/blog/${p.slug}`, tr(p.title, "bn")]),
  ]);
  const pages = new Map<string, number>();
  let english = 0;
  for (const r of totals("page", from, to)) {
    pages.set(r.name.slice(3), (pages.get(r.name.slice(3)) ?? 0) + r.n);
    if (r.name.startsWith("/en")) english += r.n;
  }
  const views = [...pages.values()].reduce((a, b) => a + b, 0);
  const clicks = totals("click", from, to);
  const click = (name: string) => clicks.find((c) => c.name === name)?.n ?? 0;
  const demos = clicks.filter((c) => c.name.startsWith("demo:"));
  const sent = get<{ n: number }>("SELECT count(*) n FROM messages WHERE source = 'site' AND date(created_at, '+6 hours') BETWEEN ? AND ?", from, to)!.n;
  const tab = "rounded-sm border-2 border-rule px-3 py-1.5 font-medium hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-white";

  return (
    <>
      <Head title="ভিজিটর" />
      <nav aria-label="কত দিনের হিসাব" className="mb-6 flex flex-wrap gap-2">
        {RANGES.map((d) => <Link key={d} href={`/admin/visitors?days=${d}`} aria-current={d === days ? "page" : undefined} className={tab}>গত {num(d, "bn")} দিন</Link>)}
      </nav>
      <dl className="grid grid-cols-2 gap-x-6 border-y-2 border-rule sm:grid-cols-3">
        {([
          ["ভিজিট", visits, `তার আগের ${num(days, "bn")} দিনে ${num(before, "bn")}`],
          ["পাতা দেখা", views, views ? `ইংরেজিতে ${num(english, "bn")}` : ""],
          ["ডেমো খোলা", demos.reduce((n, d) => n + d.n, 0), ""],
          ["WhatsApp-এ চাপ", click("whatsapp"), ""],
          ["ফোন ও ইমেইলে চাপ", click("phone") + click("email"), ""],
          ["ফর্মে মেসেজ", sent, ""],
        ] as const).map(([k, v, more]) => <div key={k} className="py-5"><dt className="text-soft">{k}</dt><dd className="text-3xl font-bold">{num(v, "bn")}</dd>{more && <dd className="text-sm text-soft">{more}</dd>}</div>)}
      </dl>
      {visits + views === 0 && <p className="mt-8">এখনো কিছু গোনা হয়নি। আপনি লগইন থাকা অবস্থায় নিজের দেখা গোনা হয় না; পরীক্ষা করতে মোবাইল বা private window থেকে সাইটটা খুলুন।</p>}
      <VisitChart bars={bars} />
      {views > 0 && (
        <div className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-2">
          <Ranking title="কোন পাতা" empty="" rows={[...pages].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([p, n]) => ({ name: names.get(p) ?? p, n, href: `/bn${p}` }))} />
          <div className="space-y-12">
            <Ranking title="কোথা থেকে" empty="এখনো জানা যায়নি।" rows={totals("from", from, to).map((r) => ({ name: SOURCE_NAMES[r.name] ?? r.name, n: r.n }))} />
            <Ranking title="কোন ডেমো" empty="এ সময়ে কেউ ডেমো খোলেননি।" rows={demos.map((d) => ({ name: names.get(`/work/${d.name.slice(5)}`) ?? d.name.slice(5), n: d.n }))} />
          </div>
        </div>
      )}
      <p className="mt-12 max-w-2xl text-sm text-soft">ভিজিট মানে বাইরে থেকে কেউ একবার সাইটে এলেন। একই মানুষ দুবার এলে দুটো ভিজিট, কারণ কে এলেন সেটা রাখা হয় না। বট আর আপনার নিজের দেখা বাদ, তবু সংখ্যাগুলো মোটামুটি ধরবেন।</p>
    </>
  );
}
