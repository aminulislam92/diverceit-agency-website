# 02-database: ডেটাবেস

> Version 1.0 · ২৮ ডিসেম্বর ২০২৬ · আসল উৎস: `src/lib/db.ts` (টেবিল) ও `src/lib/schema.ts` (ঘরগুলো)

SQLite, Node.js-এর নিজের `node:sqlite` দিয়ে। আলাদা সার্ভার বা ORM নেই।

| কোথায় | নিজের কম্পিউটারে | VPS-এ |
|---|---|---|
| ডেটাবেস | `data/site.db` (সঙ্গে `-wal`, `-shm`) | `/app/data/site.db`, Docker volume `diverceit-web_data` |
| আপলোড করা ছবি | `data/uploads/` | `/app/data/uploads/` |

`data/` কখনো GitHub-এ যায় না। ওতে কাস্টমারের নাম ও ফোন নম্বর থাকে।

সাইট প্রথমবার খুললে টেবিল তৈরি হয় আর `src/content/seed.ts`-এর লেখা বসে। এরপর ওই ফাইল আর পড়া হয় না, তাই অ্যাডমিনে মুছে ফেলা লেখা ফিরে আসে না।

## ১. এখনকার টেবিল

### `entries`: সাইটের লেখা
| কলাম | ধরন | কী |
|---|---|---|
| id | INTEGER PK | |
| collection | TEXT | `work`, `service`, `post`, `faq`, `testimonial` |
| slug | TEXT | ওয়েব ঠিকানা; একই collection-এ দুবার নয় |
| data | TEXT (JSON) | নিচের ঘরগুলো |
| sort | INTEGER | ক্রম, ছোট আগে (ব্লগ সাজে তারিখে) |
| published | INTEGER | ১ = সাইটে দেখায়, ০ = খসড়া |
| updated_at | TEXT (UTC) | |

`data`-র ঘর (★ = `{ "bn": "", "en": "" }`):

| collection | ঘর |
|---|---|
| work | title★, kind (`software`/`website`), status (`live`/`custom`), audience★, summary★, features★ (প্রতি লাইনে একটা), body★ (Markdown), demoUrl, image, tech |
| service | title★, summary★, features★ |
| post | title★, date (`YYYY-MM-DD`), summary★, body★ (Markdown), image |
| faq | question★, answer★ |
| testimonial | quote★, name★, role★ |

### `settings`: সাইট সেটিংস
একটাই সারি (`id = 1`), `data` JSON: heroTitle★, heroText★, about★, phone, whatsapp, email, address★, payInfo★, facebook, linkedin, youtube, notifyEmail

### `messages`: কাস্টমার ও ফলো-আপ
| কলাম | ধরন | কী |
|---|---|---|
| id | INTEGER PK | |
| name, phone, email, topic, body | TEXT | ফোন থাকে `01XXXXXXXXX` বা `+…` হিসেবে; না থাকলে খালি |
| lang | TEXT | কোন ভাষার পাতা থেকে: `bn`/`en` |
| status | TEXT | `new`, `contacted`, `quoted`, `won`, `lost`, `closed` |
| note | TEXT | অ্যাডমিনের নোট |
| created_at | TEXT (UTC) | |
| follow_up | TEXT | আবার কথা বলার দিন, ঢাকার `YYYY-MM-DD`, বা খালি |
| amount | INTEGER | আনুমানিক দাম, পুরো টাকায়; ০ = জানা নেই |
| source | TEXT | `site`, `phone`, `whatsapp`, `facebook`, `referral`, `other` |

### `users`, `sessions`: লগইন
| টেবিল | কলাম |
|---|---|
| users | id, email (একবারই), password (`salt:hash`, scrypt), name, photo (`/files/…` বা খালি) |
| sessions | token (কুকির SHA-256, আসলটা নয়), user_id → users (মুছলে সেশনও যায়), expires (মিলিসেকেন্ড) |

### `codes`: ইমেইলে পাঠানো ৬ সংখ্যার কোড
user_id → users, purpose (`email` = ইমেইল বদল, `reset` = পাসওয়ার্ড ভুলে গেলে), email (যেখানে পাঠানো হয়েছে), hash (আসল কোড নয়), expires (মিলিসেকেন্ড), tries

একজনের প্রতি কাজে একটাই কোড থাকে, নতুনটা পুরনোটার জায়গা নেয়। মেয়াদ ১০ মিনিট, ৫ বার চেষ্টার পর আর চলে না, একবার ব্যবহার হলে মুছে যায়। যুক্তিটা `src/lib/codes.ts`-এ।

### `smtp`: ইমেইল পাঠানোর সার্ভার
একটাই সারি (`id = 1`): host, port, user, password (AES-256-GCM দিয়ে এনক্রিপ্ট করা)। চাবি থাকে `data/secret.key`-এ, ব্যাকআপে যায় না। তাই নতুন সার্ভারে ব্যাকআপ ফেরালে SMTP-র পাসওয়ার্ড ড্যাশবোর্ডে আবার দিতে হবে।

### `clients`: ক্লায়েন্ট
id, name, organisation, phone, email, address, note, created_at (UTC)। একই ফোনে দুজন ক্লায়েন্ট সেভ করা যায় না।

### `projects`: ক্লায়েন্টের কাজ
| কলাম | কী |
|---|---|
| client_id → clients | প্রজেক্ট থাকলে ক্লায়েন্ট মোছা যায় না |
| message_id → messages | যে মেসেজ থেকে শুরু; এক মেসেজে একটাই প্রজেক্ট, মেসেজ মুছলে খালি হয় |
| title, note | |
| price | মোট দাম, পুরো টাকায়; ০ = ঠিক হয়নি |
| status | `waiting`, `running`, `review` (এই তিনটা "চলতি"), `live`, `stopped` |
| start_on, due_on | ঢাকার `YYYY-MM-DD`, বা খালি |

সাইটে দেখানো কাজ আলাদা: সেটা `entries`-এর `work`।

### `payments`: জমা
| কলাম | কী |
|---|---|
| project_id → projects | জমা থাকলে প্রজেক্ট মোছা যায় না |
| amount | পুরো টাকায়, শূন্যের বেশি |
| method | `cash`, `bkash`, `nagad`, `rocket`, `bank`, `other` |
| reference, note | লেনদেন নম্বর, নোট |
| paid_on | টাকা পাওয়ার দিন, ঢাকার `YYYY-MM-DD` |
| voided_at, void_reason | বাতিল হলে সময় (UTC) ও কারণ; খালি মানে চালু |

**টাকার নিয়ম:** সব টাকা পুরো টাকায় INTEGER, কখনো দশমিক ভগ্নাংশ (float) নয়। বাকি কোথাও জমা থাকে না, প্রতিবার `price` থেকে বাতিল নয় এমন জমার যোগফল বাদ দিয়ে বের হয়। ভুল জমা মোছা যায় না, কারণ লিখে বাতিল হয়। ইনভয়েস (`INV-০০০১`) প্রজেক্টের id থেকে, রসিদ (`RCV-০০০১`) জমার id থেকে; আলাদা টেবিল নেই।

### `pay_notices`: টাকা দেওয়ার খবর
| কলাম | কী |
|---|---|
| project_id → projects | প্রজেক্ট মুছলে মোছে; না দেখা খবর থাকলে প্রজেক্ট মোছা যায় না |
| amount, method, reference, paid_on | ক্লায়েন্ট যা লিখেছেন; reference বড় হাতের, ফাঁকা ছাড়া |
| status | `new`, `accepted`, `rejected` |
| reason | মেলেনি কেন; ক্লায়েন্ট দেখেন |
| payment_id → payments | অনুমোদনের পর যে জমা তৈরি হয়েছে |

এই টেবিলের টাকা কোনো হিসাবে ধরা হয় না। অনুমোদন হলে `payments`-এ আলাদা সারি হয়, সেটাই গোনা হয়। বিলের লিংকের গোপন অংশ `projects.pay_token`; খালি মানে লিংক নেই।

### `renewals`: নবায়ন
| কলাম | কী |
|---|---|
| client_id → clients | নবায়ন থাকলে ক্লায়েন্ট মোছা যায় না |
| kind | `domain`, `hosting`, `software`, `care`, `other` |
| title, note, amount | নাম, নোট, প্রতিবারের টাকা |
| due_on | এখনকার মেয়াদ শেষের দিন, ঢাকার `YYYY-MM-DD` |
| months | কত মাস পরপর: ১২, ৬, ৩, ১ |
| active | ০ হলে মনে করায় না |

বিল আলাদা টেবিল নয়, `projects`-এর একটা সারি (`renewal_id`, `renewal_due`, অবস্থা `live`)। তাই ইনভয়েস, জমা ও বাকি একই নিয়মে চলে। এক মেয়াদে একটাই বিল। নবায়ন মুছলেও বিল থাকে।

### `counts`: সাইট কত দেখা হলো
day (ঢাকার তারিখ), kind, name, n। প্রাথমিক চাবি তিনটা মিলে, একই জিনিস আবার হলে n বাড়ে।

| kind | name |
|---|---|
| `page` | খোলা পাতা, ভাষাসহ: `/bn/work` |
| `visit` | বাইরে থেকে এসে প্রথম যে পাতা খুলেছেন |
| `from` | কোথা থেকে: `google`, `facebook`, `direct`, … |
| `click` | `whatsapp`, `phone`, `email`, `demo:<slug>` |

কোনো ব্যক্তির তথ্য নেই: কুকি, IP বা কে কী দেখলেন তার তালিকা রাখা হয় না। যুক্তি `src/lib/visits.ts`-এ।

### `hits`: বারবার চেষ্টা ঠেকানো
key (যেমন `login:<IP>`), at (মিলিসেকেন্ড)। ২৪ ঘণ্টার পুরনোগুলো মুছে যায়।

| কী | সীমা |
|---|---|
| যোগাযোগ ফর্ম, প্রতি IP | ঘণ্টায় ৫ |
| টাকা দেওয়ার খবর, প্রতি IP | ঘণ্টায় ২০ (একটা বিলে না দেখা খবর সর্বোচ্চ ৫) |
| লগইন, প্রতি IP | ১৫ মিনিটে ১০ |
| লগইন, প্রতি ইমেইল | ঘণ্টায় ৩০ |
| পাসওয়ার্ড বা লগইনের ইমেইল বদল | ১৫ মিনিটে ১০ |
| ইমেইল বদলের কোড পাঠানো | ঘণ্টায় ৫ |
| পাসওয়ার্ড ভুলের কোড পাঠানো, প্রতি IP ও প্রতি ইমেইল | ঘণ্টায় ৫ |
| কোড দিয়ে পাসওয়ার্ড বদলের চেষ্টা, প্রতি IP | ১৫ মিনিটে ২০ |

## ২. টেবিল বদলানোর নিয়ম

`src/lib/db.ts`-এর `MIGRATIONS` তালিকার **শেষে** নতুন SQL যোগ করুন। সাইট চালু হলে নিজে চলে; কতগুলো চলেছে সেটা ডেটাবেস `PRAGMA user_version`-এ মনে রাখে।

- একবার চালু হওয়া migration আর বদলাবেন না, নতুন একটা লিখুন।
- `CREATE TABLE IF NOT EXISTS`-এর পুরনো অংশে কলাম যোগ করবেন না, চালু ডেটাবেসে তার কোনো প্রভাব পড়ে না।
- নতুন কলামে `NOT NULL DEFAULT …` দিন, যেন পুরনো সারি ঠিক থাকে।
- পুরনো ডেটাবেসের একটা কপি দিয়ে আগে পরীক্ষা করুন।

| নম্বর | কী বদলেছে |
|---|---|
| ১ | `messages`-এ follow_up, amount, source |
| ২ | `users`-এ name, photo |
| ৩ | নতুন টেবিল `codes` |
| ৪ | নতুন টেবিল `smtp` |
| ৫ | নতুন টেবিল `clients`, `projects` |
| ৬ | নতুন টেবিল `payments` |
| ৭ | নতুন টেবিল `renewals`; `projects`-এ renewal_id, renewal_due |
| ৮ | নতুন টেবিল `counts` |
| ৯ | নতুন টেবিল `pay_notices`; `projects`-এ pay_token |

শুধু অ্যাডমিন ফর্মের ঘর বাড়াতে migration লাগে না: `src/lib/schema.ts`-এ এক লাইন যোগ করুন।

## ৩. পরিকল্পনা

ধাপ ৬.১ থেকে ৬.৬-এর সব টেবিল তৈরি। পেমেন্ট গেটওয়ে নিলে যা লাগবে, তা [payment-gateway.md](payment-gateway.md)-এ।

## ৪. ব্যাকআপ

চালু অবস্থায় `site.db` সরাসরি কপি করবেন না, নতুন লেখা `-wal` ফাইলে থেকে যেতে পারে। `scripts/backup.sh` আর `scripts/restore.sh` ব্যবহার করুন ([deploy.md](deploy.md), ধাপ ৫)।
