import Link from "next/link";
import { notFound } from "next/navigation";
import { all, newNoticesOf, paymentsOf, project, settings } from "@/lib/db";
import { num, tr } from "@/lib/i18n";
import { PAY_METHODS, PROJECT_STATUS, type Client } from "@/lib/schema";
import { waTo } from "@/lib/site";
import { deleteProject, saveProject } from "../../../client-actions";
import { closePayLink, makePayLink, savePayment } from "../../../money-actions";
import { AdminForm, Copy, Delete } from "../../../forms";
import { dhakaDay, Head, NoticeList, PaymentList, payLink, Reach, Saved, type Flags } from "../../ui";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Flags & { made?: string; client?: string }> }) {
  const { id } = await params;
  const { saved, made, client: wanted } = await searchParams;
  const p = /^\d{1,15}$/.test(id) ? project(Number(id)) : undefined;
  if (!p && id !== "new") notFound();
  const clients = all<Client>("SELECT * FROM clients ORDER BY name");
  const client = p && clients.find((c) => c.id === p.client_id);
  const payments = p ? paymentsOf(p.id) : [];
  const notices = p ? newNoticesOf(p.id) : [];
  const due = p ? p.price - p.paid : 0;
  const link = p?.pay_token && due > 0 ? payLink(p.pay_token) : "";
  const remind = p && client?.phone && due > 0 &&
    waTo(
      client.phone,
      `আসসালামু আলাইকুম। Diverce IT থেকে বলছি। “${p.title}” কাজের মোট ৳${num(p.price, "bn")}, জমা হয়েছে ৳${num(p.paid, "bn")}, বাকি আছে ৳${num(due, "bn")}।${link ? ` বিল ও টাকা দেওয়ার নিয়ম এখানে: ${link}` : ""} কবে দিতে সুবিধা হবে জানালে ভালো হয়। ধন্যবাদ।`,
    );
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
          {p.renewal_id && <p className="mt-2"><Link className="link" href={`/admin/renewals/${p.renewal_id}`}>নবায়নের বিল, নবায়নটা দেখুন</Link></p>}
          {p.message_id && <p className="mt-2"><Link className="link" href={`/admin/messages/${p.message_id}`}>শুরুর মেসেজটা দেখুন</Link></p>}
        </div>
      )}
      {p && (
        <section className="mb-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-2xl">টাকা</h2>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              {remind && <a className="link" href={remind} target="_blank" rel="noopener">বাকির কথা WhatsApp-এ লিখুন</a>}
              {p.price > 0 && <a className="link" href={`/admin/print/invoice/${p.id}`} target="_blank">ইনভয়েস</a>}
            </div>
          </div>
          <dl className="mb-5 grid grid-cols-3 gap-4 border-y-2 border-rule py-4">
            {([["মোট দাম", p.price], ["জমা", p.paid], ["বাকি", due]] as const).map(([k, v]) => (
              <div key={k}><dt className="text-soft">{k}</dt><dd className={`text-xl font-bold sm:text-3xl ${k === "বাকি" && due > 0 ? "text-red" : ""}`}>৳{num(v, "bn")}</dd></div>
            ))}
          </dl>
          {notices.length > 0 && (
            <div className="mb-8">
              <h3>টাকা দেওয়ার খবর</h3>
              <p className="mt-1 mb-3">নিজের বিকাশ বা ব্যাংকে টাকা এসেছে কি না দেখে তবেই “টাকা এসেছে” চাপুন।</p>
              <NoticeList items={notices} showProject={false} />
            </div>
          )}
          {payments.length > 0 && <PaymentList items={payments} showProject={false} />}
          {p.price === 0 && <p>টাকার হিসাব রাখতে আগে নিচে মোট দাম লিখে সেভ করুন।</p>}
          {due > 0 && (
            <details className="mt-5" open={payments.length === 0}>
              <summary className="font-semibold text-red underline underline-offset-4">জমা লিখুন</summary>
              <AdminForm action={savePayment.bind(null, p.id)} submit="জমা সেভ করুন" className="mt-4 max-w-xl space-y-5" clear>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div><label htmlFor="amount" className={label}>কত টাকা *</label><input id="amount" name="amount" inputMode="numeric" className="field" /></div>
                  <div><label htmlFor="paid_on" className={label}>কবে *</label><input id="paid_on" name="paid_on" type="date" max={dhakaDay()} defaultValue={dhakaDay()} className="field" /></div>
                  <div><label htmlFor="method" className={label}>কীভাবে</label><select id="method" name="method" className="field">{Object.entries(PAY_METHODS).map(([k, l]) => <option key={k} value={k}>{l.bn}</option>)}</select></div>
                  <div><label htmlFor="reference" className={label}>লেনদেন নম্বর</label><input id="reference" name="reference" maxLength={100} className="field" /></div>
                </div>
                <div><label htmlFor="pay_note" className={label}>নোট<span className="ml-2 font-normal text-soft">যেমন: প্রথম কিস্তি</span></label><input id="pay_note" name="pay_note" maxLength={500} className="field" /></div>
              </AdminForm>
            </details>
          )}
          {due > 0 && p.status !== "stopped" && (
            <div className="mt-8">
              <h3>বিলের লিংক</h3>
              <p className="mt-1 max-w-xl">ক্লায়েন্ট এই লিংকে কত বাকি দেখেন, আর টাকা দিয়ে লেনদেন নম্বর লিখে জানান। লিংক যাঁর কাছে আছে তিনিই দেখতে পাবেন।</p>
              {!tr(settings().payInfo, "bn") && <p className="mt-2 font-medium text-red">কোথায় টাকা পাঠাবেন সেটা এখনো লেখা নেই। <Link className="link" href="/admin/settings">সেটিংসে “কীভাবে টাকা দেবেন” লিখুন</Link></p>}
              {p.pay_token ? (
                <>
                  <div className="mt-3 flex max-w-xl flex-wrap items-center gap-3"><Copy text={payLink(p.pay_token)} label="বিলের লিংক" /></div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
                    <a className="link" href={payLink(p.pay_token)} target="_blank">খুলে দেখুন</a>
                    <AdminForm action={makePayLink.bind(null, p.id)} submit="নতুন লিংক, আগেরটা বন্ধ" quiet />
                    <AdminForm action={closePayLink.bind(null, p.id)} submit="লিংক বন্ধ করুন" quiet />
                  </div>
                </>
              ) : <AdminForm action={makePayLink.bind(null, p.id)} submit="লিংক বানান" className="mt-3" />}
            </div>
          )}
          <h2 className="mt-12 text-2xl sm:text-2xl">প্রজেক্টের তথ্য</h2>
        </section>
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
      {p && <div className="mt-10 border-t-2 border-rule pt-6">{payments.length ? <p className="text-soft">টাকার হিসাব লেখা আছে, তাই প্রজেক্টটা মোছা যায় না। দরকার হলে অবস্থা “থেমে গেছে” করুন।</p> : notices.length ? <p className="text-soft">টাকা দেওয়ার খবর এসেছে, সেটা দেখার আগে প্রজেক্টটা মোছা যায় না।</p> : <Delete action={deleteProject.bind(null, p.id)} what="প্রজেক্টটা" />}</div>}
    </>
  );
}
