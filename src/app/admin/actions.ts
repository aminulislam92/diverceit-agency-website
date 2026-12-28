"use server";

import { unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { checkPassword, clientIp, endOtherSessions, endSession, hashPassword, NO_USER, requireAdmin, startSession, type User } from "@/lib/auth";
import { CODE_MINUTES, dropCodes, makeCode, pendingCode, redeemCode } from "@/lib/codes";
import { allow, byId, get, run, settings, UPLOAD_DIR } from "@/lib/db";
import { mailProblem, mailReady, savedSmtp, sendMail, tryMail, trySmtp } from "@/lib/mail";
import { isDay, money, text as formText } from "@/lib/parse";
import { cleanPhone, isEmail } from "@/lib/phone";
import { collection, isCollection, MESSAGE_STATUS, SETTINGS_FIELDS, SOURCES, type Field, type Message } from "@/lib/schema";
import { seal } from "@/lib/secret-box";
import { saveImage } from "@/lib/uploads";

export type FormState = { error?: string; ok?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  // Per visitor, and per account in case the tries come from many places.
  if (!allow(`login:${await clientIp()}`, 10, 15) || !allow(`login:${email}`, 30, 60))
    return { error: "অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।" };
  const user = get<User>("SELECT * FROM users WHERE email = ?", email);
  const right = checkPassword(String(form.get("password") ?? ""), user?.password ?? NO_USER);
  if (!user || !right) return { error: "ইমেইল বা পাসওয়ার্ড মিলছে না।" };
  await startSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

function newPasswordProblem(form: FormData) {
  const next = String(form.get("next") ?? "");
  if (next.length < 10) return "নতুন পাসওয়ার্ড অন্তত ১০ অক্ষরের দিন।";
  if (next !== form.get("again")) return "নতুন পাসওয়ার্ড দুই ঘরে এক হয়নি।";
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const next = String(form.get("next") ?? "");
  if (!allow(`password:${user.id}`, 10, 15)) return { error: "অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।" };
  if (!checkPassword(String(form.get("old") ?? ""), user.password)) return { error: "এখনকার পাসওয়ার্ডটা মিলছে না।" };
  const problem = newPasswordProblem(form);
  if (problem) return { error: problem };
  dropCodes(user.id);
  run("UPDATE users SET password = ? WHERE id = ?", hashPassword(next), user.id);
  run("DELETE FROM sessions WHERE user_id = ?", user.id); // signs out every other device too
  await startSession(user.id);
  revalidatePath("/admin/profile");
  return { ok: "পাসওয়ার্ড বদলেছে। অন্য সব ডিভাইস থেকে লগআউট হয়ে গেছে।" };
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (!name) return { error: "নাম লিখুন।" };
  let photo = form.get("photo.remove") ? "" : user.photo;
  const file = form.get("photo");
  if (file instanceof File && file.size) {
    const saved = await saveImage(file);
    if ("error" in saved) return saved;
    photo = saved.url;
  }
  run("UPDATE users SET name = ?, photo = ? WHERE id = ?", name, photo, user.id);
  revalidatePath("/admin", "layout"); // the name and picture in the menu
  return { ok: "সেভ হয়েছে।" };
}

const TOO_MANY = "অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।";
const TOO_MANY_CODES = "এক ঘণ্টায় অনেকবার কোড চাওয়া হয়েছে। পরে আবার চেষ্টা করুন।";
const codeText = (code: string, why: string) =>
  `আপনার কোড: ${code}\n\n${why} কোডটা ${CODE_MINUTES.toLocaleString("bn-BD")} মিনিট চলবে।\n\nআপনি না চেয়ে থাকলে কিছু করতে হবে না। কোডটা কাউকে দেবেন না।`;

async function sendEmailCode(user: User, email: string): Promise<FormState> {
  if (!allow(`code:${user.id}`, 5, 60)) return { error: TOO_MANY_CODES };
  const code = makeCode(user.id, "email", email);
  try {
    await sendMail({ to: email, subject: "ইমেইল যাচাইয়ের কোড", text: codeText(code, "এটা দিয়ে Diverce IT অ্যাডমিনের লগইন ইমেইল বদলানো হবে।") });
  } catch (e) {
    dropCodes(user.id, "email");
    console.error("Email code failed:", e);
    return { error: mailProblem(e) };
  }
  revalidatePath("/admin/profile");
  return { ok: "কোড পাঠানো হয়েছে।" };
}

/** Moves the login to another email, tells the old one, and signs out every other device. */
async function switchEmail(user: User, email: string): Promise<FormState> {
  if (get("SELECT 1 FROM users WHERE email = ? AND id <> ?", email, user.id)) return { error: "এই ইমেইলে আরেকজন অ্যাডমিন আছেন।" };
  run("UPDATE users SET email = ? WHERE id = ?", email, user.id);
  dropCodes(user.id);
  await endOtherSessions(user.id);
  after(() => tryMail({
    to: user.email, subject: "লগইনের ইমেইল বদলেছে",
    text: `Diverce IT অ্যাডমিনের লগইন ইমেইল বদলে ${email} করা হয়েছে।\n\nএটা আপনি না করে থাকলে এখনই সার্ভারে নতুন পাসওয়ার্ড নিন (docs/deploy.md, ধাপ ৩)।`,
  }));
  revalidatePath("/admin", "layout");
  redirect("/admin/profile?changed=email");
}

export async function requestEmail(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 150);
  if (!isEmail(email)) return { error: "ইমেইলটা ঠিক নেই। যেমন: name@example.com" };
  if (email === user.email) return { error: "এটাই এখনকার ইমেইল।" };
  // An open, unattended screen must not be enough to change what you sign in with.
  if (!allow(`password:${user.id}`, 10, 15)) return { error: TOO_MANY };
  if (!checkPassword(String(form.get("current") ?? ""), user.password)) return { error: "এখনকার পাসওয়ার্ডটা মিলছে না।" };
  if (get("SELECT 1 FROM users WHERE email = ? AND id <> ?", email, user.id)) return { error: "এই ইমেইলে আরেকজন অ্যাডমিন আছেন।" };
  return mailReady() ? sendEmailCode(user, email) : switchEmail(user, email);
}

export async function resendEmailCode(): Promise<FormState> {
  const user = await requireAdmin();
  const pending = pendingCode(user.id, "email");
  return pending ? sendEmailCode(user, pending.email) : { error: "ইমেইলটা আবার লিখে শুরু করুন।" };
}

export async function confirmEmail(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const used = redeemCode(user.id, "email", String(form.get("code") ?? ""));
  if ("problem" in used)
    return { error: used.problem === "wrong" ? "কোডটা মিলছে না।" : "এই কোড আর চলবে না: মেয়াদ শেষ, বা অনেকবার ভুল হয়েছে। নতুন কোড নিন।" };
  return switchEmail(user, used.email);
}

export async function cancelEmail(): Promise<FormState> {
  const user = await requireAdmin();
  dropCodes(user.id, "email");
  revalidatePath("/admin/profile");
  return {};
}

/** Forgotten password, step 1. The answer is the same whether or not the email belongs to an admin. */
export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 150);
  if (!isEmail(email)) return { error: "ইমেইলটা ঠিক নেই। যেমন: name@example.com" };
  if (!mailReady()) redirect("/admin/login");
  if (!allow(`forgot:${await clientIp()}`, 5, 60) || !allow(`forgot:${email}`, 5, 60)) return { error: TOO_MANY_CODES };
  // Looked up after answering, so that the time it takes gives nothing away either.
  after(async () => {
    const user = get<User>("SELECT * FROM users WHERE email = ?", email);
    if (user) await tryMail({ to: email, subject: "নতুন পাসওয়ার্ডের কোড", text: codeText(makeCode(user.id, "reset", email), "এটা দিয়ে Diverce IT অ্যাডমিনের নতুন পাসওয়ার্ড বানানো যাবে।") });
  });
  return { ok: email };
}

/** Step 2: the code and the new password. */
export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const problem = newPasswordProblem(form);
  if (problem) return { error: problem };
  if (!allow(`reset:${await clientIp()}`, 20, 15)) return { error: TOO_MANY };
  const user = get<User>("SELECT * FROM users WHERE email = ?", String(form.get("email") ?? "").trim().toLowerCase());
  const used = redeemCode(user?.id, "reset", String(form.get("code") ?? ""));
  if (!user || "problem" in used) return { error: "কোডটা মিলছে না, বা আর চলবে না। দরকার হলে নতুন কোড নিন।" };
  run("UPDATE users SET password = ? WHERE id = ?", hashPassword(String(form.get("next"))), user.id);
  run("DELETE FROM sessions WHERE user_id = ?", user.id);
  dropCodes(user.id);
  after(() => tryMail({
    to: user.email, subject: "পাসওয়ার্ড বদলেছে",
    text: "Diverce IT অ্যাডমিনের পাসওয়ার্ড ইমেইলের কোড দিয়ে বদলানো হয়েছে। এটা আপনি না করে থাকলে আপনার ইমেইল অ্যাকাউন্টের পাসওয়ার্ড এখনই বদলান।",
  }));
  await startSession(user.id);
  redirect("/admin");
}

/** Saves the mail server, but only once it has let us in. */
export async function saveSmtp(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const host = text("smtp_host").toLowerCase().slice(0, 200);
  if (!/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(host)) return { error: "সার্ভারের নাম ঠিক নেই। যেমন: mail.example.com, সামনে https:// ছাড়া।" };
  const port = Number(text("smtp_port"));
  if (port !== 465 && port !== 587) return { error: "পোর্ট বাছুন।" };
  const email = text("smtp_user").slice(0, 200);
  if (!isEmail(email)) return { error: "ইমেইলটা ঠিক নেই। যেমন: info@example.com" };
  // Whoever controls the mail server can read the codes that reset a password, so this asks for it too.
  if (!allow(`password:${user.id}`, 10, 15)) return { error: TOO_MANY };
  if (!checkPassword(String(form.get("current") ?? ""), user.password)) return { error: "আপনার অ্যাডমিন পাসওয়ার্ডটা মিলছে না।" };

  // Left empty, the old password stays, but only for the same account on the same server.
  const saved = savedSmtp();
  const same = saved && saved.host === host && saved.user === email ? saved.pass : undefined;
  const pass = String(form.get("smtp_password") ?? "") || same;
  if (!pass) return { error: "ইমেইলের পাসওয়ার্ড দিন।" };
  try {
    await trySmtp({ host, port, user: email, pass });
  } catch (e) {
    console.error("SMTP check failed:", e);
    return { error: `সেভ হয়নি। ${mailProblem(e)}` };
  }
  run("INSERT OR REPLACE INTO smtp (id, host, port, user, password) VALUES (1, ?, ?, ?, ?)", host, port, email, seal(pass));
  revalidatePath("/admin", "layout");
  return { ok: "মেইল সার্ভারে লগইন হয়েছে, সেভ করা হলো। এবার নিচে একটা পরীক্ষামূলক ইমেইল পাঠান।" };
}

export async function deleteSmtp() {
  await requireAdmin();
  run("DELETE FROM smtp");
  redirect("/admin/settings");
}

export async function sendTestEmail(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  if (!mailReady()) return { error: "আগে ওপরে মেইল সার্ভারের তথ্য দিয়ে সেভ করুন।" };
  if (!allow(`test-email:${user.id}`, 10, 15)) return { error: TOO_MANY };
  const to = String(form.get("to") ?? "").trim().slice(0, 150);
  if (!isEmail(to)) return { error: "ইমেইলটা ঠিক নেই। যেমন: name@example.com" };
  try {
    await sendMail({ to, subject: "পরীক্ষামূলক ইমেইল", text: "এটা পেয়ে থাকলে Diverce IT ওয়েবসাইট থেকে ইমেইল ঠিকঠাক যাচ্ছে।" });
  } catch (e) {
    console.error("Test email failed:", e);
    return { error: mailProblem(e) };
  }
  return { ok: `${to} ঠিকানায় পাঠানো হয়েছে। না পেলে Spam ফোল্ডারও দেখুন।` };
}

export async function logoutOthers(): Promise<FormState> {
  const user = await requireAdmin();
  await endOtherSessions(user.id);
  revalidatePath("/admin/profile");
  return { ok: "অন্য সব ডিভাইস থেকে লগআউট হয়েছে।" };
}

/** Reads the listed fields out of a form; pictures are saved on the way. */
async function readFields(fields: Field[], form: FormData, old: Record<string, unknown>) {
  const data: Record<string, unknown> = {};
  const text = (k: string) => String(form.get(k) ?? "").replace(/\r\n/g, "\n").trim();
  for (const f of fields) {
    if (f.i18n) {
      const v = { bn: text(`${f.name}.bn`), en: text(`${f.name}.en`) };
      if (f.required && !v.bn && !v.en) return { error: `“${f.label}” লিখুন।` };
      data[f.name] = v;
      continue;
    }
    if (f.type === "image") {
      const file = form.get(f.name);
      if (file instanceof File && file.size) {
        const saved = await saveImage(file);
        if ("error" in saved) return saved;
        data[f.name] = saved.url;
      } else data[f.name] = form.get(`${f.name}.remove`) ? "" : (old[f.name] ?? "");
      continue;
    }
    const v = text(f.name);
    if (f.required && !v) return { error: `“${f.label}” লিখুন।` };
    if (f.type === "url" && v && !/^https?:\/\/\S+$/.test(v)) return { error: `“${f.label}” https:// দিয়ে শুরু হতে হবে।` };
    if (f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return { error: `“${f.label}” ঠিক করে দিন।` };
    if (f.options && !f.options.some((o) => o.value === v)) return { error: `“${f.label}” বাছুন।` };
    data[f.name] = v;
  }
  return { data };
}

export async function saveEntry(name: string, id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  if (!isCollection(name)) return { error: "এই অংশটা নেই।" };
  const c = collection(name);
  const old = id ? byId(name, id) : undefined;
  if (id && !old) return { error: "এটা আর নেই, হয়তো মুছে ফেলা হয়েছে।" };

  let slug = old?.slug ?? crypto.randomUUID();
  if (c.hasSlug) {
    slug = String(form.get("slug") ?? "").trim().toLowerCase();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { error: "ওয়েব ঠিকানায় শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা আর হাইফেন দিন। যেমন: clinic-management" };
    if (get("SELECT 1 FROM entries WHERE collection = ? AND slug = ? AND id <> ?", name, slug, id ?? 0)) return { error: "এই ওয়েব ঠিকানাটা আরেকটায় ব্যবহার হয়েছে। অন্যটা দিন।" };
  }
  const read = await readFields(c.fields, form, { ...old });
  if ("error" in read) return read;
  const sort = Math.trunc(Number(form.get("sort"))) || 0;
  const published = form.get("published") ? 1 : 0;
  if (id) run("UPDATE entries SET slug = ?, data = ?, sort = ?, published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", slug, JSON.stringify(read.data), sort, published, id);
  else run("INSERT INTO entries (collection, slug, data, sort, published) VALUES (?, ?, ?, ?, ?)", name, slug, JSON.stringify(read.data), sort, published);
  redirect(`/admin/${name}?saved=1`);
}

export async function deleteEntry(name: string, id: number) {
  await requireAdmin();
  run("DELETE FROM entries WHERE id = ? AND collection = ?", id, name);
  redirect(`/admin/${name}?deleted=1`);
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const read = await readFields(SETTINGS_FIELDS, form, { ...settings() });
  if ("error" in read) return read;
  for (const k of ["phone", "whatsapp"]) if (!/^01\d{9}$/.test(String(read.data[k]))) return { error: "ফোন ও WhatsApp নম্বর ১১ সংখ্যার, ইংরেজিতে, 01 দিয়ে শুরু হবে।" };
  run("UPDATE settings SET data = ? WHERE id = 1", JSON.stringify(read.data));
  revalidatePath("/admin/settings");
  return { ok: "সেভ হয়েছে। সাইটে এখনই দেখা যাচ্ছে।" };
}

/** Saves a message and what came of it; with no id, adds someone who got in touch another way. */
export async function saveMessage(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const text = (k: string, max: number) => formText(form, k, max);
  const old = id ? get<Message>("SELECT * FROM messages WHERE id = ?", id) : undefined;
  if (id && !old) return { error: "মেসেজটা আর নেই, হয়তো মুছে ফেলা হয়েছে।" };

  const name = text("name", 100);
  if (!name) return { error: "নাম লিখুন।" };
  const phone = text("phone", 25) && cleanPhone(text("phone", 25));
  if (phone === undefined) return { error: "ফোন নম্বরটা ঠিক নেই। যেমন: 01712345678" };
  const email = text("email", 150);
  if (email && !isEmail(email)) return { error: "ইমেইলটা ঠিক নেই। যেমন: name@example.com" };
  const status = text("status", 20);
  if (!Object.hasOwn(MESSAGE_STATUS, status)) return { error: "অবস্থা বাছুন।" };
  const source = old ? old.source : text("source", 20);
  if (!Object.hasOwn(SOURCES, source)) return { error: "কোথা থেকে এলেন, সেটা বাছুন।" };
  const followUp = text("follow_up", 10);
  if (!isDay(followUp)) return { error: "আবার কথা বলার তারিখটা ঠিক করে দিন।" };
  const amount = money(text("amount", 20));
  if (amount === undefined) return { error: "আনুমানিক দাম শুধু সংখ্যায় লিখুন। যেমন: 25000" };
  // What a visitor wrote on the site stays as they wrote it.
  const body = old?.source === "site" ? old.body : text("body", 4000);
  const values = [name, phone, email, text("topic", 150), body, status, text("note", 4000), followUp, amount, source];

  if (id) {
    run("UPDATE messages SET name = ?, phone = ?, email = ?, topic = ?, body = ?, status = ?, note = ?, follow_up = ?, amount = ?, source = ? WHERE id = ?", ...values, id);
    revalidatePath("/admin", "layout"); // the count in the menu
    if (status === "won" && !get("SELECT 1 FROM projects WHERE message_id = ?", id)) return { ok: "সেভ হয়েছে। এবার ওপরের বোতামে চেপে ক্লায়েন্ট ও প্রজেক্ট বানান।" };
    const forgotten = !followUp && (status === "contacted" || status === "quoted");
    return { ok: forgotten ? "সেভ হয়েছে। আবার কথা বলার তারিখ নেই, তাই “আজকের কাজ”-এ আসবে না।" : "সেভ হয়েছে।" };
  }
  const { lastInsertRowid } = run("INSERT INTO messages (name, phone, email, topic, body, status, note, follow_up, amount, source, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'bn')", ...values);
  redirect(`/admin/messages/${lastInsertRowid}?saved=1`);
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  run("DELETE FROM messages WHERE id = ?", id);
  redirect("/admin/messages?deleted=1");
}

export async function uploadImage(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "একটা ছবি বাছুন।" };
  const saved = await saveImage(file);
  if ("error" in saved) return saved;
  redirect("/admin/media?saved=1");
}

export async function deleteImage(name: string) {
  await requireAdmin();
  if (/^[a-f0-9]{24}\.[a-z]+$/.test(name)) await unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
  redirect("/admin/media?deleted=1");
}
