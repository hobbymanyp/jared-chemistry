#!/usr/bin/env python3
"""Validates the element data files and the quiz bank. Exits 1 with a list of problems."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "js" / "data"

CATEGORIES = {
    "alkali-metal", "alkaline-earth", "transition-metal", "post-transition", "metalloid",
    "nonmetal", "halogen", "noble-gas", "lanthanide", "actinide", "unknown",
}
TAGS = {"food", "body", "boom", "flight", "tech", "medicine", "glow", "money"}
FIELDS = ["number", "symbol", "name", "mass", "category", "period", "group", "discoverer",
          "year", "prize", "summary", "uses", "funFact", "famousFor", "emoji", "tags"]
LIMITS = {"funFact": 240, "summary": 300, "famousFor": 110}

problems = []


def problem(msg):
    problems.append(msg)


def load_js_array(path, prefix_marker):
    """Data files are `window.X = (window.X || []).concat([ ...json... ]);` or `window.X = [ ... ];`."""
    text = path.read_text(encoding="utf-8")
    start = text.index("[", text.index(prefix_marker))
    end = text.rindex("]") + 1
    return json.loads(text[start:end])


def load_elements():
    elements = []
    for i in (1, 2, 3):
        path = DATA / f"elements-{i}.js"
        if not path.exists():
            problem(f"missing {path.relative_to(ROOT)}")
            continue
        try:
            elements += load_js_array(path, "concat(")
        except (ValueError, json.JSONDecodeError) as err:
            problem(f"{path.name}: not valid JSON inside the wrapper ({err})")
    return elements


def check_elements(elements):
    if len(elements) != 118:
        problem(f"expected 118 elements, found {len(elements)}")
    numbers = [e.get("number") for e in elements]
    if sorted(numbers) != list(range(1, 119)):
        missing = sorted(set(range(1, 119)) - set(numbers))
        dupes = sorted({n for n in numbers if numbers.count(n) > 1})
        problem(f"numbers must be 1-118 once each; missing={missing} duplicates={dupes}")
    symbols = [e.get("symbol") for e in elements]
    if len(set(symbols)) != len(symbols):
        problem("duplicate symbols")

    famous = {}
    for e in elements:
        tag = f"#{e.get('number')} {e.get('name')}"
        for f in FIELDS:
            if f not in e:
                problem(f"{tag}: missing field {f}")
            elif f not in ("group", "tags") and e[f] in ("", None, []):
                problem(f"{tag}: empty field {f}")
        if any(f not in e for f in FIELDS):
            continue
        extra = set(e) - set(FIELDS)
        if extra:
            problem(f"{tag}: unknown fields {sorted(extra)}")
        if e["category"] not in CATEGORIES:
            problem(f"{tag}: bad category {e['category']}")
        if not 1 <= e["period"] <= 7:
            problem(f"{tag}: bad period {e['period']}")
        f_block = 58 <= e["number"] <= 71 or 90 <= e["number"] <= 103
        if f_block and e["group"] is not None:
            problem(f"{tag}: f-block element must have group null")
        if not f_block and not (isinstance(e["group"], int) and 1 <= e["group"] <= 18):
            problem(f"{tag}: bad group {e['group']}")
        if not re.fullmatch(r"\d+(\.\d+)?|\[\d+\]", e["mass"]):
            problem(f"{tag}: mass must look like 55.845 or [294], got {e['mass']}")
        if not isinstance(e["uses"], list) or not 2 <= len(e["uses"]) <= 3:
            problem(f"{tag}: uses must have 2-3 items")
        else:
            for u in e["uses"]:
                if len(u) > 90:
                    problem(f"{tag}: a uses item is over 90 chars")
        for field, limit in LIMITS.items():
            if len(e[field]) > limit:
                problem(f"{tag}: {field} is {len(e[field])} chars (limit {limit})")
        if not isinstance(e["tags"], list) or set(e["tags"]) - TAGS:
            problem(f"{tag}: bad tags {e['tags']}")
        clue = e["famousFor"]
        if re.search(r"\b" + re.escape(e["name"]) + r"\b", clue, re.I) or \
                re.search(r"\b" + re.escape(e["symbol"]) + r"\b", clue):
            problem(f"{tag}: famousFor gives away the answer: {clue}")
        if clue.lower() in famous:
            problem(f"{tag}: famousFor duplicates #{famous[clue.lower()]}")
        famous[clue.lower()] = e["number"]

    by_symbol = {e.get("symbol"): e for e in elements}

    def spot(symbol, field, expected):
        actual = by_symbol.get(symbol, {}).get(field)
        if actual != expected:
            problem(f"spot check {symbol}.{field}: expected {expected!r}, got {actual!r}")

    for sym, mass in [("H", "1.008"), ("C", "12.011"), ("Fe", "55.845"), ("Au", "196.97"),
                      ("U", "238.03"), ("Og", "[294]")]:
        spot(sym, "mass", mass)
    for sym, year in [("F", "1886"), ("Ra", "1898"), ("Ar", "1894"), ("Nh", "2004")]:
        spot(sym, "year", year)
    for sym, cat in [("He", "noble-gas"), ("Si", "metalloid"), ("Cl", "halogen")]:
        spot(sym, "category", cat)

    for t in TAGS:
        members = [e["symbol"] for e in elements if t in e.get("tags", [])]
        if len(members) < 3:
            problem(f"tag {t} has only {members}")
    for t, required in [("boom", ["N", "K", "Pu", "U"]), ("flight", ["Ti", "Al", "Ni", "Re"]),
                        ("food", ["Na", "K", "Ca", "Fe"])]:
        for sym in required:
            if t not in by_symbol.get(sym, {}).get("tags", []):
                problem(f"{sym} should be tagged {t}")


def check_bank():
    path = DATA / "quiz-bank.js"
    if not path.exists():
        problem("missing js/data/quiz-bank.js")
        return
    bank = load_js_array(path, "QUIZ_BANK")
    if len(bank) < 40:
        problem(f"quiz bank needs at least 40 statements, has {len(bank)}")
    falses = sum(1 for q in bank if q.get("answer") is False)
    if bank and not 0.4 <= falses / len(bank) <= 0.6:
        problem(f"quiz bank should be 40-60% false, is {falses}/{len(bank)}")
    seen = set()
    for i, q in enumerate(bank):
        if set(q) != {"statement", "answer", "explain", "element"}:
            problem(f"bank #{i}: fields must be statement, answer, explain, element")
            continue
        if not isinstance(q["answer"], bool):
            problem(f"bank #{i}: answer must be true/false")
        if not q["explain"].strip() or not q["statement"].strip():
            problem(f"bank #{i}: empty statement or explanation")
        if not (isinstance(q["element"], int) and 1 <= q["element"] <= 118):
            problem(f"bank #{i}: element must be 1-118")
        if q["statement"].lower() in seen:
            problem(f"bank #{i}: duplicate statement")
        seen.add(q["statement"].lower())
    return bank


def check_images():
    path = DATA / "images.js"
    if not path.exists():
        problem("missing js/data/images.js (run scripts/fetch_images.py)")
        return 0
    text = path.read_text(encoding="utf-8")
    images = json.loads(text[text.index("{"):text.rindex("}") + 1])
    count = 0

    def check_img(where, img, extra=()):
        nonlocal count
        count += 1
        if not str(img.get("src", "")).startswith("https://upload.wikimedia.org/"):
            problem(f"{where}: image must come from upload.wikimedia.org")
        if "utm_" in img.get("src", ""):
            problem(f"{where}: image address still has tracking parameters")
        local = img.get("local")
        if not local or not local.startswith("assets/pics/") or not (ROOT / local).is_file():
            problem(f"{where}: no saved copy in assets/pics (run scripts/save_images.py)")
        for f in ("page", "credit", "license", "alt", "width", "height") + tuple(extra):
            if not img.get(f):
                problem(f"{where}: image is missing {f}")

    for n in range(1, 119):
        entry = images.get(str(n), {})
        if "photo" not in entry:
            problem(f"#{n}: every element needs a photo at the top of its card")
        if "thing" not in entry:
            problem(f"#{n}: every element needs a 'what it's used for' photo")
        if entry.get("photo", {}).get("src") and entry.get("photo", {}).get("src") == entry.get("thing", {}).get("src"):
            problem(f"#{n}: the two photos on its card are the same picture")
    for key, entry in images.items():
        if not key.isdigit() or not 1 <= int(key) <= 118:
            problem(f"images.js: bad element key {key}")
            continue
        if "photo" in entry:
            check_img(f"#{key} photo", entry["photo"])
        if "thing" in entry:
            check_img(f"#{key} thing", entry["thing"], ("caption",))
            if len(entry["thing"].get("caption", "")) > 110:
                problem(f"#{key} thing: caption over 110 chars")
        for person in entry.get("people", []):
            check_img(f"#{key} person", person, ("name",))
    return count


LANGS = ["zh", "es", "fr"]
CJK = {"zh"}


def js_json(path, marker):
    text = path.read_text(encoding="utf-8")
    i = text.index(marker) + len(marker)
    start = min(x for x in (text.find("{", i), text.find("[", i)) if x >= 0)
    end = max(text.rfind("}"), text.rfind("]")) + 1
    return json.loads(text[start:end])


def check_translations(elements, bank):
    """Every language must cover every key, element and quiz statement, and quiz clues must not leak names."""
    en_text = (DATA.parent / "i18n" / "en.js").read_text(encoding="utf-8")
    # The English file is JavaScript, not JSON: read its keys with a regex.
    en_keys = dict(re.findall(r'"([a-zA-Z0-9.\-]+)":\s*"((?:[^"\\]|\\.)*)"', en_text.split("learnHtml")[0]))
    by_num = {e["number"]: e for e in elements}
    done = []
    for lang in LANGS:
        folder = DATA.parent / "i18n" / lang
        if not folder.exists():
            continue
        try:
            pack = js_json(folder / "ui.js", f"I18N.{lang} =")
            el = {}
            for part in ("el-1", "el-2", "el-3"):
                el.update(js_json(folder / f"{part}.js", "el,"))
            tbank = js_json(folder / "bank.js", "bank =")
        except (OSError, ValueError) as err:
            problem(f"{lang}: could not read translation files ({err})")
            continue
        ui = pack.get("ui", {})
        for key, text in en_keys.items():
            if key not in ui:
                problem(f"{lang}: missing ui key {key}")
                continue
            want = set(re.findall(r"\{(\w+)\}", text))
            got = set(re.findall(r"\{(\w+)\}", ui[key]))
            if want != got:
                problem(f"{lang}: ui key {key} placeholders {sorted(got)} should be {sorted(want)}")
        pron = pack.get("pron")
        if lang == "zh":
            if sorted(int(k) for k in (pron or {})) != list(range(1, 119)):
                problem("zh: pinyin (pron) must cover elements 1-118")
            for k, v in (pron or {}).items():
                if not re.fullmatch(r"[a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ]+", v):
                    problem(f"zh #{k}: pinyin looks wrong: {v!r}")
        if not pack.get("learnHtml"):
            problem(f"{lang}: missing learnHtml")
        if sorted(int(k) for k in el) != list(range(1, 119)):
            problem(f"{lang}: element translations must cover 1-118")
        clues = {}
        for k, tr in el.items():
            n = int(k)
            if not isinstance(tr, list) or len(tr) != 8:
                problem(f"{lang} #{n}: entry must be [name, summary, uses, funFact, famousFor, prize, discoverer, caption]")
                continue
            name, summary, uses, fun, clue, prize, who, caption = tr
            for label, val in (("name", name), ("summary", summary), ("funFact", fun), ("famousFor", clue), ("caption", caption)):
                if not val:
                    problem(f"{lang} #{n}: empty {label}")
            if any("<" in str(v) for v in (name, summary, uses, fun, clue, prize, who, caption)):
                problem(f"{lang} #{n}: element text is shown as plain text, so it must not contain HTML")
            if uses is not None and not (isinstance(uses, list) and 2 <= len(uses) <= 3 and all(uses)):
                problem(f"{lang} #{n}: uses must be null or 2-3 items")
            if not clue or not name:
                continue
            leak = name in clue if lang in CJK else re.search(r"\b" + re.escape(name) + r"\b", clue, re.I)
            if leak or re.search(r"\b" + re.escape(by_num[n]["symbol"]) + r"\b", clue):
                problem(f"{lang} #{n}: famousFor gives away the answer: {clue}")
            if clue in clues:
                problem(f"{lang} #{n}: famousFor duplicates #{clues[clue]}")
            clues[clue] = n
            if prize is None and by_num[n]["prize"] not in pack.get("common", {}):
                problem(f"{lang} #{n}: prize needs a translation (or a common entry)")
        if len(tbank) != len(bank):
            problem(f"{lang}: quiz bank has {len(tbank)} statements, English has {len(bank)}")
        for i, pair in enumerate(tbank):
            if not (isinstance(pair, list) and len(pair) == 2 and all(pair)):
                problem(f"{lang}: bank #{i} must be [statement, explanation]")
        done.append(lang)
    return done


def check_versions():
    """Every local script and stylesheet must carry the same ?v= tag as window.APP_VERSION."""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    app = re.search(r'window\.APP_VERSION = "(\d+)"', html)
    if not app:
        problem("index.html: window.APP_VERSION is missing")
        return
    refs = re.findall(r'(?:src|href)="((?:js|css)/[^"]+)"', html)
    loaded = {r.split("?")[0] for r in refs}
    games = (ROOT / "games.html").read_text(encoding="utf-8")
    for ref in re.findall(r'(?:src|href)="((?:js|css)/[^"]+)"', games):
        if not ref.endswith("?v=" + app.group(1)):
            problem(f"games.html: {ref} should end with ?v={app.group(1)} (run scripts/bump-version.sh)")
    for data in sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "js" / "data").glob("*.js")):
        if data not in loaded:
            problem(f"index.html does not load {data}")
    for ref in refs:
        if not ref.endswith("?v=" + app.group(1)):
            problem(f"index.html: {ref} should end with ?v={app.group(1)} (run scripts/bump-version.sh)")


def check_cloud_config():
    """js/cloud-config.js is either null (sign-in off) or a complete Firebase web config."""
    text = (ROOT / "js" / "cloud-config.js").read_text(encoding="utf-8")
    if re.search(r"^window\.CLOUD_CONFIG = null;", text, re.M):
        return
    for key in ("apiKey", "authDomain", "projectId", "appId"):
        if not re.search(key + r': "[^"…]+"', text):
            problem(f"js/cloud-config.js: firebase.{key} is missing or still a placeholder")
    for key in ("google", "apple"):
        if not re.search(r"^\s*" + key + r": (true|false)\b", text, re.M):
            problem(f"js/cloud-config.js: {key} should be true or false")


def main():
    elements = load_elements()
    if elements:
        check_elements(elements)
    bank = check_bank()
    image_count = check_images()
    check_versions()
    check_cloud_config()
    langs = check_translations(elements, bank) if elements and bank else []
    if problems:
        print(f"{len(problems)} data problem(s):")
        for p in problems:
            print("  - " + p)
        sys.exit(1)
    print(f"118 elements OK, {len(bank)} quiz statements OK, {image_count} images OK, languages OK: en {' '.join(langs)}")


if __name__ == "__main__":
    main()
