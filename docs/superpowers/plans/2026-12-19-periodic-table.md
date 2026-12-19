# Element Party — Interactive Periodic Table Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fun, browser-based periodic table where every one of the 118 elements shows its number, symbol, atomic weight, discoverer, discovery year, any prize involved, what it does and where we use it, plus a funny fact on hover, and a quiz that tests people on all of it.

**Architecture:** A static site (plain HTML, CSS and vanilla JavaScript, no build step) so it opens from a file, runs on any static host and is trivial to update. Element content lives in data files (`js/data/*.js`) apart from logic; pure logic (grid placement, quiz generation, scoring) lives in small modules that a browser test page exercises; `js/app.js` wires everything to the DOM.

**Tech Stack:** HTML5, CSS (grid, custom properties, media queries), vanilla ES2017 JavaScript (no modules, so `file://` works), Python 3 for data validation, headless Google Chrome for running the JS tests and taking screenshots, GitHub Pages for hosting.

**Spec:** the user's request in the 2026-12-19 conversation, restated as the requirements list R1–R12 below.

## Requirements (from the request)

- R1 Show every element (all 118) in a periodic table layout.
- R2 Per element: atomic number, symbol, name, atomic weight.
- R3 Per element: who discovered it and when.
- R4 Per element: what prize the discoverer won (honestly: many won none).
- R5 Per element: an "about" description.
- R6 Per element: what it can do and where we use it (e.g. bombs, jet engines, food).
- R7 A funny fact for every element, shown on hover.
- R8 A quick quiz: the system pops up questions, people pick true/false or the right answer, then the right answer is shown. Two entry points: a "Quiz me" round of 10 questions, and optional pop quizzes that appear by themselves while someone explores (a toggle turns them on or off).
- R6a The "what can it do" angle is browsable: fun filters such as "goes boom", "helps things fly", "is in your food", using a `tags` field.
- R9 The UI is intuitive, interactive and fun.
- R10 Works on mobile and laptop, in a web browser.
- R11 Steps for publishing the site and for refreshing/updating it later.
- R12 Commit everything along the way.

## Global Constraints

- No build step and no npm: Node is not installed; everything must run by opening `index.html` or via `python3 -m http.server`.
- Scripts are classic `<script>` tags (not ES modules), so the site also works from `file://`.
- Data files are strict JSON wrapped in one JS statement, so Python can parse them.
- Facts must be true. When unsure of a prize, say none rather than invent one.
- Copy is sentence case, plain words, funny but kind; no gore.
- Each commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Touch devices have no hover.** A phone user must still reach every fun fact: tap opens the sheet with the fun fact first (Task 5 Step 6 screenshot check at 390px).
2. **Double-tapping a quiz answer.** Only the first answer counts and the score never jumps by 2: `Quiz.answer` ignores repeat answers (Task 4 test `answer twice counts once`).
3. **Odd search input** (`"  fe "`, `"200"`, `"!!"`, emoji). No crash; trimmed matches work; out-of-range input shows the empty-state message (Task 3 tests).
4. **localStorage unavailable** (Safari private mode, some `file://` setups). The app still runs; best score and toggles fall back to defaults: `PT.store` swallows errors (Task 3 test `store survives throwing storage`).
5. **A pop quiz appearing at a bad moment** (while the drawer or the quiz dialog is open). It waits until both are closed and never stacks two at once (Task 4 test for `Quiz.shouldPop`).

## File Structure

| File | Responsibility |
|---|---|
| `index.html` | Page shell: header, legend, table container, detail panel, quiz dialog |
| `css/styles.css` | Design tokens, table grid, tiles, spotlight, panel, quiz, responsive rules |
| `js/data/elements-1.js` … `elements-3.js` | The 118 element records (1–40, 41–80, 81–118) |
| `js/data/quiz-bank.js` | Hand-written true/false statements with explanations |
| `js/table.js` | Pure helpers: `gridPosition`, `categoryInfo`, `searchElements` |
| `js/quiz.js` | Pure quiz logic: question generators, round builder, scoring |
| `js/app.js` | DOM rendering and event wiring |
| `tests/index.html`, `tests/tests.js` | Browser test runner for `table.js` and `quiz.js` |
| `tests/check_data.py` | Data validation for all element files and the quiz bank |
| `scripts/test.sh` | Runs both test suites; exits non-zero on failure |
| `scripts/screenshot.sh` | Headless Chrome screenshots at desktop and phone widths |
| `README.md` | Run, test, publish and update instructions |

## Data Schema (element record)

```json
{
  "number": 26, "symbol": "Fe", "name": "Iron", "mass": "55.845",
  "category": "transition-metal", "period": 4, "group": 8,
  "discoverer": "Known since ancient times", "year": "Ancient",
  "prize": "None — it was discovered before prizes (or history books) existed.",
  "summary": "…", "uses": ["…", "…"], "funFact": "…",
  "famousFor": "…", "emoji": "🔩", "tags": ["body", "boom", "money"]
}
```

- `tags`: zero or more of `food` (in what we eat), `body` (our bodies need it), `boom` (explosives, bombs, fireworks, rocket fuel), `flight` (jets, planes, rockets, spacecraft), `tech` (phones, chips, batteries, screens), `medicine`, `glow` (lights, lasers, radioactive glow), `money` (coins, jewelry, treasure).

- `mass`: a string. Synthetic elements use the mass number of the most stable isotope in brackets, e.g. `"[294]"`.
- `category`: one of `alkali-metal, alkaline-earth, transition-metal, post-transition, metalloid, nonmetal, halogen, noble-gas, lanthanide, actinide, unknown`.
- `group`: `null` for lanthanides 58–71 and actinides 90–103 (La and Ac sit in group 3).
- `famousFor`: a one-line clue for the quiz that never contains the element's name or symbol and is unique across all elements (otherwise a quiz question could have two right answers).
- Length limits, so text fits the spotlight and the phone sheet: `funFact` ≤ 240 chars, `summary` ≤ 300, each `uses` item ≤ 90, `famousFor` ≤ 110.
- Sources: atomic weights follow the IUPAC abridged standard atomic weights. Discoverer and year follow the commonly credited first discovery or isolation. Where history is disputed, name the commonly credited person and say "isolated" or "first spotted" in the summary.

### Prize facts (the only prizes the data may claim)

| Element(s) | Prize |
|---|---|
| He (on Earth), Ne, Ar, Kr, Xe | William Ramsay: Nobel Prize in Chemistry 1904, for discovering the noble gases |
| Ar | Lord Rayleigh: Nobel Prize in Physics 1904, in part for discovering argon |
| Po, Ra | Marie Curie: Nobel Prize in Chemistry 1911, for discovering radium and polonium (she and Pierre also shared the 1903 Physics prize for radioactivity) |
| F | Henri Moissan: Nobel Prize in Chemistry 1906, for isolating fluorine |
| Np, Pu | Edwin McMillan and Glenn Seaborg: Nobel Prize in Chemistry 1951, for transuranium element chemistry |
| Am, Cm, Bk, Cf | Seaborg's team, covered by the 1951 Nobel (Seaborg co-discovered them) |
| Cs, Rb | Robert Bunsen and Gustav Kirchhoff: the first Davy Medal (1877), for spectrum analysis |
| Na, K, Ca, Mg, Sr, Ba, B | Humphry Davy: Napoleon's French Institute prize (1807) for electrochemistry, awarded while Britain and France were at war |
| Tl | William Crookes: Royal Medal (1875) |
| Others | "No prize" in a funny, honest line, or a later prize clearly marked as being for other work (e.g. Segrè's 1959 Physics Nobel was for the antiproton, not technetium) |

## Design

**Audience and job:** curious kids, teens and families. The page's job is to make someone want to tap "just one more element".

**Concept: a sticker sheet under a Bunsen flame.** Element tiles are bright candy-colored stickers on a deep flame-blue lab mat. The one bold move is the **spotlight**. The empty hole at the top of the periodic table (rows 1–3, columns 3–12) becomes a live stage that shows the hovered element big, with its emoji, fun fact and famous use. People already know that gap exists, and here it becomes the way the table talks back. Everything else stays quiet.

**Palette**
| Token | Hex | Role |
|---|---|---|
| `--mat` | `#17215C` | Page background (Bunsen-flame blue) |
| `--mat-raised` | `#222E78` | Panels, dialog, spotlight |
| `--chalk` | `#F4F2FF` | Text on the mat |
| `--ink` | `#17215C` | Text on tiles |
| `--flame` | `#FFC93C` | Focus ring, selected tile, primary buttons |
| `--right` / `--wrong` | `#5BE0A1` / `#FF7A93` | Quiz feedback (always paired with ✓ / ✗ text) |

Category tile colors (pastels with ink text, all ≥ 4.5:1 contrast): alkali `#FF9E9E`, alkaline-earth `#FFC69A`, transition `#FFE38A`, post-transition `#C5E99B`, metalloid `#8FE3C8`, nonmetal `#8ED8F8`, halogen `#A9B8FF`, noble-gas `#D3A9FF`, lanthanide `#FFB3DE`, actinide `#F7A8B8`, unknown `#C9CCDA`.

**Type:** "Bricolage Grotesque" (Google Fonts, 600–800) for symbols, headings and the spotlight, so the chunky, slightly wonky letterforms read as playful. "Atkinson Hyperlegible" (400/700) for all body text, designed for readability, which suits young readers. Scale: 14 / 16 / 20 / 28 / 44 / 72 px. Body line height 1.5, line length ≤ 70ch.

**Layout (desktop ≥ 1100px)**
```
┌ Element Party ─────────── [search] [🎲 Surprise me] [Quiz me] [Pop quizzes ●] ┐
│ Find elements that… [🍎 food] [💥 go boom] [✈️ fly] [📱 tech] …               │
│ H ┌──────────── SPOTLIGHT (hovered element, fun fact) ────────────┐       He │
│ Li Be │                                                           │ B C N O F Ne│
│ Na Mg └───────────────────────────────────────────────────────────┘ Al … Ar  │
│ K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr                          │
│ … rows 5–7 …                                                                │
│      La Ce … Lu   (row 9)                                                   │
│      Ac Th … Lr   (row 10)                                                  │
│ Legend: category chips (click to highlight)                                 │
└─────────────────────────────────────────────────────────────────────────────┘
Click a tile → detail drawer slides in from the right (desktop) / up from the bottom (phone)
```
Text is left-aligned everywhere. Only tile contents are centered.

**Responsive behavior (one codebase, no separate mobile site)**
| Width | Table | Tiles | Spotlight | Details |
|---|---|---|---|---|
| ≥ 1100px (laptop) | Fits the screen; tile width `min(4.8vw, 72px)` | number, symbol, name, mass | Lives in the gap; updates on hover/focus | Right-side drawer, 420px |
| 720–1099px (tablet, small laptop) | Fits; tiles shrink | number, symbol, name | Lives in the gap, shorter text | Right-side drawer |
| < 720px (phone) | Scrolls sideways in its own container; tiles are 48px (finger-sized); a "Swipe to see all 118 →" hint shows until the first scroll | number, symbol | Hidden (no hover on touch) | Bottom sheet, up to 85% of the height, fun fact first |

- Hover is only treated as hover under `@media (hover: hover)`. On touch, a tap opens the details directly, and the fun fact is the first thing in the sheet. That is the touch equivalent of hovering.
- A "Table / List" toggle: List view shows every element as a row (symbol chip, name, emoji, fun fact). On phones it's the easy, no-scrolling way to read all the fun facts.
- Inputs are ≥ 16px, so iOS doesn't zoom on focus. Uses `viewport-fit=cover` and safe-area padding for notched phones.

**Accessibility floor:** tiles are `<button>`s with `aria-label="Iron, Fe, atomic number 26, transition metal"`; the drawer and quiz use `<dialog>` (focus is trapped and returns to the tile on close); a visible 3px `--flame` focus ring; color is never the only signal (✓/✗ text, category name in the drawer); `prefers-reduced-motion` turns off the burst and the slide-ins.

**Principles**
1. The table is the hero. No marketing hero section above it; the title is one short line.
2. Hover tells a joke, click tells the story. The spotlight shows the fun fact; the drawer shows everything.
3. Every action answers back: the selected tile lifts, quiz answers flash right or wrong with the correct answer named, and a streak counter grows.
4. One moment of celebration: a short emoji burst on a perfect quiz round, and nowhere else.

---

### Task 1: Project scaffold and test harness

**Files:** Create `index.html` (minimal), `tests/index.html`, `tests/tests.js`, `scripts/test.sh`, `tests/check_data.py`, `.gitignore`

**Interfaces:**
- Produces: `tests/tests.js` exposes `test(name, fn)` and `assertEqual(actual, expected, msg)`; the runner writes `ALL TESTS PASSED (n)` or `FAILED: k of n` into `#results`.
- Produces: `scripts/test.sh` runs `python3 tests/check_data.py`, then `"$CHROME" --headless=new --disable-gpu --virtual-time-budget=5000 --dump-dom file://…/tests/index.html`, and greps for `ALL TESTS PASSED`. `$CHROME` defaults to `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, then `google-chrome` on Linux.
- Produces: `.github/workflows/test.yml` runs `bash scripts/test.sh` on every push and pull request (ubuntu-latest has Chrome and Python), so a broken data edit is caught before anyone notices on the live site.

- [x] Step 1: Write the runner with one sanity test (`1 + 1 === 2`).
- [x] Step 2: Run `bash scripts/test.sh`. Expected: `ALL TESTS PASSED (1)`.
- [x] Step 3: Commit `chore: scaffold project and test harness`.

### Task 2: Element data (118 records)

**Files:** Create `js/data/elements-1.js`, `elements-2.js`, `elements-3.js`; extend `tests/check_data.py`

**Interfaces:**
- Produces: `window.ELEMENTS`, an array of 118 records matching the schema, built with `window.ELEMENTS = (window.ELEMENTS || []).concat([...]);` in each file.

- [x] Step 1: Write data checks: exactly 118 records; numbers 1–118 each once; unique symbols; every field present and non-empty; `category` in the allowed set; `period` 1–7; `group` 1–18 or null; `uses` has 2–3 items; `famousFor` contains neither name nor symbol (whole word) and is unique; length limits from the schema hold; `tags` only uses allowed keys; `group` is null exactly for 58–71 and 90–103.
  Spot checks against reference values: mass H `1.008`, C `12.011`, Fe `55.845`, Au `196.97`, U `238.03`, Og `[294]`; year F `1886`, Ra `1898`, Ar `1894`, Nh `2004`; category He `noble-gas`, Si `metalloid`, Cl `halogen`. Every tag has at least 3 elements (e.g. `boom` includes N, K, Pu, U; `flight` includes Ti, Al, Ni, Re; `food` includes Na, K, Ca, Fe).
- [x] Step 2: Run `python3 tests/check_data.py`. Expected: FAIL (files missing).
- [x] Step 3: Write records 1–40, then 41–80, then 81–118.
- [x] Step 4: Run the checks. Expected: `118 elements OK`.
- [x] Step 5: Commit `feat: add data for all 118 elements`.

### Task 3: Table helpers (`js/table.js`)

**Interfaces:**
- Produces: `PT.gridPosition(el) -> {col, row}`: main body `col = group`, `row = period`; lanthanides 57–71 → row 9, col `number - 54` (La at col 3); actinides 89–103 → row 10, col `number - 86`.
- Produces: `PT.CATEGORIES`: ordered list of `{key, label, color}`.
- Produces: `PT.searchElements(elements, query) -> number[]`: matches name or symbol, case-insensitive, or exact atomic number.
- Produces: `PT.TAGS`: ordered list of `{key, label, emoji}`; `PT.filterByTag(elements, tag) -> number[]`.
- Produces: `PT.store.get(key, fallback) -> any` and `PT.store.set(key, value)`: JSON in localStorage under the prefix `elementParty.`; never throws.
- Search rules: trim and lowercase the query; empty → all; all digits → that number if 1–118, else `[]`; otherwise match the symbol exactly, or the name contains the query.

- [x] Step 1: Tests: H → (1,1); He → (18,1); La → (3,9); Lu → (17,9); Ac → (3,10); Og → (18,7); Fe → (8,4). Search "fe" includes 26; `"  fe "` includes 26; "26" → [26]; "200" → []; "!!" → []; "" → all 118. `filterByTag(…, "boom")` includes 7. `store survives throwing storage`: with `localStorage.getItem` replaced by a throwing function, `PT.store.get("x", 5)` returns 5 and `set` doesn't throw.
- [x] Step 2: Run tests. Expected: FAIL (`PT` undefined).
- [x] Step 3: Implement.
- [x] Step 4: Run tests. Expected: PASS.
- [x] Step 5: Commit `feat: add grid placement and search helpers`.

### Task 4: Quiz engine (`js/quiz.js`)

**Interfaces:**
- Consumes: `window.ELEMENTS`, `window.QUIZ_BANK` (`[{statement, answer: true|false, explain, element}]`).
- Produces: `Quiz.makeRound(elements, bank, rng, size=10) -> Question[]`.
- Produces: `Question = {type: "truefalse"|"choice", prompt, options: string[], answerIndex, explain, element}`.
- Produces: `Quiz.check(question, chosenIndex) -> boolean`; `Quiz.mulberry32(seed) -> () => number` (seeded RNG for tests).
- Produces: `Quiz.popQuestion(elementNumber, elements, bank, rng) -> Question`: one question about that element (from the bank if it has one, otherwise generated).
- Produces: `Quiz.createSession(questions) -> {questions, index, score, streak, bestStreak, answered: boolean}`; `Quiz.answer(session, chosenIndex) -> {correct, repeat}` (a second call for the same question returns `repeat: true` and changes nothing); `Quiz.next(session) -> boolean` (false when the round is over).
- Produces: `Quiz.shouldPop({enabled, viewedSinceLast, drawerOpen, quizOpen, popOpen}) -> boolean`: true only when enabled, `viewedSinceLast >= 5` and nothing else is open.
- Generators: `symbolTF` (true or a swapped symbol), `famousForChoice` (one clue, four element names), `discovererChoice` (four element names, one discoverer; distractors must have a different discoverer string), `bankTF` (from the bank). A round mixes about 4 bank, 2 symbol, 2 famous-for and 2 discoverer questions, shuffled.

- [x] Step 1: Tests: a seeded round has 10 questions; every `choice` question has 4 distinct options and the answer among them; every `truefalse` has options `["True","False"]`; `check` returns true only for `answerIndex`; same seed gives same round; `answer twice counts once` (score is 1 after two correct answers to the same question); the streak resets on a wrong answer; `next` returns false after question 10; `shouldPop` is false when `drawerOpen` or `quizOpen` or `popOpen` is true, and when `viewedSinceLast` is 4; `popQuestion(79, …)` mentions gold or Au.
- [x] Step 2: Run. Expected: FAIL.
- [x] Step 3: Implement.
- [x] Step 4: Run. Expected: PASS.
- [x] Step 5: Write `js/data/quiz-bank.js` (at least 40 statements, 40–60% false) and add bank checks to `check_data.py`: `answer` is boolean, `explain` non-empty, `element` is 1–118, no duplicate statements. False statements must be clearly false (a common myth or a swapped fact), never "technically sort of true".
- [x] Step 6: Commit `feat: add quiz engine and question bank`.

### Task 5: Page, styles and interaction

**Files:** `index.html`, `css/styles.css`, `js/app.js`

- [x] Step 1: Render tiles into the CSS grid from `gridPosition`; each tile is a `<button>` showing number, symbol, name and mass.
- [x] Step 2: Hovering or focusing a tile shows its fun fact in the spotlight inside the table's empty area (rows 1–3, columns 3–12).
- [x] Step 3: Clicking opens the detail drawer. Order: big symbol card (number, symbol, name, mass, category), "Fun fact" first, then "About", "What it does and where we use it" (the `uses` list plus tag chips), then "Discovery" (who, when, prize). It has ‹ › buttons and ←/→ keys to move to the previous/next element, and closes with ✕, Esc or a backdrop click.
- [x] Step 4: Category legend highlights a category when clicked (click again to clear); the search box dims non-matches as you type. No match shows: "No element matches “xyz”. Try a name like gold or a symbol like Au." "🎲 Surprise me" opens a random element.
- [x] Step 5: Quiz dialog: progress ("Question 3 of 10"), streak counter, question, big tappable options. After answering, all options lock, the right one turns green with ✓, a wrong pick turns pink with ✗, and the explanation plus a "See this element" link appears. A "Next question" button follows, and the final screen shows the score, the best score (localStorage) and "Play again". A 10/10 round triggers the one emoji burst.
- [x] Step 5a: Fun filter chips from `PT.TAGS` highlight matching elements.
- [x] Step 5b: Pop quiz: when the toggle is on and someone has opened 5 different elements since the last pop quiz, a small card slides in with `Quiz.popQuestion` about one of them. It can be answered or dismissed.
- [x] Step 5c: List view toggle (Table / List), remembered in localStorage.
- [x] Step 6: Screenshot at 1440×900 (laptop), 1024×768 (tablet) and 390×844 (phone) with `bash scripts/screenshot.sh`. Check: no tile text overflows; the spotlight text fits; the phone table scrolls and tiles are ≥ 44px; the drawer becomes a bottom sheet on the phone; the quiz options are full-width on the phone. Fix and re-shoot until clean.
- [x] Step 7: Commit `feat: interactive periodic table page`.

### Task 6: README with publish and update steps

- [x] Step 1: Write the README sections:
  - **Run it:** double-click `index.html`, or `python3 -m http.server 8000` and open `http://localhost:8000`.
  - **Try it on your phone:** `python3 -m http.server 8000 --bind 0.0.0.0`, find the laptop's IP with `ipconfig getifaddr en0`, and open `http://<that-ip>:8000` on a phone on the same Wi-Fi.
  - **Test it:** `bash scripts/test.sh`.
  - **Publish (one time), GitHub Pages:** `gh repo create jared-chemistry --public --source . --push`, then `gh api -X POST repos/<owner>/jared-chemistry/pages -f "source[branch]=main" -f "source[path]=/"`. The site goes live at `https://<owner>.github.io/jared-chemistry/` in about a minute. It's free, has HTTPS, and works on any phone or laptop browser. Alternative: drag the folder onto Netlify Drop.
  - **Update later:** edit a record in `js/data/…` (or add a quiz statement), run `bash scripts/test.sh`, `git commit`, `git push`. Pages redeploys in about a minute; CI re-runs the tests. If the old version still shows, hard-refresh (Cmd+Shift+R, or pull to refresh on a phone), because GitHub Pages caches files for up to 10 minutes.
  - **How the data is organized:** the field meanings from the Data Schema, so anyone can add a fun fact.
- [x] Step 2: Commit `docs: add README with publish and update steps`.
- [x] Step 3: Publishing makes the site public, so ask the user before running the `gh repo create` / Pages commands.

---

## Review Log (five passes over the plan)

Each pass re-read the whole plan through one lens and changed the plan in place. The log records what changed and why.

### Pass 1: requirement coverage (R1–R12 → tasks)
- Gap: "the system pops up questions" had no task. v1 only had a quiz button. Added pop quizzes (R8, `Quiz.popQuestion`, Task 5 Step 5b).
- Gap: nothing made the request's examples (bombs, jet engines, food) browsable. Added the `tags` field, `PT.TAGS`/`PT.filterByTag` and fun filter chips (R6a, Task 5 Step 5a).
- Checked: R1–R5, R7 and R12 already map to Tasks 2, 3 and 5 and the commit steps. R11 maps to Task 6 but is thin (revisited in Pass 5).

### Pass 2: data quality and truthfulness
- Risk: 118 hand-written records invite mistakes, and the prize field invites invented prizes. Added a "Prize facts" table that is the only source of prize claims, and named the sources for mass and year.
- Added spot checks against reference values, so a typo in a well-known element fails the tests.
- Found an ambiguity: two elements with the same or name-revealing `famousFor` would break the quiz. Added uniqueness and name-leak checks.
- Added length limits, so long text can't overflow the spotlight or the phone sheet.
- Tightened the quiz bank rules: a balanced true/false split and no "technically true" false answers.

### Pass 3: intuitive, interactive, fun UI
- Gap: v1 had no design direction, so the build would fall back to a generic look. Added the Design section: palette, type, wireframe, principles and a signature idea (the spotlight lives in the table's natural gap).
- Gap: the detail panel had no reading order. Fixed the order to fun fact first, since that's why people click, and added prev/next browsing so exploring never dead-ends.
- Gap: quiz feedback was vague. It now spells out locking, ✓/✗, the explanation, the "See this element" link, a streak counter and the best score.
- Added empty-search copy and a "Surprise me" button for people who don't know where to start.
- Chose restraint: a single celebration moment (a perfect round), so the fun doesn't turn into noise.

### Pass 4: mobile and laptop, accessibility
- Gap: fun facts depended on hover, which phones don't have. Tapping now opens the details with the fun fact first, and hover effects are limited to `(hover: hover)` devices.
- Gap: an 18-column table can't fit a 390px phone at a tappable size (it would be about 20px per tile). Chose a sideways-scrolling table with 48px tiles and a swipe hint, plus a List view as the no-scroll alternative.
- Added a breakpoint table (laptop / tablet / phone), so each layout decision is pinned rather than improvised.
- Added the accessibility floor: button tiles with labels, `<dialog>` focus handling, a visible focus ring, no color-only signals, reduced motion.
- Screenshots now cover three sizes, including a 1024px tablet, with a concrete checklist.

### Pass 5: consistency, failure modes, publish and update
- Added the Review Focus section: the five things most likely to bite a real user (no hover on touch, double-taps, odd search text, blocked storage, a pop quiz at a bad moment), each pinned to a named test in its owning task.
- Gap: the quiz had no session API, so the UI would have to invent scoring and a double tap could score twice. Added `createSession` / `answer` / `next` / `shouldPop` with tests.
- Gap: the search rules were ambiguous ("matches name"). Pinned trim, digits and contains rules with edge-case tests. Added `PT.store` for safe localStorage.
- Gap: Task 6 said only "write how to publish". It now gives exact GitHub Pages commands, phone testing on Wi-Fi, the update loop, cache-refresh advice, and CI (`.github/workflows/test.yml`) so later edits can't silently break the site.
- Consistency check: `Quiz.popQuestion`, `Quiz.makeRound`, `PT.gridPosition`, `PT.searchElements`, `PT.filterByTag`, `PT.TAGS`, `PT.CATEGORIES` and `PT.store` are spelled the same in every task. Category keys in the schema match the palette table, and the tag keys match `PT.TAGS`.
- Proportion: the plan stays decisions-only. No function bodies, only signatures, values and tests.

**Result:** v1 → v5. The plan now covers all requirements R1–R12 (plus R6a), pins its facts to sources, has a deliberate design, works on touch and narrow screens, and defines how to ship and maintain the site.

---

## Execution Notes (2026-12-19)

All six tasks are done and committed. Final check: `bash scripts/test.sh` reports 118 elements OK, 53 quiz statements OK, and 18 of 18 logic tests passing.

Where the build differed from the plan, and why:
- **Prize wording.** For discoveries with no prize, the data says "No Nobel. That prize didn't exist until 1901." (or "No Nobel for this one" for later discoveries) instead of a flat "no prize". Some discoverers received lesser honors we didn't want to deny by accident, and "no Nobel" is always checkable.
- **`Question.kind`.** Questions carry a `kind` field (`bank`, `symbol`, `famous`, `discoverer`) so tests can check a round's mix.
- **`scripts/test.sh`** runs both suites even if the first fails, so one failure can't hide another.
- **Phone screenshots.** Headless Chrome won't make windows narrower than about 500px, so the true 390px phone check renders the page inside a 390px iframe. Verified: no horizontal page overflow; the table scrolls sideways inside its own container.
- **Phone header.** The first phone screenshot showed the fun-filter chips pushing the table halfway down the screen. On phones the chips are now one sideways-scrolling row.
- **Interaction checks run in headless Chrome:** the drawer opens on laptop and phone; the quiz ignores a double answer; the "goes boom" filter finds 15 elements; a search with no results shows the help message; a pop quiz appears after 5 viewed elements, can be answered, and "Turn off pop quizzes" persists; List view shows 118 rows, or 14 with "In your food".
