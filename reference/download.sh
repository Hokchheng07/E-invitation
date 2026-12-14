#!/usr/bin/env bash
# Downloads the couple's photos and the reference template art listed in assets.csv.
# Run on a machine that can reach supabase.co and khinvite.com:  bash download.sh
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p couple couple-private template
tail -n +2 assets.csv | while IFS=, read -r cat file url size notes; do
  case "$url" in http*) ;; *) continue;; esac
  case "$cat" in couple|couple-private|template) ;; *) continue;; esac
  echo "-> $cat/$file"; curl -fsSL "$url" -o "$cat/$file" || echo "   failed: $url"
done
echo done
