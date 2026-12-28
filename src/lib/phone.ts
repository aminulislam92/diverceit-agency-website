/** Bangla digits to 0-9. */
export const latin = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

/** The number as it is kept (01XXXXXXXXX, or +… from abroad), or undefined when it can't be right. */
export function cleanPhone(typed: string) {
  const p = latin(typed).replace(/[^\d+]/g, "").replace(/^(\+?88)(?=01\d{9}$)/, "");
  return /^\+?\d{8,15}$/.test(p) && (!p.startsWith("01") || p.length === 11) ? p : undefined;
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
