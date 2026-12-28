import Link from "next/link";
import { notFound } from "next/navigation";
import { get, projectsOf, renewalsOf } from "@/lib/db";
import type { Client } from "@/lib/schema";
import { deleteClient, saveClient } from "../../../client-actions";
import { AdminForm, Delete } from "../../../forms";
import { Head, ProjectList, Reach, RenewalList, Saved, type Flags } from "../../ui";

export default async function ClientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Flags> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const c = /^\d{1,15}$/.test(id) ? get<Client>("SELECT * FROM clients WHERE id = ?", Number(id)) : undefined;
  if (!c && id !== "new") notFound();
  const projects = c ? projectsOf(c.id) : [];
  const renewals = c ? renewalsOf(c.id) : [];
  const label = "mb-1.5 block font-semibold";
  const input = (name: "name" | "organisation" | "phone" | "email" | "address", text: string, more: object = {}) => (
    <div><label htmlFor={name} className={label}>{text}</label><input id={name} name={name} defaultValue={c?.[name]} className="field" {...more} /></div>
  );
  return (
    <>
      <p className="mb-3"><Link className="link" href="/admin/clients">ক্লায়েন্ট</Link></p>
      <Head title={c ? c.name : "নতুন ক্লায়েন্ট"} />
      {saved && <Saved />}
      {c && (
        <>
          <div className="border-y-2 border-rule py-5 text-lg"><Reach m={c} /></div>
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-2xl">প্রজেক্ট</h2>
            <Link href={`/admin/projects/new?client=${c.id}`} className="btn-line min-h-11 text-base">নতুন প্রজেক্ট</Link>
          </div>
          {projects.length ? <ProjectList items={projects} showClient={false} /> : <p>এখনো কোনো প্রজেক্ট নেই।</p>}
          <div className="mt-12 mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-2xl">নবায়ন</h2>
            <Link href={`/admin/renewals/new?client=${c.id}`} className="btn-line min-h-11 text-base">নতুন নবায়ন</Link>
          </div>
          {renewals.length ? <RenewalList items={renewals} showClient={false} /> : <p>ডোমেইন, হোস্টিং বা বাৎসরিক ফি থাকলে এখানে যোগ করুন।</p>}
          <h2 className="mt-12 mb-5 text-2xl sm:text-2xl">তথ্য</h2>
        </>
      )}
      <AdminForm key={id} action={saveClient.bind(null, c?.id ?? null)} submit="সেভ করুন" className="max-w-xl space-y-5">
        {input("name", "নাম *")}
        {input("organisation", "প্রতিষ্ঠান")}
        {input("phone", "ফোন", { type: "tel" })}
        {input("email", "ইমেইল", { type: "email" })}
        {input("address", "ঠিকানা")}
        <div><label htmlFor="note" className={label}>নোট</label><textarea id="note" name="note" rows={4} defaultValue={c?.note} className="field" /></div>
      </AdminForm>
      {c && (
        <div className="mt-10 border-t-2 border-rule pt-6">
          {projects.length || renewals.length ? <p className="text-soft">প্রজেক্ট বা নবায়ন থাকা অবস্থায় ক্লায়েন্ট মোছা যায় না।</p> : <Delete action={deleteClient.bind(null, c.id)} what="ক্লায়েন্টের তথ্য" />}
        </div>
      )}
    </>
  );
}
