export const LANGS = ["bn", "en"] as const;
export type Lang = (typeof LANGS)[number];
export type Text = { bn: string; en: string };

export const isLang = (v: string): v is Lang => v === "bn" || v === "en";

/** The text in this language, or in the other one when it hasn't been written yet. */
export const tr = (t: Text | undefined, lang: Lang) =>
  t ? t[lang] || t[lang === "bn" ? "en" : "bn"] || "" : "";

/** One item per line, as typed in the admin panel. */
export const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

export const num = (n: number, lang: Lang) => n.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN");

export const date = (iso: string, lang: Lang) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

/** Phone digits in the page's language: 01740855599 → ০১৭৪০ ৮৫৫৫৯৯ */
export const phone = (p: string, lang: Lang) => {
  const spaced = p.replace(/^(\d{5})(\d{6})$/, "$1 $2");
  return lang === "bn" ? spaced.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]) : spaced;
};
