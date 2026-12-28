import Link from "next/link";
import { notFound } from "next/navigation";
import { byId, get } from "@/lib/db";
import { collection, isCollection } from "@/lib/schema";
import { deleteEntry, saveEntry } from "../../../actions";
import { AdminForm, Delete, Fields } from "../../../forms";
import { Head } from "../../ui";

export default async function Edit({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const { collection: name, id: raw } = await params;
  if (!isCollection(name)) notFound();
  const c = collection(name);
  const id = raw === "new" ? null : Number(raw);
  const e = id === null ? undefined : Number.isSafeInteger(id) ? byId(name, id) : undefined;
  if (id !== null && !e) notFound();
  const row = get<{ sort: number }>(id ? "SELECT sort FROM entries WHERE id = ?" : "SELECT coalesce(max(sort), 0) + 1 sort FROM entries WHERE collection = ?", id ?? name)!;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  return (
    <>
      <p className="mb-3"><Link className="link" href={`/admin/${name}`}>{c.label}</Link></p>
      <Head title={e ? `${c.one} বদলান` : `নতুন ${c.one}`}>
        {e?.published && c.path && <a className="link" href={c.path === "/services" ? `/bn/services#${e.slug}` : `/bn${c.path}/${e.slug}`} target="_blank">সাইটে দেখুন</a>}
      </Head>
      <AdminForm action={saveEntry.bind(null, name, id)} submit="সেভ করুন">
        <Fields fields={c.fields} values={e ? { ...e } : { date: today }} />
        {c.hasSlug && (
          <div className="max-w-xl">
            <label htmlFor="slug" className="mb-1.5 block font-semibold">ওয়েব ঠিকানা *<span className="ml-2 font-normal text-soft">diverceit.com/bn{c.path}{c.path === "/services" ? "#" : "/"}…</span></label>
            <input id="slug" name="slug" defaultValue={e?.slug} placeholder="clinic-management" className="field" />
            {e && <p className="mt-1.5 text-sm text-soft">বদলালে আগে শেয়ার করা লিংক আর কাজ করবে না।</p>}
          </div>
        )}
        {name !== "post" && (
          <div className="max-w-40">
            <label htmlFor="sort" className="mb-1.5 block font-semibold">ক্রম<span className="ml-2 font-normal text-soft">ছোট আগে</span></label>
            <input id="sort" name="sort" type="number" defaultValue={row.sort} className="field" />
          </div>
        )}
        <label className="flex items-center gap-3 text-lg font-medium"><input type="checkbox" name="published" defaultChecked={e?.published ?? true} className="size-5 accent-red" />সাইটে দেখান</label>
      </AdminForm>
      {e && <div className="mt-10 border-t-2 border-rule pt-6"><Delete action={deleteEntry.bind(null, name, e.id)} what="এটা" /></div>}
    </>
  );
}
