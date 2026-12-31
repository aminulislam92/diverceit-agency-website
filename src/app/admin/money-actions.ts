"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db, get, project, run } from "@/lib/db";
import { num } from "@/lib/i18n";
import { isDay, money, text } from "@/lib/parse";
import { PAY_METHODS, type PayNotice } from "@/lib/schema";
import type { FormState } from "./actions";
import { dhakaDay } from "./(panel)/ui";

export async function savePayment(projectId: number, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const p = project(projectId);
  if (!p) return { error: "এই প্রজেক্ট আর নেই।" };
  if (!p.price) return { error: "আগে নিচে প্রজেক্টের মোট দাম লিখে সেভ করুন।" };
  const amount = money(text(form, "amount", 20));
  if (!amount) return { error: "কত টাকা, সেটা সংখ্যায় লিখুন। যেমন: 5000" };
  const due = p.price - p.paid;
  if (amount > due) return { error: due ? `বাকি আছে ৳${num(due, "bn")}, তার বেশি জমা লেখা যায় না। কাজ বেড়ে থাকলে আগে মোট দাম বাড়ান।` : "এই প্রজেক্টের পুরো টাকা জমা হয়ে গেছে।" };
  const method = text(form, "method", 20);
  if (!Object.hasOwn(PAY_METHODS, method)) return { error: "কীভাবে দিয়েছেন, সেটা বাছুন।" };
  const day = text(form, "paid_on", 10);
  if (!day || !isDay(day)) return { error: "তারিখটা ঠিক করে দিন।" };
  if (day > dhakaDay()) return { error: "তারিখটা এখনো আসেনি।" };
  run("INSERT INTO payments (project_id, amount, method, reference, paid_on, note) VALUES (?, ?, ?, ?, ?, ?)", p.id, amount, method, text(form, "reference", 100), day, text(form, "pay_note", 500));
  revalidatePath("/admin", "layout");
  return { ok: `৳${num(amount, "bn")} জমা লেখা হয়েছে।` };
}

/** A payment written by mistake is never deleted: it is marked, with the reason, and stops counting. */
export async function voidPayment(id: number, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const reason = text(form, "reason", 300);
  if (!reason) return { error: "কেন বাতিল, সেটা লিখুন।" };
  if (!get("SELECT 1 FROM payments WHERE id = ?", id)) return { error: "এই জমাটা পাওয়া যাচ্ছে না।" };
  run("UPDATE payments SET voided_at = CURRENT_TIMESTAMP, void_reason = ? WHERE id = ? AND voided_at = ''", reason, id);
  revalidatePath("/admin", "layout");
  return { ok: "বাতিল হয়েছে।" };
}

/** Makes the bill's link, or a new one that stops the old one working. */
export async function makePayLink(projectId: number): Promise<FormState> {
  await requireAdmin();
  const p = project(projectId);
  if (!p?.price) return { error: "আগে নিচে প্রজেক্টের মোট দাম লিখে সেভ করুন।" };
  run("UPDATE projects SET pay_token = ? WHERE id = ?", randomBytes(32).toString("base64url"), p.id);
  revalidatePath("/admin", "layout");
  return { ok: "লিংক তৈরি।" };
}

export async function closePayLink(projectId: number): Promise<FormState> {
  await requireAdmin();
  run("UPDATE projects SET pay_token = '' WHERE id = ?", projectId);
  revalidatePath("/admin", "layout");
  return { ok: "লিংক বন্ধ।" };
}

const DONE = "এটা আগেই দেখা হয়ে গেছে।";

/** The money has been seen in our own account: the notice becomes a payment, once. */
export async function acceptNotice(id: number, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const n = get<PayNotice>("SELECT * FROM pay_notices WHERE id = ?", id);
  if (n?.status !== "new") return { error: DONE };
  const amount = money(text(form, "amount", 20));
  if (!amount) return { error: "কত টাকা এসেছে, সেটা সংখ্যায় লিখুন।" };
  const p = project(n.project_id)!;
  const due = p.price - p.paid;
  if (amount > due) return { error: `বাকি আছে ৳${num(due, "bn")}, তার বেশি জমা লেখা যায় না। কাজ বেড়ে থাকলে আগে মোট দাম বাড়ান।` };
  // Both or neither, and only while it is still unchecked: two open tabs can't write it down twice.
  db().exec("BEGIN IMMEDIATE");
  try {
    if (run("UPDATE pay_notices SET status = 'accepted' WHERE id = ? AND status = 'new'", id).changes) {
      const { lastInsertRowid } = run("INSERT INTO payments (project_id, amount, method, reference, paid_on, note) VALUES (?, ?, ?, ?, ?, 'বিলের লিংক থেকে')", p.id, amount, n.method, n.reference, n.paid_on);
      run("UPDATE pay_notices SET payment_id = ? WHERE id = ?", lastInsertRowid, id);
    }
    db().exec("COMMIT");
  } catch (e) {
    db().exec("ROLLBACK");
    throw e;
  }
  revalidatePath("/admin", "layout");
  return { ok: `৳${num(amount, "bn")} জমা লেখা হয়েছে।` };
}

export async function rejectNotice(id: number, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const reason = text(form, "reason", 300);
  if (!reason) return { error: "কেন মেলেনি, সেটা লিখুন। ক্লায়েন্ট এটা দেখবেন।" };
  if (!run("UPDATE pay_notices SET status = 'rejected', reason = ? WHERE id = ? AND status = 'new'", reason, id).changes) return { error: DONE };
  revalidatePath("/admin", "layout");
  return { ok: "ক্লায়েন্টকে জানানো হয়েছে।" };
}
