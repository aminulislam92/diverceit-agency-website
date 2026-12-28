// অ্যাডমিন বানায়, অথবা পাসওয়ার্ড ভুলে গেলে নতুন পাসওয়ার্ড দেয়।
//   npm run admin -- you@example.com
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const email = process.argv[2]?.trim().toLowerCase();
if (!email?.includes("@")) {
  console.error("ইমেইল দিন: npm run admin -- you@example.com");
  process.exit(1);
}
const file = path.join(path.resolve(process.env.DATA_DIR || "./data"), "site.db");
if (!existsSync(file)) {
  console.error("ডেটাবেস এখনো তৈরি হয়নি। আগে সাইটটা একবার চালিয়ে ব্রাউজারে খুলুন, তারপর আবার চেষ্টা করুন।");
  process.exit(1);
}
const db = new DatabaseSync(file);
const password = randomBytes(12).toString("base64url");
const salt = randomBytes(16).toString("hex");
const hash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
db.prepare("INSERT INTO users (email, password) VALUES (?, ?) ON CONFLICT (email) DO UPDATE SET password = excluded.password").run(email, hash);
db.prepare("DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = ?)").run(email);
try {
  // পুরনো ইমেইল-কোডও যেন আর না চলে
  db.prepare("DELETE FROM codes WHERE user_id = (SELECT id FROM users WHERE email = ?)").run(email);
} catch {
  // আগের ভার্সনের ডেটাবেসে এই টেবিল নেই
}
console.log(`\nইমেইল:     ${email}\nপাসওয়ার্ড: ${password}\n\n/admin-এ লগইন করে "পাসওয়ার্ড" পাতা থেকে বদলে নিন।\n`);
