import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { UI } from "@/content/ui";
import { settings } from "@/lib/db";
import type { Lang } from "@/lib/i18n";
import { html } from "@/lib/markdown";
import { meta } from "@/lib/site";

type Props = { params: Promise<{ lang: Lang }> };

// What we promise clients and what we ask of them. The rules are in docs/01-PRD.md section 9: change both together.
const TEXT = {
  bn: (email: string) => `Diverce IT-কে দিয়ে ওয়েবসাইট বা সফটওয়্যার বানালে এই নিয়মগুলো চলে। আপনার কাজের লিখিত দামে আলাদা কিছু লেখা থাকলে সেটাই ধরা হবে।

## কাজ শুরুর আগে

কী কী থাকবে, কত দিন লাগবে আর কত খরচ, তিনটাই লিখিত দিই। হোস্টিং আর ডোমেইনের খরচ আলাদা করে দেখানো থাকে। আপনি রাজি হলে তবেই কাজ শুরু হয়।

## টাকা দেওয়া

কাজ শুরুর আগে মোট দামের ৫০% অগ্রিম দিতে হয়। বাকি টাকা কখন দেবেন, সেটা লিখিত দামে লেখা থাকে।

## টাকা ফেরত

**আপনি মাঝপথে কাজ বন্ধ করলে অগ্রিমের টাকা ফেরত দেওয়া হয় না।** তাই অগ্রিম দেওয়ার আগে লিখিত দামটা ভালো করে পড়ুন, আর প্রশ্ন থাকলে আগেই জিজ্ঞেস করুন।

তবে আমরা কাজ শেষ করতে না পারলে, যে অংশ দেওয়া হয়নি তার টাকা ফেরত দেব।

## মাঝপথে বদল

কাজ চলার সময় বদল বলতে পারেন। তাতে দাম বা সময় বাড়লে আগেই জানাই, আপনি রাজি হলে তারপর করি।

## কাজটা কার

পুরো টাকা পরিশোধের পর ওয়েবসাইট বা সফটওয়্যারটা ব্যবহারের অধিকার আপনার। সোর্স কোড এর মধ্যে পড়ে না। আপনার দেওয়া লেখা, ছবি আর ব্যবসার তথ্য সব সময় আপনারই থাকে।

## চালু হওয়ার পর

চালু হওয়ার পর এক মাস সাপোর্ট ফ্রি। এর মধ্যে কোনো ভুল ধরা পড়লে ঠিক করে দিই, চালাতে গিয়ে আটকালে দেখিয়ে দিই। নতুন কিছু যোগ করতে চাইলে তার দাম আলাদা।

## ডোমেইন ও হোস্টিং নবায়ন

ডোমেইন ও হোস্টিং নির্দিষ্ট মেয়াদের জন্য কেনা হয়। মেয়াদের মধ্যে নবায়নের টাকা না দিলে মেয়াদ শেষে সাইট বন্ধ হয়ে যেতে পারে।

## প্রশ্ন থাকলে

[${email}](mailto:${email}) ঠিকানায় লিখুন, বা ফোন করুন।`,
  en: (email: string) => `These terms apply when Diverce IT builds a website or software for you. If the written quote for your work says something different, the quote applies.

## Before we start

We put three things in writing: what is included, how long it takes and what it costs. Hosting and domain costs are shown separately. Work starts only once you agree.

## Payment

50% of the total price is paid in advance, before work starts. The written quote says when the rest is due.

## Refunds

**If you stop the work partway, the advance is not refunded.** Please read the quote carefully before you pay, and ask us anything that isn't clear.

If we are unable to finish the work, we refund what you paid for the part we didn't deliver.

## Changes along the way

You can ask for changes while we work. If a change adds to the price or the time, we tell you first and go ahead only if you agree.

## Who owns what

Once you have paid in full, you have the right to use the website or software. The source code is not included. The text, pictures and business data you give us always stay yours.

## After launch

Support is free for one month after launch. In that time we fix any faults and help your staff when they get stuck. New features are priced separately.

## Domain and hosting renewal

Domains and hosting are bought for a fixed period. If the renewal isn't paid in time, the site may go offline when that period ends.

## Questions

Write to [${email}](mailto:${email}) or call us.`,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return meta(lang, "/terms", UI.terms[lang], UI.termsDesc[lang]);
}

export default async function Terms({ params }: Props) {
  const { lang } = await params;
  return (
    <>
      <PageHead title={UI.terms[lang]} />
      <div className="wrap py-14"><div className="prose" dangerouslySetInnerHTML={html(TEXT[lang](settings().email))} /></div>
    </>
  );
}
