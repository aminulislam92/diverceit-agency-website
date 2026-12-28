import Link from "next/link";
import { notFound } from "next/navigation";
import { list } from "@/lib/db";
import { tr, type Text } from "@/lib/i18n";
import { collection, isCollection } from "@/lib/schema";
import { Done, Head, type Flags } from "../ui";

export default async function Entries({ params, searchParams }: { params: Promise<{ collection: string }>; searchParams: Promise<Flags> }) {
  const { collection: name } = await params;
  if (!isCollection(name)) notFound();
  const c = collection(name);
  const items = list(name, { drafts: true });
  return (
    <>
      <Head title={c.label}><Link href={`/admin/${name}/new`} className="btn-red min-h-11 text-base">নতুন {c.one}</Link></Head>
      <Done {...(await searchParams)} />
      {items.length === 0 && <p>এখনো কিছু নেই। যোগ করলে তবেই সাইটে এই অংশটা দেখা যাবে।</p>}
      <ul className="border-t-2 border-rule">
        {items.map((e) => {
          const status = "status" in e ? c.fields.find((f) => f.name === "status")?.options?.find((o) => o.value === e.status)?.label : undefined;
          return (
            <li key={e.id} className="border-b-2 border-rule">
              <Link href={`/admin/${name}/${e.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 py-3.5 hover:bg-wash">
                <span className="flex-1 basis-60 text-lg font-semibold">{tr((e as unknown as Record<string, Text>)[c.titleField], "bn")}</span>
                {status && <span className="text-soft">{status}</span>}
                {!e.published && <span className="tag border-2 border-ink">খসড়া</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
