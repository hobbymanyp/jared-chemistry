#!/usr/bin/env bash
# Gives every script and stylesheet a new ?v= tag so phones and browsers fetch the new files
# right after an update instead of using old cached copies. Run before committing a release.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
V="$(date +%Y%m%d%H%M)"
for page in index.html games.html course.html; do
  sed -i.bak -E "s/\?v=[0-9]+/?v=$V/g; s/window\.APP_VERSION = \"[0-9]+\"/window.APP_VERSION = \"$V\"/" "$ROOT/$page"
  rm -f "$ROOT/$page.bak"
done
echo "Version is now $V"
