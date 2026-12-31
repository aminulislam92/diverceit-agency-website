# 03-routes: পাতা, অ্যাকশন ও API

> Version 1.0 · ২৮ ডিসেম্বর ২০২৬

নিয়ম: তথ্য পড়া হয় Server Component-এ, বদলানো হয় Server Action-এ। Route Handler শুধু ফাইল আর health-এর জন্য।

## ১. ঠিকানা কীভাবে চলে (`src/proxy.ts`)

- `/bn/…`, `/en/…`, `/admin/…` সরাসরি চলে।
- বাকি সব (যেমন `/` বা `/work`) ভাষা যোগ করে পাঠানো হয়। `lang` কুকি `en` হলে ইংরেজি, নইলে বাংলা।
- `/_next`, `/api`, `/files` আর এক্সটেনশনওয়ালা ফাইলে হাত দেয় না।

## ২. পাবলিক পাতা (`src/app/[lang]`)

| ঠিকানা (`/bn` বা `/en`-এর পর) | ফাইল | তথ্য আসে |
|---|---|---|
| `/` | `page.tsx` | settings, সব collection, `content/ledger.ts` |
| `/work` | `work/page.tsx` | work |
| `/work/[slug]` | `work/[slug]/page.tsx` | work |
| `/services` (`#slug` দিয়ে একটায়) | `services/page.tsx` | service |
| `/blog`, `/blog/[slug]` | `blog/…` | post |
| `/about` | `about/page.tsx` | settings |
| `/contact` (`?topic=` দিলে বিষয় বাছা থাকে) | `contact/page.tsx` | settings, service, work |
| `/privacy` | `privacy/page.tsx` | ওই ফাইলেই লেখা |
| `/terms` | `terms/page.tsx` | শর্তাবলি ও টাকা ফেরতের নীতি; ওই ফাইলেই লেখা |
| `/pay/[token]` | `pay/[token]/page.tsx` | একটা প্রজেক্টের বিল; লিংক গোপন, সার্চ ইঞ্জিন ও sitemap-এ নেই |
| অন্য কিছু | `[...rest]` → `not-found.tsx` | ৪০৪ |

সব পাতা প্রতিবার নতুন করে তৈরি হয় (`force-dynamic`), তাই অ্যাডমিনে সেভ করলেই সাইটে দেখা যায়।

## ৩. অ্যাডমিন পাতা (`src/app/admin`)

`(panel)`-এর সব পাতা লগইন ছাড়া `/admin/login`-এ পাঠায়।

| ঠিকানা | কাজ |
|---|---|
| `/admin/login` | লগইন |
| `/admin/forgot` | পাসওয়ার্ড ভুলে গেলে (লগইন লাগে না; SMTP না থাকলে লগইনে পাঠায়) |
| `/admin` | আজকের কাজ |
| `/admin/messages` (`?status=`, `?q=`) | মেসেজের তালিকা, বাছাই ও খোঁজা |
| `/admin/messages/new` | হাতে কাস্টমার যোগ |
| `/admin/messages/[id]` | একজনের পাতা |
| `/admin/projects` (`?status=`), `/admin/projects/new` (`?client=`), `/admin/projects/[id]` | প্রজেক্ট |
| `/admin/clients` (`?q=`), `/admin/clients/new`, `/admin/clients/[id]` | ক্লায়েন্ট |
| `/admin/work`, `/service`, `/post`, `/faq`, `/testimonial` | তালিকা (`[collection]`) |
| `/admin/[collection]/new`, `/admin/[collection]/[id]` | যোগ ও বদল |
| `/admin/payments` (`?month=YYYY-MM`) | মাসের জমা, কার কাছে বাকি |
| `/admin/renewals` (`?off=1`), `/admin/renewals/new` (`?client=`), `/admin/renewals/[id]` | নবায়ন |
| `/admin/visitors` (`?days=7`, `30`, `90`) | ভিজিটরের সংখ্যা |
| `/admin/print/invoice/[id]`, `/admin/print/receipt/[id]` (`?lang=en`) | প্রিন্টের পাতা; মেনু ছাড়া, তাই `(panel)`-এর বাইরে, নিজেরাই `requireAdmin()` ডাকে |
| `/admin/media` | ছবি |
| `/admin/settings` | সাইট সেটিংস |
| `/admin/profile` | নাম, ছবি, ইমেইল, পাসওয়ার্ড, অন্য ডিভাইস থেকে লগআউট |
| `/admin/password` | `/admin/profile`-এ পাঠায় |

## ৪. Server Action

| অ্যাকশন | ফাইল | লগইন লাগে | কাজ |
|---|---|---|---|
| `sendMessage` | `src/lib/send-message.ts` | না | যোগাযোগ ফর্ম; বট ঠেকানো, সীমা, জমা, তারপর ইমেইল |
| `sendNotice` | `src/lib/send-notice.ts` | না (লিংকের token লাগে) | ক্লায়েন্টের টাকা দেওয়ার খবর; জমা হিসেবে ধরা হয় না |
| `login`, `logout` | `src/app/admin/actions.ts` | না | সেশন শুরু ও শেষ |
| `changePassword` | ওই | হ্যাঁ | বদলালে অন্য সব ডিভাইস লগআউট |
| `saveProfile` | ওই | হ্যাঁ | নাম ও ছবি |
| `requestEmail`, `resendEmailCode`, `confirmEmail`, `cancelEmail` | ওই | হ্যাঁ | ইমেইল বদল: পাসওয়ার্ড, নতুন ইমেইলে কোড, তারপর বদল। SMTP না থাকলে কোড ছাড়াই |
| `requestReset`, `resetPassword` | ওই | না | পাসওয়ার্ড ভুলে গেলে; ইমেইলটা অ্যাডমিনের কি না জানায় না |
| `saveSmtp`, `deleteSmtp` | ওই | হ্যাঁ | মেইল সার্ভার; সেভের আগে লগইন করে দেখে, সেভ করতে অ্যাডমিনের পাসওয়ার্ড লাগে |
| `sendTestEmail` | ওই | হ্যাঁ | পরীক্ষামূলক ইমেইল, যেকোনো ঠিকানায় (১৫ মিনিটে ১০ বার) |
| `logoutOthers` | ওই | হ্যাঁ | অন্য সব ডিভাইস থেকে লগআউট |
| `saveEntry`, `deleteEntry` | ওই | হ্যাঁ | সাইটের লেখা |
| `saveSettings` | ওই | হ্যাঁ | সেটিংস |
| `saveMessage`, `deleteMessage` | ওই | হ্যাঁ | কাস্টমার ও ফলো-আপ |
| `saveClient`, `deleteClient`, `saveProject`, `deleteProject` | `src/app/admin/client-actions.ts` | হ্যাঁ | ক্লায়েন্ট ও প্রজেক্ট |
| `saveRenewal`, `deleteRenewal`, `billRenewal`, `extendRenewal` | `src/app/admin/renewal-actions.ts` | হ্যাঁ | নবায়ন, তার বিল, মেয়াদ বাড়ানো |
| `savePayment`, `voidPayment` | `src/app/admin/money-actions.ts` | হ্যাঁ | জমা লেখা ও বাতিল |
| `makePayLink`, `closePayLink` | ওই | হ্যাঁ | বিলের লিংক বানানো, বদলানো, বন্ধ করা |
| `acceptNotice`, `rejectNotice` | ওই | হ্যাঁ | টাকা দেওয়ার খবর থেকে জমা লেখা, বা কারণসহ ফেরত |
| `startProject` | `src/app/admin/client-actions.ts` | হ্যাঁ | "কাজ পাওয়া গেছে" মেসেজ থেকে ক্লায়েন্ট ও প্রজেক্ট |
| `uploadImage`, `deleteImage` | `src/app/admin/actions.ts` | হ্যাঁ | ছবি: JPG, PNG, WebP, GIF, AVIF; ৫ MB পর্যন্ত |

`login`, `logout`, `requestReset` ও `resetPassword` ছাড়া `actions.ts`-এর প্রতিটা অ্যাকশন `await requireAdmin()` দিয়ে শুরু হয়। নতুন অ্যাকশনেও তাই করতে হবে: পাতা আটকানো থাকলেও অ্যাকশন বাইরে থেকে সরাসরি ডাকা যায়।

## ৫. Route Handler ও অন্যান্য

| ঠিকানা | কাজ |
|---|---|
| `GET /api/health` | Docker-এর healthcheck; `ok` দেয়, পুরনো `hits` মোছে |
| `POST /api/count` | পাবলিক পাতা থেকে গণনা (`src/components/counter.tsx`); বট, অচেনা ঠিকানা, অন্য সাইট ও লগইন করা অ্যাডমিন বাদ; সবসময় ২০৪ |
| `GET /files/[name]` | আপলোড করা ছবি, এক বছর cache |
| `/sitemap.xml`, `/robots.txt` | সার্চ ইঞ্জিনের জন্য; `/admin` ও `/api` বাদ |

## ৬. কুকি

| নাম | কাজ | মেয়াদ |
|---|---|---|
| `lang` | ভাষা মনে রাখা, শুধু ভাষা বদলালে বসে | ১ বছর |
| `admin_session` | অ্যাডমিনের লগইন; httpOnly, production-এ secure | ১৪ দিন |

## ৭. পরিকল্পনা (এখনো তৈরি হয়নি)

`/api/pay/…`: ধাপ ৬.৭, পেমেন্ট গেটওয়ে নিলে।
