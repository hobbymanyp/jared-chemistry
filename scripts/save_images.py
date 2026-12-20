#!/usr/bin/env python3
"""Saves a copy of every picture in js/data/images.js into assets/pics/, so the site never depends on
Wikimedia answering a phone in time. Each image gets a "local" path; "src" stays the Wikimedia address
(the page falls back to it, and then to a drawn picture, if a copy is missing).

Run after scripts/fetch_images.py:  python3 scripts/save_images.py   (needs internet the first time;
files already saved are skipped, and copies no longer used are deleted)
"""
import hashlib
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "js" / "data" / "images.js"
OUT = ROOT / "assets" / "pics"
UA = "ElementPartyImageFetcher/1.0 (educational static site)"


def local_name(src):
    """Short, stable file name: a hash of the address plus the original extension."""
    path = urllib.parse.urlparse(src).path
    ext = Path(path).suffix.lower()
    if ext not in (".jpg", ".jpeg", ".png", ".gif", ".webp"):
        ext = ".jpg"
    return hashlib.sha1(src.encode("utf-8")).hexdigest()[:16] + ext


def download(src, dest):
    for attempt in range(6):
        try:
            req = urllib.request.Request(src, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                body = r.read()
            if len(body) < 200:
                raise ValueError("file too small")
            dest.write_bytes(body)
            return
        except Exception as err:  # rate limit or hiccup: back off and retry
            if attempt == 5:
                raise
            wait = 5 * (attempt + 1)
            retry_after = getattr(err, "headers", None) and err.headers.get("Retry-After")
            if retry_after and retry_after.isdigit():
                wait = max(wait, int(retry_after))
            print(f"  retry in {wait}s ({err})")
            time.sleep(wait)


def main():
    text = DATA.read_text(encoding="utf-8")
    head = text[:text.index("{")]
    images = json.loads(text[text.index("{"):text.rindex("}") + 1])
    OUT.mkdir(parents=True, exist_ok=True)

    every = []
    for entry in images.values():
        for kind in ("photo", "thing"):
            if kind in entry:
                every.append(entry[kind])
        every.extend(entry.get("people", []))

    used, fetched = set(), 0
    for img in every:
        name = local_name(img["src"])
        dest = OUT / name
        if not dest.exists():
            download(img["src"], dest)
            fetched += 1
            time.sleep(0.5)
        img["local"] = "assets/pics/" + name
        used.add(name)
    for old in OUT.iterdir():
        if old.name not in used:
            old.unlink()

    DATA.write_text(head + json.dumps(images, ensure_ascii=False, indent=0) + ";\n", encoding="utf-8")
    size = sum(f.stat().st_size for f in OUT.iterdir()) / 1e6
    print(f"{len(used)} pictures in assets/pics ({fetched} downloaded now, {size:.1f} MB)")


if __name__ == "__main__":
    main()
