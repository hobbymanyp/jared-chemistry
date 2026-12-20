#!/usr/bin/env python3
"""Turns scripts/image-picks.json into js/data/images.js using freely licensed Wikimedia images.

For each element it finds:
  photo  - the lead image of the element's own Wikipedia article (or the `photo` override)
  thing  - the first `things` article that has a free, non-SVG lead image
  people - the lead image of each discoverer's article (people without one are skipped)

Run:  python3 scripts/fetch_images.py      (needs internet; takes about a minute)
"""
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://en.wikipedia.org/w/api.php"
UA = "ElementPartyImageFetcher/1.0 (educational static site)"
PHOTO_WIDTH, PERSON_WIDTH = 500, 250


def api(params):
    params = dict(params, format="json", formatversion="2")
    url = API + "?" + urllib.parse.urlencode(params)
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as err:  # network hiccup or rate limit: back off and retry
            if attempt == 5:
                raise
            wait = 5 * (attempt + 1)
            retry_after = getattr(err, "headers", None) and err.headers.get("Retry-After")
            if retry_after and retry_after.isdigit():
                wait = max(wait, int(retry_after))
            print(f"  {err}; waiting {wait}s", file=sys.stderr)
            time.sleep(wait)


def chunks(items, n=20):
    items = list(items)
    for i in range(0, len(items), n):
        yield items[i:i + n]


def lead_images(titles):
    """Maps each requested article title to its free lead image file name (or None)."""
    found = {}
    for batch in chunks(sorted(set(titles))):
        data = api({"action": "query", "redirects": 1, "prop": "pageimages", "piprop": "name",
                    "pilicense": "free", "titles": "|".join(batch)})
        q = data.get("query", {})
        alias = {}
        for kind in ("normalized", "redirects"):
            for m in q.get(kind, []):
                alias[m["from"]] = m["to"]
        by_title = {p["title"]: p.get("pageimage") for p in q.get("pages", [])}
        for t in batch:
            final = t
            while final in alias:
                final = alias[final]
            found[t] = by_title.get(final)
        time.sleep(1.5)
    return found


def clean(text, limit=90):
    text = html.unescape(re.sub(r"<[^>]+>", "", text or ""))
    text = re.sub(r"\s+", " ", text).strip()
    return text if len(text) <= limit else text[:limit - 1].rstrip() + "…"


def image_info(files, width):
    """Maps file name -> {src, width, height, page, credit, license} for free raster images."""
    info = {}
    for batch in chunks(sorted(set(files))):
        data = api({"action": "query", "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
                    "titles": "|".join("File:" + f for f in batch)})
        for p in data.get("query", {}).get("pages", []):
            ii = (p.get("imageinfo") or [None])[0]
            if not ii or ii.get("mime") == "image/svg+xml" or not ii.get("mime", "").startswith("image/"):
                continue
            meta = ii.get("extmetadata", {})
            lic = clean(meta.get("LicenseShortName", {}).get("value"), 40)
            if not lic:
                continue
            artist = clean(meta.get("Artist", {}).get("value")) or "Unknown author"
            name = p["title"].split(":", 1)[1].replace(" ", "_")
            src, w, h = thumb(ii["url"], ii["width"], ii["height"], width)
            info[name] = {
                "src": src,
                "width": w,
                "height": h,
                "page": ii["descriptionurl"],
                "credit": artist,
                "license": lic,
            }
        time.sleep(1.5)
    return info


def thumb(url, w, h, width):
    """Standard Wikimedia thumbnail address: .../wikipedia/<wiki>/thumb/a/ab/Name.jpg/500px-Name.jpg"""
    url = url.split("?", 1)[0]  # the API appends tracking parameters; drop them
    if w <= width:
        return url, w, h
    m = re.match(r"(https://upload\.wikimedia\.org/wikipedia/[^/]+)/(.+/)([^/]+)$", url)
    if not m:
        return url, w, h
    base, path, name = m.groups()
    src = f"{base}/thumb/{path}{name}/{width}px-{name}"
    if name.lower().endswith((".tif", ".tiff")):
        src += ".jpg"
    return src, width, round(h * width / w)


def element_names():
    names = {}
    for i in (1, 2, 3):
        text = (ROOT / "js" / "data" / f"elements-{i}.js").read_text(encoding="utf-8")
        for e in json.loads(text[text.index("[", text.index("concat(")):text.rindex("]") + 1]):
            names[e["number"]] = e["name"]
    return names


def main():
    picks = json.loads((ROOT / "scripts" / "image-picks.json").read_text(encoding="utf-8"))
    names = element_names()
    # --only 61,72 refreshes just those elements and keeps everything else in js/data/images.js
    only = None
    if "--only" in sys.argv:
        only = {int(x) for x in sys.argv[sys.argv.index("--only") + 1].split(",")}
        names = {n: v for n, v in names.items() if n in only}
        picks = {k: v for k, v in picks.items() if int(k) in only}

    photo_title = {n: picks[str(n)].get("photo") or names[n] for n in names}
    lab_titles = [lab["article"] for p in picks.values() for lab in p.get("photoLab", [])]
    exact_files = [p["photoFile"].replace(" ", "_") for p in picks.values() if p.get("photoFile")]
    thing_titles = [t["article"] for p in picks.values() for t in p["things"]] + lab_titles
    people_titles = [a for p in picks.values() for a in p["people"]]

    print("Looking up lead images…")
    leads = lead_images(list(photo_title.values()) + thing_titles + people_titles)
    norm = lambda f: f.replace(" ", "_") if f else None
    big_files = [norm(leads[t]) for t in list(photo_title.values()) + thing_titles if leads.get(t)] + exact_files
    small_files = [norm(leads[t]) for t in people_titles if leads.get(t)]
    print("Fetching image details…")
    big = image_info(big_files, PHOTO_WIDTH)
    small = image_info(small_files, PERSON_WIDTH)

    out, misses = {}, []
    for n in sorted(names):
        pick, entry = picks[str(n)], {}
        f = pick["photoFile"].replace(" ", "_") if pick.get("photoFile") else norm(leads.get(photo_title[n]))
        if f in big:
            entry["photo"] = dict(big[f], alt="A sample of " + names[n].lower())
            if pick.get("photoCaption"):
                entry["photo"]["captionKey"] = pick["photoCaption"]
        else:
            # No visible sample has ever been made: show the lab that made it, and say so.
            for lab in pick.get("photoLab", []):
                lf = norm(leads.get(lab["article"]))
                if lf in big:
                    entry["photo"] = dict(big[lf], alt=lab["place"], captionKey="img.lab", place=lab["place"])
                    break
            else:
                misses.append(f"{n} {names[n]}: no element photo")
        for t in pick["things"]:
            f = norm(leads.get(t["article"]))
            if f in big:
                entry["thing"] = dict(big[f], caption=t["caption"], article=t["article"], alt=t["caption"])
                break
        else:
            misses.append(f"{n} {names[n]}: no thing photo ({', '.join(t['article'] for t in pick['things'])})")
        people = []
        for a in pick["people"]:
            f = norm(leads.get(a))
            if f in small:
                people.append(dict(small[f], name=a.split(",")[0].replace("John William Strutt", "Lord Rayleigh"),
                                   article=a, alt="Portrait of " + a.split(",")[0]))
            else:
                misses.append(f"{n} {names[n]}: no portrait for {a}")
        if people:
            entry["people"] = people
        if entry:
            out[str(n)] = entry

    if only is not None:
        text = (ROOT / "js" / "data" / "images.js").read_text(encoding="utf-8")
        merged = json.loads(text[text.index("{"):text.rindex("}") + 1])
        for n in only:
            if str(n) in out:
                merged[str(n)] = out[str(n)]
        out = {k: merged[k] for k in sorted(merged, key=int)}
    body = json.dumps(out, ensure_ascii=False, indent=0)
    (ROOT / "js" / "data" / "images.js").write_text(
        "/* Generated by scripts/fetch_images.py from scripts/image-picks.json. Do not edit by hand. */\n"
        "window.IMAGES = " + body + ";\n", encoding="utf-8")
    photos = sum(1 for e in out.values() if "photo" in e)
    things = sum(1 for e in out.values() if "thing" in e)
    people = sum(len(e.get("people", [])) for e in out.values())
    print(f"Wrote js/data/images.js: {photos} element photos, {things} thing photos, {people} portraits")
    print(f"{len(misses)} misses:")
    for m in misses:
        print("  - " + m)


if __name__ == "__main__":
    main()
