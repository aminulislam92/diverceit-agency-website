"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { UI } from "@/content/ui";

export default function NotFound() {
  const lang = useParams().lang === "en" ? "en" : "bn";
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl sm:text-5xl">{UI.notFoundTitle[lang]}</h1>
      <p className="mt-4 text-xl">{UI.notFoundText[lang]}</p>
      <Link className="btn-red mt-8" href={`/${lang}`}>{UI.goHome[lang]}</Link>
    </div>
  );
}
