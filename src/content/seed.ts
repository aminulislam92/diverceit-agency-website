// The content the site starts with. Used once, when the database is first made; after that
// everything is edited in /admin and changes here have no effect.
import type { CollectionName, EntryOf, Settings } from "@/lib/schema";

type Seed = { [C in CollectionName]: (Omit<EntryOf[C], "id" | "published" | "updatedAt">)[] };

const custom = (o: {
  slug: string; bn: [title: string, audience: string, summary: string]; en: [string, string, string];
  bnF: string[]; enF: string[];
}): Seed["work"][number] => ({
  slug: o.slug, kind: "software", status: "custom", demoUrl: "", image: "", tech: "",
  title: { bn: o.bn[0], en: o.en[0] },
  audience: { bn: o.bn[1], en: o.en[1] },
  summary: { bn: o.bn[2], en: o.en[2] },
  features: { bn: o.bnF.join("\n"), en: o.enF.join("\n") },
  body: {
    bn: "এই সফটওয়্যার আপনার কাজের নিয়ম শুনে বানানো হয়। ওপরের তালিকাটা শুরু করার জন্য। প্রথম আলাপে আমরা দেখি আপনি এখন খাতা, Excel বা অন্য সফটওয়্যারে কাজটা কীভাবে করেন, তারপর ঠিক হয় কোন অংশগুলো আগে দরকার।",
    en: "We build this one around the way you already work. Treat the list above as a starting point. In the first talk we look at how you do the job today, on paper, in Excel or in other software, and then settle which parts you need first.",
  },
});

export const SEED: Seed = {
  work: [
    {
      slug: "shikkhadesk", kind: "software", status: "live",
      demoUrl: "https://edu.diverceit.com", image: "/work/shikkhadesk.webp",
      tech: "Next.js, TypeScript, MySQL, Prisma, Docker",
      title: { bn: "শিক্ষাডেস্ক", en: "ShikkhaDesk" },
      audience: { bn: "স্কুল", en: "Schools" },
      summary: {
        bn: "ভর্তি, হাজিরা, বেতন, রেজাল্ট আর অভিভাবককে SMS, স্কুলের সব কাজ বাংলায় এক জায়গায়। সঙ্গে স্কুলের নিজের ওয়েবসাইট।",
        en: "Admissions, attendance, fees, results and SMS to parents, all in one place and in Bangla. Every school also gets its own website.",
      },
      features: {
        bn: "অনলাইনে ভর্তির আবেদন ও লটারি\nদৈনিক হাজিরা, ZKTeco মেশিনের সঙ্গে সংযোগসহ\nনগদ ও অনলাইনে বেতন আদায়, রসিদসহ\nপরীক্ষার নম্বর, GPA ও মার্কশিট\nঅভিভাবক ও শিক্ষার্থীর আলাদা লগইন\nনোটিশ ও SMS\nনোটিশ, বাণী আর গ্যালারিসহ স্কুলের ওয়েবসাইট",
        en: "Online admission applications and lottery\nDaily attendance, including ZKTeco machines\nFee collection in cash and online, with receipts\nExam marks, GPA and mark sheets\nSeparate logins for parents and students\nNotices and SMS\nA school website with notices, messages and a gallery",
      },
      body: {
        bn: "শিক্ষাডেস্ক আমাদের নিজের পণ্য। ডেমোতে অ্যাডমিন, হিসাবরক্ষক, শিক্ষক আর অভিভাবক, চারজনের চোখেই সফটওয়্যারটা দেখা যায়। ডেমোর সব তথ্য বানানো, তাই নিশ্চিন্তে সবকিছু চেপে দেখতে পারেন।",
        en: "ShikkhaDesk is our own product. The demo lets you see it as an admin, an accountant, a teacher and a parent. All the data in it is made up, so press anything you like.",
      },
    },
    {
      slug: "inventory-pos", kind: "software", status: "live",
      demoUrl: "https://pos.aminsdev.com", image: "/work/inventory-pos.webp",
      tech: "Next.js, TypeScript, MySQL, Prisma",
      title: { bn: "গার্মেন্টস ইনভেন্টরি ও POS", en: "Garments Inventory & POS" },
      audience: { bn: "রেডিমেড কাপড়ের দোকান", en: "Clothing shops" },
      summary: {
        bn: "সাইজ আর রং ধরে স্টক, বারকোডে বিক্রি, বাকির হিসাব আর দিন শেষে আসল লাভ। একাধিক দোকান ও গোডাউন এক জায়গা থেকে।",
        en: "Stock by size and colour, barcode billing, customer dues and the real profit at the end of the day. Several shops and a godown from one screen.",
      },
      features: {
        bn: "সাইজ ও রং অনুযায়ী আলাদা বারকোড ও স্টক\nবারকোড স্ক্যানারে দ্রুত বিক্রি ও রসিদ\nনগদ, বিকাশ, নগদ অ্যাপ, কার্ড মিলিয়ে পেমেন্ট\nক্রয়, ফেরত ও বদল\nকাস্টমারের বাকি আর সাপ্লায়ারের পাওনা\nএক দোকান থেকে আরেক দোকানে মাল পাঠানো\nদিন শেষে ক্যাশ মেলানো ও লাভের রিপোর্ট\nকর্মচারী অনুযায়ী আলাদা অনুমতি",
        en: "A barcode and stock count for every size and colour\nFast billing with a barcode scanner, and receipts\nSplit payments across cash, bKash, Nagad and card\nPurchases, returns and exchanges\nCustomer dues and supplier payments\nStock transfers between shops\nDaily cash closing and profit reports\nSeparate permissions for each employee",
      },
      body: {
        bn: "কাপড়ের দোকানে একই জামা অনেক সাইজ আর রঙে থাকে। খাতায় সেটা মেলানো কঠিন। এখানে প্রতিটা ক্রয়, বিক্রি, ফেরত আর বদল আলাদা করে লেখা থাকে, তাই স্টকের হিসাব সবসময় মেলে। ডেমো কয়েক ঘণ্টা পরপর আগের অবস্থায় ফিরে যায়।",
        en: "A clothing shop stocks the same shirt in many sizes and colours, which is hard to keep straight on paper. Here every purchase, sale, return and exchange is recorded on its own, so the stock always adds up. The demo resets itself every few hours.",
      },
    },
    {
      slug: "ecommerce", kind: "software", status: "live",
      demoUrl: "https://demo.aminsdev.com", image: "/work/ecommerce.webp",
      tech: "Next.js, TypeScript, PostgreSQL, Prisma",
      title: { bn: "ইকমার্স সফটওয়্যার", en: "Ecommerce software" },
      audience: { bn: "অনলাইন শপ ও বুটিক", en: "Online shops and boutiques" },
      summary: {
        bn: "ক্যাশ অন ডেলিভারি, এলাকা ধরে ডেলিভারি চার্জ আর অর্ডার ট্র্যাকিংসহ নিজের অনলাইন দোকান। একা চালানোর মতো সহজ।",
        en: "Your own online shop with cash on delivery, delivery charges by area and order tracking. Simple enough for one person to run.",
      },
      features: {
        bn: "ক্যাটাগরি, অফার আর জনপ্রিয় পণ্যের পাতা\nক্যাশ অন ডেলিভারিতে অর্ডার\nঢাকার ভেতরে, আশেপাশে ও বাইরে আলাদা চার্জ\nকাস্টমারের জন্য অর্ডার ট্র্যাকিং\nডেলিভারি ও রিটার্ন নীতির পাতা\nWhatsApp বাটন",
        en: "Category, offer and best-seller pages\nCash-on-delivery orders\nSeparate charges inside, around and outside Dhaka\nOrder tracking for customers\nDelivery and return policy pages\nWhatsApp button",
      },
      body: {
        bn: "ডেমোটা একটা মেয়েদের পোশাক ও সাজসজ্জার দোকান হিসেবে সাজানো। আপনার পণ্য, নাম আর রং দিয়ে এটাই আপনার দোকান হয়ে যায়।",
        en: "The demo is set up as a women's clothing and beauty shop. With your products, name and colours it becomes yours.",
      },
    },
    custom({
      slug: "erp", bn: ["ইআরপি সফটওয়্যার", "কারখানা ও বড় ব্যবসা", "ক্রয়, স্টক, বিক্রি আর হিসাব আলাদা খাতায় না রেখে একই জায়গায়।"],
      en: ["ERP software", "Factories and larger businesses", "Purchasing, stock, sales and accounts in one place instead of separate books."],
      bnF: ["ক্রয় ও সাপ্লায়ার", "স্টক ও গোডাউন", "বিক্রি ও ইনভয়েস", "আয়-ব্যয় ও হিসাব", "বিভাগ অনুযায়ী অনুমতি", "মালিকের জন্য রিপোর্ট"],
      enF: ["Purchasing and suppliers", "Stock and warehouses", "Sales and invoices", "Income, expenses and accounts", "Permissions by department", "Reports for the owner"],
    }),
    custom({
      slug: "clinic-management", bn: ["ক্লিনিক ম্যানেজমেন্ট", "ক্লিনিক ও ডায়াগনস্টিক সেন্টার", "রোগীর সিরিয়াল থেকে বিল আর টেস্টের রিপোর্ট পর্যন্ত এক জায়গায়।"],
      en: ["Clinic management", "Clinics and diagnostic centres", "From the patient's serial number to the bill and the test report."],
      bnF: ["রোগীর তথ্য ও আগের ভিজিট", "ডাক্তারের সময়সূচি ও সিরিয়াল", "বিল, ছাড় ও বাকি", "টেস্ট ও রিপোর্ট", "ডাক্তার ও রেফারেলের হিসাব", "দিন শেষের রিপোর্ট"],
      enF: ["Patient details and past visits", "Doctors' schedules and serials", "Bills, discounts and dues", "Tests and reports", "Doctor and referral accounts", "End-of-day report"],
    }),
    custom({
      slug: "hrm", bn: ["এইচআরএম সফটওয়্যার", "অফিস, কারখানা ও এনজিও", "কর্মীর তথ্য, হাজিরা আর ছুটি, যেন কাউকে ফাইল খুঁজতে না হয়।"],
      en: ["HRM software", "Offices, factories and NGOs", "Employee records, attendance and leave, with no files to dig through."],
      bnF: ["কর্মীর তথ্য ও কাগজপত্র", "হাজিরা ও শিফট", "ছুটির আবেদন ও অনুমোদন", "নিয়োগ ও পদোন্নতির ইতিহাস", "কর্মীর নিজের লগইন"],
      enF: ["Employee details and documents", "Attendance and shifts", "Leave requests and approval", "Hiring and promotion history", "A login for each employee"],
    }),
    custom({
      slug: "payroll", bn: ["পেরোল সফটওয়্যার", "যেখানে মাস শেষে অনেকের বেতন হয়", "হাজিরা, ওভারটাইম আর কর্তন ধরে মাসের বেতন, সঙ্গে পে-স্লিপ।"],
      en: ["Payroll software", "Anyone paying many salaries a month", "Monthly pay worked out from attendance, overtime and deductions, with pay slips."],
      bnF: ["বেতন কাঠামো ও ভাতা", "ওভারটাইম ও কর্তন", "অগ্রিম ও লোন", "পে-স্লিপ", "ব্যাংকে পাঠানোর তালিকা"],
      enF: ["Pay structure and allowances", "Overtime and deductions", "Advances and loans", "Pay slips", "Payment list for the bank"],
    }),
    custom({
      slug: "crm", bn: ["সিআরএম সফটওয়্যার", "বিক্রয় দল ও সেবা প্রতিষ্ঠান", "কে কবে ফোন করেছিল, কার সঙ্গে আবার কথা বলতে হবে, কোনোটাই হারায় না।"],
      en: ["CRM software", "Sales teams and service companies", "Who called, when, and who needs a call back. Nothing slips."],
      bnF: ["কাস্টমারের তালিকা ও কথাবার্তার ইতিহাস", "ফলো-আপের তারিখ ও মনে করানো", "কোটেশন", "কর্মী অনুযায়ী কাজ ভাগ", "মাসের বিক্রির রিপোর্ট"],
      enF: ["Customer list and conversation history", "Follow-up dates and reminders", "Quotations", "Work shared out by employee", "Monthly sales report"],
    }),
    custom({
      slug: "travel-agency", bn: ["ট্রাভেল এজেন্সি সফটওয়্যার", "ট্রাভেল ও ট্যুর এজেন্সি", "টিকিট, ভিসা আর প্যাকেজের ফাইল, আর কার কাছে কত বাকি।"],
      en: ["Travel agency software", "Travel and tour agencies", "Ticket, visa and package files, and who still owes how much."],
      bnF: ["যাত্রীর তথ্য ও পাসপোর্টের মেয়াদ", "টিকিট ও ভিসার কাজের অবস্থা", "ট্যুর প্যাকেজ ও বুকিং", "যাত্রীর জমা ও বাকি", "এজেন্ট ও ভেন্ডরের হিসাব"],
      enF: ["Passenger details and passport expiry", "Ticket and visa progress", "Tour packages and bookings", "Passenger payments and dues", "Agent and vendor accounts"],
    }),
    {
      slug: "silicon", kind: "website", status: "live",
      demoUrl: "https://agency-project-ebon.vercel.app", image: "/work/silicon.webp",
      tech: "Next.js, TypeScript, Tailwind CSS",
      title: { bn: "Silicon, একটি এজেন্সির ওয়েবসাইট", en: "Silicon, an agency website" },
      audience: { bn: "ডিজিটাল এজেন্সি", en: "Digital agencies" },
      summary: {
        bn: "Figma ডিজাইন থেকে বানানো ওয়েবসাইট: সেবা, পোর্টফোলিও, ব্লগ আর দিন-রাতের দুই রূপ।",
        en: "A website built from a Figma design, with services, a portfolio, a blog, and light and dark themes.",
      },
      features: {
        bn: "Figma ডিজাইন মেনে বানানো\nদিন ও রাতের আলাদা রূপ\nপোর্টফোলিও ও ব্লগ\nমোবাইলেও মানানসই",
        en: "Built to match a Figma design\nLight and dark themes\nPortfolio and blog\nWorks well on phones",
      },
      body: {
        bn: "ডিজাইন হাতে থাকলে সেটাকে কীভাবে চালু ওয়েবসাইটে রূপ দিই, তার নমুনা। এটা একটা ডেমো প্রজেক্ট, কোনো ক্লায়েন্টের সাইট নয়।",
        en: "A sample of how we turn a finished design into a working website. This is a demo project, not a client's site.",
      },
    },
  ],
  service: [
    {
      slug: "custom-software",
      title: { bn: "নিজের মতো সফটওয়্যার", en: "Custom software" },
      summary: { bn: "আপনার কাজের নিয়ম মেনে বানানো সফটওয়্যার। যা লাগে শুধু সেটুকু, বাড়তি বোতাম নেই।", en: "Software shaped around how you already work. Only what you need, and no extra buttons." },
      features: { bn: "আপনার কাজ দেখে তালিকা তৈরি\nকর্মচারী অনুযায়ী আলাদা লগইন ও অনুমতি\nকম্পিউটার ও মোবাইল, দুটোতেই চলে\nখাতা বা Excel থেকে পুরনো তথ্য তোলা", en: "A written list based on how you work\nSeparate logins and permissions for staff\nRuns on computers and phones\nOld data moved in from paper or Excel" },
    },
    {
      slug: "business-website",
      title: { bn: "প্রতিষ্ঠানের ওয়েবসাইট", en: "Business websites" },
      summary: { bn: "স্কুল, ক্লিনিক, দোকান বা কোম্পানির ওয়েবসাইট, যার লেখা ও ছবি আপনি নিজেই বদলাতে পারবেন।", en: "A site for your school, clinic, shop or company, with text and pictures you can change yourself." },
      features: { bn: "বাংলা, ইংরেজি বা দুটোই\nনিজে বদলানোর অ্যাডমিন প্যানেল\nGoogle-এ খুঁজে পাওয়ার প্রস্তুতি\nধীর ইন্টারনেটেও দ্রুত খোলে", en: "In Bangla, English or both\nAn admin panel so you can edit it yourself\nSet up so Google can find it\nOpens quickly on slow internet" },
    },
    {
      slug: "online-shop",
      title: { bn: "অনলাইন দোকান", en: "Online shops" },
      summary: { bn: "Facebook পেজের অর্ডার ইনবক্সে না হারিয়ে নিজের ওয়েবসাইটে। ক্যাশ অন ডেলিভারিসহ।", en: "Take orders on your own website instead of losing them in a Facebook inbox. Cash on delivery included." },
      features: { bn: "পণ্য, স্টক ও অফার\nক্যাশ অন ডেলিভারি ও অনলাইন পেমেন্ট\nএলাকা ধরে ডেলিভারি চার্জ\nঅর্ডার ট্র্যাকিং", en: "Products, stock and offers\nCash on delivery and online payment\nDelivery charges by area\nOrder tracking" },
    },
    {
      slug: "payment-sms",
      title: { bn: "পেমেন্ট ও SMS যুক্ত করা", en: "Payments and SMS" },
      summary: { bn: "আপনার চলতি ওয়েবসাইট বা সফটওয়্যারে অনলাইন পেমেন্ট আর SMS জুড়ে দিই।", en: "We add online payment and SMS to the website or software you already have." },
      features: { bn: "SSLCommerz বা বিকাশে পেমেন্ট\nসোনালী ব্যাংক পেমেন্ট গেটওয়ে\nবাংলা SMS পাঠানো\nপেমেন্ট হলে নিজে থেকে রসিদ", en: "Payment by SSLCommerz or bKash\nSonali Bank payment gateway\nSMS in Bangla\nAutomatic receipts" },
    },
    {
      slug: "hosting-email",
      title: { bn: "ডোমেইন, হোস্টিং ও ইমেইল", en: "Domain, hosting and email" },
      summary: { bn: "নিজের নামে ঠিকানা, সাইট চালু রাখা আর info@ দিয়ে ইমেইল, পুরোটা সাজিয়ে দিই।", en: "Your own web address, a server that stays up, and email at info@yourname. All set up for you." },
      features: { bn: "ডোমেইন ও DNS\ncPanel বা VPS-এ চালু করা\nSSL ও নিয়মিত ব্যাকআপ\nপ্রতিষ্ঠানের নামে ইমেইল", en: "Domain and DNS\nSetup on cPanel or a VPS\nSSL and regular backups\nEmail in your company's name" },
    },
    {
      slug: "maintenance",
      title: { bn: "পুরনো সাইট ঠিক করা ও দেখাশোনা", en: "Fixing and looking after" },
      summary: { bn: "ধীর, পুরনো বা ভাঙা সাইট ঠিক করি, আর চালু থাকলে দেখে রাখি।", en: "We repair sites that are slow, old or broken, and look after the ones that work." },
      features: { bn: "সমস্যা খুঁজে ঠিক করা\nগতি বাড়ানো\nনতুন অংশ যোগ করা\nআপডেট ও ব্যাকআপ", en: "Finding and fixing faults\nMaking pages faster\nAdding new parts\nUpdates and backups" },
    },
  ],
  post: [
    {
      slug: "khata-theke-software", date: "2026-12-27", image: "",
      title: { bn: "খাতা থেকে সফটওয়্যারে যাওয়ার আগে পাঁচটি কাজ", en: "Five things to do before you move from paper to software" },
      summary: { bn: "সফটওয়্যার কেনার আগে একটু গুছিয়ে নিলে পরের ঝামেলা অনেক কমে।", en: "A little tidying before you buy saves a lot of trouble afterwards." },
      body: {
        bn: `অনেক প্রতিষ্ঠানে সফটওয়্যার কেনা হয়, তারপর কয়েক মাস পর সবাই আবার খাতায় ফিরে যান। দোষটা সবসময় সফটওয়্যারের নয়। শুরুটা গুছিয়ে না হলে ভালো সফটওয়্যারও কাজে লাগে না।

## ১. এখন কাজটা কীভাবে হয়, লিখে ফেলুন

কে টাকা নেন, কে খাতায় তোলেন, কে দিন শেষে মেলান। এক পাতাতেই হয়ে যায়। এই পাতাটা থাকলে যে কেউ দ্রুত বুঝবেন আপনার কী দরকার।

## ২. সবচেয়ে কষ্টের জায়গাটা বাছুন

সবকিছু একসঙ্গে বদলানোর চেষ্টা করবেন না। বাকির হিসাব মেলে না? রেজাল্ট বানাতে সপ্তাহ লাগে? সেখান থেকেই শুরু করুন।

## ৩. নাম আর নম্বরগুলো ঠিক করুন

একই মানুষ তিন খাতায় তিন বানানে থাকলে সফটওয়্যারেও তিনজন হয়ে যাবেন। তথ্য তোলার আগে নাম, ফোন নম্বর আর আইডি একবার মিলিয়ে নিন।

## ৪. একজনকে দায়িত্ব দিন

যিনি রোজ সফটওয়্যারটা চালাবেন, তাঁকে শুরু থেকেই সঙ্গে রাখুন। তাঁর প্রশ্নগুলোই আসল প্রশ্ন।

## ৫. কিছুদিন খাতাও রাখুন

প্রথম মাসটা খাতা আর সফটওয়্যার পাশাপাশি চালান। দুটোর হিসাব মিলে গেলে ভরসা তৈরি হয়, তখন খাতা বন্ধ করা সহজ।`,
        en: `Many businesses buy software and are back to paper a few months later. The software isn't always to blame. Without a tidy start, even good software goes unused.

## 1. Write down how the job is done now

Who takes the money, who writes it in the book, who checks it at the end of the day. One page is enough. Anyone who reads it will quickly see what you need.

## 2. Pick the part that hurts most

Don't try to change everything at once. Do the dues never add up? Do results take a week? Start there.

## 3. Clean up names and numbers

If one person is spelled three ways in three books, the software will have three people. Check names, phone numbers and IDs once before they go in.

## 4. Put one person in charge

Bring in whoever will use the software every day from the very start. Their questions are the ones that matter.

## 5. Keep the book for a while

Run paper and software side by side for the first month. Once the two agree, people trust it, and closing the book is easy.`,
      },
    },
    {
      slug: "software-kenar-age-proshno", date: "2026-12-26", image: "",
      title: { bn: "সফটওয়্যার কেনার আগে যে প্রশ্নগুলো করবেন", en: "Questions to ask before you buy software" },
      summary: { bn: "দাম ছাড়াও ছয়টা জিনিস জেনে নিন। যাঁর কাছ থেকেই কিনুন, প্রশ্নগুলো কাজে লাগবে।", en: "Six things to find out besides the price. They apply whoever you buy from." },
      body: {
        bn: `দাম সবাই জিজ্ঞেস করেন। নিচের প্রশ্নগুলো কম মানুষ করেন, অথচ পরে ঝামেলা হয় এগুলো নিয়েই।

- **আমার তথ্য কি আমি নামিয়ে নিতে পারব?** ভবিষ্যতে সফটওয়্যার বদলালে তথ্যগুলো Excel বা অন্য কোনোভাবে হাতে পাওয়া দরকার।
- **ব্যাকআপ কত দিন পরপর হয়, কোথায় থাকে?** একই সার্ভারে রাখা ব্যাকআপ সার্ভার নষ্ট হলে কাজে আসে না।
- **মাসিক বা বাৎসরিক খরচ কী কী?** হোস্টিং, ডোমেইন, SMS আর দেখাশোনা, প্রতিটা আলাদা করে জেনে নিন।
- **ডোমেইনটা কার নামে?** আপনার প্রতিষ্ঠানের ঠিকানা আপনার নিয়ন্ত্রণে থাকা উচিত।
- **সমস্যা হলে কাকে ফোন করব?** নাম আর নম্বর লিখে রাখুন।
- **কেনার আগে নিজে চালিয়ে দেখতে পারি?** ছবি বা ভিডিও নয়, চালু ডেমো চান, আর আপনার রোজকার একটা কাজ সেখানে করে দেখুন।`,
        en: `Everyone asks the price. Fewer people ask these, and they are where trouble starts later.

- **Can I download my own data?** If you change software one day, you need your records in Excel or some other form you can use.
- **How often are backups made, and where are they kept?** A backup on the same server is no help when that server fails.
- **What will I pay each month or year?** Ask about hosting, domain, SMS and upkeep separately.
- **Whose name is the domain in?** Your organisation's address should be under your control.
- **Who do I call when something breaks?** Write down the name and number.
- **Can I try it before I buy?** Ask for a working demo rather than pictures or a video, and do one of your everyday jobs in it.`,
      },
    },
  ],
  faq: [
    {
      slug: "price",
      question: { bn: "খরচ কত পড়বে?", en: "How much will it cost?" },
      answer: { bn: "কাজের ওপর নির্ভর করে, তাই আগে শুনতে হয়। কী কী লাগবে সেটা ঠিক হলে লিখিত দাম জানাই, হোস্টিং আর ডোমেইনের খরচ আলাদা করে দেখাই।", en: "It depends on the work, so we listen first. Once we agree what you need, you get a written price, with hosting and domain costs shown separately." },
    },
    {
      slug: "no-computer",
      question: { bn: "আমরা কম্পিউটার তেমন পারি না। চালাতে পারব?", en: "We aren't good with computers. Can we use it?" },
      answer: { bn: "যিনি ফোনে Facebook চালাতে পারেন, তিনি এটাও পারবেন। সফটওয়্যার বাংলায় হয়, আর চালু করার সময় আমরা দেখিয়ে দিই।", en: "If you can use Facebook on a phone, you can use this. The software can be in Bangla, and we show your staff how it works when it goes live." },
    },
    {
      slug: "old-data",
      question: { bn: "পুরনো খাতা বা Excel-এর তথ্যের কী হবে?", en: "What happens to our old books and Excel files?" },
      answer: { bn: "Excel ফাইল থেকে তথ্য তুলে দেওয়া যায়। খাতা থেকে তুলতে হলে আগে কোন তথ্যগুলো দরকার সেটা ঠিক করি।", en: "Data can be brought in from Excel files. For paper books, we first decide which records are worth moving." },
    },
    {
      slug: "support",
      question: { bn: "চালু হওয়ার পর সমস্যা হলে?", en: "What if something goes wrong after launch?" },
      answer: { bn: "চালু হওয়ার পর এক মাস সাপোর্ট ফ্রি। এর মধ্যে কোনো ভুল ধরা পড়লে ঠিক করে দিই, চালাতে গিয়ে আটকালে দেখিয়ে দিই। নতুন কিছু যোগ করতে চাইলে তার দাম আলাদা, আগেই জানাই।", en: "Support is free for one month after launch. In that time we fix any faults and help your staff when they get stuck. New features are priced separately, and we tell you the price first." },
    },
    {
      slug: "outside-jamalpur",
      question: { bn: "জামালপুরের বাইরে কাজ করেন?", en: "Do you work outside Jamalpur?" },
      answer: { bn: "হ্যাঁ। ফোন, WhatsApp আর অনলাইন মিটিংয়ে সারা দেশের কাজ করা যায়। দেশের বাইরের কাজও নিই।", en: "Yes. Phone, WhatsApp and online meetings are enough to work anywhere in Bangladesh, and we take on clients abroad too." },
    },
  ],
  testimonial: [],
};

export const SEED_SETTINGS: Settings = {
  heroTitle: { bn: "খাতায় যে কাজ করেন, সেটাই সফটওয়্যারে", en: "The work in your register books, done by software" },
  heroText: {
    bn: "Diverce IT জামালপুরের একটি ওয়েব ডেভেলপমেন্ট এজেন্সি। স্কুল, দোকান, ক্লিনিক আর অফিসের জন্য ওয়েবসাইট ও সফটওয়্যার বানাই।",
    en: "Diverce IT is a web development agency in Jamalpur, Bangladesh. We build websites and software for schools, shops, clinics and offices.",
  },
  about: {
    bn: `Diverce IT শুরু হয় ২০২৩ সালের মার্চে, জামালপুরে। প্রতিষ্ঠাতা মোহাম্মদ আমিনুল ইসলাম নিজে একজন ফুল-স্ট্যাক ডেভেলপার। আপনি যাঁর সঙ্গে কথা বলবেন, কোডও তিনিই লেখেন।

আমরা দেখেছি, দেশের অনেক স্কুল আর দোকান এখনো খাতায় চলে, আর খাতাটা খারাপ জিনিস নয়। সবাই ওটা বোঝেন। সমস্যা হয় যখন হিসাব মেলে না, পাতা হারায়, বা একজন ছুটিতে গেলে আর কেউ কিছু খুঁজে পান না।

তাই আমরা খাতার চেনা নিয়মটা রেখেই সফটওয়্যার বানাই। ভাষা বাংলা, শব্দগুলো আপনার চেনা, আর কাজ চলে মোবাইলেও।`,
    en: `Diverce IT started in Jamalpur in March 2023. Its founder, Mohammad Aminul Islam, is a full-stack developer. The person you talk to is the person who writes the code.

Many schools and shops in Bangladesh still run on register books, and the book isn't a bad thing. Everyone understands it. The trouble starts when the sums don't match, a page goes missing, or one person is on leave and nobody else can find anything.

So we build software that keeps the familiar order of the book. It speaks Bangla, it uses words you already know, and it works on a phone.`,
  },
  phone: "01740855599",
  whatsapp: "01740855599",
  email: "info@diverceit.com",
  address: { bn: "জামালপুর সদর, জামালপুর", en: "Jamalpur Sadar, Jamalpur, Bangladesh" },
  payInfo: { bn: "", en: "" },
  facebook: "", linkedin: "https://www.linkedin.com/in/aminulsdev", youtube: "", notifyEmail: "",
};
