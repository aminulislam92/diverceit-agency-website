import { currentUser } from "@/lib/auth";
import { count, isClick, isPage, source } from "@/lib/visits";

const none = () => new Response(null, { status: 204 });

// Requests per address in the current minute, in memory only: never written down.
let minute = 0;
const seen = new Map<string, number>();
function tooMany(req: Request) {
  const now = Math.floor(Date.now() / 60_000);
  if (now !== minute) {
    minute = now;
    seen.clear();
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const n = (seen.get(ip) ?? 0) + 1;
  seen.set(ip, n);
  return n > 60;
}

/** Called by the public pages (components/counter.tsx). Always answers the same, whatever was counted. */
export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") !== "same-origin") return none();
  if (/bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(req.headers.get("user-agent") ?? "bot")) return none();
  if (tooMany(req) || (await currentUser())) return none(); // the admin looking at their own site doesn't count
  const body = await req.text();
  if (body.length > 1000) return none();
  let m: { page?: unknown; click?: unknown; from?: unknown };
  try {
    m = JSON.parse(body) ?? {};
  } catch {
    return none();
  }
  if (typeof m.click === "string" && isClick(m.click)) count("click", m.click);
  if (typeof m.page === "string" && isPage(m.page)) {
    count("page", m.page);
    if (typeof m.from === "string") {
      count("visit", m.page);
      count("from", source(m.from));
    }
  }
  return none();
}
