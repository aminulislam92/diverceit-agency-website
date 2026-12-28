import type { Lang } from "./i18n";

const BN = ("শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ " +
  "বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ " +
  "চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বায়ান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট " +
  "ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি " +
  "আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি অষ্টআশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই").split(" ");
const EN = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");

const small = (n: number, lang: Lang) =>
  lang === "bn" ? BN[n] : n < 20 ? EN[n] : TENS[Math.floor(n / 10) - 2] + (n % 10 ? `-${EN[n % 10]}` : "");

/** A whole number in words, counted in lakh and crore. */
export function words(n: number, lang: Lang): string {
  if (n < 100) return small(n, lang);
  const [size, name] = n >= 1e7 ? [1e7, { bn: " কোটি", en: " crore" }] : n >= 1e5 ? [1e5, { bn: " লাখ", en: " lakh" }]
    : n >= 1000 ? [1000, { bn: " হাজার", en: " thousand" }] : [100, { bn: "শ", en: " hundred" }];
  const rest = n % size;
  return words(Math.floor(n / size), lang) + name[lang] + (rest ? ` ${words(rest, lang)}` : "");
}

export const takaInWords = (n: number, lang: Lang) => {
  const w = words(n, lang);
  return lang === "bn" ? `${w} টাকা মাত্র` : `${w[0].toUpperCase()}${w.slice(1)} taka only`;
};
