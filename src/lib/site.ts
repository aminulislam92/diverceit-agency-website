import type { Metadata } from "next";
import type { Lang } from "./i18n";

export const siteUrl = (process.env.SITE_URL || "https://diverceit.com").replace(/\/$/, "");

export const waLink = (number: string, text?: string) =>
  `https://wa.me/88${number.replace(/\D/g, "").replace(/^88/, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Title, description, both languages' addresses and the share picture for a page. */
export function meta(lang: Lang, path: string, title: string, description: string, image?: string): Metadata {
  const url = `/${lang}${path}`;
  const images = [image || "/og.png"];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { bn: `/bn${path}`, en: `/en${path}`, "x-default": `/bn${path}` } },
    openGraph: { title, description, url, images, siteName: "Diverce IT", locale: lang === "bn" ? "bn_BD" : "en_US", type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** WhatsApp to a client's number as it is kept: 01… or a foreign one with its country code. */
export const waTo = (phone: string, text = "") =>
  `https://wa.me/${phone.startsWith("01") ? `88${phone}` : phone.replace("+", "")}${text && `?text=${encodeURIComponent(text)}`}`;
