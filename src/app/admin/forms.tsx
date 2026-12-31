"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import type { Field } from "@/lib/schema";
import type { FormState } from "./actions";

type Act = (s: FormState, f: FormData) => Promise<FormState>;

/** A form that keeps what was typed when the server says something is wrong. */
export function AdminForm({ action, submit, children, className = "space-y-6", clear, quiet }: { action: Act; submit: string; children?: ReactNode; className?: string; /** Empty the form once it is saved. */ clear?: boolean; /** A second choice: the button looks like a link. */ quiet?: boolean }) {
  // Too-big pictures are stopped here: the server refuses the whole request without a message.
  const checked: Act = async (s, f) =>
    [...f.values()].some((v) => v instanceof File && v.size > 5 * 1024 * 1024) ? { error: "ছবিটা ৫ MB-এর বেশি। ছোট করে আবার দিন।" } : action(s, f);
  const [state, act, busy] = useActionState(checked, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (clear && state.ok) ref.current?.reset(); }, [clear, state]);
  return (
    // onSubmit instead of `action`: React clears a form after `action`, which would lose the text.
    <form ref={ref} className={className} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => act(f)); }}>
      {children}
      <div className="flex flex-wrap items-center gap-4">
        <button className={quiet ? "min-h-11 font-semibold underline underline-offset-4 hover:text-red" : "btn-red min-h-11 text-base"} disabled={busy}>{busy ? "একটু অপেক্ষা করুন…" : submit}</button>
        <p role="status" className={`font-medium ${state.error ? "text-red" : ""}`}>{busy ? "" : state.error || state.ok}</p>
      </div>
    </form>
  );
}

/** The six digits from an email. */
export function CodeInput() {
  return (
    <div>
      <label htmlFor="code" className="mb-1.5 block font-semibold">৬ সংখ্যার কোড</label>
      <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={12} required className="field max-w-48 text-2xl tracking-[.2em]" />
    </div>
  );
}

/** A password box with an eye button that shows what was typed. */
export function PasswordInput({ name, label, autoComplete, required = true, hint }: { name: string; label: string; autoComplete: string; required?: boolean; hint?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-semibold">{label}{hint && <span className="ml-2 font-normal text-soft">{hint}</span>}</label>
      <div className="relative">
        <input id={name} name={name} type={shown ? "text" : "password"} autoComplete={autoComplete} required={required}
          autoCapitalize="none" autoCorrect="off" spellCheck={false} className="field pr-14" />
        <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"} aria-controls={name}
          title={shown ? "লুকান" : "দেখান"} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-soft hover:text-ink">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
            {shown && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
    </div>
  );
}

type Values = Record<string, unknown>;

export function Fields({ fields, values }: { fields: Field[]; values: Values }) {
  return fields.map((f) => <FieldInput key={f.name} f={f} value={values[f.name]} />);
}

export function FieldInput({ f, value }: { f: Field; value: unknown }) {
  const hint = f.hint && <span className="ml-2 font-normal text-soft">{f.hint}</span>;
  const rows = f.type === "markdown" ? 14 : 4;
  const one = (name: string, v: string, label: string, lang?: string) =>
    f.type === "textarea" || f.type === "markdown"
      ? <textarea id={name} name={name} defaultValue={v} rows={rows} lang={lang} aria-label={label} className="field" />
      : <input id={name} name={name} defaultValue={v} lang={lang} aria-label={label} type={f.type === "date" ? "date" : "text"} className="field" />;

  if (f.i18n) {
    const v = (value ?? {}) as { bn?: string; en?: string };
    return (
      <fieldset>
        <legend className="mb-1.5 font-semibold">{f.label}{f.required && " *"}{hint}</legend>
        <div className="grid gap-3 lg:grid-cols-2">
          <div><span className="text-sm text-soft">বাংলা</span>{one(`${f.name}.bn`, v.bn ?? "", `${f.label}, বাংলা`, "bn")}</div>
          <div><span className="text-sm text-soft">English</span>{one(`${f.name}.en`, v.en ?? "", `${f.label}, ইংরেজি`, "en")}</div>
        </div>
        {f.type === "markdown" && <p className="mt-1.5 text-sm text-soft">## দিয়ে উপশিরোনাম, **মোটা লেখা**, - দিয়ে তালিকা, [লেখা](https://লিংক)</p>}
      </fieldset>
    );
  }
  const v = String(value ?? "");
  if (f.type === "image")
    return (
      <div>
        <label htmlFor={f.name} className="mb-1.5 block font-semibold">{f.label}{hint}</label>
        {v && (
          <div className="mb-3 flex items-end gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={v} alt="" className="h-32 w-auto border-2 border-rule" />
            <label className="flex items-center gap-2"><input type="checkbox" name={`${f.name}.remove`} className="size-5 accent-red" />ছবিটা সরান</label>
          </div>
        )}
        <input id={f.name} name={f.name} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="field" />
      </div>
    );
  return (
    <div className="max-w-xl">
      <label htmlFor={f.name} className="mb-1.5 block font-semibold">{f.label}{f.required && " *"}{hint}</label>
      {f.options
        ? <select id={f.name} name={f.name} defaultValue={v || f.options[0].value} className="field">{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
        : one(f.name, v, f.label)}
    </div>
  );
}

/** A text to pass on, with a button that copies it. */
export function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={ref} readOnly value={text} aria-label={label} onFocus={(e) => e.currentTarget.select()} className="field min-w-0 flex-1" />
      <button type="button" className="btn-line min-h-11 text-base" onClick={() => {
        ref.current?.select();
        navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); }, () => {});
      }}>{done ? "কপি হয়েছে" : "কপি করুন"}</button>
    </>
  );
}

/** Deleting takes two presses: open, then confirm. */
export function Delete({ action, what }: { action: () => Promise<void>; what: string }) {
  return (
    <details className="group">
      <summary className="inline-block list-none font-semibold text-red underline underline-offset-4 [&::-webkit-details-marker]:hidden">মুছে ফেলুন</summary>
      <form action={action} className="mt-3 border-2 border-red p-4">
        <p className="mb-3">{what} একেবারে মুছে যাবে, আর ফেরত আনা যাবে না।</p>
        <button className="btn-red min-h-11 text-base">হ্যাঁ, মুছে ফেলুন</button>
      </form>
    </details>
  );
}
