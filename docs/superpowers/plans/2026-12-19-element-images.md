# Element Images Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Show pictures in the element details: a photo of the element itself, a photo of something that contains or uses it, and a portrait of each discoverer.

**Architecture:** A hand-curated picks file (`scripts/image-picks.json`) names Wikipedia articles for each element: the thing to show plus the discoverers. A Python script (`scripts/fetch_images.py`) asks the Wikipedia API for each article's lead image, keeps only freely licensed, non-SVG photos, and writes `js/data/images.js` with image URLs, sizes and credits. The page hotlinks the images from `upload.wikimedia.org`, so the repo stays small and no build step is added to the site.

**Tech Stack:** Python 3 standard library (`urllib`), the Wikipedia Action API (`prop=pageimages` with `pilicense=free`, `prop=imageinfo` with `extmetadata`), the existing vanilla JS page.

**Spec:** the user's request on 2026-12-19: "add the element founder's photo in the card… any image/photo to describe the element, or photos of things that contain that element."

## Global Constraints

- Only freely licensed images (public domain or Creative Commons), each credited with author, license and a link to its Commons/Wikipedia file page.
- No SVG diagrams: the request asked for photos.
- Images are optional: an element with no free picture simply shows no picture (and the drawer still looks complete).
- The site must still work offline or from `file://`: a failed image hides itself.
- No personal data in API requests; the User-Agent is a generic tool name.

## Review Focus

1. **Wrong or odd pictures** (a signature, a grave, a map instead of a person or a thing). Every fetched image is reviewed on a contact sheet before shipping, and the picks file lists fallback articles.
2. **Missing images** (no free portrait for a modern scientist). The UI shows only the people who have photos and keeps the text for everyone.
3. **Slow phones.** Images are lazy-loaded thumbnails (≤ 500px wide for photos, 250px for portraits) with width/height set to avoid layout jumps.
4. **Licensing.** Every image has a credit line in the drawer, and the data check fails if one is missing.
5. **Image fails to load** (offline, blocked). An `onerror` handler hides the figure.

## File Structure

| File | Responsibility |
|---|---|
| `scripts/image-picks.json` | Per element: `things` (ordered candidate articles + caption), `people` (discoverer article titles) |
| `scripts/fetch_images.py` | Resolves picks to free images and writes `js/data/images.js`; prints a report of misses |
| `js/data/images.js` | Generated: `window.IMAGES = { "26": {photo, thing, people: [...]}, ... }` |
| `js/app.js`, `css/styles.css`, `index.html` | Render the photos in the drawer and spotlight |
| `tests/check_data.py` | Validates `images.js` |

### Task 1: Picks and fetch script
- [x] Write `image-picks.json` for all 118 elements (things with fallbacks; people for every non-ancient element).
- [x] Write `fetch_images.py`: batch 50 titles per request, follow redirects, `pilicense=free`, skip SVG, request `iiurlwidth` 500 (photo/thing) and 250 (people), and strip HTML from the artist credit.
- [x] Run it and read the miss report.
- [x] Build a contact sheet (scratch HTML), screenshot it, and replace any wrong or odd pick. Re-run until clean.
- [x] Add `images.js` checks to `check_data.py`: keys within 1–118; every `src` on `https://upload.wikimedia.org/`; `credit`, `license` and `page` non-empty; captions ≤ 110 chars.
- [x] Commit `feat: fetch free element, use and discoverer images from Wikimedia`.

### Task 2: Show the pictures
- [x] Drawer: element photo at the top of the body; the "thing" photo with its caption inside "What it does…"; discoverer portraits (round, with names) inside "Discovery"; a "Photo credits" line at the bottom.
- [x] Spotlight (≥ 1100px): the element photo as a third column when it has one.
- [x] `loading="lazy"`, `decoding="async"`, width/height attributes, alt text, and `onerror` hides the figure.
- [x] Screenshots at laptop and phone sizes; fix layout issues.
- [x] Update the README (where images come from, how to change a pick and re-run the script).
- [x] Commit, push, and verify the live site.

## Execution Notes

- Result: 95 element photos, 118 thing photos and 129 portraits (342 images), all checked by `tests/check_data.py`.
- Contact-sheet review replaced 10 off-topic picks (a map of diamond mines, diagrams, a logo, a duplicate image) and removed 4 "portraits" that were really plaques, booklets or equipment drawings.
- Wikipedia throttles bursts of requests, so the script works in batches of 20, honors `Retry-After`, and builds standard 500px/250px thumbnail addresses itself instead of asking the server to render them. The API's new `utm_` tracking parameters are stripped.
- The user also asked for "Built by Jared Yue" on the first page. It's a sticker next to the title and also appears in the footer.
