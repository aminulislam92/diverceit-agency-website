"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({ href, exact, children }: { href: string; exact?: boolean; children: ReactNode }) {
  const path = usePathname();
  return (
    <Link href={href} aria-current={path === href || (!exact && path.startsWith(`${href}/`)) ? "page" : undefined}
      className="rounded-sm px-3 py-2 font-medium hover:bg-white aria-[current]:bg-ink aria-[current]:text-white">
      {children}
    </Link>
  );
}
