#!/usr/bin/env bash
# ব্যাকআপ যাচাই করা বা ফেরানো। VPS-এর .tar.gz আর বাইরে থেকে নামানো .tar.gz.enc, দুটোই চলে।
#   bash scripts/restore.sh --check ফাইল    শুধু খুলে দেখে, সাইটে কিছু বদলায় না
#   bash scripts/restore.sh ফাইল            সাইটের সব তথ্য ব্যাকআপের সময়ে ফিরিয়ে নেয়
set -euo pipefail
umask 077
check=""
if [ "${1:-}" = "--check" ]; then check=1; shift; fi
[ -f "${1:-}" ] || { echo "ফাইলের নাম দিন: bash scripts/restore.sh [--check] /opt/backups/diverceit-web-....tar.gz" >&2; exit 1; }
file="$(realpath "$1")"
cd "$(dirname "$0")/.."
school="${SCHOOL_DIR:-/opt/school-management}"
plain="$(mktemp)"
trap 'rm -f "$plain"' EXIT

if [[ "$file" == *.enc ]]; then
  pass="$({ grep -E '^BACKUP_PASSPHRASE=' "$school/.env" 2>/dev/null || true; } | tail -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')"
  [ -n "$pass" ] || read -rsp "BACKUP_PASSPHRASE: " pass
  PASS="$pass" openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:PASS -in "$file" -out "$plain" 2>/dev/null \
    || { echo "✗ খোলা গেল না: BACKUP_PASSPHRASE আলাদা, বা ফাইলটা নষ্ট" >&2; exit 1; }
else
  cp "$file" "$plain"
fi

docker compose run --rm --no-deps -T diverceit-web sh -c 'mkdir /tmp/r && tar -C /tmp/r -xz && node -e "
  const db = new (require(\"node:sqlite\").DatabaseSync)(\"/tmp/r/backup/site.db\", { readOnly: true });
  const ok = Object.values(db.prepare(\"PRAGMA integrity_check\").get())[0];
  if (ok !== \"ok\") throw new Error(ok);
  for (const { name } of db.prepare(\"SELECT name FROM sqlite_master WHERE type = \x27table\x27 ORDER BY name\").all())
    console.log(\"  \" + name + \": \" + db.prepare(\"SELECT count(*) n FROM \" + name).get().n);
  console.log(\"  ছবি: \" + require(\"node:fs\").readdirSync(\"/tmp/r/uploads\").length);
"' < "$plain" || { echo "✗ ব্যাকআপটা ঠিক নেই" >&2; exit 1; }
echo "✓ ব্যাকআপ ঠিক আছে: $(basename "$file")"
[ -z "$check" ] || exit 0

echo "সাইটের এখনকার সব লেখা, মেসেজ, ক্লায়েন্ট ও ছবি মুছে এই ব্যাকআপেরগুলো বসবে।"
read -rp "এগোতে RESTORE লিখুন: " answer
[ "$answer" = "RESTORE" ] || { echo "কিছু বদলায়নি।"; exit 1; }
bash scripts/backup.sh || { read -rp "এখনকার অবস্থার ব্যাকআপ পুরোপুরি হয়নি। তবু এগোবেন? (yes): " a; [ "$a" = "yes" ] || exit 1; }
docker compose stop
docker compose run --rm --no-deps -T diverceit-web sh -c \
  'cd data && rm -rf site.db site.db-wal site.db-shm uploads && tar -xz && mv backup/site.db site.db' < "$plain"
docker compose up -d
echo "✓ ফেরানো শেষ। সাইট খুলে দেখুন। SMTP কাজ না করলে ড্যাশবোর্ডে ইমেইলের পাসওয়ার্ড আবার দিন।"
