"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { UI } from "@/content/ui";
import type { Lang } from "@/lib/i18n";
import { PAY_METHODS, SENT_METHODS } from "@/lib/schema";
import { sendNotice, type NoticeState } from "@/lib/send-notice";

export function NoticeForm({ lang, token, due, today }: { lang: Lang; token: string; due: number; today: string }) {
  const [state, act, busy] = useActionState<NoticeState, FormData>(sendNotice.bind(null, token), {});
  const told = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.ok) told.current?.focus();
    else if (state.errors) document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.ok)
    return (
      <div ref={told} tabIndex={-1} className="border-2 border-rule bg-wash p-6 focus:outline-none">
        <h2 className="text-2xl sm:text-2xl">{UI.toldTitle[lang]}</h2>
        <p className="mt-2">{UI.toldText[lang]}</p>
      </div>
    );

  const v = state.values;
  const field = (name: "method" | "amount" | "reference" | "paid_on", label: string, control: (p: object) => ReactNode) => (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-semibold">{label}</label>
      {control({ id: name, name, className: "field", "aria-invalid": !!state.errors?.[name], "aria-describedby": state.errors?.[name] ? `${name}-e` : undefined })}
      {state.errors?.[name] && <p id={`${name}-e`} className="mt-1.5 font-medium text-red">{UI[state.errors[name]][lang]}</p>}
    </div>
  );
  return (
    <section>
      <h2 className="text-2xl sm:text-3xl">{UI.tellTitle[lang]}</h2>
      <p className="mt-2 mb-6">{UI.tellText[lang]}</p>
      <form action={act} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {field("method", UI.fMethod[lang], (p) => (
            <select {...p} key={v?.method} defaultValue={v?.method ?? "bkash"}>{SENT_METHODS.map((m) => <option key={m} value={m}>{PAY_METHODS[m][lang]}</option>)}</select>
          ))}
          {field("amount", UI.fAmount[lang], (p) => <input {...p} inputMode="numeric" defaultValue={v?.amount ?? due} maxLength={20} />)}
          {field("reference", UI.fRef[lang], (p) => <input {...p} defaultValue={v?.reference} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={60} />)}
          {field("paid_on", UI.fDay[lang], (p) => <input {...p} type="date" max={today} defaultValue={v?.paid_on ?? today} />)}
        </div>
        {state.problem && <p role="alert" className="font-medium text-red">{UI[state.problem][lang]}</p>}
        <button className="btn-red w-full sm:w-auto" disabled={busy}>{busy ? UI.sending[lang] : UI.tell[lang]}</button>
      </form>
    </section>
  );
}
