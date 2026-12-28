"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { get, renewal, run } from "@/lib/db";
import { date } from "@/lib/i18n";
import { addMonths, isDay, money, text } from "@/lib/parse";
import { PERIODS, RENEWAL_KINDS } from "@/lib/schema";
import type { FormState } from "./actions";
import { dhakaDay } from "./(panel)/ui";

export async function saveRenewal(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  if (id && !renewal(id)) return { error: "এই নবায়ন আর নেই, হয়তো মুছে ফেলা হয়েছে।" };
  const clientId = Number(text(form, "client_id", 15));
  if (!Number.isSafeInteger(clientId) || !get("SELECT 1 FROM clients WHERE id = ?", clientId)) return { error: "ক্লায়েন্ট বাছুন।" };
  const kind = text(form, "kind", 20);
  if (!Object.hasOwn(RENEWAL_KINDS, kind)) return { error: "কীসের নবায়ন, সেটা বাছুন।" };
  const title = text(form, "title", 150);
  if (!title) return { error: "নাম লিখুন। যেমন: example.com" };
  const amount = money(text(form, "amount", 20));
  if (amount === undefined) return { error: "টাকা শুধু সংখ্যায় লিখুন। যেমন: 1500" };
  const due = text(form, "due_on", 10);
  if (!due || !isDay(due)) return { error: "মেয়াদ শেষের তারিখ দিন।" };
  const months = Number(text(form, "months", 3));
  if (!Object.hasOwn(PERIODS, months)) return { error: "কত দিন পরপর, সেটা বাছুন।" };
  const values = [clientId, kind, title, amount, due, months, form.get("active") ? 1 : 0, text(form, "note", 2000)];
  if (id) {
    run("UPDATE renewals SET client_id = ?, kind = ?, title = ?, amount = ?, due_on = ?, months = ?, active = ?, note = ? WHERE id = ?", ...values, id);
    revalidatePath("/admin", "layout");
    return { ok: "সেভ হয়েছে।" };
  }
  const { lastInsertRowid } = run("INSERT INTO renewals (client_id, kind, title, amount, due_on, months, active, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", ...values);
  redirect(`/admin/renewals/${lastInsertRowid}?saved=1`);
}

/** Makes this period's bill. A bill is a project, so invoices, payments and dues work as they do everywhere else. */
export async function billRenewal(id: number): Promise<FormState> {
  await requireAdmin();
  const r = renewal(id);
  if (!r) return { error: "এই নবায়ন আর নেই।" };
  if (!r.amount) return { error: "আগে নিচে কত টাকা লিখে সেভ করুন।" };
  if (!r.bill_id)
    run(
      "INSERT OR IGNORE INTO projects (client_id, title, price, status, start_on, renewal_id, renewal_due) VALUES (?, ?, ?, 'live', ?, ?, ?)",
      r.client_id, `${r.title}, ${RENEWAL_KINDS[r.kind]} নবায়ন (${date(r.due_on, "bn")} থেকে ${date(addMonths(r.due_on, r.months), "bn")})`,
      r.amount, dhakaDay(), r.id, r.due_on,
    );
  revalidatePath("/admin", "layout");
  redirect(`/admin/projects/${renewal(id)!.bill_id}`);
}

/** Moves the end to the next period. `from` is the date that was on the screen, so a second press does nothing. */
export async function extendRenewal(id: number, from: string): Promise<FormState> {
  await requireAdmin();
  const r = renewal(id);
  if (!r) return { error: "এই নবায়ন আর নেই।" };
  run("UPDATE renewals SET due_on = ? WHERE id = ? AND due_on = ?", addMonths(from, r.months), id, from);
  revalidatePath("/admin", "layout");
  return { ok: `মেয়াদ এখন ${date(renewal(id)!.due_on, "bn")} পর্যন্ত।` };
}

export async function deleteRenewal(id: number) {
  await requireAdmin();
  run("DELETE FROM renewals WHERE id = ?", id); // its bills stay, they are part of the accounts
  redirect("/admin/renewals?deleted=1");
}
