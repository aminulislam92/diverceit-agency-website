import { latin } from "./phone";

/** Trimmed text from a form, cut to `max` characters. */
export const text = (form: FormData, name: string, max: number) =>
  String(form.get(name) ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);

/** Whole taka, however it was typed (২৫,০০০ or ৳25000); empty is 0, anything else unclear is undefined. */
export function money(typed: string) {
  const n = Number(latin(typed).replace(/[,\s৳]/g, "") || 0);
  return Number.isInteger(n) && n >= 0 && n <= 1e10 ? n : undefined;
}

/** A real date as YYYY-MM-DD, or empty. */
export const isDay = (s: string) => s === "" || (/^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toJSON()?.slice(0, 10) === s);

/** The same day some months later, or that month's last day when it is shorter (31 January + 1 = 28 February). */
export function addMonths(day: string, months: number) {
  const [y, m, d] = day.split("-").map(Number);
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0));
  last.setUTCDate(Math.min(d, last.getUTCDate()));
  return last.toISOString().slice(0, 10);
}
