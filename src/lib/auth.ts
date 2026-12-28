import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { get, run } from "./db";

const COOKIE = "admin_session";
const DAYS = 14;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type User = { id: number; email: string; password: string; name: string; photo: string };

// The same format as scripts/admin.mjs: salt:hash, both hex.
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}

// Checked when the email is unknown, so that a wrong email takes as long as a wrong password.
export const NO_USER = hashPassword(randomBytes(16).toString("hex"));

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  run("DELETE FROM sessions WHERE expires < ?", Date.now());
  run("INSERT INTO sessions (token, user_id, expires) VALUES (?, ?, ?)", sha(token), userId, Date.now() + DAYS * 86400_000);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) run("DELETE FROM sessions WHERE token = ?", sha(token));
  jar.delete(COOKIE);
}

export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return undefined;
  return get<User>(
    "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires > ?", sha(token), Date.now(),
  );
}

/** How many other devices this admin is signed in on. */
export async function otherSessions(userId: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  return get<{ n: number }>(
    "SELECT count(*) n FROM sessions WHERE user_id = ? AND token <> ? AND expires > ?", userId, sha(token), Date.now(),
  )!.n;
}

export async function endOtherSessions(userId: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  run("DELETE FROM sessions WHERE user_id = ? AND token <> ?", userId, sha(token));
}

/** Every admin page and every admin action starts with this. */
export async function requireAdmin() {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** Caddy replaces X-Forwarded-For with the visitor's address; the last one is the one it added. */
export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
}
