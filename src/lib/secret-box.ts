import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./db";

// Secrets typed in the admin panel are kept encrypted. The key is a file next to the database that
// is never put in a backup, so a copy of the database or a lost backup doesn't give them away.
function key() {
  const file = path.join(DATA_DIR, "secret.key");
  try {
    writeFileSync(file, randomBytes(32), { flag: "wx", mode: 0o600 }); // only when there is none yet
  } catch (e) {
    if ((e as { code?: string }).code !== "EEXIST") throw e;
  }
  return readFileSync(file);
}

export function seal(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}

/** The secret, or undefined when it was sealed with another key (a backup restored on a new server). */
export function unseal(sealed: string) {
  try {
    const b = Buffer.from(sealed, "base64");
    const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch {
    return undefined;
  }
}
