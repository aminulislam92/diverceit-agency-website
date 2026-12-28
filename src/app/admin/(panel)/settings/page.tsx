import { settings } from "@/lib/db";
import { SETTINGS_FIELDS } from "@/lib/schema";
import { saveSettings, sendTestEmail } from "../../actions";
import { AdminForm, Fields } from "../../forms";
import { Head } from "../ui";

export default function SettingsPage() {
  return (
    <>
      <Head title="সাইট সেটিংস" />
      <AdminForm action={saveSettings} submit="সেভ করুন"><Fields fields={SETTINGS_FIELDS} values={{ ...settings() }} /></AdminForm>
      <section className="mt-12 max-w-xl border-t-2 border-rule pt-8">
        <h2 className="mb-2 text-2xl sm:text-2xl">ইমেইল যাচ্ছে তো?</h2>
        <p className="mb-5">নতুন মেসেজের খবর যে ঠিকানায় যায়, সেখানে একটা পরীক্ষামূলক ইমেইল পাঠিয়ে দেখুন। ওপরে ঠিকানা বদলালে আগে সেভ করুন।</p>
        <AdminForm action={sendTestEmail} submit="পরীক্ষামূলক ইমেইল পাঠান">{null}</AdminForm>
      </section>
    </>
  );
}
