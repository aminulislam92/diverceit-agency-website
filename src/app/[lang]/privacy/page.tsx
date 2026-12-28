import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { UI } from "@/content/ui";
import { settings } from "@/lib/db";
import type { Lang } from "@/lib/i18n";
import { html } from "@/lib/markdown";
import { meta } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }> };

const TEXT = {
  bn: (email: string) => `এই পাতায় diverceit.com ওয়েবসাইটের কথা বলা হয়েছে। আমাদের বানানো সফটওয়্যার ও ডেমোগুলোর নিয়ম আলাদা।

## কী তথ্য নিই

যোগাযোগ ফর্ম পাঠালে আপনার নাম, ফোন নম্বর, ইমেইল (দিলে), কোন ব্যাপারে আর মেসেজটা আমাদের কাছে জমা হয়। একই ঠিকানা থেকে বারবার মেসেজ আসা ঠেকাতে আপনার IP ঠিকানা সর্বোচ্চ কয়েক দিন রাখা হয়।

## কেন নিই

আপনার সঙ্গে যোগাযোগ করতে আর কাজের কথা মনে রাখতে। এই তথ্য আমরা বিক্রি করি না, বিজ্ঞাপনেও ব্যবহার করি না।

## কুকি

ভাষা বদলালে সেটা মনে রাখার জন্য একটা কুকি রাখা হয়। বিজ্ঞাপন বা আপনার চলাফেরা অনুসরণের কোনো কুকি নেই।

## তথ্য মুছতে চাইলে

[${email}](mailto:${email}) ঠিকানায় লিখুন। আপনার পাঠানো তথ্য মুছে দেব।`,
  en: (email: string) => `This page covers the diverceit.com website. The software and demos we build have their own rules.

## What we collect

When you send the contact form we keep your name, phone number, email (if you give one), the topic and your message. To stop repeated messages from the same place, your IP address is kept for a few days at most.

## Why

To get back to you and to remember what you asked for. We don't sell this information or use it for advertising.

## Cookies

If you switch language, one cookie remembers your choice. There are no advertising or tracking cookies.

## Having your information removed

Write to [${email}](mailto:${email}) and we'll delete what you sent.`,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return meta(lang, "/privacy", UI.privacy[lang], UI.siteDesc[lang]);
}

export default async function Privacy({ params }: Props) {
  const { lang } = await params;
  return (
    <>
      <PageHead title={UI.privacy[lang]} />
      <div className="wrap py-14"><div className="prose" dangerouslySetInnerHTML={html(TEXT[lang](settings().email))} /></div>
    </>
  );
}
