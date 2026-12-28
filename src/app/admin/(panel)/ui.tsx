import Link from "next/link";
import type { ReactNode } from "react";
import { phone } from "@/lib/i18n";
import type { Message } from "@/lib/schema";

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
export function Reach({ m }: { m: Message }) {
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

/** The admin's picture, or the first letter of their name. */
export function Avatar({ user, className }: { user: { name: string; email: string; photo: string }; className: string }) {
  if (user.photo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.photo} alt="" className={`${className} shrink-0 rounded-full object-cover`} />;
  return <span aria-hidden="true" className={`${className} flex shrink-0 items-center justify-center rounded-full bg-red font-bold text-white`}>{firstLetter(user.name || user.email)}</span>;
}

// A Bangla letter can be several characters (কৃ), so it is cut where a reader would.
const firstLetter = (s: string) => [...new Intl.Segmenter("bn").segment(s)][0]?.segment.toUpperCase() ?? "";
