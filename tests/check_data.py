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
        for f in ("page", "credit", "license", "alt", "width", "height") + tuple(extra):
            if not img.get(f):
                problem(f"{where}: image is missing {f}")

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


def main():
    elements = load_elements()
    if elements:
        check_elements(elements)
    bank = check_bank()
    image_count = check_images()
    if problems:
        print(f"{len(problems)} data problem(s):")
        for p in problems:
            print("  - " + p)
        sys.exit(1)
    print(f"118 elements OK, {len(bank)} quiz statements OK, {image_count} images OK")


if __name__ == "__main__":
    main()
