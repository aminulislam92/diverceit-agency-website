import { settings } from "@/lib/db";
import { mailReady, savedSmtp } from "@/lib/mail";
import { SETTINGS_FIELDS } from "@/lib/schema";
import { deleteSmtp, saveSettings, saveSmtp, sendTestEmail } from "../../actions";
import { AdminForm, Delete, Fields, PasswordInput } from "../../forms";
import { Head } from "../ui";

export default function SettingsPage() {
  const s = settings();
  const smtp = savedSmtp();
  const label = "mb-1.5 block font-semibold";
  const hint = "ml-2 font-normal text-soft";
  return (
    <>
      <Head title="সাইট সেটিংস" />
      <AdminForm action={saveSettings} submit="সেভ করুন"><Fields fields={SETTINGS_FIELDS} values={{ ...s }} /></AdminForm>
      <section className="mt-12 max-w-xl border-t-2 border-rule pt-8">
        <h2 id="smtp" className="mb-2 scroll-mt-6 text-2xl sm:text-2xl">ইমেইল পাঠানো (SMTP)</h2>
        <p className="mb-5">
          নতুন মেসেজের খবর আর লগইনের কোড এই ইমেইল থেকে যায়। তথ্যগুলো পাবেন cPanel-এর Email Accounts, তারপর Connect Devices-এ।{" "}
          {!smtp && mailReady() && "এখন সার্ভারের .env ফাইলের তথ্য চলছে; এখানে সেভ করলে এটাই চলবে।"}
        </p>
        {smtp && smtp.pass === undefined && <p role="alert" className="mb-5 font-medium text-red">জমা রাখা পাসওয়ার্ডটা পড়া যাচ্ছে না, তাই ইমেইল যাচ্ছে না। ইমেইলের পাসওয়ার্ড আবার দিয়ে সেভ করুন।</p>}
        <AdminForm action={saveSmtp} submit="যাচাই করে সেভ করুন" className="space-y-5" clear>
          <div><label htmlFor="smtp_host" className={label}>মেইল সার্ভার<span className={hint}>Outgoing Server</span></label><input id="smtp_host" name="smtp_host" defaultValue={smtp?.host} autoCapitalize="none" spellCheck={false} maxLength={200} required className="field" /></div>
          <div><label htmlFor="smtp_port" className={label}>পোর্ট</label><select id="smtp_port" name="smtp_port" defaultValue={smtp?.port ?? 465} key={smtp?.port} className="field"><option value="465">465 (SSL, সাধারণত এটাই)</option><option value="587">587 (TLS)</option></select></div>
          <div><label htmlFor="smtp_user" className={label}>ইমেইল<span className={hint}>যেখান থেকে যাবে</span></label><input id="smtp_user" name="smtp_user" type="email" defaultValue={smtp?.user} autoComplete="off" maxLength={200} required className="field" /></div>
          <PasswordInput name="smtp_password" label="ওই ইমেইলের পাসওয়ার্ড" hint={smtp?.pass ? "জমা আছে, না বদলালে খালি রাখুন" : undefined} autoComplete="new-password" required={!smtp?.pass} />
          <PasswordInput name="current" label="আপনার অ্যাডমিন পাসওয়ার্ড" hint="নিরাপত্তার জন্য" autoComplete="current-password" />
        </AdminForm>
        {smtp && <div className="mt-6"><Delete action={deleteSmtp} what="মেইল সার্ভারের তথ্য" /></div>}
      </section>
      <section className="mt-12 max-w-xl border-t-2 border-rule pt-8">
        <h2 className="mb-2 text-2xl sm:text-2xl">ইমেইল যাচ্ছে তো?</h2>
        <p className="mb-5">যেকোনো ঠিকানায় একটা পরীক্ষামূলক ইমেইল পাঠিয়ে দেখুন। এতে সেটিংসের কিছু বদলায় না।</p>
        <AdminForm action={sendTestEmail} submit="পরীক্ষামূলক ইমেইল পাঠান" className="space-y-5">
          <div><label htmlFor="to" className={label}>কোন ঠিকানায় যাবে</label><input id="to" name="to" type="email" defaultValue={s.notifyEmail || s.email} autoComplete="email" maxLength={150} required className="field" /></div>
        </AdminForm>
      </section>
    </>
  );
}
