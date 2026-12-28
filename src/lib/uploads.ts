import "server-only";
import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "./db";

export const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif",
};
export const MAX_MB = 5;

/** The picture's real type, read from its first bytes rather than from its name. */
function kind(b: Buffer) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(1, 4).toString("latin1") === "PNG") return "png";
  if (b.subarray(0, 4).toString("latin1") === "GIF8") return "gif";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  if (b.subarray(4, 12).toString("latin1") === "ftypavif") return "avif";
}

/** Saves an uploaded picture and returns its address, or a message saying what is wrong with it. */
export async function saveImage(file: File): Promise<{ url: string } | { error: string }> {
  if (file.size > MAX_MB * 1024 * 1024) return { error: `ছবিটা ${MAX_MB} MB-এর বেশি। ছোট করে আবার দিন।` };
  const data = Buffer.from(await file.arrayBuffer());
  const ext = kind(data);
  if (!ext) return { error: "এই ফাইলটা ছবি হিসেবে চেনা যাচ্ছে না। JPG, PNG, WebP, GIF বা AVIF দিন।" };
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), data);
  return { url: `/files/${name}` };
}
