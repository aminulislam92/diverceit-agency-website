import "server-only";
import { randomInt } from "node:crypto";
import { checkPassword, hashPassword, NO_USER } from "./auth";
import { get, run } from "./db";
import { latin } from "./phone";

// Six-digit codes sent by email. An admin has at most one per purpose; a new one replaces the old.
type Purpose = "email" | "reset";
export const CODE_MINUTES = 10;
const MAX_TRIES = 5;

export type Pending = { email: string; expires: number };

export function makeCode(userId: number, purpose: Purpose, email: string) {
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  run(
    "INSERT OR REPLACE INTO codes (user_id, purpose, email, hash, expires, tries) VALUES (?, ?, ?, ?, ?, 0)",
    userId, purpose, email, hashPassword(code), Date.now() + CODE_MINUTES * 60_000,
  );
  return code;
}

export const pendingCode = (userId: number, purpose: Purpose) =>
  get<Pending>("SELECT email, expires FROM codes WHERE user_id = ? AND purpose = ?", userId, purpose);

export const dropCodes = (userId: number, purpose?: Purpose) =>
  purpose ? run("DELETE FROM codes WHERE user_id = ? AND purpose = ?", userId, purpose) : run("DELETE FROM codes WHERE user_id = ?", userId);

/** Checks a typed code and uses it up: the email it was sent to, or why it doesn't work. */
export function redeemCode(userId: number | undefined, purpose: Purpose, typed: string): { email: string } | { problem: "wrong" | "over" } {
  // The try is counted before the code is compared, so tries sent at the same moment all count.
  const live = userId !== undefined && run(
    "UPDATE codes SET tries = tries + 1 WHERE user_id = ? AND purpose = ? AND tries < ? AND expires > ?", userId, purpose, MAX_TRIES, Date.now(),
  ).changes === 1;
  const row = live ? get<{ email: string; hash: string }>("SELECT email, hash FROM codes WHERE user_id = ? AND purpose = ?", userId, purpose) : undefined;
  const right = checkPassword(latin(typed).replace(/\D/g, ""), row?.hash ?? NO_USER);
  if (!row) return { problem: "over" };
  if (!right) return { problem: "wrong" };
  dropCodes(userId!, purpose);
  return { email: row.email };
}
