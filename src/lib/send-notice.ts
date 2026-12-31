"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { clientIp } from "./auth";
import { dhakaDay } from "./day";
import { allow, get, noticesOf, projectByToken, run } from "./db";
import { notifyPayNotice } from "./mail";
import { isDay, money, text } from "./parse";
import { latin } from "./phone";
import { PAY_METHODS, SENT_METHODS } from "./schema";

type Name = "method" | "amount" | "reference" | "paid_on";
export type NoticeState = {
  ok?: boolean; problem?: "eMany" | "eGone";
  errors?: Partial<Record<Name, "eMethod" | "eAmount" | "eOver" | "eRef" | "eRefTwice" | "eDay">>;
  values?: Record<Name, string>;
};

/** A client says they have paid. This only writes down what they said; the money counts once an admin accepts it. */
export async function sendNotice(token: string, _: NoticeState, form: FormData): Promise<NoticeState> {
  const values = { method: text(form, "method", 20), amount: text(form, "amount", 20), reference: text(form, "reference", 60), paid_on: text(form, "paid_on", 10) };
  const ip = await clientIp();
  if (!allow(`notice:${ip}`, 20, 60)) return { problem: "eMany", values };
  const p = projectByToken(token);
  if (!p || p.status === "stopped") return { problem: "eGone", values };

  const method = SENT_METHODS.find((m) => m === values.method);
  const amount = money(values.amount);
  const reference = latin(values.reference).replace(/\s+/g, "").toUpperCase();
  const errors: NoticeState["errors"] = {};
  if (!method) errors.method = "eMethod";
  if (!amount) errors.amount = "eAmount";
  else if (amount > p.price - p.paid) errors.amount = "eOver";
  if (!/^[A-Z0-9][A-Z0-9/-]{4,39}$/.test(reference)) errors.reference = "eRef";
  else if (get("SELECT 1 FROM pay_notices WHERE project_id = ? AND reference = ? AND status <> 'rejected'", p.id, reference)) errors.reference = "eRefTwice";
  if (!values.paid_on || !isDay(values.paid_on) || values.paid_on > dhakaDay() || values.paid_on < dhakaDay(-365)) errors.paid_on = "eDay";
  if (!method || !amount || Object.keys(errors).length) return { errors, values };
  if (noticesOf(p.id).filter((n) => n.status === "new").length >= 5) return { problem: "eMany", values };

  run("INSERT INTO pay_notices (project_id, amount, method, reference, paid_on) VALUES (?, ?, ?, ?, ?)", p.id, amount, method, reference, values.paid_on);
  after(() => notifyPayNotice({ client: p.client, title: p.title, amount, method: PAY_METHODS[method].bn, reference, paidOn: values.paid_on, projectId: p.id }));
  revalidatePath("/[lang]/pay/[token]", "page");
  return { ok: true };
}
