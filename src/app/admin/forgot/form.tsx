"use client";

import { useState } from "react";
import { requestReset, resetPassword } from "../actions";
import { AdminForm, CodeInput, PasswordInput } from "../forms";

/** First the email, then the code from it together with the new password. */
export function ForgotForm() {
  const [email, setEmail] = useState("");
  if (!email)
    return (
      <>
        <p className="mb-6">যে ইমেইল দিয়ে লগইন করেন সেটা দিন। সেখানে একটা কোড যাবে।</p>
        <AdminForm key="ask" submit="কোড পাঠান" action={async (s, f) => {
          const r = await requestReset(s, f);
          if (r.ok) setEmail(r.ok);
          return r.ok ? {} : r;
        }}>
          <div><label htmlFor="email" className="mb-1.5 block font-semibold">ইমেইল</label><input id="email" name="email" type="email" autoComplete="username" required className="field" /></div>
        </AdminForm>
      </>
    );
  return (
    <>
      <p className="mb-6"><strong className="break-all">{email}</strong> কোনো অ্যাডমিনের ইমেইল হলে সেখানে কোড গেছে। কয়েক মিনিটে না পেলে Spam ফোল্ডার দেখুন।</p>
      <AdminForm key="reset" action={resetPassword} submit="পাসওয়ার্ড বদলে ঢুকুন">
        <input type="hidden" name="email" value={email} />
        <CodeInput />
        <PasswordInput name="next" label="নতুন পাসওয়ার্ড" hint="অন্তত ১০ অক্ষর" autoComplete="new-password" />
        <PasswordInput name="again" label="নতুন পাসওয়ার্ড আবার" autoComplete="new-password" />
      </AdminForm>
      <button type="button" onClick={() => setEmail("")} className="mt-4 min-h-11 font-semibold underline underline-offset-4 hover:text-red">আবার কোড চাই</button>
    </>
  );
}
