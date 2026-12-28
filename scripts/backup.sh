#!/usr/bin/env bash
# ডেটাবেস আর আপলোড করা ছবির ব্যাকআপ /opt/backups-এ। শেষ ১৪ দিনেরগুলো থাকে।
set -euo pipefail
cd "$(dirname "$0")/.."
dir="${BACKUP_DIR:-/opt/backups}"
mkdir -p "$dir"
out="$dir/diverceit-web-$(date +%Y%m%d-%H%M).tar.gz"
docker compose exec -T diverceit-web node scripts/backup.mjs
docker compose exec -T diverceit-web tar -C /app/data -cz backup/site.db uploads > "$out.part"
mv "$out.part" "$out"
find "$dir" -name 'diverceit-web-*.tar.gz' -mtime +14 -delete
echo "ব্যাকআপ: $out ($(du -h "$out" | cut -f1))"
