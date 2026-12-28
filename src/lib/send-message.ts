"use server";

import { after } from "next/server";
import { clientIp } from "./auth";
import { allow, run } from "./db";
import { notifyNewMessage } from "./mail";
import { cleanPhone, isEmail } from "./phone";

type Name = "name" | "phone" | "email" | "body";
export type SendState = {
  ok?: boolean; limited?: boolean;
  errors?: Partial<Record<Name, "eName" | "ePhone" | "eEmail" | "eBody">>;
  values?: Partial<Record<Name | "topic", string>>;
};

export async function sendMessage(_: SendState, form: FormData): Promise<SendState> {
  const str = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const values = {
    name: str("name", 100), phone: str("phone", 25), email: str("email", 150), topic: str("topic", 150), body: str("body", 4000),
  };
  const phone = cleanPhone(values.phone);

  const errors: SendState["errors"] = {};
  if (!values.name) errors.name = "eName";
  if (!phone) errors.phone = "ePhone";
  if (values.email && !isEmail(values.email)) errors.email = "eEmail";
  if (values.body.length < 5) errors.body = "eBody";
  if (!phone || Object.keys(errors).length) return { errors, values };

  // Bots fill the hidden field or answer within two seconds: say thanks, keep nothing.
  if (form.get("website") || Date.now() - Number(form.get("since")) < 2000) return { ok: true };
  if (!allow(`message:${await clientIp()}`, 5, 60)) return { limited: true, values };

  const lang = form.get("lang") === "en" ? "en" : "bn";
  const m = { ...values, phone };
  run("INSERT INTO messages (name, phone, email, topic, body, lang) VALUES (?, ?, ?, ?, ?, ?)", m.name, m.phone, m.email, m.topic, m.body, lang);
  after(() => notifyNewMessage(m));
  return { ok: true };
}
