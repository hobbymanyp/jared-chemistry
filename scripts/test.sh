#!/usr/bin/env bash
# Runs the data checks (Python) and the logic tests (headless Chrome). Exits non-zero on failure.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

if [ -z "${CHROME:-}" ]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome google-chrome-stable chromium chromium-browser; do
    if [ -x "$c" ] || command -v "$c" >/dev/null 2>&1; then CHROME="$c"; break; fi
  done
fi
[ -n "${CHROME:-}" ] || { echo "Chrome not found; set CHROME=/path/to/chrome"; exit 1; }

echo "== Data checks"
DATA_OK=0
python3 "$ROOT/tests/check_data.py" || DATA_OK=1

echo "== Logic tests (headless Chrome)"
OUT="$("$CHROME" --headless=new --disable-gpu --no-sandbox --virtual-time-budget=5000 \
  --dump-dom "file://$ROOT/tests/index.html" 2>/dev/null)"
RESULT="$(printf '%s' "$OUT" | perl -0ne 'if (/<pre id="results">(.*?)<\/pre>/s) { $r = $1; $r =~ s/&gt;/>/g; $r =~ s/&lt;/</g; $r =~ s/&amp;/&/g; print $r }')"
echo "$RESULT"
LOGIC_OK=0
printf '%s' "$RESULT" | grep -q "ALL TESTS PASSED" || LOGIC_OK=1
echo "== Tap check (language buttons can be tapped on both pages)"
TAP="$("$CHROME" --headless=new --disable-gpu --no-sandbox --allow-file-access-from-files --virtual-time-budget=8000 --window-size=1300,900 \
  --dump-dom "file://$ROOT/tests/tap-check.html" 2>/dev/null | perl -0ne 'print $1 if /<pre id="results">(.*?)<\/pre>/s')"
echo "$TAP"
TAP_OK=0
printf '%s' "$TAP" | grep -q "TAP CHECK PASSED" || TAP_OK=1
[ "$DATA_OK" = 0 ] && [ "$LOGIC_OK" = 0 ] && [ "$TAP_OK" = 0 ] && echo "== Everything passed" || { echo "== Some checks failed"; exit 1; }
