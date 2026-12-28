"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { UI } from "@/content/ui";
import type { Lang } from "@/lib/i18n";
import { sendMessage, type SendState } from "@/lib/send-message";

export function ContactForm({ lang, topics, topic }: { lang: Lang; topics: string[]; topic: string }) {
  const [state, act, busy] = useActionState<SendState, FormData>(sendMessage, {});
  const [since] = useState(() => Date.now());
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.ok) top.current?.focus();
    else if (state.errors) document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.ok)
    return (
      <div ref={top} tabIndex={-1} className="border-2 border-rule bg-wash p-8 focus:outline-none">
        <h2 className="text-3xl">{UI.sentTitle[lang]}</h2>
        <p className="mt-3 text-lg">{UI.sentText[lang]}</p>
      </div>
    );

  const v = state.values ?? {};
  const field = (name: "name" | "phone" | "email" | "body", label: string, control: (p: object) => ReactNode) => (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-semibold">{label}</label>
      {control({ id: name, name, className: "field", defaultValue: v[name], "aria-invalid": !!state.errors?.[name], "aria-describedby": state.errors?.[name] ? `${name}-e` : undefined })}
      {state.errors?.[name] && <p id={`${name}-e`} className="mt-1.5 font-medium text-red">{UI[state.errors[name]][lang]}</p>}
    </div>
  );
  return (
    <form action={act} noValidate className="space-y-5">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="since" value={since} suppressHydrationWarning />
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", UI.fName[lang], (p) => <input {...p} autoComplete="name" maxLength={100} />)}
        {field("phone", UI.fPhone[lang], (p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" maxLength={25} />)}
      </div>
      {field("email", UI.fEmail[lang], (p) => <input {...p} type="email" autoComplete="email" maxLength={150} />)}
      <div>
        <label htmlFor="topic" className="mb-1.5 block font-semibold">{UI.fTopic[lang]}</label>
        <select key={v.topic ?? topic} id="topic" name="topic" className="field" defaultValue={v.topic ?? topic}>
          <option value="">{UI.fTopicNone[lang]}</option>
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      {field("body", UI.fBody[lang], (p) => <textarea {...p} rows={6} maxLength={4000} />)}
      {state.limited && <p role="alert" className="font-medium text-red">{UI.eLimit[lang]}</p>}
      <button className="btn-red w-full sm:w-auto" disabled={busy}>{busy ? UI.sending[lang] : UI.send[lang]}</button>
    </form>
  );
}
