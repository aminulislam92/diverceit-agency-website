"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const send = (data: object) => navigator.sendBeacon("/api/count", JSON.stringify(data));

let started = false;

/** Tells the server a page was opened or a contact link pressed. Sends no identity and stores nothing here. */
export function Counter() {
  const path = usePathname();

  useEffect(() => {
    // A visit starts when someone arrives from elsewhere: not on a reload, "back", or a link inside the site.
    const first = !started;
    started = true;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const inside = document.referrer.startsWith(`${location.origin}/`);
    const arrived = first && !inside && (!nav || nav.type === "navigate");
    // Only the site's name, never the page or the words searched for.
    const from = arrived ? (document.referrer ? new URL(document.referrer).origin : "") : undefined;
    send({ page: path, from });
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const demo = a.dataset.demo;
      if (demo) send({ click: `demo:${demo}` });
      else if (a.hostname === "wa.me") send({ click: "whatsapp" });
      else if (a.protocol === "tel:") send({ click: "phone" });
      else if (a.protocol === "mailto:") send({ click: "email" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
