# Diverce IT ওয়েবসাইট

`diverceit.com`-এর কোড: বাংলা-ইংরেজি পাবলিক সাইট আর `/admin` প্যানেল। Next.js 16, TypeScript, Tailwind CSS 4, SQLite।

## নিজের কম্পিউটারে চালানো

Node.js 22.13 বা নতুন লাগবে (`node -v`)। আলাদা কোনো ডেটাবেস বসাতে হয় না।

```bash
npm install
npm run dev
```

1. http://localhost:3000 খুলুন। প্রথমবার খুললেই `data/` ফোল্ডারে ডেটাবেস তৈরি হয়।
2. আরেকটা টার্মিনালে `npm run admin -- you@example.com` চালিয়ে পাসওয়ার্ড নিন।
3. http://localhost:3000/admin-এ লগইন করুন।

## কোথায় কী

| কী বদলাতে চান | কোথায় |
|---|---|
| সফটওয়্যার, সেবা, ব্লগ, প্রশ্নোত্তর, মতামত, ফোন, শিরোনাম | `/admin` |
| মেনু, বোতাম, ফর্মের লেখা, কাজের চার ধাপ | `src/content/ui.ts` |
| হোম পাতার খাতার নমুনা | `src/content/ledger.ts` |
| রং ও ফন্ট | `src/app/globals.css` |
| অ্যাডমিন ফর্মের ঘর | `src/lib/schema.ts` (এক লাইন যোগ করলেই ঘর তৈরি) |

`src/content/seed.ts` শুধু প্রথমবার ডেটাবেস তৈরির সময় পড়া হয়। পরে ওখানে বদলালে সাইটে কিছু হয় না।

## কমান্ড

| কমান্ড | কাজ |
|---|---|
| `npm run dev` | নিজের কম্পিউটারে চালানো |
| `npm run typecheck` | টাইপের ভুল খোঁজা |
| `npm run build` | চালু করার মতো করে তৈরি |
| `npm run admin -- ইমেইল` | অ্যাডমিন বানানো বা নতুন পাসওয়ার্ড |
| `bash scripts/backup.sh` | ব্যাকআপ (শুধু VPS-এ) |
| `bash scripts/restore.sh --check ফাইল` | ব্যাকআপ ঠিক আছে কি না দেখা (শুধু VPS-এ) |

ডেটাবেসে বদল এলে (নতুন কোড আনার পর) `npm run dev` বন্ধ করে আবার চালান।

## ডকুমেন্ট

| ফাইল | কী আছে |
|---|---|
| [docs/01-PRD.md](docs/01-PRD.md) | লক্ষ্য, কী কী থাকবে, নিয়ম ও সিদ্ধান্ত |
| [docs/02-database.md](docs/02-database.md) | টেবিল, ঘর, বদলানোর নিয়ম |
| [docs/03-routes.md](docs/03-routes.md) | পাতা, অ্যাকশন, API |
| [docs/04-task.md](docs/04-task.md) | কাজের তালিকা ও অগ্রগতি |
| [docs/deploy.md](docs/deploy.md) | VPS-এ চালু করা, ব্যাকআপ, সমস্যার সমাধান |
| [docs/payment-gateway.md](docs/payment-gateway.md) | অনলাইন পেমেন্টের পরিকল্পনা |
| [CLAUDE.md](CLAUDE.md) | Claude Code-এর জন্য প্রজেক্টের নিয়ম |

`data/` আর `.env` কখনো GitHub-এ তুলবেন না: ওখানে কাস্টমারের তথ্য ও গোপন কী থাকে।
