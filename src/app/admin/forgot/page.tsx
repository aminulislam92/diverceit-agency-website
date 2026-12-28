import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { currentUser } from "@/lib/auth";
import { mailReady } from "@/lib/mail";
import { ForgotForm } from "./form";

export default async function Forgot() {
  if (await currentUser()) redirect("/admin");
  if (!mailReady()) redirect("/admin/login");
  return (
    <main className="cover flex min-h-dvh items-center justify-center p-5">
      <div className="w-full max-w-md rounded-sm bg-white p-8 text-ink">
        <Logo />
        <h1 className="mt-7 mb-3 text-2xl sm:text-3xl">নতুন পাসওয়ার্ড</h1>
        <ForgotForm />
        <p className="mt-6"><Link className="link" href="/admin/login">লগইনে ফিরে যান</Link></p>
      </div>
    </main>
  );
}
