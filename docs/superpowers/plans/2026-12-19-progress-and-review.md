# My Progress, Review and Sign-in: Implementation Plan

**Goal:** Remember what each kid has done (cards opened, game and quiz bests) so they can pick up where they left off, and offer an optional review of cards they've already seen, spaced out along the Ebbinghaus forgetting curve. Guests keep using everything without an account. Signing in (Google, Apple, later WeChat) carries progress to any device.

**Architecture:** Progress lives in the browser's own storage first (the `PT.store` helper the site already uses), so guests get all of it with no account. A small optional cloud layer (Firebase Auth plus one Firestore document per user) copies that same data to the account and merges it back on any device. The site stays static on GitHub Pages: no server of our own, no build step.

**Tech stack:** vanilla JS classic scripts (as today), `localStorage`, the Firebase JS SDK "compat" builds loaded from Google's CDN only when sign-in is set up, and the headless Chrome tests in `scripts/test.sh`.

**Expected use:** 10 to 20 kids in total, about 2 hours a week each. Firebase's free plan covers that many times over (50,000 reads and 20,000 writes a day). No billing account is needed for Google sign-in and Firestore.

**Status (2026-12-19):** tasks 1–5 are built and tested (94 browser tests plus the data checks).

- Sign-in is coded but stays off until the owner creates the Firebase project and fills in `js/cloud-config.js` (README, "My progress, review and sign-in").
- One change from the plan: **Sign out** saves to the account and then clears progress from that device, so a shared iPad doesn't carry one kid's progress into the next kid's account.

## Global constraints

- Guests can do everything. Signing in is never required. The sign-in box says: "You're playing as a guest. Your progress is saved on this device. Sign in to pick up where you left off on any device."
- Language order: English first, Chinese second. French and Spanish are on hold: they show the English text for the new features, and `tests/check_data.py` allows that only for the new key prefixes (`me.`, `review.`, `account.`).
- Keep it simple. One storage key per kind of progress, one cloud document per user, no database of our own, no extra libraries beyond the Firebase SDK.
- Nothing changes for visitors when sign-in isn't set up: the sign-in buttons stay hidden, and no Firebase code is downloaded.
- No personal data beyond what sign-in itself gives (Firebase user id; the display name is shown only on the device). The progress document holds only numbers and element numbers.

## What gets recorded

All of these are `PT.store` keys (stored in `localStorage` under `elementParty.`).

| Key | Value | Already exists? | Merge rule (two devices) |
|---|---|---|---|
| `cards` | `{ "26": { "s": step, "d": dueDay, "l": lastChangedMs } }` | new | per element, keep the newer `l` |
| `bestScore` | quiz best | yes | larger number wins |
| `dig.best`, `dig.day.<date>` | Deep Dig best depth / daily best | yes | larger number wins |
| `hunt.best.<category>` | Element Hunt best per category | yes | larger number wins |
| `atom.soloBest` | Hot Atom best against the computer | yes | larger number wins |

Settings (language, view, color mode, Hot Atom setup) stay on each device and are not synced. That avoids "my phone changed my laptop's language" surprises and keeps the merge to two rules.

`dueDay` is a whole day number in the kid's own time zone (`Math.floor((Date.now() - offsetMs) / 86400000)`), so "due today" never flips at a strange hour.

## Review (the Ebbinghaus curve)

- Opening an element's card for the first time adds it to "My cards": step 0, due tomorrow. Opening it again later doesn't change its schedule. Reading isn't reviewing.
- Gaps after each successful review: **1, 2, 4, 7, 15, 30, then every 60 days** (`GAPS = [1, 2, 4, 7, 15, 30, 60]`). This is the usual day-level version of Ebbinghaus review (1, 2, 4, 7, 15 days, then a month).
  - "I remembered": `s = min(s + 1, 6)`, due = today + `GAPS[s]`.
  - "I forgot": `s = 0`, due tomorrow.
- A card counts as **remembered well** once `s >= 5`, which means the kid has already recalled it after a 15-day gap.
- The kid decides. A **Review** button shows how many cards are due (for example "🔁 Review 4"). Nothing pops up by itself.
- A review session is at most 10 cards, most overdue first. Each card works like a flashcard:
  1. Front: the photo (or drawing), the atomic number and the symbol. Prompt: "Do you remember this element's name and one thing it's used for?"
  2. The kid taps "Show answer" to see the name (with pinyin in Chinese), one use and the fun fact.
  3. The kid taps "I remembered" or "I forgot". "Done for now" closes the session at any point.

## My progress panel

A new **👤 Me** button on the main page opens one dialog showing:

1. **Account line:**
   - As a guest: the guest message above, plus the sign-in buttons when sign-in is set up.
   - When signed in: "Signed in as Jared. Your progress is saved to your account." plus a Sign out button.
2. **Elements explored:** X of 118, with a bar. Also how many cards are due for review and how many are remembered well, plus a "Start review" button.
3. **Best scores:** quiz best, Deep Dig best depth, number of Element Hunt categories scored, and Hot Atom best against the computer.
4. **Move my progress:**
   - "Copy my progress code" puts a short text code on the clipboard.
   - "Paste a code" merges a code into this device.
   - This works without any account, including in mainland China and inside WeChat, where Google sign-in can't be used.

On the games page, the hub gets a small "👤 My progress" link to `index.html?me=1`. That page also loads the sync code, so game results reach the account without opening the main page.

## Sign-in

| Provider | Status after this plan | What it needs |
|---|---|---|
| Google | Works as soon as the site has a Firebase project | A free Firebase project, created by the site owner, with the Google provider on and `hobbymanyp.github.io` as an authorized domain |
| Apple | Code is ready; the button appears when `apple: true` is set in the config | An Apple Developer Program membership (US$99 a year), plus a Services ID and key entered in Firebase |
| WeChat | **On hold** (documented, not built) | 1. A WeChat Open Platform "website app" under a verified developer account (300 RMB a year, normally an organization)<br>2. A small server to swap WeChat's code for a Firebase login token (Firebase Cloud Functions need the paid Blaze plan)<br>3. In practice a server reachable from mainland China, since Firebase isn't |

- **The sign-in call:** `signInWithPopup` from a tap on the button. Redirect sign-in breaks in Safari when the site and Firebase's login page are on different domains, which they are here.
- **Inside the WeChat app's browser:** Google blocks sign-in there. The Google button is hidden in that browser, and the progress code is offered instead.
- **Sync:**
  - When the page loads with a signed-in user, and right after signing in: read `users/{uid}`, merge it with this device's data, save the result to both places.
  - After any change to a synced key: save the whole blob to the account 3 seconds later. Several changes in a row are saved together.
  - When the tab comes back into view: read and merge again.
  - The merge is commutative (merging A into B gives the same result as merging B into A), so the order of devices doesn't matter.
- **Firestore rules** (`firestore.rules`, pasted into the Firebase console): a signed-in user can read and write only `users/{their uid}`.

## Files

- `js/progress.js` (new): `Progress` with:
  - `today()`, `GAPS`, `see(n)`, `grade(n, remembered)`, `due()`, `stats()`
  - `snapshot()` (all synced keys), `merge(a, b)`, `apply(snapshot)`
  - `toCode()` / `fromCode(text)` (base64 of the JSON, with a `EE1:` prefix)
  - `onChange(fn)`. It wraps `PT.store.set` once, so the existing game code needs no changes.
- `js/cloud-config.js` (new): `window.CLOUD_CONFIG = null`. Setting it to the Firebase web config turns sign-in on. It may also say `apple: true`.
- `js/cloud.js` (new): `Cloud.ready()`, `Cloud.user()`, `Cloud.signIn("google" | "apple")`, `Cloud.signOut()`, `Cloud.onUser(fn)`. It loads the Firebase compat scripts only when the config is set.
- `index.html`, `js/app.js`, `css/styles.css`: the Me button, the Review button with its due count, the Me dialog, the review dialog, and calling `Progress.see(n)` when a card opens.
- `games.html`, `js/games/ui.js`: load `progress.js`, `cloud-config.js` and `cloud.js`; add the My progress link.
- `js/i18n/en.js`, `js/i18n/zh/ui.js`: new text (`me.*`, `review.*`, `account.*`).
- `tests/test-progress.js` (new), `tests/check_data.py` (on-hold languages rule), `tests/index.html`.
- `firestore.rules` (new), `README.md` (setting up sign-in, what is stored, the WeChat status).

## Tasks

1. **Progress module and tests.**
   - Tests to cover:
     - `see` adds a card due tomorrow and doesn't reschedule a card it already has.
     - `grade` walks the gaps 1, 2, 4, 7, 15, 30, 60, 60.
     - A forgotten card goes back to step 0, due tomorrow.
     - `due()` puts the most overdue first, caps at 10, and skips cards not yet due.
     - `stats()` counts explored, due and remembered well.
     - `merge` keeps the larger best scores and the newer card, gives the same result in either order, and ignores unknown keys.
     - Progress codes round-trip, and junk codes are rejected without changing anything.
     - `onChange` fires for synced keys only.
     - Blocked storage doesn't throw.
   - Run the tests and commit.
2. **Main page: record, review, Me dialog (English).**
   - Opening a card calls `see`.
   - The Review button appears only when cards are due.
   - Build the review flow and the Me dialog (stats, bests, progress code, guest message).
   - Check it in the browser at phone and laptop width; run the tests; commit.
3. **Games page hookup.** Game bests already go through `PT.store`. Load the new scripts, add the link, and check that a Deep Dig result shows up in the Me dialog. Commit.
4. **Sign-in and sync, off by default.**
   - Write `cloud.js`, `cloud-config.js`, `firestore.rules`, and the README setup steps.
   - Tests:
     - With no config, the sign-in buttons are hidden and no Firebase script is requested.
     - The WeChat-browser check hides the Google button.
   - The real sign-in can only be tried once the owner has made the Firebase project.
   - Commit.
5. **Chinese text, on-hold rule, release prep.**
   - Add the zh strings.
   - `check_data.py` allows `me.`, `review.` and `account.` to be missing in fr and es only.
   - Bump the version, run the full tests, commit.
   - Publish only when the owner says so.

## Review log

**Pass 1: consistency.**
- Named the storage keys after the ones the games already write, instead of inventing a second store.
- Same script order on both pages: `table.js` (`PT.store`), then `progress.js`, then `cloud-config.js`, then `cloud.js`.
- Day numbers use the kid's local time everywhere, in both the tests and the code.
- Gap list written once (`GAPS`) and used for both scheduling and the "remembered well" rule.

**Pass 2: coverage.**
- Added the guest message and the "sign in to resume" line (the owner asked for both).
- Added the games-page link and sync, so game results aren't left out.
- Added the quiz best to the synced keys.
- Spelled out the status of all three logins, including WeChat being on hold and why.
- Covered storage being blocked (private browsing): everything still works, but progress lasts only until the tab closes.

**Pass 3: obvious problems.**
- **iPhone Safari deletes a site's storage after 7 days without a visit.** With 2 hours a week, a guest who skips a week could lose everything. The Me dialog says so in one line and points to signing in or the progress code. Adding the site to the Home Screen also avoids it.
- **Firebase and Google sign-in don't work in mainland China, and Google sign-in doesn't work inside WeChat's browser.** The progress code covers both.
- **Login method:** popup instead of redirect sign-in (the Safari problem above).
- **Data safety:** a corrupted or old progress code must never wipe data. Importing only merges.

**Pass 4: simplification.**
- Cut a daily streak (it punishes a weekly rhythm).
- Cut syncing settings.
- Cut a per-card "stop reviewing" switch.
- Cut a separate review page; it's a dialog like the quiz.
- Cut IndexedDB.
- Cut a sync queue for offline changes; the next load merges them anyway.
- Cut file download for the progress code; it's text only.
- Cut building WeChat now.
- Kept the progress code: it's about 20 lines and is the only cross-device path for kids in China.

**Pass 5: testability and rollout.**
- Kept every rule in `progress.js` as pure functions that the headless tests can check.
- Kept the Firebase part thin (sign in, read one document, write one document), so what can't be tested offline stays small.
- Sign-in stays off until the config is filled in, so publishing this plan's work can't break the live site.
- The owner's setup steps are listed in the README.

## Round 2 (owner's request): email and password sign-in

- **What the owner asked for:** email as the username, a password, and a way to get back in after forgetting it. Google waits until the owner creates the Firebase project in a few days. Apple is built but switched off (it costs money). WeChat is dropped.
- **What was built:**
  - Firebase **Email/Password** sign-in, in the same project and with the same sync as Google. There's still no server of our own.
  - "Forgot password?" uses Firebase's free reset email, which contains a **link** to set a new password, and then comes back to *My progress*.
  - A 6-digit code was considered and left out: it needs a server (Cloud Functions, on the paid Blaze plan) plus an email-sending service, which is too much for 10 to 20 users.
- **Switches:** `google` and `apple` in `js/cloud-config.js`, both `false` by default. Email/password is on as soon as the config is filled in.
- **Checks:**
  - The form is checked before calling Firebase (email shape; password at least 6 characters).
  - Firebase error codes map to kid-friendly English and Chinese messages.
  - The reset message is the same whether or not an account exists.
  - Tests: `tests/test-cloud.js`.
