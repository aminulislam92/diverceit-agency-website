import Link from "next/link";
import { notFound } from "next/navigation";
import { all, renewal } from "@/lib/db";
import { date, num } from "@/lib/i18n";
import { addMonths } from "@/lib/parse";
import { PERIODS, RENEWAL_KINDS, type Client, type Project } from "@/lib/schema";
import { billRenewal, deleteRenewal, extendRenewal, saveRenewal } from "../../../renewal-actions";
import { AdminForm, Delete } from "../../../forms";
import { Head, RenewalList, Saved, type Flags } from "../../ui";

export default async function RenewalPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Flags & { client?: string }> }) {
  const { id } = await params;
  const { saved, client: wanted } = await searchParams;
  const r = /^\d{1,15}$/.test(id) ? renewal(Number(id)) : undefined;
  if (!r && id !== "new") notFound();
  const clients = all<Client>("SELECT * FROM clients ORDER BY name");
  const bills = r ? all<Project>("SELECT * FROM projects WHERE renewal_id = ? AND renewal_due <> ? ORDER BY id DESC", r.id, r.due_on) : [];
  const label = "mb-1.5 block font-semibold";
  return (
    <>
      <p className="mb-3"><Link className="link" href="/admin/renewals">নবায়ন</Link></p>
      <Head title={r ? r.title : "নতুন নবায়ন"} />
      {saved && <Saved />}
      {r && (
        <section className="mb-12">
          <RenewalList items={[r]} />
          {!!r.active && (
            <div className="mt-6 grid gap-8 md:grid-cols-2">
              {!r.bill_id && (
                <div>
                  <p className="mb-3">ক্লায়েন্টের জন্য {r.amount ? `৳${num(r.amount, "bn")}-র ` : ""}বিল তৈরি হবে। ইনভয়েস, জমা আর বাকি সেখানেই।</p>
                  <AdminForm action={billRenewal.bind(null, r.id)} submit="বিল বানান">{null}</AdminForm>
                </div>
              )}
              <div>
                <p className="mb-3">নবায়ন হয়ে গেলে চাপুন। নতুন মেয়াদ হবে {date(addMonths(r.due_on, r.months), "bn")}।</p>
                <AdminForm action={extendRenewal.bind(null, r.id, r.due_on)} submit="মেয়াদ বাড়ান">{null}</AdminForm>
              </div>
            </div>
          )}
          {bills.length > 0 && (
            <div className="mt-8"><h2 className="text-xl sm:text-xl">আগের বিল</h2><ul className="mt-2 space-y-1.5">{bills.map((b) => <li key={b.id}><Link className="link" href={`/admin/projects/${b.id}`}>{b.title}</Link></li>)}</ul></div>
          )}
          <h2 className="mt-12 text-2xl sm:text-2xl">তথ্য</h2>
        </section>
      )}
      {!r && clients.length === 0 ? (
        <p>আগে একজন ক্লায়েন্ট লাগবে। <Link className="link" href="/admin/clients/new">ক্লায়েন্ট যোগ করুন</Link></p>
      ) : (
        <AdminForm key={`${id} ${r?.due_on}`} action={saveRenewal.bind(null, r?.id ?? null)} submit="সেভ করুন" className="max-w-xl space-y-5">
          <div>
            <label htmlFor="client_id" className={label}>ক্লায়েন্ট *</label>
            <select id="client_id" name="client_id" defaultValue={r?.client_id ?? wanted ?? ""} className="field">
              <option value="">বাছুন</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{[c.name, c.organisation].filter(Boolean).join(", ")}</option>)}
            </select>
          </div>
          <div><label htmlFor="kind" className={label}>কীসের নবায়ন</label><select id="kind" name="kind" defaultValue={r?.kind} className="field">{Object.entries(RENEWAL_KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
          <div><label htmlFor="title" className={label}>নাম *<span className="ml-2 font-normal text-soft">যেমন: example.com</span></label><input id="title" name="title" defaultValue={r?.title} maxLength={150} className="field" /></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="due_on" className={label}>মেয়াদ শেষ *</label><input id="due_on" name="due_on" type="date" defaultValue={r?.due_on} className="field" /></div>
            <div><label htmlFor="months" className={label}>কত দিন পরপর</label><select id="months" name="months" defaultValue={r?.months ?? 12} className="field">{Object.entries(PERIODS).reverse().map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
          </div>
          <div><label htmlFor="amount" className={label}>প্রতিবার কত টাকা</label><input id="amount" name="amount" inputMode="numeric" defaultValue={r?.amount || ""} className="field" /></div>
          <div><label htmlFor="note" className={label}>নোট<span className="ml-2 font-normal text-soft">যেমন: Namecheap-এ কেনা। পাসওয়ার্ড লিখবেন না</span></label><textarea id="note" name="note" rows={3} defaultValue={r?.note} className="field" /></div>
          <label className="flex items-center gap-3 text-lg font-medium"><input type="checkbox" name="active" defaultChecked={r ? !!r.active : true} className="size-5 accent-red" />চালু আছে</label>
        </AdminForm>
      )}
      {r && <div className="mt-10 border-t-2 border-rule pt-6"><p className="mb-3 text-soft">আর দরকার না হলে “চালু আছে”-র টিক তুলে দিলেই হয়। মুছলেও আগের বিল থেকে যায়।</p><Delete action={deleteRenewal.bind(null, r.id)} what="নবায়নটা" /></div>}
    </>
  );
}
