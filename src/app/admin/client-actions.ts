"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db, get, project, run } from "@/lib/db";
import { num } from "@/lib/i18n";
import { isDay, money, text } from "@/lib/parse";
import { cleanPhone, isEmail } from "@/lib/phone";
import { PROJECT_STATUS, type Client, type Message } from "@/lib/schema";
import type { FormState } from "./actions";
import { dhakaDay } from "./(panel)/ui";

export async function saveClient(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  if (id && !get("SELECT 1 FROM clients WHERE id = ?", id)) return { error: "এই ক্লায়েন্ট আর নেই, হয়তো মুছে ফেলা হয়েছে।" };
  const name = text(form, "name", 100);
  if (!name) return { error: "নাম লিখুন।" };
  const typed = text(form, "phone", 25);
  const phone = typed && cleanPhone(typed);
  if (phone === undefined) return { error: "ফোন নম্বরটা ঠিক নেই। যেমন: 01712345678" };
  const email = text(form, "email", 150);
  if (email && !isEmail(email)) return { error: "ইমেইলটা ঠিক নেই। যেমন: name@example.com" };
  const twin = phone && get<Client>("SELECT * FROM clients WHERE phone = ? AND id <> ?", phone, id ?? 0);
  if (twin) return { error: `এই ফোন নম্বরে আগে থেকেই একজন ক্লায়েন্ট আছেন: ${twin.name}।` };
  const values = [name, text(form, "organisation", 150), phone, email, text(form, "address", 300), text(form, "note", 4000)];
  if (id) {
    run("UPDATE clients SET name = ?, organisation = ?, phone = ?, email = ?, address = ?, note = ? WHERE id = ?", ...values, id);
    revalidatePath("/admin", "layout");
    return { ok: "সেভ হয়েছে।" };
  }
  const { lastInsertRowid } = run("INSERT INTO clients (name, organisation, phone, email, address, note) VALUES (?, ?, ?, ?, ?, ?)", ...values);
  redirect(`/admin/clients/${lastInsertRowid}?saved=1`);
}

export async function deleteClient(id: number) {
  await requireAdmin();
  // The page hides the button while there are projects or renewals; this is for a page left open.
  if (get("SELECT 1 FROM projects WHERE client_id = ?1 UNION SELECT 1 FROM renewals WHERE client_id = ?1", id)) redirect(`/admin/clients/${id}`);
  run("DELETE FROM clients WHERE id = ?", id);
  redirect("/admin/clients?deleted=1");
}

export async function saveProject(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const old = id ? project(id) : undefined;
  if (id && !old) return { error: "এই প্রজেক্ট আর নেই, হয়তো মুছে ফেলা হয়েছে।" };
  const clientId = Number(text(form, "client_id", 15));
  if (!Number.isSafeInteger(clientId) || !get("SELECT 1 FROM clients WHERE id = ?", clientId)) return { error: "ক্লায়েন্ট বাছুন।" };
  const title = text(form, "title", 200);
  if (!title) return { error: "কী কাজ, সেটা লিখুন।" };
  const price = money(text(form, "price", 20));
  if (price === undefined) return { error: "মোট দাম শুধু সংখ্যায় লিখুন। যেমন: 25000" };
  if (old?.paid && price < old.paid) return { error: `৳${num(old.paid, "bn")} জমা লেখা আছে, দাম তার চেয়ে কম হতে পারে না।` };
  if (old?.paid && clientId !== old.client_id) return { error: "টাকা জমা লেখা আছে, তাই ক্লায়েন্ট বদলানো যায় না।" };
  const status = text(form, "status", 20);
  if (!Object.hasOwn(PROJECT_STATUS, status)) return { error: "অবস্থা বাছুন।" };
  const start = text(form, "start_on", 10);
  const due = text(form, "due_on", 10);
  if (!isDay(start) || !isDay(due)) return { error: "তারিখটা ঠিক করে দিন।" };
  if (start && due && due < start) return { error: "শেষ তারিখ শুরুর তারিখের আগে হয়ে গেছে।" };
  const values = [clientId, title, price, status, start, due, text(form, "note", 4000)];
  if (id) {
    run("UPDATE projects SET client_id = ?, title = ?, price = ?, status = ?, start_on = ?, due_on = ?, note = ? WHERE id = ?", ...values, id);
    revalidatePath("/admin", "layout");
    return { ok: "সেভ হয়েছে।" };
  }
  const { lastInsertRowid } = run("INSERT INTO projects (client_id, title, price, status, start_on, due_on, note) VALUES (?, ?, ?, ?, ?, ?, ?)", ...values);
  redirect(`/admin/projects/${lastInsertRowid}?saved=1`);
}

export async function deleteProject(id: number) {
  await requireAdmin();
  // As above: money that was written down keeps its project.
  if (get("SELECT 1 FROM payments WHERE project_id = ?", id)) redirect(`/admin/projects/${id}`);
  if (get("SELECT 1 FROM pay_notices WHERE project_id = ? AND status = 'new'", id)) redirect(`/admin/projects/${id}`);
  run("DELETE FROM projects WHERE id = ?", id);
  redirect("/admin/projects?deleted=1");
}

/** A won message becomes a project, under the client with the same phone number or a new one. */
export async function startProject(messageId: number): Promise<FormState> {
  await requireAdmin();
  const m = get<Message>("SELECT * FROM messages WHERE id = ?", messageId);
  if (!m) return { error: "মেসেজটা আর নেই, হয়তো মুছে ফেলা হয়েছে।" };
  if (m.status !== "won") return { error: "আগে অবস্থা “কাজ পাওয়া গেছে” করে সেভ করুন।" };
  const made = get<{ id: number }>("SELECT id FROM projects WHERE message_id = ?", m.id);
  if (made) redirect(`/admin/projects/${made.id}`); // pressed twice
  db().exec("BEGIN IMMEDIATE");
  let created: number | bigint;
  try {
    const known = m.phone ? get<Client>("SELECT * FROM clients WHERE phone = ? ORDER BY id", m.phone) : undefined;
    const client = known?.id ?? run("INSERT INTO clients (name, organisation, phone, email, address, note) VALUES (?, '', ?, ?, '', '')", m.name, m.phone, m.email).lastInsertRowid;
    created = run(
      "INSERT INTO projects (client_id, message_id, title, price, start_on, note) VALUES (?, ?, ?, ?, ?, ?)",
      client, m.id, m.topic || "নতুন কাজ", m.amount, dhakaDay(), m.note,
    ).lastInsertRowid;
    db().exec("COMMIT");
  } catch (e) {
    db().exec("ROLLBACK");
    throw e;
  }
  redirect(`/admin/projects/${created}?made=1`);
}
