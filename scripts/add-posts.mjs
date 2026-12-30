// ব্লগের তৈরি লেখা চালু সাইটে খসড়া হিসেবে তোলে। একই ঠিকানার লেখা আগে থেকে থাকলে সেটায় হাত দেয় না।
// VPS-এ, নতুন build ছাড়াই:
//   cd /opt/diverceit-agency-website && docker compose exec -T diverceit-web node --input-type=module - < scripts/add-posts.mjs
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const posts = [
  {
    slug: "school-beton-hajira-software", date: "2026-12-31", image: "",
    title: {
      bn: "স্কুলের বেতন আর হাজিরা খাতা থেকে সফটওয়্যারে নিলে কী বদলায়",
      en: "What changes when school fees and attendance move from paper to software",
    },
    summary: {
      bn: "কার কত বাকি, আজ কে আসেনি: প্রতিদিনের এই দুটো প্রশ্নের উত্তর কোথায় সহজ হয়, আর কোথায় আগের মতোই খাটতে হয়।",
      en: "Who still owes, and who is absent today: where software makes these two daily questions easier, and where the work stays the same.",
    },
    body: {
      bn: `স্কুলের অফিসে সবচেয়ে বেশি খোলা হয় দুটো খাতা: বেতনের আর হাজিরার। এই দুটো সফটওয়্যারে নিলে রোজকার কাজে কী বদলায়, সেটা এখানে লিখছি। যা বদলায় না, সেটাও।

## বেতন: "কার কত বাকি" আর পাতা উল্টে খুঁজতে হয় না

খাতায় একজন শিক্ষার্থীর তিন মাসের বাকি বের করতে তিন মাসের পাতা দেখতে হয়। পুরো ক্লাসের তালিকা করতে আরও সময় যায়।

সফটওয়্যারে নাম, রোল বা আইডি লিখলে তার সব বাকি একসঙ্গে দেখা যায়। অভিভাবক দুই মাসের টাকা দিলে দুই মাসেরটাই একবারে জমা হয়, রসিদও তখনই তৈরি হয়। ক্লাস ধরে বাকির তালিকা বের করা যায়, যাঁদের বাকি আছে তাঁদের একসঙ্গে SMS-ও পাঠানো যায়।

## হাজিরা: খবরটা সেদিনই বাড়িতে যায়

খাতায় হাজিরা থাকে, কিন্তু সন্তান স্কুলে আসেনি, এই খবর অভিভাবক অনেক সময় জানেন কয়েক দিন পরে।

সফটওয়্যারে শিক্ষক হাজিরা নিলে অনুপস্থিত শিক্ষার্থীর অভিভাবকের কাছে SMS যেতে পারে। মাস শেষে কে কত দিন এসেছে, সেটাও আলাদা করে গুনতে হয় না। স্কুল চাইলে হাজিরার মেশিনও যুক্ত করতে পারে, তবে শুরুতে মেশিন লাগেই, এমন নয়।

## দিন শেষে টাকা মেলানো

কে কত টাকা নিয়েছেন, কোন রসিদে নিয়েছেন, সব লেখা থাকে। হাতের টাকা আর দিনের আদায় না মিললে কোন রসিদে গরমিল, সেটা খুঁজে পাওয়া সহজ হয়। ভুল রসিদ মুছে না ফেলে বাতিল করা ভালো, তাহলে পরে প্রশ্ন উঠলে উত্তর থাকে।

## যা বদলায় না

- **শিক্ষককে হাজিরা নিতেই হবে।** মেশিন না থাকলে সফটওয়্যার নিজে থেকে জানে না কে এসেছে।
- **ফোন নম্বর ঠিক রাখতে হবে।** অভিভাবক নম্বর বদলালে আর অফিসে না জানালে SMS ভুল জায়গায় যাবে।
- **ফি-এর নিয়ম আপনাকেই ঠিক করতে হবে।** কোন ক্লাসে কত, কার ছাড় আছে, দেরিতে জরিমানা আছে কি না, এগুলো শুরুতেই লিখে নিন।
- **SMS-এর আলাদা খরচ আছে।** কোন কোন সময়ে পাঠাবেন, আগে ঠিক করলে খরচ হাতে থাকে।

## কোনটা দিয়ে শুরু করবেন

একসঙ্গে সব চালু না করে বেতন দিয়ে শুরু করুন। এতে প্রথম মাসেই বোঝা যায় হিসাব মিলছে কি না। শিক্ষার্থীর তালিকাটা Excel-এ গুছিয়ে নিন: নাম, ক্লাস, শাখা, রোল, অভিভাবকের ফোন নম্বর। এই এক তালিকা থেকেই পরে হাজিরা আর রেজাল্টের কাজ চলে।

বছরের শুরু এই বদলের ভালো সময়, কারণ তখন এমনিতেই নতুন খাতা খোলা হয়।

## নিজে চালিয়ে দেখুন

আমাদের স্কুলের সফটওয়্যার [শিক্ষাডেস্কের](/bn/work/shikkhadesk) ডেমো খোলা আছে। হিসাবরক্ষক হয়ে ঢুকে একটা বেতন জমা নিন, তারপর অভিভাবক হয়ে ঢুকে দেখুন তিনি কী দেখতে পান। ডেমোর সব তথ্য বানানো, তাই নিশ্চিন্তে চেপে দেখুন।`,
      en: `Two books get opened more than any others in a school office: the fee register and the attendance register. Here is what changes day to day when those two move into software, and what doesn't.

## Fees: no more turning pages to see who owes

On paper, working out one student's three months of dues means checking three months of pages. A list for a whole class takes longer still.

In software you type a name, roll or ID and see everything that student owes. If a parent pays for two months, both are recorded in one go and the receipt is ready straight away. You can pull up dues class by class, and send an SMS to everyone on the list at once.

## Attendance: parents hear the same day

The register knows who was absent. Parents often find out days later.

When a teacher takes attendance in software, an SMS can go to the parents of absent students. At the end of the month nobody has to count who came on how many days. A school can connect an attendance machine too, but you don't need one to start.

## Matching the cash at the end of the day

Who took how much, and on which receipt, is all written down. When the cash in hand doesn't match the day's collection, it is easier to find the receipt that is wrong. Cancel a wrong receipt instead of deleting it, so there is an answer if someone asks later.

## What doesn't change

- **Teachers still have to take attendance.** Without a machine, software can't know who walked in.
- **Phone numbers have to be kept up to date.** If a parent changes numbers and doesn't tell the office, the SMS goes to the wrong place.
- **You still set the fee rules.** How much for each class, who gets a discount, whether there is a late fine: write these down first.
- **SMS costs extra.** Decide early when to send them and the cost stays under control.

## Where to start

Don't switch everything on at once. Start with fees, and within the first month you will know whether the accounts add up. Put your student list in Excel first: name, class, section, roll and the parent's phone number. The same list serves attendance and results later.

The start of the school year is a good time for this change, since new books are being opened anyway.

## Try it yourself

The demo of our school software, [ShikkhaDesk](/en/work/shikkhadesk), is open. Go in as the accountant and take a fee, then go in as a parent and see what they see. All the data is made up, so press anything you like.`,
    },
  },
  {
    slug: "kaporer-dokan-size-rong-stock", date: "2026-12-30", image: "",
    title: {
      bn: "কাপড়ের দোকানে সাইজ আর রং ধরে স্টক রাখবেন যেভাবে",
      en: "How to keep stock by size and colour in a clothing shop",
    },
    summary: {
      bn: "\"শার্ট আছে ৪০টা\" জানলে চলে না, জানতে হয় কোন সাইজ কোন রঙের কয়টা। খাতায় হোক বা সফটওয়্যারে, নিয়মগুলো একই।",
      en: "Knowing you have 40 shirts isn't enough. You need to know how many of each size and colour. The rules are the same on paper or in software.",
    },
    body: {
      bn: `ধরুন, খাতায় লেখা আছে একটা শার্ট ৪০টা আছে। কাস্টমার চাইলেন নীল রঙের L। তাক খুঁজে দেখা গেল, আছে শুধু M আর XXL। খাতার হিসাব ভুল ছিল না, কিন্তু কাজেও লাগল না।

কাপড়ের দোকানে একটা ডিজাইন মানে একটা পণ্য নয়। চার সাইজ আর তিন রং হলে সেটা আসলে বারোটা আলাদা পণ্য। স্টকের হিসাব রাখতে হয় এই বারোটা ধরে।

## ১. প্রতিটা ডিজাইনের একটা কোড দিন

"নীল চেক শার্ট" নামে দোকানে তিনটা শার্ট থাকতে পারে। তাই নামের সঙ্গে ছোট একটা কোড রাখুন, যেমন SH-101। তারপর রং আর সাইজ যোগ করুন: SH-101, নীল, L। দোকানের সবাই একই কোড ব্যবহার করবেন।

## ২. মাল ঢোকার সময়ই সাইজ আর রং আলাদা করে লিখুন

সবচেয়ে বেশি গরমিল শুরু হয় এখানে। চালানে লেখা থাকে মোট সংখ্যা, খাতায়ও ওঠে মোট সংখ্যা। পরে আর ভাগ করা যায় না। তাকে তোলার আগে গুনে লিখুন, কোন রঙের কোন সাইজ কয়টা এলো।

## ৩. বদলকে দুটো কাজ ধরুন

কাস্টমার M ফেরত দিয়ে L নিলেন। টাকার হিসাব বদলায়নি, তাই অনেকেই কিছু লেখেন না। কিন্তু স্টকে M একটা বাড়ল, L একটা কমল। দুটোই লিখতে হবে।

## ৪. নষ্ট, উপহার আর নমুনাও লিখুন

দাগ লাগা জামা, কাউকে দেওয়া উপহার, ডিসপ্লেতে রাখা পিস: এগুলো বিক্রি নয়, কিন্তু তাক থেকে কমে। না লিখলে মাস শেষে মনে হবে মাল হারিয়েছে।

## ৫. পুরো দোকান নয়, একটা তাক গুনুন

বছরে একবার সব গোনা কষ্টের, ভুলও ধরা পড়ে অনেক দেরিতে। প্রতি সপ্তাহে একটা তাক গুনে হিসাবের সঙ্গে মেলান। গরমিল ছোট থাকতেই কারণটা খুঁজে পাওয়া যায়।

## ৬. কেনার আগে কোন সাইজ পড়ে আছে দেখুন

সাইজ ধরে বিক্রি জানা থাকলে পরের বার সব সাইজ সমান করে কিনতে হয় না। যেটা আগে শেষ হয় সেটা বেশি, যেটা পড়ে থাকে সেটা কম। টাকা আটকে থাকা কমানোর সহজ উপায় এটাই।

## খাতা কখন আর যথেষ্ট নয়

অল্প কয়েকটা ডিজাইন হলে খাতা বা Excel-এই চলে। এই লক্ষণগুলো দেখলে সফটওয়্যারের কথা ভাবুন:

- কোন সাইজ আছে জানতে প্রতিবার তাক খুঁজতে হয়
- দোকানের সঙ্গে গোডাউন বা আরেকটা দোকান আছে
- একাধিক কর্মচারী বিক্রি করেন, দিন শেষে ক্যাশ মেলে না
- বাকির কাস্টমার বেড়ে গেছে

সফটওয়্যারে প্রতিটা সাইজ আর রঙের আলাদা বারকোড থাকে। স্ক্যান করে বিক্রি করলে ঠিক ওই সাইজটাই স্টক থেকে কমে, আলাদা করে কিছু লিখতে হয় না। তবে মাল ঢোকার সময় ঠিকমতো তোলার কাজটা তখনো আপনাদেরই করতে হবে।

## নিজে চালিয়ে দেখুন

আমাদের [গার্মেন্টস ইনভেন্টরি ও POS](/bn/work/inventory-pos)-এর ডেমো খোলা আছে। একটা জামা বিক্রি করুন, তারপর সাইজ বদলে দিন, দেখুন স্টকে কী হলো।`,
      en: `Say your book shows 40 pieces of a shirt. A customer asks for a blue one in L. You search the shelf and find only M and XXL. The book wasn't wrong, but it wasn't any use either.

In a clothing shop, one design isn't one product. With four sizes and three colours it is really twelve products, and stock has to be kept for all twelve.

## 1. Give every design a code

A shop can easily have three different shirts called "blue check shirt". Put a short code with the name, such as SH-101, then add colour and size: SH-101, blue, L. Everyone in the shop uses the same code.

## 2. Write down size and colour when stock arrives

Most mismatches start here. The delivery note gives a total, the total goes into the book, and it can't be split up afterwards. Count before it goes on the shelf: how many of each size in each colour.

## 3. Treat an exchange as two entries

A customer returns an M and takes an L. The money hasn't changed, so often nobody writes anything. But you now have one more M and one less L, and both need recording.

## 4. Record damage, gifts and display pieces

A stained shirt, a gift, a piece on the mannequin: none of these are sales, but all of them leave the shelf. If they aren't written down, it looks as if stock has gone missing at the end of the month.

## 5. Count one shelf, not the whole shop

Counting everything once a year is hard work, and mistakes come to light far too late. Count one shelf a week and check it against your records. While the gap is small, you can still find the reason.

## 6. Check which sizes are left before you buy

When you know sales by size, you don't have to buy every size equally. Buy more of what runs out first and less of what sits there. It is a simple way to keep less money tied up in stock.

## When paper is no longer enough

With only a few designs, a book or Excel will do. Think about software when you notice these:

- You have to search the shelf every time to know which sizes are left
- You have a godown or a second shop as well
- Several people sell, and the cash doesn't match at the end of the day
- The number of customers buying on credit has grown

In software every size and colour has its own barcode. Scan it at the till and that exact size comes off the stock, with nothing extra to write. Entering new stock properly when it arrives is still your job, though.

## Try it yourself

The demo of our [Garments Inventory & POS](/en/work/inventory-pos) is open. Sell a shirt, then exchange the size, and see what happens to the stock.`,
    },
  },
];

const db = new DatabaseSync(path.join(path.resolve(process.env.DATA_DIR || "./data"), "site.db"));
db.exec("PRAGMA busy_timeout = 5000");
const add = db.prepare("INSERT OR IGNORE INTO entries (collection, slug, data, sort, published) VALUES ('post', ?, ?, 0, 0)");
for (const { slug, ...data } of posts) {
  const added = add.run(slug, JSON.stringify(data)).changes;
  console.log(added ? `✓ খসড়া হিসেবে উঠেছে: ${data.title.bn}` : `- আগে থেকেই আছে, বদলানো হয়নি: ${slug}`);
}
