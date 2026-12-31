// What the admin can edit. Each collection's fields are listed once here; the admin forms,
// the saving code and the public pages all follow this list. To add a field, add a line.
import type { Text } from "./i18n";

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "markdown" | "image" | "select" | "url" | "date";
  i18n?: boolean;
  required?: boolean;
  hint?: string;
  options?: { value: string; label: string }[];
};

export type Collection = {
  label: string;
  one: string;
  hasSlug: boolean;
  /** The public address of an entry, after the language. */
  path?: string;
  titleField: string;
  fields: Field[];
};

export const COLLECTIONS = {
  work: {
    label: "সফটওয়্যার ও কাজ", one: "কাজ", hasSlug: true, path: "/work", titleField: "title",
    fields: [
      { name: "title", label: "নাম", type: "text", i18n: true, required: true },
      {
        name: "kind", label: "ধরন", type: "select",
        options: [{ value: "software", label: "সফটওয়্যার" }, { value: "website", label: "ওয়েবসাইট" }],
      },
      {
        name: "status", label: "অবস্থা", type: "select",
        hint: "ডেমো খুলে দেখা গেলে তবেই “ডেমো চালু” দিন।",
        options: [{ value: "live", label: "ডেমো চালু" }, { value: "custom", label: "অর্ডারে তৈরি" }],
      },
      { name: "audience", label: "কাদের জন্য", type: "text", i18n: true },
      { name: "summary", label: "এক-দুই লাইনে পরিচয়", type: "textarea", i18n: true, required: true },
      { name: "features", label: "কী কী করা যায়", type: "textarea", i18n: true, hint: "প্রতি লাইনে একটা" },
      { name: "body", label: "বিস্তারিত", type: "markdown", i18n: true },
      { name: "demoUrl", label: "ডেমোর লিংক", type: "url" },
      { name: "image", label: "স্ক্রিনশট", type: "image", hint: "১৪৪০×৯০০ মাপ সবচেয়ে ভালো দেখায়" },
      { name: "tech", label: "প্রযুক্তি", type: "text", hint: "কমা দিয়ে আলাদা করুন" },
    ],
  },
  service: {
    label: "সেবা", one: "সেবা", hasSlug: true, path: "/services", titleField: "title",
    fields: [
      { name: "title", label: "নাম", type: "text", i18n: true, required: true },
      { name: "summary", label: "সংক্ষেপে", type: "textarea", i18n: true, required: true },
      { name: "features", label: "কী কী পাবেন", type: "textarea", i18n: true, hint: "প্রতি লাইনে একটা" },
    ],
  },
  post: {
    label: "ব্লগ", one: "লেখা", hasSlug: true, path: "/blog", titleField: "title",
    fields: [
      { name: "title", label: "শিরোনাম", type: "text", i18n: true, required: true },
      { name: "date", label: "তারিখ", type: "date", required: true },
      { name: "summary", label: "সারকথা", type: "textarea", i18n: true, required: true },
      { name: "body", label: "লেখা", type: "markdown", i18n: true, required: true },
      { name: "image", label: "ছবি", type: "image" },
    ],
  },
  faq: {
    label: "প্রশ্নোত্তর", one: "প্রশ্ন", hasSlug: false, titleField: "question",
    fields: [
      { name: "question", label: "প্রশ্ন", type: "text", i18n: true, required: true },
      { name: "answer", label: "উত্তর", type: "textarea", i18n: true, required: true },
    ],
  },
  testimonial: {
    label: "ক্লায়েন্টের মতামত", one: "মতামত", hasSlug: false, titleField: "name",
    fields: [
      { name: "quote", label: "কথাটা", type: "textarea", i18n: true, required: true, hint: "ক্লায়েন্ট নিজে যা বলেছেন, তাঁর অনুমতি নিয়ে" },
      { name: "name", label: "নাম", type: "text", i18n: true, required: true },
      { name: "role", label: "পদ ও প্রতিষ্ঠান", type: "text", i18n: true },
    ],
  },
} satisfies Record<string, Collection>;

export type CollectionName = keyof typeof COLLECTIONS;
export const isCollection = (v: string): v is CollectionName => Object.hasOwn(COLLECTIONS, v);
export const collection = (name: CollectionName): Collection => COLLECTIONS[name];

export const SETTINGS_FIELDS: Field[] = [
  { name: "heroTitle", label: "হোম পাতার বড় শিরোনাম", type: "text", i18n: true, required: true },
  { name: "heroText", label: "শিরোনামের নিচের লেখা", type: "textarea", i18n: true, required: true },
  { name: "about", label: "আমাদের সম্পর্কে", type: "markdown", i18n: true, required: true },
  { name: "phone", label: "ফোন", type: "text", required: true, hint: "১১ সংখ্যা, ইংরেজিতে: 01XXXXXXXXX" },
  { name: "whatsapp", label: "WhatsApp নম্বর", type: "text", required: true, hint: "১১ সংখ্যা, ইংরেজিতে" },
  { name: "email", label: "ইমেইল", type: "text", required: true },
  { name: "address", label: "ঠিকানা", type: "text", i18n: true },
  { name: "payInfo", label: "কীভাবে টাকা দেবেন", type: "textarea", i18n: true, hint: "শুধু ইনভয়েস আর বিলের লিংকে দেখায়। যেমন বিকাশ নম্বর, ব্যাংকের নাম ও হিসাব" },
  { name: "facebook", label: "Facebook লিংক", type: "url" },
  { name: "linkedin", label: "LinkedIn লিংক", type: "url" },
  { name: "youtube", label: "YouTube লিংক", type: "url" },
  { name: "notifyEmail", label: "নতুন মেসেজের খবর যে ইমেইলে যাবে", type: "text", hint: "খালি থাকলে ওপরের ইমেইলে যায়।" },
];

type Base = { id: number; slug: string; published: boolean; updatedAt: string };
export type Work = Base & {
  title: Text; kind: string; status: string; audience: Text; summary: Text; features: Text;
  body: Text; demoUrl: string; image: string; tech: string;
};
export type Service = Base & { title: Text; summary: Text; features: Text };
export type Post = Base & { title: Text; date: string; summary: Text; body: Text; image: string };
export type Faq = Base & { question: Text; answer: Text };
export type Testimonial = Base & { quote: Text; name: Text; role: Text };
export type EntryOf = { work: Work; service: Service; post: Post; faq: Faq; testimonial: Testimonial };

export type Settings = {
  heroTitle: Text; heroText: Text; about: Text; phone: string; whatsapp: string; email: string;
  address: Text; payInfo: Text; facebook: string; linkedin: string; youtube: string; notifyEmail: string;
};

export const MESSAGE_STATUS = {
  new: "নতুন", contacted: "কথা হয়েছে", quoted: "দাম পাঠানো হয়েছে",
  won: "কাজ পাওয়া গেছে", lost: "কাজ হয়নি", closed: "বাদ",
} as const;
export type MessageStatus = keyof typeof MESSAGE_STATUS;
/** Still being talked to: only these come up as follow-ups. */
export const OPEN_STATUS: readonly string[] = ["new", "contacted", "quoted"];

export const SOURCES = {
  site: "ওয়েবসাইট", phone: "ফোন", whatsapp: "WhatsApp", facebook: "Facebook", referral: "পরিচিত কেউ পাঠিয়েছেন", other: "অন্যভাবে",
} as const;
export type Source = keyof typeof SOURCES;

export type Message = {
  id: number; name: string; phone: string; email: string; topic: string; body: string;
  lang: string; status: MessageStatus; note: string; created_at: string;
  /** The day to talk again, YYYY-MM-DD in Dhaka, or empty. */
  follow_up: string;
  /** Rough price in taka; 0 when not known. */
  amount: number;
  source: Source;
};

export type Client = {
  id: number; name: string; organisation: string; phone: string; email: string; address: string; note: string; created_at: string;
};

export const PROJECT_STATUS = {
  waiting: "শুরু হয়নি", running: "চলছে", review: "দেখানো হয়েছে", live: "চালু হয়েছে", stopped: "থেমে গেছে",
} as const;
export type ProjectStatus = keyof typeof PROJECT_STATUS;
export const ACTIVE_STATUS: readonly string[] = ["waiting", "running", "review"];

export type Project = {
  id: number; client_id: number; message_id: number | null; title: string;
  /** Set on a bill for a renewal: which one, and the end of the period it was made for. */
  renewal_id: number | null; renewal_due: string;
  /** Agreed price in whole taka; 0 when not settled. */
  price: number;
  status: ProjectStatus;
  /** Dhaka dates, YYYY-MM-DD, or empty. */
  start_on: string; due_on: string;
  note: string; created_at: string;
  /** The secret part of the bill's link; empty when there is no link. */
  pay_token: string;
};

export const PAY_METHODS = {
  cash: { bn: "নগদ টাকা", en: "Cash" }, bkash: { bn: "বিকাশ", en: "bKash" }, nagad: { bn: "নগদ (মোবাইল)", en: "Nagad" },
  rocket: { bn: "রকেট", en: "Rocket" }, bank: { bn: "ব্যাংক", en: "Bank transfer" }, other: { bn: "অন্যভাবে", en: "Other" },
} as const satisfies Record<string, Text>;

export type Payment = {
  id: number; project_id: number;
  /** Whole taka. */
  amount: number;
  method: keyof typeof PAY_METHODS; reference: string;
  /** The Dhaka date the money came in. */
  paid_on: string;
  note: string;
  /** Set when it was written by mistake: it stays on record but no longer counts. */
  voided_at: string; void_reason: string;
  created_at: string;
};

/** Ways to pay that leave a transaction number a client can send us. */
export const SENT_METHODS = ["bkash", "nagad", "rocket", "bank"] as const;

/** A client says they have paid. It counts for nothing until an admin has checked it. */
export type PayNotice = {
  id: number; project_id: number; amount: number; method: (typeof SENT_METHODS)[number];
  /** In capitals, without spaces. */
  reference: string;
  paid_on: string; status: "new" | "accepted" | "rejected"; reason: string; payment_id: number | null; created_at: string;
};

export const RENEWAL_KINDS = {
  domain: "ডোমেইন", hosting: "হোস্টিং", software: "সফটওয়্যারের ফি", care: "দেখাশোনা", other: "অন্য কিছু",
} as const;
export const PERIODS: Record<number, string> = { 12: "প্রতি বছর", 6: "৬ মাস পরপর", 3: "৩ মাস পরপর", 1: "প্রতি মাস" };

/** Something a client pays for again and again. */
export type Renewal = {
  id: number; client_id: number; kind: keyof typeof RENEWAL_KINDS; title: string;
  /** The fee in whole taka; 0 when not settled. */
  amount: number;
  /** The Dhaka date the current period ends. */
  due_on: string;
  months: number; active: number; note: string; created_at: string;
};
