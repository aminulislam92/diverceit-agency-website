import { NextResponse, type NextRequest } from "next/server";

// Every public page lives under /bn or /en. Anything else is sent to the visitor's language:
// the one they picked before, otherwise Bangla.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (first === "bn" || first === "en" || first === "admin") return NextResponse.next();
  const lang = req.cookies.get("lang")?.value === "en" ? "en" : "bn";
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/|api/|files/|.*\\.[a-z0-9]+$).*)"],
};
