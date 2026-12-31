import "server-only";
import { all, bySlug, get, run } from "./db";
import { dhakaDay } from "./day";

// How often the site is used, as plain totals per day. Nothing about a person is kept: no cookie,
// no address, no list of who saw what.
export type CountKind = "page" | "visit" | "from" | "click";

export const SOURCE_NAMES: Record<string, string> = {
  direct: "সরাসরি বা জানা নেই", google: "Google", search: "অন্য সার্চ", facebook: "Facebook", instagram: "Instagram",
  youtube: "YouTube", linkedin: "LinkedIn", whatsapp: "WhatsApp", other: "অন্য সাইট",
};

export const count = (kind: CountKind, name: string) =>
  run("INSERT INTO counts (day, kind, name) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET n = n + 1", dhakaDay(), kind, name);

export const PAGES = ["", "/work", "/services", "/about", "/blog", "/contact", "/terms", "/privacy"];

/** Only pages that exist are counted, so made-up addresses can't fill the table. */
export function isPage(path: string) {
  const m = /^\/(?:bn|en)((?:\/[a-z0-9-]+)*)$/.exec(path);
  if (!m) return false;
  if (PAGES.includes(m[1])) return true;
  const [, section, slug, more] = m[1].split("/");
  return !more && !!slug && ((section === "work" && !!bySlug("work", slug)) || (section === "blog" && !!bySlug("post", slug)));
}

export const isClick = (name: string) =>
  ["whatsapp", "phone", "email"].includes(name) || (name.startsWith("demo:") && !!bySlug("work", name.slice(5)));

/** Which kind of place a visitor came from; the exact address is not kept. */
export function source(referrer: string) {
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "direct"; // none given, or not an address
  }
  const at = (d: string) => host === d || host.endsWith(`.${d}`);
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return "google";
  if (at("bing.com") || at("duckduckgo.com") || at("yahoo.com") || at("yandex.com")) return "search";
  if (at("facebook.com") || at("fb.com") || at("messenger.com")) return "facebook";
  if (at("instagram.com")) return "instagram";
  if (at("youtube.com") || at("youtu.be")) return "youtube";
  if (at("linkedin.com") || at("lnkd.in")) return "linkedin";
  if (at("whatsapp.com") || at("wa.me")) return "whatsapp";
  return "other";
}

/** Totals by name, largest first, from one day to another (both included). */
export const totals = (kind: CountKind, from: string, to: string) =>
  all<{ name: string; n: number }>("SELECT name, sum(n) n FROM counts WHERE kind = ? AND day BETWEEN ? AND ? GROUP BY name ORDER BY n DESC, name", kind, from, to);
export const total = (kind: CountKind, from: string, to: string) =>
  get<{ n: number }>("SELECT coalesce(sum(n), 0) n FROM counts WHERE kind = ? AND day BETWEEN ? AND ?", kind, from, to)!.n;
export const visitsByDay = (from: string, to: string) =>
  new Map(all<{ day: string; n: number }>("SELECT day, sum(n) n FROM counts WHERE kind = 'visit' AND day BETWEEN ? AND ? GROUP BY day", from, to).map((r) => [r.day, r.n]));
