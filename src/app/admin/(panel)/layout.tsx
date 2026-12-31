import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/auth";
import { newNotices, todo } from "@/lib/db";
import { num } from "@/lib/i18n";
import { COLLECTIONS } from "@/lib/schema";
import { logout } from "../actions";
import { NavLink } from "./nav-link";
import { Avatar, dhakaDay } from "./ui";

export default async function Panel({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  const due = todo(dhakaDay()).length + newNotices().length;
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_1fr]">
      <aside className="border-b-2 border-rule bg-wash p-5 lg:border-r-2 lg:border-b-0">
        <Link href="/admin"><Logo /></Link>
        <nav aria-label="অ্যাডমিন মেনু" className="mt-5 flex flex-wrap gap-1 lg:mt-8 lg:flex-col">
          <NavLink href="/admin" exact>আজকের কাজ{due > 0 && <span className="tag ml-2 bg-red text-white">{num(due, "bn")}</span>}</NavLink>
          <NavLink href="/admin/messages">মেসেজ</NavLink>
          <NavLink href="/admin/projects">প্রজেক্ট</NavLink>
          <NavLink href="/admin/clients">ক্লায়েন্ট</NavLink>
          <NavLink href="/admin/payments">টাকা</NavLink>
          <NavLink href="/admin/renewals">নবায়ন</NavLink>
          <NavLink href="/admin/visitors">ভিজিটর</NavLink>
          {Object.entries(COLLECTIONS).map(([k, c]) => <NavLink key={k} href={`/admin/${k}`}>{c.label}</NavLink>)}
          <NavLink href="/admin/media">ছবি</NavLink>
          <NavLink href="/admin/settings">সাইট সেটিংস</NavLink>
          <NavLink href="/admin/profile">প্রোফাইল</NavLink>
        </nav>
        <Link href="/admin/profile" className="mt-5 flex items-center gap-3 border-t-2 border-rule pt-4 hover:text-red lg:mt-8">
          <Avatar user={user} className="size-11 text-xl" />
          <span className="min-w-0"><span className="block truncate font-bold">{user.name || "আপনার নাম দিন"}</span><span className="block truncate text-sm text-soft">{user.email}</span></span>
        </Link>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <a href="/bn" target="_blank" className="underline underline-offset-4">সাইট দেখুন</a>
          <form action={logout}><button className="underline underline-offset-4">লগআউট</button></form>
        </div>
      </aside>
      <main className="min-w-0 p-5 sm:p-8 lg:p-10"><div className="max-w-5xl">{children}</div></main>
    </div>
  );
}
