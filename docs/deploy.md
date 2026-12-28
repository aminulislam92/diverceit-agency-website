# VPS-এ চালু করা

> সম্পর্কিত: [02-database.md](02-database.md) · [04-task.md](04-task.md)

সাইটটা স্কুল ম্যানেজমেন্টের VPS-এই চলে, আলাদা একটা Docker কনটেইনারে (মেমরি লাগে ~৫০ MB)। SSL আর ডোমেইন সামলায় স্কুলের Caddy, যেটা আগে থেকেই চালু।

> এখন `diverceit.com` খুললে `edu.diverceit.com`-এ চলে যায়। ধাপ ৪-এ সেই নিয়মটাই বদলাতে হবে।

```text
ভিজিটর → Caddy (school-management, পোর্ট 80/443)
            ├─ diverceit.com                 → diverceit-web:3000  (এই প্রজেক্ট, SQLite)
            └─ edu.diverceit.com ও স্কুলগুলো → স্কুলের অ্যাপ        (MySQL)
```

**শুরুর আগে মিলিয়ে নিন**
- [ ] VPS-এ SSH দিয়ে ঢুকতে পারেন, স্কুলের সাইট ঠিক চলছে
- [ ] `diverceit.com` ও `www.diverceit.com`-এর DNS এই VPS-এ (২৭ ডিসেম্বর ২০২৬-এ দুটোই স্কুলের Caddy থেকে উত্তর দিয়েছে)
- [ ] স্কুলের একটা নতুন ব্যাকআপ নেওয়া আছে

## ১. GitHub-এ তোলা (নিজের কম্পিউটারে, একবার)

GitHub-এ `diverceit-agency-website` নামে একটা খালি private repo খুলুন, তারপর:

```bash
cd D:\vs-code-project\diverceit-agency-website
git init -b main
git add .
git commit -m "Diverce IT website"
git remote add origin https://github.com/aminulislam92/diverceit-agency-website.git
git push -u origin main
```

## ২. VPS-এ আনা

```bash
cd /opt
git clone <repo-র ঠিকানা> diverceit-agency-website
cd diverceit-agency-website
cp .env.example .env
docker network ls          # স্কুলের নেটওয়ার্ক, সাধারণত school-management_default
nano .env                  # নাম আলাদা হলে SCHOOL_NETWORK বদলান; ইমেইল চাইলে SMTP_* দিন
```

### `.env`-এর ঘর

| নাম | কী | লাগবেই? |
|---|---|---|
| `SITE_URL` | সাইটের ঠিকানা, শেষে `/` ছাড়া | হ্যাঁ |
| `DATA_DIR` | তথ্যের ফোল্ডার; Docker-এ সবসময় `/app/data` | না |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | নতুন মেসেজের ইমেইল | না |
| `SCHOOL_NETWORK` | স্কুলের Docker নেটওয়ার্ক | নাম আলাদা হলে |

`.env` কখনো GitHub-এ তুলবেন না (`.gitignore`-এ আছে)।

## ৩. চালু করা ও অ্যাডমিন বানানো

```bash
docker compose up -d --build
docker compose ps          # "healthy" দেখা পর্যন্ত মিনিটখানেক
docker compose exec diverceit-web node scripts/admin.mjs আপনার@ইমেইল
```

শেষ কমান্ডটা একটা পাসওয়ার্ড দেখাবে। কপি করে রাখুন। পাসওয়ার্ড ভুলে গেলেও এই একই কমান্ড।

## ৪. ডোমেইন ঘোরানো

```bash
cd /opt/school-management
cp deploy/Caddyfile /root/Caddyfile.backup
grep -n "diverceit" deploy/Caddyfile
```

- `diverceit.com { ... redir https://edu.diverceit.com ... }` ধরনের একটা অংশ পাওয়ার কথা। **শুধু সেই অংশটা** মুছে সেখানে এই প্রজেক্টের `deploy/diverceit.caddy`-এর লেখাটা বসান।
- `edu.diverceit.com`-এর কোনো অংশে হাত দেবেন না।
- কিছু না পেলে redirect অন্য কোথাও আছে (যেমন Caddyfile-এর আলাদা কোনো কপি)। তখন এগোবেন না, আগে সেটা খুঁজুন: `docker compose exec caddy cat /etc/caddy/Caddyfile`।

চালু করার আগে যাচাই করুন, কারণ Caddyfile-এ ভুল থাকলে স্কুলের সাইটগুলোও বন্ধ হয়ে যাবে:

```bash
docker run --rm -e ACME_EMAIL=test@example.com -v ./deploy/Caddyfile:/etc/caddy/Caddyfile:ro caddy:2 \
  caddy validate --config /etc/caddy/Caddyfile
```

`Valid configuration` দেখালে:

```bash
docker compose restart caddy
```

তারপর `https://diverceit.com`, `https://edu.diverceit.com` আর একটা স্কুলের ঠিকানা, তিনটাই খুলে দেখুন।

**সমস্যা হলে আগের অবস্থায় ফেরা:**

```bash
cp /root/Caddyfile.backup deploy/Caddyfile && docker compose restart caddy
```

## ৫. প্রতিদিনের ব্যাকআপ

```bash
bash /opt/diverceit-agency-website/scripts/backup.sh
(crontab -l 2>/dev/null; echo '45 2 * * * bash /opt/diverceit-agency-website/scripts/backup.sh >> /var/log/diverceit-backup.log 2>&1') | crontab -
```

ব্যাকআপ থাকে `/opt/backups`-এ। মাঝে মাঝে একটা কপি সার্ভারের বাইরে নামিয়ে রাখুন।

ফেরত আনতে:

```bash
cd /opt/diverceit-agency-website
docker compose stop
docker compose run --rm -T diverceit-web sh -c 'rm -f data/site.db data/site.db-*; tar -C data -xz && mv data/backup/site.db data/site.db' < /opt/backups/ফাইলের-নাম.tar.gz
docker compose up -d
```

## নতুন ভার্সন

```bash
cd /opt/diverceit-agency-website && git pull && docker compose up -d --build
```

লেখা, ছবি আর মেসেজ আলাদা volume-এ থাকে, তাই নতুন ভার্সনে কিছু হারায় না। ডেটাবেসে নতুন কলাম লাগলে সাইট চালু হওয়ার সময় নিজেই যোগ হয়। আপডেটের আগে `bash scripts/backup.sh` চালিয়ে নিন।

`docker compose down -v` আর `docker volume prune` চালাবেন না, ওগুলো ডেটা মুছে দেয়।

## নতুন মেসেজের ইমেইল

`.env`-এ cPanel-এর ইমেইলের তথ্য দিন (cPanel → Email Accounts → Connect Devices), তারপর `docker compose up -d`:

```
SMTP_HOST="cPanel-এ দেখানো Outgoing Server"
SMTP_PORT="465"
SMTP_USER="info@diverceit.com"
SMTP_PASSWORD="ওই ইমেইলের পাসওয়ার্ড"
```

তারপর `/admin/settings`-এর নিচে "পরীক্ষামূলক ইমেইল পাঠান" চেপে দেখুন। সমস্যা হলে কারণটা ওখানেই লেখা আসে।

এই একই SMTP দিয়ে লগইন ইমেইল বদলের কোড আর "পাসওয়ার্ড ভুলে গেছেন?" চলে। SMTP না থাকলে লগইন পাতায় ওই লিংক দেখায় না, তখন ধাপ ৩-এর `admin.mjs` কমান্ডই ভরসা।

না দিলেও মেসেজ হারায় না, `/admin/messages`-এ জমা হয়।

## সমস্যা হলে

| কী দেখছেন | কী করবেন |
|---|---|
| `network school-management_default … could not be found` | `docker network ls` দেখে `.env`-এ `SCHOOL_NETWORK` ঠিক করুন |
| `diverceit.com`-এ 502 | `docker compose ps`; `healthy` না হলে `docker compose logs --tail 50 diverceit-web` |
| এখনো `edu.diverceit.com`-এ চলে যায় | ব্রাউজারের private window-তে দেখুন; তবু গেলে ধাপ ৪-এর redirect রয়ে গেছে |
| SSL-এর সতর্কতা | `cd /opt/school-management && docker compose logs --tail 50 caddy`; DNS এই VPS-এ কি না দেখুন |
| build মাঝপথে `Killed` | মেমরি কম; `free -h` দেখুন, দরকারে swap যোগ করে আবার চালান |
| অ্যাডমিনে লগইন হয় না | ধাপ ৩-এর `admin.mjs` কমান্ডে নতুন পাসওয়ার্ড নিন |
| মেসেজ আসে, ইমেইল আসে না | `docker compose logs diverceit-web`-এ "Email failed" খুঁজুন; SMTP-র তথ্য মেলান |

GitHub-এ push করলে `.github/workflows/ci.yml` টাইপ চেক ও build করে দেখে। VPS-এ নিজে থেকে বসায় না, ওটা হাতে করতে হয়।
