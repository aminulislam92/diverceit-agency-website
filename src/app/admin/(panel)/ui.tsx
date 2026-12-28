import Link from "next/link";
import type { ReactNode } from "react";
import type { ProjectRow } from "@/lib/db";
import { date, num, phone } from "@/lib/i18n";
import { ACTIVE_STATUS, PROJECT_STATUS, type Message } from "@/lib/schema";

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

/** The date in Dhaka, `plus` days from today, as YYYY-MM-DD. */
export const dhakaDay = (plus = 0) =>
  new Date(Date.now() + plus * 86400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

/** Phone, WhatsApp and email links for someone who got in touch. */
export function Reach({ m }: { m: { name: string; phone: string; email: string } }) {
  const local = m.phone.startsWith("01");
  if (!m.phone && !m.email) return <span className="text-soft">ফোন বা ইমেইল নেই</span>;
  return (
    <span className="flex flex-wrap gap-x-5 gap-y-1">
      {m.phone && <a className="link" href={`tel:${local ? `+88${m.phone}` : m.phone}`}>{phone(m.phone, "bn")}</a>}
      {m.phone && <a className="link" href={`https://wa.me/${local ? `88${m.phone}` : m.phone.replace("+", "")}`} target="_blank" rel="noopener" aria-label={`WhatsApp: ${m.name}`}>WhatsApp</a>}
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
