import { run } from "@/lib/db";

export const dynamic = "force-dynamic";

export function GET() {
  // Also where old visitor addresses (see allow()) are forgotten, as the privacy page promises.
  run("DELETE FROM hits WHERE at < ?", Date.now() - 24 * 3600_000);
  return new Response("ok");
}
