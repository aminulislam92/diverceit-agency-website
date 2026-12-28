import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { currentUser } from "@/lib/auth";
import { mailReady } from "@/lib/mail";
import { login } from "../actions";
import { AdminForm, PasswordInput } from "../forms";

export default async function Login() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="cover flex min-h-dvh items-center justify-center p-5">
      <div className="w-full max-w-md rounded-sm bg-white p-8 text-ink">
        <Logo />
        <h1 className="mt-7 mb-6 text-2xl sm:text-3xl">অ্যাডমিন লগইন</h1>
        <AdminForm action={login} submit="লগইন করুন">
          <div><label htmlFor="email" className="mb-1.5 block font-semibold">ইমেইল</label><input id="email" name="email" type="email" autoComplete="username" required className="field" /></div>
          <PasswordInput name="password" label="পাসওয়ার্ড" autoComplete="current-password" />
        </AdminForm>
        {mailReady() && <p className="mt-6"><Link className="link" href="/admin/forgot">পাসওয়ার্ড ভুলে গেছেন?</Link></p>}
      </div>
    </main>
  );
}
