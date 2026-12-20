#!/usr/bin/env python3
"""Renders assets/social-card.png (1200x630), the picture shown when the site's link is shared,
and assets/icon-180.png, the iPhone home-screen icon.
It reuses the banner artwork from index.html, so run it again after changing the banner."""
import os
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")

html = (ROOT / "index.html").read_text(encoding="utf-8")
start = html.index('<svg class="banner-art"')
art = html[start:html.index("</svg>", start) + len("</svg>")]

page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&display=swap">
<link rel="stylesheet" href="{(ROOT / 'css' / 'styles.css').as_uri()}">
<style>
  html, body {{ margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #17215C; }}
  .card {{ position: absolute; inset: 0; margin: 0; width: auto; max-width: none; border-radius: 0; min-height: 0;
          grid-template-columns: 500px 1fr; padding: 0 30px 0 70px; box-shadow: none; }}
  .card h1 {{ font-size: 104px; max-width: 6ch; }}
  .card .maker {{ font-size: 22px; margin-top: 26px; }}
  .card .tagline {{ font-size: 25px; margin-top: 22px; }}
  .card .banner-art {{ max-height: none; }}
</style></head><body>
<header class="banner card"><div class="banner-text"><h1>Element Explorers</h1>
<span class="maker">Built by Jared Yue</span>
<p class="tagline">All 118 elements with fun facts, photos, lessons and quizzes.</p></div>
{art}</header></body></html>"""

with tempfile.TemporaryDirectory() as tmp:
    src = Path(tmp) / "card.html"
    src.write_text(page, encoding="utf-8")
    out = ROOT / "assets" / "social-card.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                    "--virtual-time-budget=5000", "--window-size=1200,630", f"--screenshot={out}", src.as_uri()],
                   check=True, capture_output=True)
    icon = Path(tmp) / "icon.html"
    icon.write_text("""<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@700&family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap">
<style>html,body{margin:0;width:540px;height:540px;background:#17215C}
.t{position:absolute;inset:54px;border-radius:78px;background:#FFE38A;display:flex;align-items:center;justify-content:center;
font:800 222px 'Bricolage Grotesque',sans-serif;color:#17215C;letter-spacing:-6px;box-shadow:0 24px 0 rgba(0,0,0,.3)}
.n{position:absolute;top:36px;left:48px;font:700 60px 'Atkinson Hyperlegible',sans-serif}</style></head>
<body><div class="t"><span class="n">118</span>EE</div></body></html>""", encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=4000",
                    "--window-size=540,540", f"--screenshot={ROOT / 'assets' / 'icon-180.png'}", icon.as_uri()],
                   check=True, capture_output=True)
    # Headless Chrome won't draw windows narrower than ~500px, so draw at 3x and shrink (macOS sips).
    subprocess.run(["sips", "-z", "180", "180", str(ROOT / "assets" / "icon-180.png")], check=True, capture_output=True)
print("Wrote assets/social-card.png and assets/icon-180.png")
