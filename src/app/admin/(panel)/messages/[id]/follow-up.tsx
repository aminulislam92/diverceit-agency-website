"use client";

import { useState } from "react";

/** The day to talk again, with the usual choices one press away. */
export function FollowUp({ value, days }: { value: string; days: [label: string, day: string][] }) {
  const [day, setDay] = useState(value);
  return (
    <div>
      <label htmlFor="follow_up" className="mb-1.5 block font-semibold">আবার কথা বলার তারিখ</label>
      <input id="follow_up" name="follow_up" type="date" value={day} onChange={(e) => setDay(e.target.value)} className="field" />
      <div className="mt-2 flex flex-wrap gap-2">
        {[...days, ["তারিখ মুছুন", ""] as const].map(([label, d]) => (
          <button key={label} type="button" aria-pressed={!!d && day === d} onClick={() => setDay(d)}
            className="rounded-sm border-2 border-rule px-3 py-1.5 font-medium hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
