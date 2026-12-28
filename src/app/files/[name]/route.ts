import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/db";
import { IMAGE_TYPES } from "@/lib/uploads";

// Pictures uploaded in the admin panel. Names are made by us and never reused.
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const type = /^[a-f0-9]{24}\.[a-z]+$/.test(name) ? IMAGE_TYPES[name.split(".")[1]] : undefined;
  const data = type && (await readFile(path.join(UPLOAD_DIR, name)).catch(() => undefined));
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
}
