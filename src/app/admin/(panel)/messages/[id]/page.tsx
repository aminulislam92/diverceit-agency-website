import Link from "next/link";
import { notFound } from "next/navigation";
import { get, list } from "@/lib/db";
import { tr } from "@/lib/i18n";
import { MESSAGE_STATUS, SOURCES, type Message } from "@/lib/schema";
import { deleteMessage, saveMessage } from "../../../actions";
import { startProject } from "../../../client-actions";
import { AdminForm, Delete } from "../../../forms";
import { dhakaDay, Done, Head, Reach, when, type Flags } from "../../ui";
import { FollowUp } from "./follow-up";

export default async function MessagePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Flags> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const m = /^\d{1,15}$/.test(id) ? get<Message>("SELECT * FROM messages WHERE id = ?", Number(id)) : undefined;
  if (!m && id !== "new") notFound();
  const project = m && get<{ id: number; title: string }>("SELECT id, title FROM projects WHERE message_id = ?", m.id);
  const topics = [...list("service"), ...list("work").filter((w) => w.kind === "software")].map((x) => tr(x.title, "bn"));
  const options = (o: Record<string, string>) => Object.entries(o).map(([k, l]) => <option key={k} value={k}>{l}</option>);
  const label = "mb-1.5 block font-semibold";
  const input = (name: "name" | "phone" | "email" | "topic", text: string, more: object = {}) => (
    <div><label htmlFor={name} className={label}>{text}</label><input id={name} name={name} defaultValue={m?.[name]} className="field" {...more} /></div>
  );
  return (
    <>
      <p className="mb-3"><Link className="link" href="/admin/messages">মেসেজ</Link></p>
      <Head title={m ? m.name : "কাস্টমার যোগ করুন"} />
      {saved && <p role="status" className="mb-6 border-l-4 border-ink bg-wash px-4 py-2.5 font-medium">সেভ হয়েছে।</p>}
      {m && (
        <div className="mb-8 border-y-2 border-rule py-5">
          <div className="text-lg"><Reach m={m} /></div>
          <p className="mt-1 text-soft">{SOURCES[m.source]}, {when(m.created_at)}{m.lang === "en" && ", ইংরেজি পাতা থেকে"}</p>
          {m.source === "site" && (
            <>
              {m.topic && <p className="mt-4 font-semibold">{m.topic}</p>}
              <p className="mt-1 max-w-3xl text-lg break-words whitespace-pre-line">{m.body}</p>
            </>
          )}
        </div>
      )}
      {m && project && <p className="mb-8">এই মেসেজের প্রজেক্ট: <Link className="link" href={`/admin/projects/${project.id}`}>{project.title}</Link></p>}
      {m?.status === "won" && !project && (
        <div className="mb-8 border-2 border-ink p-5">
          <p className="mb-4">কাজটা পেয়েছেন। নাম, ফোন, দাম আর নোট এখান থেকেই চলে যাবে; পরে বদলানো যায়।</p>
          <AdminForm action={startProject.bind(null, m.id)} submit="ক্লায়েন্ট ও প্রজেক্ট বানান">{null}</AdminForm>
        </div>
      )}
      <AdminForm key={id} action={saveMessage.bind(null, m?.id ?? null)} submit="সেভ করুন">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-2xl">কথা কত দূর</h2>
            <div><label htmlFor="status" className={label}>অবস্থা</label><select id="status" name="status" defaultValue={m?.status ?? "contacted"} className="field">{options(MESSAGE_STATUS)}</select></div>
            <FollowUp value={m?.follow_up ?? ""} days={[["কাল", dhakaDay(1)], ["৩ দিন পরে", dhakaDay(3)], ["৭ দিন পরে", dhakaDay(7)]]} />
            <div>
              <label htmlFor="amount" className={label}>আনুমানিক দাম (টাকা)</label>
              <input id="amount" name="amount" inputMode="numeric" defaultValue={m?.amount || ""} className="field" />
            </div>
            <div><label htmlFor="note" className={label}>আপনার নোট</label><textarea id="note" name="note" rows={5} defaultValue={m?.note} className="field" /></div>
          </div>
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-2xl">কাস্টমারের তথ্য</h2>
            {input("name", "নাম *")}
            {input("phone", "ফোন", { type: "tel" })}
            {input("email", "ইমেইল", { type: "email" })}
            {input("topic", "কোন ব্যাপারে", { list: "topics" })}
            <datalist id="topics">{topics.map((t) => <option key={t} value={t} />)}</datalist>
            {!m && <div><label htmlFor="source" className={label}>কোথা থেকে এলেন</label><select id="source" name="source" defaultValue="phone" className="field">{options(SOURCES).slice(1)}</select></div>}
            {m?.source !== "site" && <div><label htmlFor="body" className={label}>কী চান</label><textarea id="body" name="body" rows={4} defaultValue={m?.body} className="field" /></div>}
          </div>
        </div>
      </AdminForm>
      {m && <div className="mt-10 border-t-2 border-rule pt-6"><Delete action={deleteMessage.bind(null, m.id)} what="মেসেজ, নোটসহ সবকিছু" /></div>}
    </>
  );
}
