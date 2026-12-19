#!/usr/bin/env bash
# Takes headless-Chrome screenshots at laptop, tablet and phone sizes into screenshots/ (git-ignored).
# Usage: bash scripts/screenshot.sh [page-url-suffix]   e.g. "#" or "?x"
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
URL="${URL:-file://$ROOT/index.html}"
mkdir -p "$ROOT/screenshots"
for size in "laptop 1440,900" "tablet 1024,768" "phone 390,844"; do
  set -- $size
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=4000 \
    --window-size="$2" --screenshot="$ROOT/screenshots/$1.png" "$URL" >/dev/null 2>&1
  echo "screenshots/$1.png"
done
