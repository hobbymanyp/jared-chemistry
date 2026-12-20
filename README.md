# Element Explorers

![Element Explorers banner: element tiles along an explorer’s trail](assets/social-card.png)

A fun, interactive periodic table for curious kids (and grown-ups). All 118 elements, each with:

- its atomic number, symbol, name and atomic weight
- who discovered it, when, and what prize (if any) they won
- what it is, what it does and where we use it
- a funny fact that pops up when you hover (or tap on a phone)

Plus a complete middle-school chemistry course (12 units with lessons, labs, equations, study cards and practice tests), a 10-question quiz, surprise "pop quizzes" while you explore, fun filters ("goes boom", "helps things fly", "in your food"…), search, and a list view for phones.

It's a plain static website: HTML, CSS and JavaScript with no build step and nothing to install.

## Run it on your computer

Either double-click `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Try it on your phone (before publishing)

Put the phone and the laptop on the same Wi-Fi, then on the laptop run:

```bash
python3 -m http.server 8000 --bind 0.0.0.0
ipconfig getifaddr en0          # prints the laptop's address, e.g. 192.168.1.23
```

Open `http://192.168.1.23:8000` (your address) in the phone's browser.

## How it works on phones and laptops

One site adapts to the screen:

| Screen | What you get |
|---|---|
| Laptop (1100px and wider) | The full table fits the screen. Hovering a tile shows its fun fact in the spotlight in the table's empty top area. Clicking opens the details on the right. |
| Tablet (720–1099px) | Same idea with smaller tiles. |
| Phone (under 720px) | Finger-sized tiles in a table you swipe sideways. Tapping a tile opens a bottom sheet with the fun fact first. The **List** button shows every element as an easy scrolling list. |

## Test it

```bash
bash scripts/test.sh          # data checks (Python) + logic tests (headless Chrome)
bash scripts/screenshot.sh    # laptop/tablet/phone screenshots into screenshots/
```

`scripts/test.sh` checks that all 118 elements have every field, that quiz clues don't give away the answer, that well-known values (H 1.008, Fe 55.845, Au 196.97…) are right, and that the grid, search and quiz logic work. GitHub runs the same tests on every push (`.github/workflows/test.yml`).

Note: headless Chrome won't make windows narrower than about 500px, so the "phone" screenshot is wider than a real phone. Use the Wi-Fi method above to see the real thing.

## Publish it (one time) with GitHub Pages

Free, HTTPS, and works on any phone or laptop browser. These steps make the site public.

```bash
# 1. Create a public GitHub repo from this folder and push it
gh repo create jared-chemistry --public --source . --push

# 2. Turn on GitHub Pages, serving the main branch's root folder
gh api -X POST "repos/$(gh api user -q .login)/jared-chemistry/pages" \
  -f "source[branch]=main" -f "source[path]=/"
```

After about a minute the site is live at `https://<your-github-username>.github.io/jared-chemistry/`.
Check progress with `gh api "repos/$(gh api user -q .login)/jared-chemistry/pages/builds/latest" -q .status` (`built` means done).

Prefer clicking? On github.com open the repo, go to **Settings → Pages**, pick **Deploy from a branch → main → / (root)**, and save.

No GitHub? Drag the whole folder onto <https://app.netlify.com/drop> to get a link instantly.

## Languages

The site speaks **English, 中文 (Chinese, Simplified), Español and Français**. Pick one from the 🌐 menu in the header. The choice is remembered, and a link can open a language directly: `…/jared-chemistry/?lang=zh` (or `es`, `fr`). On a first visit, the site follows the browser's language when it's one of these.

Everything is translated: buttons, the Learn guide, quiz questions, element names, every element's story, the 121 true/false statements and the picture captions. Discoverers' personal names are left in their original spelling. Each language loads only when it's picked, so the English page stays fast.

Where things live:

| File | What it holds |
|---|---|
| `js/i18n/en.js` | English interface text and the Learn guide (the reference every language copies) |
| `js/i18n/<code>/ui.js` | That language's interface text, Learn guide, and translations of repeated phrases (`common`) |
| `js/i18n/<code>/el-1.js`, `el-2.js`, `el-3.js` | Elements 1–40, 41–80, 81–118: `[name, about, uses, fun fact, quiz clue, prize, discoverer, picture caption]`. `null` means "use the shared phrase or the original". |
| `js/i18n/<code>/bank.js` | The true/false statements, in the same order as `js/data/quiz-bank.js` |

To fix a translation, edit the line, run `bash scripts/test.sh`, then commit and push. The tests check that every language covers every key, element and statement, that `{placeholders}` match, and that no quiz clue gives away the element's name in that language.

To add a language (Japanese or Russian were planned and skipped for now), copy `js/i18n/fr/` to a new folder such as `js/i18n/ja/`, translate it, add the code to `LANGS` in `js/i18n.js` and `tests/check_data.py`, and add it to the language list test in `tests/test-i18n.js`.

## For students and teachers (grades 4–8)

- **📘 Learn:** a short guide covering what an element is, how to read a tile, what's inside an atom, rows (periods) and columns (groups), metals and nonmetals, solids, liquids and gases, a word list, and "Try this" scavenger-hunt challenges.
- **Inside the atom:** every element card shows its protons, neutrons and electrons, its electron shells, and a shell diagram.
- **Color by:** recolor the table by family, by solid/liquid/gas at room temperature, or by metal/nonmetal/metalloid.
- **Time machine:** slide back through history to see which elements people knew about in a given year.
- **Quiz levels:** 🧭 Explorer (grade 4 and up: fun facts, symbols, discoveries) and 🔬 Scientist (middle school: protons, periods and groups, metals, states of matter).

## Games (English, 中文, Français, Español)

`games.html` (the 🎮 Games button) has three games that teach element families by naming them, no quizzes:

- **⛏️ Deep Dig:** 7 questions a day (the same for everyone; "New dig" for more). Name one element that fits each category within 30 seconds. The rarer your answer, the deeper you dig (common 150 km, uncommon 600 km, rare 1,200 km, plus 620 km for that question's rarest answer), and depth stacks up across the 7 questions on an Earth cross-section. A perfect day reaches about 12,740 km, all the way through the Earth. After each question you see the deepest possible answer; at the end you get a shareable line of squares (🟩 common, 🟦 uncommon, 🟪 rare, 💎 deepest, ⬛ skipped).
- **🔎 Element Hunt:** a category appears ("noble gases", "named after a place", "in your food"…) and you name as many elements as you can before the timer runs out (75–150 seconds, depending on the category's size; finding them all early earns 1 point per second left). Each hunt has a difficulty badge and 3 hints (a hinted answer scores half). Answers are buried in Earth's layers by rarity (🌱 topsoil: common, 🪨 rock: uncommon, 🔥 mantle: rare, 💎 core: the rarest one); each layer shows how many answers are still hidden, and your ⛏️ digs deeper as you find rarer ones, down to the core at 6,371 km. Common answers score 10, uncommon 25, rare 50, and the rarest answer in the set is a 💎 rare find (+50). Wrong answers explain the element's real family. There's a new "Today's hunt" every day, plus unlimited random hunts.
- **⚛️ Hot Atom:** name an element that fits the category before your visible countdown hits zero (10, 15 or 20 seconds per turn), and the atom passes on. If it reaches zero, the atom goes critical: you lose a life and see three answers you could have said. Play **👥 pass and play** with 1–6 people on one device, or **🤖 against the computer** at Easy (knows only common elements, sometimes gets stuck), Normal, or Hard (knows rare ones and answers fast). Last one standing wins.

Kids can type element names in the page's language (铁, fer, hierro), in English, or as symbols. The games follow the language chosen on the main page and have their own 🌐 button. The game logic is in `js/games/` (tested in `tests/test-games.js`); all game wording, in every language, is in `js/games/text.js`.

## Middle-school chemistry course

`course.html` (the 🧪 button in the banner) is a full course in the chemistry US middle schools teach in grades 6–8, built on the NGSS standards MS-PS1-1 to 6 (plus particle motion from MS-PS3). Most states' grade 8 science tests are built on these standards. It has 12 units:

1. Lab safety and measurement
2. Matter and its properties
3. States of matter and the particle model
4. Atoms
5. The periodic table
6. Bonds, compounds and formulas
7. Chemical reactions
8. Balancing equations and reaction types
9. Energy and reaction rates
10. Mixtures and solutions
11. Acids, bases and pH
12. Chemistry in our world

Each unit has:

- **Lessons:** 3–4 short ones.
- **Must know for the test:** the key points.
- **Key equations:** each one balanced.
- **Labs:** 🏠 kitchen-safe ones to try at home with an adult, or 🏫 school-lab-only ones.
- **Common mistakes:** each with its correction.
- **Study cards:** tap to flip.
- **A mind map.**
- **A 10-question unit test:** exam-style multiple choice, at least 3 of them built on a story or a data table.

A unit is **done** when every lesson is read and the unit test scores 80% or more. The **final test** takes 2 questions from each unit (24 in all); 80% or more says "Ready for your test". The course home has a 14-week plan: at 2–3 hours a week, one unit a week, then two weeks of review and the final test.

How it connects to the rest of the site:

- **Study cards join the same review** as the element cards, spaced out along the Ebbinghaus curve. They are made from the key points, equations, labs and mistakes. A card is added the first time it is flipped.
- **Course progress syncs** with sign-in and the progress code, like everything else in My progress:
  - lessons read (`course.uN.rI`)
  - best unit test (`course.uN.test`)
  - best final test (`course.final`)
- **The periodic table and the course link both ways.** Element cards show "In the chemistry course" links. Units link to their elements on the table. My progress shows how many units are done.

The content is in `js/course/<language>/u1.js` … `u12.js` and `about.js`, as strict JSON, one file per unit. `js/course/units.js` lists the units (emoji, standards, elements, lesson count). `tests/check_data.py` checks every unit, including:

- the counts and the 260-word lesson limit;
- only `<b> <i> <sub> <sup>` markup;
- no "all of the above" options;
- that every equation **balances** and uses real element symbols;
- that each translation has the same shape as the English.

The page logic is in `js/course.js` (tested in `tests/test-course.js`) and `js/course-page.js`.

**Languages:** the course is in English, Chinese, French and Spanish. `window.COURSE_LANGS` in `js/course/units.js` lists the languages the course is finished in. Other languages show the English course with a note saying a translation is coming. To add one:

1. Copy `js/course/en/` to `js/course/<code>/` and translate every text field. Formulas and the `answer` and `kind` fields stay English.
2. Translate the `course.*` and `unit.*` keys in `js/i18n/<code>/ui.js`.
3. Append the code to `COURSE_LANGS`. The checks then require every file and key in that language.

## My progress, review and sign-in

Everyone can play as a guest. The site remembers, in the browser on that device:

- every element card the kid has opened
- the quiz best, the Deep Dig best (overall and per day), the Element Hunt best per topic, and the Hot Atom best against the computer

The **👤 … explored** button opens *My progress*: how many elements they've explored, cards to review, best scores, and a progress code.

**Review** follows the Ebbinghaus forgetting curve:

- A card joins the review list the first time it's opened. It's due the next day.
- Each "I remembered" pushes the next review out: 2, 4, 7, 15 and 30 days, then every 60 days.
- "I forgot" brings it back tomorrow.
- The **🔁 Review** button only appears when cards are due, and a session is at most 10 cards. Nothing pops up by itself.

**Progress code:** *Copy my progress code* gives a text code that starts with `EE1:`. Pasting it on another device adds that progress there. Codes only ever add: a better score or a newer card wins, and nothing is deleted. This works with no account, including in mainland China and inside WeChat.

**Sign-in (optional)** keeps progress in the kid's account, so they can pick up where they left off on any device. It is **on**: `js/cloud-config.js` points at the Firebase project `element-explorers-c1a3d` (free Spark plan), with email and password plus Google. Setting `window.CLOUD_CONFIG = null` turns it off again: then no sign-in form shows and nothing extra is downloaded.

There are three ways to sign in, all through one free Firebase project:

1. **Email and password.** The email is the username. "Forgot password?" emails a link to choose a new password, in English or Chinese to match the page. After resetting, the link's *Continue* button comes back to *My progress*. It's a link rather than a 6-digit code because codes would need a paid server and an email-sending service.
2. **Google.** On (`google: true`).
3. **Apple.** Built but off until `apple: true` (needs a paid membership, see below).

How the Firebase project was set up (free, about 15 minutes; repeat these steps for a new project):

1. At [console.firebase.google.com](https://console.firebase.google.com), create a project. Google Analytics isn't needed.
2. Add a **Web app** (the `</>` icon) and copy its `firebaseConfig`.
3. Set up sign-in:
   - Under **Build → Authentication → Sign-in method**, turn on **Email/Password**. Leave "Email link (passwordless sign-in)" off.
   - Turn on **Google** too, if you want it.
   - Under **Authentication → Settings → Authorized domains**, add `hobbymanyp.github.io`.
   - Optional: under **Authentication → Templates → Password reset**, set the sender name (for example "Element Explorers") and the template language.
4. Set up the database:
   - Under **Build → Firestore Database**, create a database in production mode.
   - Under its **Rules** tab, paste the contents of [firestore.rules](firestore.rules) and publish. Each kid can read and write only their own progress.
5. In `js/cloud-config.js`, set:
   ```js
   window.CLOUD_CONFIG = { firebase: { apiKey: "…", authDomain: "…", projectId: "…", appId: "…" }, google: true, apple: false };
   ```
   Use `google: false` if you didn't turn Google on. This web config is meant to be public; the rules above are what protect the data.
6. Run `bash scripts/bump-version.sh`, test, commit and push. The email form (and *Continue with Google*) appears in *My progress*.

About the emails and passwords:

- Passwords need at least 6 characters. Firebase stores them hashed: nobody, including the site owner, can see them.
- Reset emails come from `noreply@<your-project>.firebaseapp.com`, so tell kids to check the spam folder.
- The reset message never says whether an email has an account, so strangers can't use it to find out who has signed up.
- Kids without an email of their own can use a parent's. The form says so.

**What is stored:** one document per kid at `users/{their sign-in id}`, holding the same numbers as above (element numbers, review steps and dates, best scores) and a last-updated time. No names, emails or answers are stored there. The name on the button comes from the sign-in itself and stays in the browser.

**How syncing works:**

- When a kid signs in, the account's copy and the device's copy are merged (bigger scores and newer cards win), and the result is saved to both.
- After any change, the site saves again 3 seconds later. It also checks again when the tab comes back into view.
- **Sign out** saves first, then clears progress from that device, so a shared iPad doesn't carry one kid's progress into the next kid's account.

**Apple sign-in:** needs an Apple Developer Program membership (US$99 a year). With it:

1. Create a Services ID and a key, as in Firebase's "Sign in with Apple" guide.
2. Turn on **Apple** in Firebase's sign-in methods.
3. Set `apple: true` in `js/cloud-config.js`.

**WeChat sign-in is on hold.** Firebase has no WeChat option. It would need all three of these:

- a WeChat Open Platform "website app" under a verified developer account (300 RMB a year, normally for organizations)
- a small server that swaps WeChat's login code for a Firebase sign-in token (Firebase Cloud Functions need the paid Blaze plan)
- in practice, a server reachable from mainland China, since Google services aren't

Until then, kids in WeChat use email sign-in or the progress code. Inside WeChat's built-in browser the Google and Apple buttons are hidden, because Google blocks sign-in there. Firebase itself isn't reachable from mainland China, so kids there use the progress code.

**Languages:** these screens are in all four languages: English, Chinese, French and Spanish.

## Banner and share picture

The banner at the top of the page is drawn in code (an SVG inside `index.html`), with the title as real text so it changes with the language. `assets/social-card.png` is the picture apps show when the link is shared, and `assets/icon-180.png` is the iPhone home-screen icon. After changing the banner, run `python3 scripts/make-social-card.py` to redraw both.

## Share a single element

Add `?el=<number>` to the address to open that element's card directly, for example `https://hobbymanyp.github.io/jared-chemistry/?lang=zh&el=26` opens iron (铁 tiě) in Chinese.

## Pictures

Each element card can show three kinds of pictures, all freely licensed from Wikimedia Commons and credited at the bottom of the card:

- a photo of the element itself, for **all 118**. For the 18 lab-made elements no one has ever seen (101–118), it's a photo of the lab where they were made, with a caption that says so in every language; francium shows the uranium ore that holds a few of its atoms, and fermium a tiny alloy sample
- a photo of something that contains or uses it, or, for lab-made elements, where it was made or who it's named after (all 118)
- portraits of the people who discovered it. When no free portrait exists (24 elements), the card shows a drawing instead, labelled as a drawing in every language: an ancient scene for elements people used before anyone wrote down a discoverer (carbon, sulfur, iron, copper, silver, tin, antimony, gold, mercury, lead), a lab team for the GSI elements (107–112), and a cartoon scientist for the rest. The drawings are SVG made in `js/art.js`.

The pictures are chosen in `scripts/image-picks.json` and turned into `js/data/images.js` by a script. To change a picture:

1. Edit `scripts/image-picks.json`. `things` is an ordered list of Wikipedia articles plus captions (the first one with a free photo wins); `people` lists the discoverers' Wikipedia article titles; `photo` overrides the element's own article.
2. Run `python3 scripts/fetch_images.py` (needs internet, takes a couple of minutes; it prints anything it couldn't find). To refresh only some elements, add `--only 61,72`. Besides `things` and `people`, a pick can name an exact Commons file (`photoFile`), a caption key (`photoCaption`), or labs to show when no sample photo exists (`photoLab`).
3. Run `python3 scripts/save_images.py`. It saves a copy of every picture in `assets/pics/` (skipping ones already saved, deleting ones no longer used) and records each copy's path as `local` in `js/data/images.js`.
4. Run `bash scripts/test.sh`, look at the cards, then commit and push.

The site shows its own copies from `assets/pics/`, so phones don't depend on Wikimedia answering in time. If a copy fails to load, the card tries the Wikimedia original, and if that fails too it shows a drawing of the element (`js/art.js`), so a card never ends up without pictures.

## Update it later

1. Edit the content:
   - Element facts: `js/data/elements-1.js` (1–40), `elements-2.js` (41–80), `elements-3.js` (81–118)
   - Quiz true/false statements: `js/data/quiz-bank.js`
   - Look and feel: `css/styles.css`; behavior: `js/app.js`
2. Check it: `bash scripts/test.sh` (and open `index.html` to look).
3. Stamp a new version, so phones and browsers fetch the new files instead of old cached copies:
   ```bash
   bash scripts/bump-version.sh
   ```
4. Publish it:
   ```bash
   git add -A
   git commit -m "Add a better fun fact for boron"
   git push
   ```
5. GitHub Pages redeploys in about a minute. If you still see the old version, hard-refresh (Cmd+Shift+R on a Mac, Ctrl+Shift+R on Windows, or pull down to refresh on a phone). GitHub caches files for up to 10 minutes.

## The data, field by field

Each element in `js/data/elements-*.js` looks like this. The files must stay valid JSON inside the `concat([...])` wrapper: double quotes, no trailing commas.

| Field | Meaning |
|---|---|
| `number`, `symbol`, `name` | Atomic number, symbol, name |
| `mass` | Atomic weight as text, e.g. `"55.845"`. For radioactive elements, the mass of the longest-lived form in brackets, e.g. `"[294]"` |
| `category` | Family: `alkali-metal`, `alkaline-earth`, `transition-metal`, `post-transition`, `metalloid`, `nonmetal`, `halogen`, `noble-gas`, `lanthanide`, `actinide`, `unknown` |
| `period`, `group` | Row and column (`group` is `null` for elements 58–71 and 90–103) |
| `discoverer`, `year` | Who found it and when (`"Ancient"` if nobody knows) |
| `prize` | Any real prize connected to the discovery. Say so honestly when there wasn't one |
| `summary` | What the element is (max 300 characters) |
| `uses` | 2–3 short "what it does / where we use it" lines |
| `funFact` | The funny fact shown on hover (max 240 characters) |
| `famousFor` | A quiz clue that must NOT contain the element's name or symbol, and must be unique |
| `emoji` | One emoji |
| `tags` | Fun filters: `food`, `body`, `boom`, `flight`, `tech`, `medicine`, `glow`, `money` |

Quiz statements in `js/data/quiz-bank.js` look like:

```json
{"statement": "Gallium can melt in your hand.", "answer": true,
 "explain": "It melts at about 30 °C, which is cooler than your body.", "element": 31}
```

Keep roughly half of them false, and make false ones clearly false.

## Project layout

```
index.html               page structure
css/styles.css           all styling (design tokens at the top)
js/data/                 element facts and quiz statements
js/table.js              grid layout, search, filters, safe storage
js/quiz.js               quiz questions, scoring, pop-quiz timing
js/app.js                connects everything to the page
course.html              the middle-school chemistry course
js/course.js, js/course-page.js, js/course/   course logic, page and content (one file per unit per language)
tests/                   data checks + browser logic tests
scripts/                 test.sh, screenshot.sh
docs/superpowers/plans/  the build plan and its five review passes
```
