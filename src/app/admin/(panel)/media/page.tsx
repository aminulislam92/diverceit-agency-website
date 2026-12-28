import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { get, UPLOAD_DIR } from "@/lib/db";
import { deleteImage, uploadImage } from "../../actions";
import { AdminForm, Delete } from "../../forms";
import { Done, Head, type Flags } from "../ui";

export default async function Media({ searchParams }: { searchParams: Promise<Flags> }) {
  const files = readdirSync(UPLOAD_DIR)
    .map((name) => ({ name, at: statSync(path.join(/* turbopackIgnore: true */ UPLOAD_DIR, name)).mtimeMs }))
    .sort((a, b) => b.at - a.at)
    .map((f) => ({ ...f, used: !!get("SELECT 1 FROM entries WHERE instr(data, ?) UNION SELECT 1 FROM settings WHERE instr(data, ?) UNION SELECT 1 FROM users WHERE instr(photo, ?)", f.name, f.name, f.name) }));
  return (
    <>
      <Head title="ছবি" />
      <Done {...(await searchParams)} />
      <p className="mb-5 max-w-2xl">ব্লগের লেখার মাঝে ছবি বসাতে এখানে আপলোড করুন, তারপর ছবির নিচের লাইনটা কপি করে লেখায় বসান।</p>
      <AdminForm action={uploadImage} submit="আপলোড করুন" className="max-w-xl space-y-4">
        <input type="file" name="file" aria-label="ছবি" required accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="field" />
      </AdminForm>
      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {files.map((f) => (
          <li key={f.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/files/${f.name}`} alt="" loading="lazy" className="h-44 w-full border-2 border-rule bg-wash object-contain" />
            <input readOnly value={`![ছবির বর্ণনা](/files/${f.name})`} aria-label="লেখায় বসানোর লাইন" className="field mt-2 text-sm" />
            <div className="mt-2">{f.used ? <span className="text-soft">সাইটে ব্যবহার হচ্ছে</span> : <Delete action={deleteImage.bind(null, f.name)} what="ছবিটা" />}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
