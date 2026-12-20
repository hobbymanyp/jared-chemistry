# Middle-School Chemistry Course: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Grow Element Explorers from a periodic table into a complete US middle-school (grades 6–8) chemistry course. A student who spends 2–3 hours a week covers everything in about 14 weeks and is ready for their state's grade 8 science test.

**Architecture:** A new page, `course.html`, holds 12 units. Each unit has short lessons, key equations, labs, common mistakes, must-know points, a mind map and a 10-question unit test. A final test mixes all units. The course's study cards join the existing spaced-review cards, and its progress (lessons read, test scores) is saved by the same `Progress` module, so it syncs through the existing sign-in. The periodic table and the course link to each other: element cards show the units that use them, and units link to their elements. Content is strict JSON in classic-script wrappers, with one file per unit per language. It loads only when needed.

**Tech stack:** as today. Static GitHub Pages site, vanilla JS classic scripts, no build step, `PT.store` and `Progress` for storage, Firebase sync already in place, Python checks plus headless Chrome tests in `scripts/test.sh`.

**Status (2026-12-20):** done. English, Chinese, French and Spanish are published (PRs #6, #7, #8 and the Spanish PR). The site before the course is tagged `v1.0.0`.

**Spec:** the owner's request (2026-12-20). In summary:

- Extend the site to all of US middle-school chemistry and tie the periodic table to equations, experiments, common tests, common mistakes and mind maps.
- Study cards must also cover lab results, equations, exam points and mistakes.
- Goal: a few hours a week covers everything, and the student can pass a middle-school chemistry test.
- Order: plan, then at least 5 reviews (consistency, coverage, simplification), then commit the plan.
- Then build English, test, commit and publish. Repeat for Chinese, then French, then Spanish. Finish with a summary.
- The release tag before any of this is done: `v1.0.0` and branch `release/v1.0`.

## Global Constraints

- Audience: US students in grades 6–8 (ages 11–14). Reading level grade 6–8: sentences of at most 25 words, and every new term is defined when first used.
- Standards: NGSS *MS-PS1 Matter and Its Interactions* (PS1-1 to PS1-6) plus the chemistry parts of MS-PS3 (thermal energy and particle motion). These are the standards most US states' grade 8 science tests are built on.
- Pace: 12 units of about 2.5 hours each, plus about 10 minutes of card review on most days. At 2–3 hours a week the course takes about 14 weeks (12 units plus 2 weeks of review and the final test).
- Every practice question is original. Never copy items from real state tests. Naming the tests (CAST, STAAR, the New York Grade 8 Science test, Florida's Statewide Science Assessment) is fine.
- Safety: a lab marked `"kind": "home"` uses only kitchen-safe materials, with an adult: no flames, no strong acids or bases, no bleach, nothing heated beyond hot tap water. Anything else is `"kind": "class"` and says "only in a school lab with a teacher".
- Chemistry must be correct. Every equation balances, uses real element symbols, and is checked by `tests/check_data.py`.
- Formulas are never translated. Text fields are.
- Allowed markup inside text: `<b> <i> <sub> <sup>` only.
- The site stays static. No new libraries and no server. `file://` keeps working, apart from sign-in.
- Language order: English, then Chinese (简体), then French, then Spanish. Each language is tested and published before the next starts.
  - Until a language is done, its course pages show the English content with one translated note (`course.notYet`).
  - `window.COURSE_LANGS` in `js/course/units.js` lists the finished languages and is the only switch.
- French typography: curly apostrophe ’ and a space before ? ! : ;. Chinese: full-width punctuation. Spanish: ¿ ¡.
- Design: reuse the site's existing look (the games page's banner, buttons, cards and colors). Introduce no new visual language.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. PR bodies end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

## Review Focus

These are the inputs and conditions most likely to bite a student that no task's main tests cover. The test for each is added to its owning task.

1. **A translation is missing a field or a whole file fails to load (offline).** The student still sees English for that field, and the review skips course cards it cannot show, instead of showing "undefined" or a blank card. Tests: Task 1 (`localize` falls back per field) and Task 5 (review skips unknown cards).
2. **Old progress has only element cards, or a progress code comes from v1.0.** It merges without losing anything, and the "explored N/118" count still counts only elements. Test: Task 2.
3. **The student opens `course.html#u99`, `#u7/test` or a broken hash.** They land on the course home or that unit's test, never a blank page. Test: Task 1 (`Course.route`).
4. **Shuffled answer options.** The correct answer is still marked correct after shuffling, and no option says "all/none of the above" (which breaks when shuffled). Tests: Task 1 (`Course.quiz`) and the data check in Task 1.
5. **A phone 360 px wide with long Chinese or French text, a wide mind map, or a long equation.** Nothing overflows the page sideways; the mind map scrolls inside its box. Check: the screenshots in Tasks 4 and 6, at 390 px and 1280 px.

---

## Course outline (the content spec)

These 12 units cover NGSS MS-PS1-1 to 6 and the particle-motion parts of MS-PS3. The elements listed are the ones a unit links to the periodic table.

| Id | Unit (UI key `unit.uN`) | Emoji | NGSS | Lessons (3–4) | Elements |
|---|---|---|---|---|---|
| u1 | Lab safety and measurement | 🥽 | practices; MS-PS1-2 | Safety rules and symbols; Measuring mass, volume and temperature (SI units); The scientific method and fair tests; Reading graphs and data tables | — |
| u2 | Matter and its properties | 🧊 | MS-PS1-2 | Physical properties; Density (d = m/V); Elements, compounds and mixtures; Chemical properties | 13, 26, 29, 79 |
| u3 | States of matter and the particle model | 💨 | MS-PS1-4, MS-PS3-4 | Particles in motion; Solids, liquids and gases; Phase changes and the heating curve; Gas pressure, temperature and volume | 7, 8, 35, 80 |
| u4 | Atoms | ⚛️ | MS-PS1-1 | Protons, neutrons and electrons; Atomic number and mass number; Isotopes; Models of the atom (Dalton to Bohr) | 1, 2, 6, 8 |
| u5 | The periodic table | 🗺️ | MS-PS1-1, MS-PS1-2 | How the table is organized; Metals, nonmetals and metalloids; Families (alkali metals, halogens, noble gases); Valence electrons and patterns | 3, 9, 10, 11, 14, 17, 18, 19 |
| u6 | Bonds, compounds and formulas | 🔗 | MS-PS1-1 | Why atoms bond; Ionic, covalent and metallic bonds; Reading chemical formulas (counting atoms); Molecules and extended structures | 1, 6, 8, 11, 17, 29 |
| u7 | Chemical reactions | 🔥 | MS-PS1-2, MS-PS1-5 | Physical versus chemical change; Signs of a chemical reaction; Reactants and products; Conservation of mass | 6, 8, 12, 26 |
| u8 | Balancing equations and reaction types | ⚖️ | MS-PS1-5 | Coefficients versus subscripts; Balancing step by step; Synthesis and decomposition; Replacement and combustion | 1, 8, 12, 29, 47 |
| u9 | Energy and reaction rates | 🌡️ | MS-PS1-6, MS-PS3-4 | Exothermic and endothermic; Activation energy; What changes reaction speed; Designing a hand warmer or cold pack | 20, 26, 12 |
| u10 | Mixtures and solutions | 🥤 | MS-PS1-2 | Solutes, solvents and solutions; Solubility and concentration; Separating mixtures | 11, 17 |
| u11 | Acids, bases and pH | 🍋 | MS-PS1-2 | Properties of acids and bases; The pH scale; Indicators; Neutralization | 1, 20, 11 |
| u12 | Chemistry in our world | 🌍 | MS-PS1-3 | Natural resources to synthetic materials; Polymers and plastics; Fuels, combustion and carbon dioxide; A peek at nuclear changes | 6, 1, 14, 92 |

**Per unit** (English word counts are limits that `check_data.py` enforces):

- `lessons`: 3–4. Each has a `title` and a `body`. The body is a list of blocks: a string is a paragraph, and a list of strings is a bulleted list. At most 260 words per lesson.
- `keys`: 6–8 must-know points (the "exam points"), each `{front, back}`. Shown as the unit's "Must know for the test" list, and they become study cards.
- `equations`: 0–4, each `{words, formula, note}`. The `formula` is balanced, as in `2H2 + O2 → 2H2O`, and `note` says what it shows. At least 2 equations in each of u6–u12, except u10.
- `labs`: 1–2, each `{title, kind: "home"|"class", safety, materials[], steps[], result, why}`. `result` is what the student should see. At least one `home` lab in each unit where a safe one exists (all units except u12).
- `mistakes`: 4–5, each `{wrong, right}`. `wrong` is a belief students really hold. `right` corrects it and says why.
- `questions`: exactly 10, each `{q, options: [4 strings], answer: 0–3, explain, table?}`. They are exam-style. At least 3 per unit are scenario or data questions, and `table` is an optional grid of strings, at most 1 per unit. Wrong options come from the unit's mistakes.
- `map`: `{label, children}` up to 3 levels deep, labels at most 48 characters. This is the unit's mind map.

**Course-wide (`about`):** `{intro[], plan[], tests[]}`.

- `intro`: how to use the course.
- `plan`: the 14-week plan, one string per week.
- `tests`: what grade 8 state science tests look like (multiple choice, scenarios, data tables, claim–evidence–reasoning) and how to prepare.

**Study cards** are made from the content, so nothing is written twice. Their front labels are UI keys:

| Card id | From | Front | Back |
|---|---|---|---|
| `uN.kI` | `keys[I-1]` | `front` | `back` |
| `uN.eI` | `equations[I-1]` | "Write the balanced equation: {words}" | formula + note |
| `uN.lI` | `labs[I-1]` | "Lab: {title}. What happens?" | result + why |
| `uN.mI` | `mistakes[I-1]` | "Spot the mistake: “{wrong}”" | right |

A card joins the review list the first time the student flips it on the unit page (`Progress.see(id)`), just as element cards do today.

**Progress keys** (all synced; numbers merge by taking the larger value):

- `course.uN.rI` = 1 when lesson I of unit N has been opened (I is 1–4).
- `course.uN.test` = best unit-test score, 0–100.
- `course.final` = best final-test score, 0–100.

A unit is **done** when all its lessons are read and its test best is at least `Course.PASS` = 80. The final test is 24 questions (2 random ones from each unit). 80% or more says "Ready for your test".

## Files

| File | Responsibility |
|---|---|
| `js/course/units.js` | `window.COURSE_UNITS` (12 × `{id, emoji, ngss[], elements[], lessons}`, where `lessons` is the lesson count) and `window.COURSE_LANGS` (the finished languages). Strict JSON. Loaded by `index.html` and `course.html`. |
| `js/course/<lang>/uN.js`, `js/course/<lang>/about.js` | Unit content. `en` holds every field. Other languages hold the same shape with only text fields (no `answer`, `kind` or `formula`). The wrapper is exactly `(window.COURSE_DATA = window.COURSE_DATA \|\| {})["en.u7"] = {…};`. |
| `js/course.js` | `window.Course`: loading, localizing, formulas, cards, progress, quiz building, routing. No DOM except script loading. |
| `js/course-page.js` | The course page UI: home, unit view, tests, language menu. |
| `course.html`, `css/course.css` | The course page, styled like `games.html` (it reuses `css/styles.css` and the games banner styles). |
| `js/progress.js` | Accepts course card ids and the course keys; element stats count only element cards. |
| `js/app.js`, `index.html` | Course link in the banner; "In the course" chips on element cards; review shows course cards; My progress shows course progress; `?review=1`. |
| `games.html` | A course link in the hub. |
| `js/i18n/en.js`, `js/i18n/<lang>/ui.js` | `course.*` and `unit.uN` keys. |
| `tests/check_data.py` | Course schema, word limits, markup, equation balance, translation shape. |
| `tests/test-course.js`, `tests/test-progress.js`, `tests/index.html`, `tests/tap-check.html` | Logic tests; the tap check covers `course.html`. |
| `README.md` | A "Chemistry course" section. |

## Tasks

### Phase A: English

### Task 1: Course data format, `Course` logic and data checks

**Files:**
- Create: `js/course/units.js`, `js/course.js`, `tests/test-course.js`
- Modify: `tests/check_data.py`, `tests/index.html` (load `js/course/units.js`, `js/course.js`, `test-course.js`)

**Interfaces:**
- Consumes: `PT.store`, `Progress.isCardId` (Task 2), `window.t`, `i18n.lang()`.
- Produces (`window.Course`):
  - `PASS` = 80, `FILES` = `["about","u1",…,"u12"]`
  - `load(lang, done(err))`: injects the English files, then this language's if it is in `COURSE_LANGS`. Idempotent.
  - `ready(lang) → bool`
  - `units() → [unitMeta]`, `unit(id) → localized unit | null`, `about() → localized about | null`
  - `localize(en, tr) → object`: deep overlay. Keeps English for `answer`, `kind` and `formula`, and for any missing or empty string. A list in `tr` of a different length → English list.
  - `formulaHtml(text) → html`: digits right after a letter or `)` become `<sub>`; `^2+` / `^-` become `<sup>`; a leading coefficient stays normal size; the text is escaped first.
  - `cards(unitId) → [{id, kind: "k"|"e"|"l"|"m", front, back}]`, where `back` is HTML. `card(id) → card | null`.
  - `unitProgress(id) → {read, lessons, test: number|null, done}`, `summary() → {done, total: 12, final: number|null}`
  - `markRead(unitId, i)`, `saveScore(key, percent)`, which keeps the best.
  - `quiz(questions, rng) → [{q, options, answer, explain, table}]`, with options shuffled and `answer` following the right one.
  - `finalQuestions(rng) → 24 questions`, 2 per unit.
  - `route(hash) → {view: "home"|"unit"|"test"|"final", unit: id|null}`
  - `unitsFor(elementNumber) → [unitId]`: works from `units.js` alone, without loading content.

- [ ] **Step 1: Write the failing tests** in `tests/test-course.js`, using a small inline fixture (not the real files):

```js
test("course: formulas get subscripts, charges and a plain coefficient", function () {
  assertEqual(Course.formulaHtml("2H2O"), "2H<sub>2</sub>O");
  assertEqual(Course.formulaHtml("Ca(OH)2"), "Ca(OH)<sub>2</sub>");
  assertEqual(Course.formulaHtml("Na^+ + Cl^-"), "Na<sup>+</sup> + Cl<sup>−</sup>");
  assertEqual(Course.formulaHtml("SO4^2-"), "SO<sub>4</sub><sup>2−</sup>");
  assertEqual(Course.formulaHtml("<b>"), "&lt;b&gt;");
});
test("course: a translation overlays text and falls back to English per field", function () {
  var en = { title: "A", kind: "home", answer: 2, list: ["x", "y"], formula: "H2O" };
  var out = Course.localize(en, { title: "甲", kind: "家", answer: 0, list: ["甲"], formula: "水" });
  assertEqual(out, { title: "甲", kind: "home", answer: 2, list: ["x", "y"], formula: "H2O" });
  assertEqual(Course.localize(en, { title: "" }).title, "A");
});
test("course: routes", function () {
  assertEqual(Course.route("#u7"), { view: "unit", unit: "u7" });
  assertEqual(Course.route("#u7/test"), { view: "test", unit: "u7" });
  assertEqual(Course.route("#final"), { view: "final", unit: null });
  assertEqual(Course.route("#u99"), { view: "home", unit: null });
  assertEqual(Course.route(""), { view: "home", unit: null });
});
test("course: shuffled options keep the right answer", function () {
  var qs = [{ q: "?", options: ["a", "b", "c", "d"], answer: 2, explain: "" }];
  for (var s = 1; s < 20; s++) { var r = Course.quiz(qs, seeded(s))[0]; assertEqual(r.options[r.answer], "c"); }
});
test("course: cards are made from keys, equations, labs and mistakes", function () { /* fixture unit → ids ["u1.k1","u1.e1","u1.l1","u1.m1"], fronts use course.card* keys */ });
test("course: a unit is done with every lesson read and a test of 80 or more", function () { /* markRead + saveScore(79) → not done; saveScore(80) → done; saveScore(60) keeps 80 */ });
test("course: unitsFor finds the units that link an element", function () { assert(Course.unitsFor(17).indexOf("u5") >= 0); });
```

`seeded(s)` is a small mulberry32 helper inside the test file.

- [ ] **Step 2: Run** `bash scripts/test.sh` and expect it to FAIL: `Course is not defined`.
- [ ] **Step 3: Implement `js/course/units.js` and `js/course.js`** to the interface above. `load` adds `<script>` tags for `js/course/<lang>/<file>.js?v=APP_VERSION` one after another (as `i18n.load` does), and its error reports the first file that failed.
- [ ] **Step 4: Add `check_course()` to `tests/check_data.py`.** It runs on every unit file in every language in `COURSE_LANGS`:
  - The counts in "Per unit" and the 260-word lesson limit (English only).
  - Markup: only the allowed tags; no other `<`.
  - Questions: 4 distinct non-empty options; `answer` from 0 to 3; no option matching `/(all|none|both) of the above/i`.
  - At most one question with `table`, and every row of a table has the same length.
  - Map: depth at most 3, labels at most 48 characters.
  - Equations: there is a `→`, the symbols are real (from the element data), and the formula **balances**. Count atoms on each side, handling coefficients, parentheses, `^` charges and the `(s) (l) (g) (aq)` state labels.
  - Translations have the same shape as English, with a non-empty string wherever English has one (except `kind`, `formula` and `answer`).
  - `units.js`: 12 units with ids `u1`–`u12`; element numbers from 1 to 118; each `lessons` matches its file.
  - The UI keys `unit.u1`–`unit.u12` and all `course.*` keys are present in English. Languages not in `COURSE_LANGS` may lack `course.*` and `unit.*`, except `course.notYet`, `course.cta` and `course.open`, which every language needs.
- [ ] **Step 5: Run** `bash scripts/test.sh` and expect PASS. Also check the balance checker against bad input: `H2 + O2 → H2O` must fail, so temporarily feed it a broken copy.
- [ ] **Step 6: Commit** with the message `feat: course data format, Course logic and data checks`.

### Task 2: Progress learns course cards and course scores

**Files:** Modify `js/progress.js`, `tests/test-progress.js`

**Interfaces:**
- Produces:
  - `Progress.isCardId(id) → bool`: true for 1–118 or `/^u([1-9]|1[0-2])\.[kelm][1-9]\d?$/`.
  - `due()` returns numbers for element cards and strings for course cards.
  - `stats()` returns `{explored, courseCards, due, mastered}`. `explored` counts element cards only; `due` and `mastered` count all cards.
  - `SYNCED` also matches `/^course\.(u([1-9]|1[0-2])\.(r[1-4]|test)|final)$/`.

- [ ] **Step 1: Failing tests.** Each is one `test(...)` in `tests/test-progress.js`:
  - `see("u7.k1")` then `due(tomorrow)` equals `["u7.k1"]`.
  - `stats().explored` ignores course cards.
  - `merge` keeps `u7.k1`, drops `u7.x1`, `u13.k1` and `u7.k0`, and takes the maximum for `course.u7.test`.
  - A v1.0 snapshot that has only numeric cards merges with a new one without losing either.
  - `isSynced("course.final")` is true, and `isSynced("course.u7.r5")` is false.
- [ ] **Step 2: Run** the tests and expect them to FAIL.
- [ ] **Step 3: Implement.** `goodCard(id, c)` uses `isCardId`. `due` maps an id with `/^\d+$/` to a Number and keeps other ids as strings, sorted by due day, then by id.
- [ ] **Step 4: Run** the tests and expect PASS.
- [ ] **Step 5: Commit** with the message `feat: progress keeps course cards and course scores`.

### Task 3: English content, units 1–6 and `about`

**Files:** Create `js/course/en/about.js` and `js/course/en/u1.js` to `u6.js`. Modify `js/i18n/en.js` (`unit.u1`–`unit.u12` titles as in the outline).

- [ ] **Step 1:** Write the 7 files to the content spec. For each unit, first list its mistakes, then write questions whose wrong options come from those mistakes.
- [ ] **Step 2: Run** `python3 tests/check_data.py`. Expected: no course problems for u1–u6. u7–u12 are reported missing until Task 4, so for this step only, run the check with the remaining units' files absent and expect only "missing" problems.
- [ ] **Step 3: Self-check the facts**, one line each for every number and claim:
  - water's density is 1 g/cm³ (1 g/mL);
  - water boils at 100 °C (212 °F) at sea level;
  - pH 7 is neutral (at 25 °C);
  - a proton or neutron is about 1 u, and an electron is about 1/1836 of that;
  - the atomic number is the number of protons.
- [ ] **Step 4: Commit** with the message `content: course units 1–6 and course guide (English)`.

### Task 4: English content, units 7–12

**Files:** Create `js/course/en/u7.js` to `u12.js`.

- [ ] **Step 1:** Write the 6 files. The equations must include:
  - **u7:** iron rusting `4Fe + 3O2 → 2Fe2O3`; magnesium burning `2Mg + O2 → 2MgO`
  - **u8:** water `2H2 + O2 → 2H2O`; decomposition `2H2O → 2H2 + O2`; single replacement `Cu + 2AgNO3 → Cu(NO3)2 + 2Ag`; methane combustion `CH4 + 2O2 → CO2 + 2H2O`
  - **u9:** an instant cold pack `NH4NO3(s) → NH4^+(aq) + NO3^-(aq)`; photosynthesis `6CO2 + 6H2O → C6H12O6 + 6O2`
  - **u11:** neutralization `HCl + NaOH → NaCl + H2O`; baking soda and vinegar `NaHCO3 + CH3COOH → CH3COONa + H2O + CO2`
  - **u12:** propane `C3H8 + 5O2 → 3CO2 + 4H2O`; cellular respiration `C6H12O6 + 6O2 → 6CO2 + 6H2O`
- [ ] **Step 2: Run** `bash scripts/test.sh` and expect PASS. All 12 units now validate and every equation balances.
- [ ] **Step 3: Commit** with the message `content: course units 7–12 (English)`.

### Task 5: The course page

**Files:** Create `course.html`, `js/course-page.js`, `css/course.css`. Modify `js/i18n/en.js` (`course.*` keys).

**Interfaces:**
- Consumes: `Course.*` (Task 1), `Progress.see`, `Progress.stats`, `t`, `i18n.load`.
- Page structure, built from `Course.route(location.hash)` and redrawn on `hashchange` and on a language change:
  - **Home.**
    1. A banner like the games page: back link, title "Middle School Chemistry", tagline, language menu.
    2. A "How it works" box from `about.intro`, with the overall progress ("3 of 12 units done").
    3. A review chip: "🔁 Review N cards" links to `index.html?review=1` when cards are due.
    4. The 12 unit cards: emoji, "Unit N", title, a progress bar, and ✓ when done.
    5. The course mind map: the root is "Chemistry", the units are its branches, and each unit's top-level map labels hang under it.
    6. The 14-week plan (`about.plan`).
    7. About your test (`about.tests`), with the Final test button and its best score.
  - **Unit (`#uN`).**
    1. Header: emoji, title, NGSS tags.
    2. Element chips, linking to `index.html?el=N`.
    3. Lessons as `<details>`; opening one calls `Course.markRead`.
    4. Must know for the test (the `keys`).
    5. Key equations, drawn with `formulaHtml`.
    6. Labs: a "Try at home with an adult" or "School lab only" badge, safety, materials, steps, then "What you'll see" folded.
    7. Common mistakes (✗ wrong / ✓ right).
    8. Study cards: a grid of flip cards; flipping one calls `Progress.see(id)`.
    9. Mind map, the unit test button with its best score, and Previous/Next unit.
  - **Test (`#uN/test`, `#final`).** One question at a time, with options as buttons. After answering, the right one turns green and the explanation shows. The end shows the score and saves it with `Course.saveScore`, with links to retry or go back. It uses the same look as the site's quiz dialog.
- If the language isn't in `COURSE_LANGS`, a notice shows `course.notYet` above the English content.
- `js/course-page.js` exposes `window.CoursePage = { KEYS }` and only builds the page when `#coursePage` exists, so the logic tests can load it.
- Mind maps are nested `<ul>` with CSS connector lines, inside a box that scrolls sideways (`overflow-x: auto`).

- [ ] **Step 1: Failing test** in `tests/test-course.js`: "course page: every course.* key the page uses exists in English". `js/course-page.js` exports `CoursePage.KEYS`, the list of keys it uses.
- [ ] **Step 2: Implement** the page. Copy the games page's language-menu pattern (`.lang` label + `<select id="lang">`, saved in `PT.store` under `lang`). The page also loads `table.js`, `progress.js`, `cloud-config.js` and `cloud.js` (so sign-in syncs here too), and the element data (for chip names).
- [ ] **Step 3: Add** `course.html` to `tests/tap-check.html` cases (at 390 and 1200 px).
- [ ] **Step 4: Run** `bash scripts/test.sh` and expect PASS.
- [ ] **Step 5: Screenshot** home, u5, u8 and the u8 test at 390 px and 1280 px (headless Chrome, served from `localhost`). Fix anything that overflows sideways or is cramped.
- [ ] **Step 6: Commit** with the message `feat: course page with units, labs, mistakes, cards, mind maps and tests`.

### Task 6: Tie the course into the table, review, My progress and games

**Files:** Modify `index.html`, `js/app.js`, `css/styles.css`, `games.html`, `js/games/text.js`, `js/i18n/en.js`, `README.md`.

- `index.html` also loads `js/course/units.js` and `js/course.js` (small; unit content still loads only for a review). Produces `Course.reviewable(ids) → ids` (added to `js/course.js`).
- Banner: add `<a class="course-cta" href="course.html">` with `course.cta` ("🧪 Middle-school chemistry course") under the tagline. The toolbar stays as it is, because it is already full on phones.
- Element card (drawer): an "In the course" row with one chip per `Course.unitsFor(n)`, showing emoji and unit title and linking to `course.html#uN`. The row is hidden when there are none.
- Review:
  - If `Progress.due()` has course ids, `openReview` first calls `Course.load(lang)`.
  - Course cards show the unit emoji and "Unit N" in the tile, the card `front` as the question, and the `back` as the answer.
  - Ids that `Course.card` can't resolve (the files didn't load) are skipped. If nothing is left, the review doesn't open, and the review button shows `course.loadFailed` for 3 seconds.
- `?review=1` opens the review (used by the course page).
- My progress: a "Chemistry course" section showing "{done} of 12 units done", the final-test best, and an "Open the course" link.
- Games hub: a `hub-course` link next to `hub-me`.
- README: a "Chemistry course" section covering the units, the pace, the data files, how to add a language (append it to `COURSE_LANGS`), and the checks.
- [ ] **Step 1: Failing tests**, each a `test(...)` in `tests/test-course.js` or `tests/test-progress.js`:
  - An unknown course card id is skipped by the review list builder. Factor it out as `Course.reviewable(ids) → ids` that have a card.
  - `stats().courseCards` is counted.
- [ ] **Step 2: Implement.** Run `bash scripts/bump-version.sh`, then `bash scripts/test.sh` and expect PASS.
- [ ] **Step 3: Screenshots:**
  - the index banner with the course link, at 390 px and 1280 px;
  - an element card with course chips;
  - a review showing one course card and one element card;
  - My progress with the course section.
- [ ] **Step 4: Commit** with the message `feat: link the course with the periodic table, review, My progress and games`.

### Task 7: Publish English

- [ ] **Step 1:** `bash scripts/test.sh` must say **Everything passed**.
- [ ] **Step 2:** Push the branch `feat/course-en`, run `gh pr create`, wait with `gh pr checks --watch`, then `gh pr merge --merge --delete-branch`.
- [ ] **Step 3:** Poll `gh api repos/hobbymanyp/jared-chemistry/pages/builds/latest` until it shows `built` for the merge commit.
- [ ] **Step 4:** On the live site, check:
  - `course.html` and `course.html#u8/test` load;
  - `?el=17` shows the course chips;
  - a flipped course card appears in the review the next day (simulate this by seeding `cards` with yesterday's due day in a scratch profile).

### Phase B: Chinese · Phase C: French · Phase D: Spanish

Each phase is one task (8, 9, 10) with the same steps. Replace `<lang>` with `zh`, `fr`, `es` in that order.

### Task 8/9/10: Translate the course into `<lang>` and publish

**Files:** Create `js/course/<lang>/about.js` and `u1.js` to `u12.js`. Modify `js/i18n/<lang>/ui.js` (`course.*`, `unit.*`), `js/games/text.js` (the hub link), and `js/course/units.js` (append `<lang>` to `COURSE_LANGS`).

- [ ] **Step 1:** Translate every text field and keep the shape. Formulas stay as they are.
  - **Chinese:** the standard PRC middle-school terms, e.g. 质子, 中子, 电子, 化合物, 混合物, 放热反应, 吸热反应, 中和反应, 溶质, 溶剂, 质量守恒定律, 化学方程式配平.
  - **French and Spanish:** the usual school terms, e.g. "réaction exothermique", "loi de conservation de la masse"; "reacción exotérmica", "ley de conservación de la masa".
- [ ] **Step 2:** Append `<lang>` to `COURSE_LANGS`. Now `check_data.py` requires every file and key for this language. Run `bash scripts/test.sh` and expect PASS.
- [ ] **Step 3:** Screenshot the home page, one unit and one test in `<lang>` at 390 px. Fix any overflow.
- [ ] **Step 4:** Bump the version and commit with the message `content: course in <language>`.
- [ ] **Step 5:** Publish as in Task 7 (branch `feat/course-<lang>`), and verify `course.html?lang=<lang>#u1` live.

### Task 11: Summary

- [ ] Report to the owner: what was built; the content counts (lessons, cards, equations, labs, mistakes, questions per language); the links; what wasn't done; and how to roll back (tag `v1.0.0`).

## Review log

The plan above already includes the fixes from these passes.

**Pass 1: coverage against the request.**

I checked each thing the owner asked for: periodic table, equations, labs, common tests, common mistakes, mind maps, study cards covering labs/equations/exam points/mistakes, the weekly-hours goal, passing a test, the language order, and the release tag. Gaps found:

- **Exam points had no home.** Added `keys` as "Must know for the test", shown on the unit page and turned into cards.
- **"Common tests" was only practice questions.** Added `about.tests` (what the state tests look like, claim–evidence–reasoning, data questions), the final test, and the "Ready for your test" threshold.
- **No explicit pace.** Added `about.plan` (14 weeks) and the pace constraint.
- **The table and the course were linked one way only.** Added `unitsFor` and the element-card chips both ways.

**Pass 2: consistency of names and types.**

- Card ids, lesson keys and unit ids had three spellings (`u01`, `u1`, `unit1`). Now there is one spelling: `uN`, files `uN.js`, cards `uN.[kelm]I`, keys `course.uN.rI`.
- The card-id regex was written in two places. Now it lives only in `Progress.isCardId`, and `Course` uses it.
- Unit titles lived in both the data and the UI keys. Now only in `unit.uN` keys, so `index.html` can show them without loading the course.
- "Done" was defined twice (80% versus "passed"). Now one constant, `Course.PASS` = 80.
- The list of finished languages was kept in both `check_data.py` and JS. Now only `COURSE_LANGS` in `units.js`, and the check reads it.

**Pass 3: simplification.**

- Study cards are no longer written separately: they are made from keys, equations, labs and mistakes, which removes about 100 hand-written cards per language.
- Cut: a separate review on the course page (it links to the existing review instead), course search, "lab done" checkboxes, per-lesson ids, and an SVG mind-map layout (it is now nested lists with CSS).
- The unit test uses all 10 questions instead of sampling, and the final test takes 2 from each unit, so no extra question bank is written.
- The `about` file has 3 parts instead of 5.

**Pass 4: failure modes and tests.**

- Added `localize` fallback per field, `route` for bad hashes, the shuffle-keeps-answer test, and skipping unknown or unloaded review cards (`Course.reviewable`).
- Added a merge test with a v1.0 snapshot and the explored count that excludes course cards.
- Added the "no all/none of the above" data check and the equation balance checker, with a test that a bad equation is caught.

Known risk, accepted: a browser tab left open on the old v1.0 page while signed in could sync and drop course progress (old code doesn't know the new keys). This needs an old tab, sign-in and course use at the same time, and only for the first day after release.

**Pass 5: content quality, pace and exam readiness.**

- Fixed per-unit volumes, so 12 units stay near 2.5 hours each: lessons are capped at 260 words, there are exactly 10 questions, and keys 6–8.
- Wrong options must come from the unit's real mistakes, so the tests teach.
- Every unit must have at least 3 scenario or data questions, because that is how NGSS tests ask.
- Home labs are kitchen-safe only; class labs are clearly marked.
- A fact self-check step covers every number.
- Questions are original, and state tests are named only, never copied.

**Pass 6: languages and release mechanics.**

- `course.notYet`, `course.cta` and `course.open` exist in every language from Phase A, so the course link and the "English for now" note are translated before the course is.
- Each phase only appends to `COURSE_LANGS`, so the checks tighten one language at a time.
- Each phase has its own branch, PR, live check and version bump.
- Terminology lists keep the translations consistent with school textbooks.
- The tap check now covers `course.html`, so the language menu can't silently break there.

**Pass 7: a re-read of the written plan.**

- Task 6 used `Course` on `index.html` without saying the page loads it. Now it says so, and `Course.reviewable` is listed with what Task 6 produces.
- Task 5's key test would have loaded a page script that builds DOM. Now `course-page.js` builds only when `#coursePage` exists.
- Task 3 can't pass the full check alone, because units 7–12 come in Task 4. Its step now says exactly which problems are expected; Task 4's run is the first full pass.
