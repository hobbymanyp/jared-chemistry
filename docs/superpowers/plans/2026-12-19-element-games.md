# Element Games Implementation Plan (English only, first version)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Two non-quiz games that teach element families and categories by having kids *name* elements, in the style of category-answer games (like Krillion's daily game and its pass-the-puffer party mode). The names, art and rules are our own, about elements.

**Architecture:** A separate page, `games.html`, reuses the element data, the `Learn` helpers and the site styles. Pure game logic lives in `js/games/` (category lists, answer matching, Element Hunt state, Hot Atom state) and is unit-tested in the existing headless-Chrome harness. `js/games/ui.js` draws the screens. All game wording sits in one `GAME_TEXT` object, so translating later is a copy job. The main page gets a "🎮 Games" button in all four languages; the games page itself is English for now, as requested.

**Tech Stack:** Same as the site: vanilla JS, CSS, SVG; no server; works on iPhone and laptop.

## The two games

### 🔎 Element Hunt (solo; daily and unlimited)
- A category appears: "Find elements that are… **noble gases** (6 to find)".
- Type a name or symbol. Each correct answer drops its tile into the "Found" tray with points by rarity: **common 10 · uncommon 25 · rare 50**. The single rarest answer in the set is the **💎 Rare find**, worth +50 more.
- **Wrong answers teach:** "Chlorine is real, but it isn't a noble gas. It's a halogen." Unknown words: "Hmm, that's not an element name or symbol." Repeats: "Already found!"
- No timer (calm for younger kids). **Reveal answers** ends the round: found tiles in color, missed ones dimmed with names, and the rare find highlighted. Each tile links to its card on the main table (`index.html?el=N`).
- **Today's Hunt:** the same category for everyone each day (seeded by date). **New hunt:** a random category. Best score per category is saved. **Copy my score** copies a short text to share.

### ⚛️ Hot Atom (pass-and-play, 1–6 players on one device)
- Setup: number of players and names (default "Player 1…"), lives 1–3 (default 2).
- A category appears and a **hidden fuse** starts (random 15–35 s). The player holding the atom types an element in the category that hasn't been used this fuse, and the atom passes to the next player. The fuse keeps running; if under 6 s are left when it's passed, it resets to 6 s, so nobody gets an impossible turn.
- When the fuse runs out, the atom **goes critical 💥**: the holder loses a life, the game shows 3 answers they could have said (learning moment), then a new category and fuse start with that player.
- If every answer in a category gets used, everyone is safe and the next category starts.
- Out of lives → out of the game. Last one standing wins. **Solo (1 player):** survival mode; score = answers given before losing all lives; best score is saved.
- **💡 Hint:** once per turn, shows the symbol of an unused answer.
- The atom drawing wobbles faster the longer the current fuse has run (time *elapsed*, so it doesn't give away the hidden time left).

## Categories (each must have at least 5 answers; checked by tests)
- **Families:** alkali metals, alkaline earth metals, noble gases (He–Rn), halogens, metalloids, lanthanides, actinides, transition metals, nonmetals.
- **States:** gases at room temperature.
- **Uses (from `tags`):** in your food, in your body, goes boom, helps things fly, inside gadgets, doctors use it, glows, treasure.
- **Symbol puzzles:** one-letter symbols; symbols that don't match the English name (Fe, Na, K, Cu, Ag, Au, Sn, Sb, Hg, Pb, W).
- **Names:** named after a place; named after a person; named after something in space (He, Se, Te, Ce, Pd, U, Np, Pu).
- **History and origin:** known since ancient times; made in labs.

## Answer matching (shared)
Accept English names (case and accents ignored), symbols, and common alternate spellings (aluminium, caesium, sulphur, wolfram). Small typos are forgiven: one wrong letter in names of 5+ letters, two in names of 9+, when only one element is that close.

## File structure
| File | Responsibility |
|---|---|
| `games.html` | Game hub plus the two game screens |
| `css/games.css` | Game layouts (uses the site's colors and fonts) |
| `js/games/categories.js` | `Games.CATEGORIES`, `Games.answers(id)`, `Games.rarity(el)`, `Games.match(input)`, `Games.dailyCategory(date)` |
| `js/games/hunt.js` | `Hunt.create(categoryId)`, `Hunt.guess(state, text)`, `Hunt.reveal(state)` |
| `js/games/hotatom.js` | `HotAtom.create(players, lives, rng, now)`, `HotAtom.answer(state, text, now)`, `HotAtom.tick(state, now)`, `HotAtom.hint(state)` |
| `js/games/ui.js` | Screens, `GAME_TEXT` strings, local storage for best scores |
| `tests/test-games.js` | Unit tests for the four logic files |

## Tasks
- [x] **Task 1: categories + matching (test first).** Every category has ≥5 answers; known answers pinned (noble gases = He Ne Ar Kr Xe Rn; mismatched symbols include Fe and W; Pd is in "named after space"); matching accepts "iron", "FE", "Aluminium", "sulphur", "Hydrogn" (typo) and rejects "banana" and the ambiguous "ten"; daily category is stable for a date.
- [x] **Task 2: Element Hunt logic (test first).** Correct → points by rarity; rare find gets the bonus once; repeat and wrong-category results carry an explanation naming the element's real family; reveal lists missed answers.
- [x] **Task 3: Hot Atom logic (test first).** Turn order skips eliminated players; used answers are rejected; a pass keeps the fuse but enforces the 6 s floor; `tick` past the fuse → critical, lose a life, new fuse with the same player; an exhausted category rolls a new one; last player standing wins; solo scoring.
- [x] **Task 4: UI.** Hub, both games, phone and laptop layouts, keyboard (Enter to submit), focus on the input, reduced motion respected; "🎮 Games" button on the main page in all four languages.
- [x] **Task 5: Verify and publish.** Drive both games in headless Chrome, take screenshots, play a full Hot Atom game with 2 players, fix issues, bump the version, commit, push, verify live.

## Review of this plan (before building)
1. **Kid-friendliness:** A timer in Element Hunt would stress grade 4 players, so the hunt is untimed; the tension lives in Hot Atom, which is opt-in.
2. **Fairness:** A hidden fuse can expire right after a pass and feel unfair. The 6 s floor fixes that.
3. **Learning value:** Wrong answers must teach, not just buzz. Every rejection names the element's actual family or why it doesn't fit.
4. **Typing burden on phones:** Symbols are accepted ("Ne" instead of "neon"), and typo tolerance avoids "spelling police" moments.
5. **Category quality:** Small categories (liquids: only 2) are excluded by the ≥5 rule. Overlapping ones (group 18 vs noble gases) are dropped to avoid confusion about Og.
6. **Originality:** No borrowed names, characters, art or wording. The atom "goes critical" (a chemistry idea) instead of popping, and the rarity gem is our own "💎 Rare find".

## Execution Notes
- 14 game-logic tests (57 total) pass. Bugs found while building: the first "symbol doesn't match" rule missed copper (Cu/Copper share a first letter), so it now checks that the symbol's letters appear in order in the name; and the test page loaded the games before `learn.js`.
- Played both games in headless Chrome: a full hunt (right, wrong, repeat, typo, reveal) and a 3-player Hot Atom game through "critical" and a winner. Fixed: the game picker stayed visible over the games, and the prompt wording didn't fit every category ("Name an element that fits:" now).
- Not done yet, by design: translations (English only, as requested) and sound effects.

## Polish and translation (second round, 2026-12-19)
- Element Hunt now has a time limit, as requested: 60 s + 5 s per answer, kept between 75 s and 150 s. When it runs out, the answers are revealed. Finding everything early earns 1 point per second left.
- Also added: a difficulty badge (from how well-known the answers are), 3 hints per hunt (a hinted answer scores half), "Play another" after a round, and an answers-left counter in Hot Atom.
- Translated into Chinese, French and Spanish. Players can type element names in their own language (Unicode-aware matching), and the games follow the language chosen on the main page.
- Tests: 63 passing, including the timer, time bonus, hints, difficulty, local names, and complete game text in every language.

## Countdown and playing against the computer (third round, 2026-12-19)
- At the user's request, the hidden fuse became a visible per-turn countdown, shown inside the atom with a bar. Players pick 10, 15 or 20 seconds per turn, and every pass starts a fresh countdown.
- New mode: 🤖 against the computer. The robot plans its move at the start of its turn: what it knows depends on its level (easy: common elements; normal: plus uncommon; hard: all), it has a chance of getting stuck (25% / 10% / 3%), and it answers partway through the countdown (sooner when harder). People can't type during its turn.
- 66 tests pass, including the countdown reset, robot answers that are valid, unused and on time, the easy robot getting stuck on lanthanides, and input being locked during the robot's turn.

## Digging down (fourth round, 2026-12-19)
- The user asked for Krillion's "going down" mechanic. Krillion's pages don't describe it (the game is drawn by JavaScript); its FAQ only ties depth to rarity ("past a certain depth, rarity gets hard to disambiguate"). Our own take: answers are buried in Earth's layers by rarity (topsoil, rock, mantle, and the single rarest answer at the core). Each layer shows how many answers are hidden, and the digger goes down as rarer answers are found. Earth layers instead of an ocean keep it original and on-theme.
- 69 tests pass, including layer placement, digging deeper only on a new deepest layer, and layer names in every language.

## Deep Dig, the 7-question daily (fifth round, 2026-12-19)
- The user explained Krillion's mechanic: 7 questions; a rarer answer takes you deeper, and rarity stacks up into depth. Built as a third game, ⛏️ Deep Dig, so Element Hunt stays the "find them all" game.
- Rules: 7 categories a day (seeded by date, easiest first), one answer each, 30 s per question, wrong answers explain and allow a retry, and a skip or timeout adds 0 km. Depth: common 150 km, uncommon 600 km, rare 1,200 km, +620 km for the question's rarest answer. 7 × 1,820 = 12,740 km, about Earth's diameter (12,742 km), so a perfect day digs all the way through.
- Earth cross-section SVG with layer radii to scale (crust, mantle, outer core to 3,480 km, inner core to 1,221 km), the tunnel colored by tier, a results list with the deepest possible answer, and Wordle-style share squares. All four languages, with numbers formatted per locale.
- 73 tests pass, including daily stability, stacking, the countdown, skips and timeouts, and Earth layers by depth.
