import Link from "next/link";
import { notFound } from "next/navigation";
import { all, get } from "@/lib/db";
import { PROJECT_STATUS, type Client, type Project } from "@/lib/schema";
import { deleteProject, saveProject } from "../../../client-actions";
import { AdminForm, Delete } from "../../../forms";
import { dhakaDay, Head, Reach, Saved, type Flags } from "../../ui";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Flags & { made?: string; client?: string }> }) {
  const { id } = await params;
  const { saved, made, client: wanted } = await searchParams;
  const p = /^\d{1,15}$/.test(id) ? get<Project>("SELECT * FROM projects WHERE id = ?", Number(id)) : undefined;
  if (!p && id !== "new") notFound();
  const clients = all<Client>("SELECT * FROM clients ORDER BY name");
  const client = p && clients.find((c) => c.id === p.client_id);
  const label = "mb-1.5 block font-semibold";
  return (
    <>
      <p className="mb-3"><Link className="link" href="/admin/projects">প্রজেক্ট</Link></p>
      <Head title={p ? p.title : "নতুন প্রজেক্ট"} />
      {saved && <Saved />}
      {made && <Saved>ক্লায়েন্ট ও প্রজেক্ট তৈরি। দামটা মিলিয়ে নিন, আর শেষ তারিখ দিয়ে সেভ করুন।</Saved>}
      {client && (
        <div className="mb-8 border-y-2 border-rule py-5">
          <p className="text-lg"><Link href={`/admin/clients/${client.id}`} className="font-bold hover:text-red">{client.name}</Link>{client.organisation && `, ${client.organisation}`}</p>
          <div className="mt-1"><Reach m={client} /></div>
          {p.message_id && <p className="mt-2"><Link className="link" href={`/admin/messages/${p.message_id}`}>শুরুর মেসেজটা দেখুন</Link></p>}
        </div>
      )}
      {!p && clients.length === 0 ? (
        <p>আগে একজন ক্লায়েন্ট লাগবে। <Link className="link" href="/admin/clients/new">ক্লায়েন্ট যোগ করুন</Link></p>
      ) : (
        <AdminForm key={id} action={saveProject.bind(null, p?.id ?? null)} submit="সেভ করুন" className="max-w-xl space-y-5">
          <div>
            <label htmlFor="client_id" className={label}>ক্লায়েন্ট *</label>
            <select id="client_id" name="client_id" defaultValue={p?.client_id ?? wanted ?? ""} className="field">
              <option value="">বাছুন</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{[c.name, c.organisation].filter(Boolean).join(", ")}</option>)}
            </select>
          </div>
          <div><label htmlFor="title" className={label}>কী কাজ *</label><input id="title" name="title" defaultValue={p?.title} maxLength={200} className="field" /></div>
          <div><label htmlFor="price" className={label}>মোট দাম (টাকা)</label><input id="price" name="price" inputMode="numeric" defaultValue={p?.price || ""} className="field" /></div>
          <div><label htmlFor="status" className={label}>অবস্থা</label><select id="status" name="status" defaultValue={p?.status ?? "waiting"} className="field">{Object.entries(PROJECT_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="start_on" className={label}>শুরু</label><input id="start_on" name="start_on" type="date" defaultValue={p ? p.start_on : dhakaDay()} className="field" /></div>
            <div><label htmlFor="due_on" className={label}>শেষ তারিখ</label><input id="due_on" name="due_on" type="date" defaultValue={p?.due_on} className="field" /></div>
          </div>
          <div><label htmlFor="note" className={label}>নোট</label><textarea id="note" name="note" rows={5} defaultValue={p?.note} className="field" /></div>
        </AdminForm>
      )}
      {p && <div className="mt-10 border-t-2 border-rule pt-6"><Delete action={deleteProject.bind(null, p.id)} what="প্রজেক্টটা" /></div>}
    </>
  );
}
