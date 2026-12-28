import "server-only";
import nodemailer from "nodemailer";
import { settings } from "./db";
import { siteUrl } from "./site";

const smtp = () => {
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  const port = Number(SMTP_PORT || 465);
  return host && user ? { host, port, user, pass } : undefined;
};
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
  await nodemailer
    .createTransport({
      host: s.host, port: s.port, secure: s.port === 465, auth: { user: s.user, pass: s.pass },
      connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000,
    })
    .sendMail({ from: { name: "Diverce IT ওয়েবসাইট", address: s.user }, ...m });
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

/** What went wrong with the mail server, in words the admin can act on. */
export function mailProblem(e: unknown) {
  const code = (e as { code?: string }).code;
  if (code === "EAUTH") return "মেইল সার্ভার লগইন নিচ্ছে না। SMTP_USER আর SMTP_PASSWORD মিলিয়ে দেখুন।";
  if (code === "EENVELOPE") return "মেইল সার্ভার এই ঠিকানায় পাঠাতে রাজি নয়। ইমেইলটা ঠিক আছে কি না দেখুন।";
  return "মেইল সার্ভারে পৌঁছানো যাচ্ছে না। SMTP_HOST আর SMTP_PORT মিলিয়ে দেখুন।";
}
