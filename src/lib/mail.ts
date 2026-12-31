import "server-only";
import nodemailer from "nodemailer";
import { get, settings } from "./db";
import { date, num } from "./i18n";
import { unseal } from "./secret-box";
import { siteUrl } from "./site";

export type Smtp = { host: string; port: number; user: string; pass: string };

/** What was set in the admin panel; `pass` is missing when it can no longer be read. */
export function savedSmtp() {
  const r = get<{ host: string; port: number; user: string; password: string }>("SELECT * FROM smtp WHERE id = 1");
  return r && { host: r.host, port: r.port, user: r.user, pass: unseal(r.password) };
}

/** The admin panel's mail server, or the one in .env when none is set there. */
function smtp(): Smtp | undefined {
  const saved = savedSmtp();
  if (saved) return saved.pass === undefined ? undefined : { ...saved, pass: saved.pass };
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASSWORD: pass = "" } = process.env;
  return host && user ? { host, port: Number(SMTP_PORT || 465), user, pass } : undefined;
}

const transport = (s: Smtp) =>
  nodemailer.createTransport({
    host: s.host, port: s.port, secure: s.port === 465, requireTLS: s.port === 587, auth: { user: s.user, pass: s.pass },
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000,
  });

/** Signs in to the mail server without sending anything; throws when it can't. */
export const trySmtp = (s: Smtp) => transport(s).verify();

const developing = process.env.NODE_ENV === "development";

/** Whether an email can reach someone. While developing without SMTP it is printed in the terminal instead. */
export const mailReady = () => !!smtp() || developing;

/** Sends an email; throws when the mail server refuses it. */
export async function sendMail(m: { to: string; subject: string; text: string; replyTo?: string }) {
  const s = smtp();
  if (!s) {
    if (developing) console.log(`\n[ইমেইল, পাঠানো হয়নি] ${m.to}\n${m.subject}\n\n${m.text}\n`);
    return;
  }
  await transport(s).sendMail({ from: { name: "Diverce IT ওয়েবসাইট", address: s.user }, ...m });
}

/** For news that must not stop what the person was doing: a problem is only written to the log. */
export const tryMail = (m: Parameters<typeof sendMail>[0]) =>
  sendMail(m).catch((e) => console.error("Email failed:", m.subject, e));

export function notifyNewMessage(m: { name: string; phone: string; email: string; topic: string; body: string }) {
  const s = settings();
  return tryMail({
    to: s.notifyEmail || s.email,
    replyTo: m.email || undefined,
    subject: `নতুন মেসেজ: ${m.name}`,
    text: `নাম: ${m.name}\nফোন: ${m.phone}\nইমেইল: ${m.email || "দেননি"}\nবিষয়: ${m.topic || "বলেননি"}\n\n${m.body}\n\n${siteUrl}/admin/messages`,
  });
}

/** A client says they have paid: the admin has to check it against their own account. */
export function notifyPayNotice(m: { client: string; title: string; amount: number; method: string; reference: string; paidOn: string; projectId: number }) {
  const s = settings();
  return tryMail({
    to: s.notifyEmail || s.email,
    subject: `টাকা দেওয়ার খবর: ${m.client}, ৳${num(m.amount, "bn")}`,
    text: `${m.client} জানিয়েছেন টাকা দিয়েছেন। নিজের হিসাবে টাকা এসেছে কি না দেখে তবেই অনুমোদন দিন।\n\nকাজ: ${m.title}\nটাকা: ৳${num(m.amount, "bn")}\nকীভাবে: ${m.method}\nলেনদেন নম্বর: ${m.reference}\nতারিখ: ${date(m.paidOn, "bn")}\n\n${siteUrl}/admin/projects/${m.projectId}`,
  });
}

/** What went wrong with the mail server, in words the admin can act on. */
export function mailProblem(e: unknown) {
  const code = (e as { code?: string }).code;
  if (code === "EAUTH") return "মেইল সার্ভার লগইন নিচ্ছে না। ইমেইল আর ইমেইলের পাসওয়ার্ড মিলিয়ে দেখুন।";
  if (code === "EENVELOPE") return "মেইল সার্ভার এই ঠিকানায় পাঠাতে রাজি নয়। ইমেইলটা ঠিক আছে কি না দেখুন।";
  if (code === "EDNS") return "এই নামে কোনো মেইল সার্ভার পাওয়া যাচ্ছে না। সার্ভারের নামের বানান দেখুন।";
  if (/certificate|altnames|self.signed/i.test(String(e))) return "মেইল সার্ভারের SSL এই নামের সঙ্গে মিলছে না। cPanel-এ Outgoing Server-এ যে নাম দেওয়া আছে হুবহু সেটাই দিন।";
  return "মেইল সার্ভারে পৌঁছানো যাচ্ছে না। সার্ভারের নাম আর পোর্ট মিলিয়ে দেখুন।";
}
