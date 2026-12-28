#!/usr/bin/env bash
# ডেটাবেস আর আপলোড করা ছবির ব্যাকআপ: /opt/backups-এ শেষ ১৪ দিনের, আর এনক্রিপ্ট করা একটা কপি VPS-এর বাইরে।
# প্রতি রাতে root-এর crontab থেকে চলে (docs/deploy.md, ধাপ ৫)।
#
# বাইরের কপি যায় স্কুল ম্যানেজমেন্টের ব্যাকআপের জায়গাতেই, তার .env-এর BACKUP_S3_* আর
# BACKUP_PASSPHRASE দিয়ে, স্কুলের নিজের আপলোড স্ক্রিপ্টে। তাই এখানে আলাদা কোনো চাবি নেই।
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
dir="${BACKUP_DIR:-/opt/backups}"
school="${SCHOOL_DIR:-/opt/school-management}"
name="diverceit-web-$(date +%Y%m%d-%H%M).tar.gz"
mkdir -p "$dir"
work="$(mktemp -d)"
trap 'rm -rf "$work" "$dir/$name.part"' EXIT

docker compose exec -T diverceit-web node scripts/backup.mjs
docker compose exec -T diverceit-web tar -C /app/data -cz backup/site.db uploads > "$dir/$name.part"
gzip -t "$dir/$name.part"
mv "$dir/$name.part" "$dir/$name"
echo "$(date '+%F %T') ব্যাকআপ: $dir/$name ($(du -h "$dir/$name" | cut -f1))"
find "$dir" -maxdepth 1 -name 'diverceit-web-*.tar.gz' -mtime +14 -delete

school_env() { { grep -E "^$1=" "$school/.env" 2>/dev/null || true; } | tail -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }
pass="$(school_env BACKUP_PASSPHRASE)"
if [ -z "$(school_env BACKUP_S3_BUCKET)" ] || [ -z "$pass" ]; then
  # কাস্টমারের তথ্য এনক্রিপ্ট না করে বাইরে পাঠানো হয় না
  echo "✗ বাইরে কপি যায়নি: $school/.env-এ BACKUP_S3_BUCKET বা BACKUP_PASSPHRASE নেই" >&2
  exit 1
fi
PASS="$pass" openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:PASS -in "$dir/$name" -out "$work/$name.enc"
cd "$school"
if ! docker compose run --rm --no-deps -T -v "$work:/upload:ro" -v "$PWD/scripts:/app/scripts:ro" -v "$PWD/src:/app/src:ro" \
  migrate node --import tsx scripts/backup-upload.ts "/upload/$name.enc" < /dev/null; then
  echo "✗ বাইরে কপি যায়নি। VPS-এর কপিটা ঠিক আছে।" >&2
  exit 1
fi
