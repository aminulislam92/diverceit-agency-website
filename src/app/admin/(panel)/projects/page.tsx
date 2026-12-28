import Link from "next/link";
import { activeProjects, projectsWith } from "@/lib/db";
import { PROJECT_STATUS } from "@/lib/schema";
import { Done, Head, ProjectList, type Flags } from "../ui";

export default async function Projects({ searchParams }: { searchParams: Promise<Flags & { status?: string | string[] }> }) {
  const p = await searchParams;
  const status = typeof p.status === "string" && Object.hasOwn(PROJECT_STATUS, p.status) ? p.status : "";
  const items = status ? projectsWith(status) : activeProjects();
  return (
    <>
      <Head title="প্রজেক্ট"><Link href="/admin/projects/new" className="btn-red min-h-11 text-base">নতুন প্রজেক্ট</Link></Head>
      <Done deleted={p.deleted} />
      <nav aria-label="অবস্থা অনুযায়ী" className="mb-6 flex flex-wrap gap-2">
        {[["", "চলতি সব"], ...Object.entries(PROJECT_STATUS)].map(([k, l]) => (
          <Link key={k} href={k ? `/admin/projects?status=${k}` : "/admin/projects"} aria-current={status === k ? "page" : undefined} className="rounded-sm border-2 border-rule px-3 py-1.5 font-medium hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-white">{l}</Link>
        ))}
      </nav>
      {items.length ? <ProjectList items={items} /> : <p>এখানে কোনো প্রজেক্ট নেই।</p>}
    </>
  );
}
