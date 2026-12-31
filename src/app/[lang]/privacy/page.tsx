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

বিলের লিংক থেকে টাকা দেওয়ার খবর জানালে কত টাকা, কীভাবে, কবে আর লেনদেন নম্বর জমা হয়। কার্ডের তথ্য, PIN বা OTP এই সাইটে নেওয়া হয় না।

## কেন নিই

আপনার সঙ্গে যোগাযোগ করতে, কাজের কথা মনে রাখতে আর টাকার হিসাব মেলাতে। এই তথ্য আমরা বিক্রি করি না, বিজ্ঞাপনেও ব্যবহার করি না।

## কতবার দেখা হলো, তার হিসাব

কোন পাতা দিনে কতবার খোলা হয়েছে, ভিজিটররা মোটামুটি কোথা থেকে এসেছেন (যেমন Google বা Facebook) আর ডেমো, WhatsApp, ফোন বা ইমেইলের লিংকে কতবার চাপ পড়েছে, শুধু সেই মোট সংখ্যা রাখি। এর সঙ্গে আপনার নাম, IP ঠিকানা বা অন্য কোনো পরিচয় রাখা হয় না, আর বাইরের কোনো কোম্পানিকেও দেওয়া হয় না।

## কুকি

ভাষা বদলালে সেটা মনে রাখার জন্য একটা কুকি রাখা হয়। বিজ্ঞাপন বা আপনার চলাফেরা অনুসরণের কোনো কুকি নেই।

## তথ্য মুছতে চাইলে

[${email}](mailto:${email}) ঠিকানায় লিখুন। আপনার পাঠানো তথ্য মুছে দেব। তবে টাকার লেনদেনের হিসাব আমাদের রাখতে হয়।`,
  en: (email: string) => `This page covers the diverceit.com website. The software and demos we build have their own rules.

## What we collect

When you send the contact form we keep your name, phone number, email (if you give one), the topic and your message. To stop repeated messages from the same place, your IP address is kept for a few days at most.

If you use a bill link to tell us you've paid, we keep the amount, the method, the date and the transaction ID. This site never takes card details, PINs or OTPs.

## Why

To get back to you, to remember what you asked for and to keep our accounts straight. We don't sell this information or use it for advertising.

## Counting views

We keep daily totals only: how often each page was opened, roughly where visitors came from (Google or Facebook, for example), and how often demo, WhatsApp, phone or email links were pressed. No name, IP address or other identity is kept with these numbers, and no outside company receives them.

## Cookies

If you switch language, one cookie remembers your choice. There are no advertising or tracking cookies.

## Having your information removed

Write to [${email}](mailto:${email}) and we'll delete what you sent. We do have to keep records of payments.`,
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
