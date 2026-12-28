import { otherSessions, requireAdmin } from "@/lib/auth";
import { pendingCode } from "@/lib/codes";
import { num } from "@/lib/i18n";
import { mailReady } from "@/lib/mail";
import { cancelEmail, changePassword, confirmEmail, logoutOthers, requestEmail, resendEmailCode, saveProfile } from "../../actions";
import { AdminForm, CodeInput, FieldInput, PasswordInput } from "../../forms";
import { Avatar, Head, when } from "../ui";

export default async function Profile({ searchParams }: { searchParams: Promise<{ changed?: string }> }) {
  const user = await requireAdmin();
  const others = await otherSessions(user.id);
  const pending = pendingCode(user.id, "email");
  const { changed } = await searchParams;
  const section = "mt-12 max-w-xl border-t-2 border-rule pt-8";
  return (
    <>
      <Head title="প্রোফাইল" />
      {changed === "email" && !pending && <p role="status" className="mb-6 border-l-4 border-ink bg-wash px-4 py-2.5 font-medium">ইমেইল বদলেছে। এরপর {user.email} দিয়ে লগইন করবেন।</p>}
      <div className="mb-8 flex items-center gap-5">
        <Avatar user={user} className="size-24 text-5xl" />
        <div className="min-w-0"><p className="text-2xl font-bold">{user.name || "আপনার নাম দিন"}</p><p className="break-all text-soft">{user.email}</p></div>
      </div>
      <AdminForm action={saveProfile} submit="প্রোফাইল সেভ করুন" className="max-w-xl space-y-5" clear>
        <div><label htmlFor="name" className="mb-1.5 block font-semibold">নাম *</label><input id="name" name="name" autoComplete="name" maxLength={80} defaultValue={user.name} className="field" /></div>
        <FieldInput f={{ name: "photo", label: "ছবি", type: "image", hint: "চারকোনা ছবি ভালো দেখায়, ৫ MB পর্যন্ত" }} value={user.photo} />
      </AdminForm>

      <section className={section}>
        <h2 className="mb-2 text-2xl sm:text-2xl">লগইনের ইমেইল</h2>
        {pending ? (
          <>
            <p className="mb-5"><strong className="break-all">{pending.email}</strong> ঠিকানায় কোড পাঠানো হয়েছে। {when(new Date(pending.expires).toISOString().slice(0, 19))} পর্যন্ত চলবে। কোড না দেওয়া পর্যন্ত আগের ইমেইলেই লগইন হবে।</p>
            <AdminForm key="confirm" action={confirmEmail} submit="ইমেইল বদলান" className="space-y-5"><CodeInput /></AdminForm>
            <div className="mt-4 flex flex-wrap gap-x-8">
              <AdminForm action={resendEmailCode} submit="কোড আবার পাঠান" className="" quiet>{null}</AdminForm>
              <AdminForm action={cancelEmail} submit="বাতিল" className="" quiet>{null}</AdminForm>
            </div>
          </>
        ) : (
          <>
            <p className="mb-5">{mailReady() ? "নতুন ইমেইলে একটা কোড যাবে। কোডটা দিলে তবেই বদলাবে।" : "সাইট সেটিংসে ইমেইল পাঠানোর ব্যবস্থা (SMTP) এখনো দেওয়া হয়নি, তাই কোড ছাড়াই সঙ্গে সঙ্গে বদলাবে। বানানটা ভালো করে দেখে নিন।"}</p>
            <AdminForm key="request" action={requestEmail} submit={mailReady() ? "কোড পাঠান" : "ইমেইল বদলান"} className="space-y-5">
              <div><label htmlFor="email" className="mb-1.5 block font-semibold">নতুন ইমেইল</label><input id="email" name="email" type="email" autoComplete="off" maxLength={150} required className="field" /></div>
              <PasswordInput name="current" label="এখনকার পাসওয়ার্ড" autoComplete="current-password" />
            </AdminForm>
          </>
        )}
      </section>

      <section className={section}>
        <h2 id="password-heading" className="mb-5 scroll-mt-6 text-2xl sm:text-2xl">পাসওয়ার্ড বদলান</h2>
        <AdminForm action={changePassword} submit="পাসওয়ার্ড বদলান" className="space-y-5" clear>
          <PasswordInput name="old" label="এখনকার পাসওয়ার্ড" autoComplete="current-password" />
          <PasswordInput name="next" label="নতুন পাসওয়ার্ড" hint="অন্তত ১০ অক্ষর" autoComplete="new-password" />
          <PasswordInput name="again" label="নতুন পাসওয়ার্ড আবার" autoComplete="new-password" />
        </AdminForm>
      </section>

      <section className={section}>
        <h2 className="mb-2 text-2xl sm:text-2xl">অন্য ডিভাইস</h2>
        <p className="mb-5">{others ? `এই ডিভাইস ছাড়া আরও ${num(others, "bn")} জায়গায় আপনার লগইন চালু আছে।` : "শুধু এই ডিভাইসেই লগইন আছে।"}</p>
        {others > 0 && <AdminForm action={logoutOthers} submit="অন্যগুলো থেকে লগআউট করুন">{null}</AdminForm>}
      </section>
    </>
  );
}
